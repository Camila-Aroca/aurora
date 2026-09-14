import { create } from "zustand";
import { pomodoroRepository } from "@/data/repositories";
import { createId, nowISO } from "@/utils/id";
import type { PomodoroSession } from "@/types/entities";

export type PomodoroStatus = "idle" | "running" | "paused" | "completed";

interface PomodoroState {
  status: PomodoroStatus;
  taskId?: string;
  taskTitle?: string;
  plannedMinutes: number;
  remainingSeconds: number;
  interruptions: number;
  sessionId?: string;
  notes: string;
  start: (opts: { taskId?: string; taskTitle?: string; minutes: number }) => void;
  pause: () => void;
  resume: () => void;
  stop: (completed: boolean) => void;
  setNotes: (notes: string) => void;
  logInterruption: () => void;
  _tick: () => void;
}

let intervalId: ReturnType<typeof setInterval> | undefined;

function clearTimer() {
  if (intervalId) {
    clearInterval(intervalId);
    intervalId = undefined;
  }
}

export const usePomodoroStore = create<PomodoroState>((set, get) => ({
  status: "idle",
  plannedMinutes: 25,
  remainingSeconds: 25 * 60,
  interruptions: 0,
  notes: "",

  start: ({ taskId, taskTitle, minutes }) => {
    clearTimer();
    const session: PomodoroSession = {
      id: createId(),
      taskId,
      plannedMinutes: minutes,
      startedAt: nowISO(),
      status: "running",
      interruptions: 0,
      notes: "",
      createdAt: nowISO(),
    };
    void pomodoroRepository.save(session);
    set({
      status: "running",
      taskId,
      taskTitle,
      plannedMinutes: minutes,
      remainingSeconds: minutes * 60,
      interruptions: 0,
      sessionId: session.id,
      notes: "",
    });
    intervalId = setInterval(() => get()._tick(), 1000);
  },

  pause: () => {
    clearTimer();
    set({ status: "paused" });
  },

  resume: () => {
    if (get().status !== "paused") return;
    clearTimer();
    intervalId = setInterval(() => get()._tick(), 1000);
    set({ status: "running" });
  },

  stop: (completed) => {
    clearTimer();
    const { sessionId, interruptions, notes } = get();
    if (sessionId) {
      void pomodoroRepository.get(sessionId).then((existing) => {
        if (!existing) return;
        void pomodoroRepository.save({
          ...existing,
          status: completed ? "completed" : "abandoned",
          endedAt: nowISO(),
          interruptions,
          notes,
        });
      });
    }
    set({
      status: "completed",
      remainingSeconds: 0,
    });
  },

  setNotes: (notes) => set({ notes }),

  logInterruption: () => set((s) => ({ interruptions: s.interruptions + 1 })),

  _tick: () => {
    const { remainingSeconds, status } = get();
    if (status !== "running") return;
    if (remainingSeconds <= 1) {
      clearTimer();
      get().stop(true);
      return;
    }
    set({ remainingSeconds: remainingSeconds - 1 });
  },
}));

export function resetPomodoro() {
  clearTimer();
  usePomodoroStore.setState({
    status: "idle",
    taskId: undefined,
    taskTitle: undefined,
    plannedMinutes: 25,
    remainingSeconds: 25 * 60,
    interruptions: 0,
    sessionId: undefined,
    notes: "",
  });
}

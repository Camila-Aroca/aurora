import { useMemo, useState } from "react";
import { Pause, Play, Sparkles, Square, Timer } from "lucide-react";
import { PageHeader } from "@/components/PageHeader";
import { Card, CardHeader, CardTitle } from "@/design-system/Card";
import { Button } from "@/design-system/Button";
import { Select, Textarea } from "@/design-system/Field";
import { taskHooks, pomodoroHooks } from "@/hooks/entities";
import { usePomodoroStore } from "@/features/focus/pomodoroStore";
import { todayISO } from "@/utils/dates";
import { cn } from "@/utils/cn";

function formatClock(seconds: number): string {
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
}

export function FocusPage() {
  const { data: tasks = [] } = taskHooks.useList();
  const { data: pomodoros = [] } = pomodoroHooks.useList();
  const today = todayISO();
  const todaysTasks = useMemo(() => tasks.filter((t) => t.date === today && t.status !== "done"), [tasks, today]);

  const { status, taskId, taskTitle, remainingSeconds, plannedMinutes, interruptions, notes, start, pause, resume, stop, setNotes, logInterruption } =
    usePomodoroStore();

  const [selectedTaskId, setSelectedTaskId] = useState(taskId ?? todaysTasks[0]?.id ?? "");
  const [duration, setDuration] = useState(plannedMinutes || 25);

  const completedToday = pomodoros.filter(
    (p) => p.status === "completed" && p.startedAt.slice(0, 10) === today,
  ).length;

  const progressPct = status === "idle" ? 0 : 1 - remainingSeconds / (plannedMinutes * 60);

  return (
    <div className="mx-auto max-w-2xl px-8 py-8">
      <PageHeader icon={<Timer size={22} />} title="Focus Mode" subtitle={`${completedToday} pomodoro${completedToday === 1 ? "" : "s"} completed today`} />

      <div className="relative overflow-hidden rounded-3xl border border-burgundy/10 bg-[linear-gradient(120deg,#fffaf5_0%,#f7ece8_55%,#f2dfe3_100%)] p-6 text-center shadow-lift dark:border-ivory/10 dark:bg-[linear-gradient(120deg,#0a0708_0%,#16090c_58%,#2a0e14_100%)] sm:p-10">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 right-0 w-[48%] bg-[url('/assets/aurora-focus-light-lilies.jpg')] bg-cover bg-center opacity-40 mix-blend-multiply dark:hidden"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 hidden bg-[url('/assets/aurora-focus-dark-lilies.jpg')] bg-cover bg-center opacity-45 dark:block"
        />
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 bg-gradient-to-r from-ivory via-ivory/90 to-ivory/30 dark:from-[#0a0708] dark:via-[#0f0b0c]/92 dark:to-[#2a0e14]/45" />
        <div className="relative z-10">
        <div className="relative mx-auto flex h-64 w-64 items-center justify-center">
          <svg className="absolute inset-0 -rotate-90" viewBox="0 0 100 100">
            <circle cx="50" cy="50" r="45" fill="none" stroke="currentColor" className="text-burgundy/15 dark:text-ivory/12" strokeWidth="5" />
            <circle
              cx="50"
              cy="50"
              r="45"
              fill="none"
              stroke="currentColor"
              className="text-burgundy dark:text-dusty-rose"
              strokeWidth="5"
              strokeLinecap="round"
              strokeDasharray={2 * Math.PI * 45}
              strokeDashoffset={2 * Math.PI * 45 * (1 - progressPct)}
              style={{ transition: "stroke-dashoffset 1s linear" }}
            />
          </svg>
          <div className="px-8 py-8 text-center">
            <p className="font-display text-6xl italic tabular-nums text-charcoal dark:text-ivory">{formatClock(remainingSeconds)}</p>
            {taskTitle && <p className="mt-2 max-w-[160px] truncate text-xs text-charcoal/70 dark:text-ivory/70">{taskTitle}</p>}
          </div>
        </div>

        {status === "idle" || status === "completed" ? (
          <div className="mt-8 space-y-3">
            <Select
              value={selectedTaskId}
              onChange={(e) => setSelectedTaskId(e.target.value)}
              className="mx-auto max-w-xs border-2 border-charcoal/20 bg-warm-white dark:border-ivory/15"
            >
              <option value="">No specific task</option>
              {todaysTasks.map((t) => (
                <option key={t.id} value={t.id}>
                  {t.title}
                </option>
              ))}
            </Select>
            <div className="flex items-center justify-center gap-2">
              {[15, 25, 45].map((m) => (
                <button
                  key={m}
                  onClick={() => setDuration(m)}
                  className={cn(
                    "rounded-full border-2 px-4 py-1.5 text-xs font-semibold transition-colors",
                    duration === m
                      ? "border-burgundy bg-burgundy text-ivory dark:border-dusty-rose dark:bg-dusty-rose dark:text-burgundy-dark"
                      : "border-charcoal/20 bg-warm-white/70 text-charcoal/70 hover:border-charcoal/40 dark:border-ivory/15 dark:bg-white/10 dark:text-ivory/70 dark:hover:border-dusty-rose/40",
                  )}
                >
                  {m}m
                </button>
              ))}
            </div>
            <Button
              className="border-2 border-charcoal dark:border-dusty-rose/40"
              onClick={() => {
                const task = todaysTasks.find((t) => t.id === selectedTaskId);
                start({ taskId: task?.id, taskTitle: task?.title, minutes: duration });
              }}
            >
              <Play size={15} /> Start
            </Button>
          </div>
        ) : (
          <div className="mt-8 flex items-center justify-center gap-2">
            {status === "running" ? (
              <Button variant="secondary" className="border-2 border-charcoal/30" onClick={pause}>
                <Pause size={15} /> Pause
              </Button>
            ) : (
              <Button variant="secondary" className="border-2 border-charcoal/30" onClick={resume}>
                <Play size={15} /> Resume
              </Button>
            )}
            <Button variant="ghost" onClick={logInterruption}>
              <Sparkles size={14} /> Interrupted ({interruptions})
            </Button>
            <Button variant="danger" className="border-2 border-charcoal" onClick={() => stop(false)}>
              <Square size={13} /> Stop
            </Button>
          </div>
        )}
        </div>
      </div>

      <Card className="mt-4">
        <CardHeader>
          <CardTitle>Session notes</CardTitle>
        </CardHeader>
        <Textarea rows={3} value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="Quick notes for this session…" />
      </Card>
    </div>
  );
}

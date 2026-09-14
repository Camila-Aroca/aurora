import type { Task } from "@/types/entities";
import { nowISO } from "@/utils/id";

export function findUnresolvedPreviousTasks(tasks: Task[], today: string): Task[] {
  return tasks
    .filter((task) => task.date && task.date < today && task.status !== "done")
    .sort((a, b) => a.date!.localeCompare(b.date!));
}

export function rescheduleTask(task: Task, date: string, startTime?: string, endTime?: string): Task {
  return {
    ...task,
    date,
    startTime,
    endTime,
    postponedCount: task.postponedCount + 1,
    postponeReasons: [...task.postponeReasons, `Rescheduled from ${task.date ?? "backlog"} to ${date} on ${nowISO()}`],
    updatedAt: nowISO(),
  };
}

export function moveTaskToBacklog(task: Task): Task {
  return {
    ...task,
    date: undefined,
    startTime: undefined,
    endTime: undefined,
    postponedCount: task.postponedCount + 1,
    postponeReasons: [...task.postponeReasons, `Moved to backlog from ${task.date ?? "unknown date"} on ${nowISO()}`],
    updatedAt: nowISO(),
  };
}

export function removeDependencyReferences(tasks: Task[], deletedTaskId: string): Task[] {
  return tasks
    .filter((task) => task.dependencies.includes(deletedTaskId))
    .map((task) => ({
      ...task,
      dependencies: task.dependencies.filter((id) => id !== deletedTaskId),
      updatedAt: nowISO(),
    }));
}

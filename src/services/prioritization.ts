// Transparent, explainable prioritization (brief §14): every suggestion comes
// with human-readable reasons, never a bare opaque score. Nothing here ever
// mutates a task — callers decide whether to act on the ranking.
import { differenceInCalendarDays, parseISO } from "date-fns";
import type { Goal, Task } from "@/types/entities";
import { todayISO } from "@/utils/dates";

export interface PrioritizedTask {
  task: Task;
  reasons: string[];
  score: number;
}

export interface PrioritizationContext {
  allTasks: Task[];
  goalsById: Map<string, Goal>;
}

function daysUntil(dateStr: string): number {
  return differenceInCalendarDays(parseISO(dateStr), parseISO(todayISO()));
}

function daysSince(dateStr: string): number {
  return differenceInCalendarDays(parseISO(todayISO()), parseISO(dateStr.slice(0, 10)));
}

export function explainTask(task: Task, context: PrioritizationContext): string[] {
  const reasons: string[] = [];

  if (task.deadline) {
    const days = daysUntil(task.deadline);
    if (days < 0) reasons.push(`Deadline was ${Math.abs(days)} day${Math.abs(days) === 1 ? "" : "s"} ago`);
    else if (days === 0) reasons.push("Deadline is today");
    else if (days <= 3) reasons.push(`Deadline in ${days} day${days === 1 ? "" : "s"}`);
  }

  const blockedCount = context.allTasks.filter((t) => t.dependencies.includes(task.id)).length;
  if (blockedCount > 0) {
    reasons.push(`Blocks ${blockedCount} other task${blockedCount === 1 ? "" : "s"}`);
  }

  if (task.goalId) {
    const goal = context.goalsById.get(task.goalId);
    if (goal?.strategicPriority === "high") {
      reasons.push("Contributes to one of your top-priority goals");
    }
  }

  if (task.estimatedMinutes && task.estimatedMinutes <= 20) {
    reasons.push(`Can be done in ${task.estimatedMinutes} minutes`);
  }

  if (task.postponedCount > 0) {
    reasons.push(`Postponed ${task.postponedCount} time${task.postponedCount === 1 ? "" : "s"}`);
  }

  const age = daysSince(task.createdAt);
  if (age >= 8 && task.status !== "done") {
    reasons.push(`Sitting for ${age} days`);
  }

  if (task.status === "blocked") {
    reasons.push("Currently blocked");
  }

  if (reasons.length === 0) {
    reasons.push("No strong signal — a normal task");
  }

  return reasons;
}

function scoreTask(task: Task, reasons: string[], context: PrioritizationContext): number {
  let score = 0;
  const priorityWeight = { critical: 40, high: 25, medium: 10, low: 0 } as const;
  score += priorityWeight[task.priority];
  if (task.manualPriorityPin) score += 100;

  if (task.deadline) {
    const days = daysUntil(task.deadline);
    if (days <= 0) score += 50;
    else if (days <= 3) score += 30;
    else if (days <= 7) score += 10;
  }

  score += context.allTasks.filter((t) => t.dependencies.includes(task.id)).length * 8;

  if (task.goalId && context.goalsById.get(task.goalId)?.strategicPriority === "high") {
    score += 15;
  }

  if (task.estimatedMinutes && task.estimatedMinutes <= 20) score += 5;
  score += Math.min(task.postponedCount * 4, 20);

  void reasons;
  return score;
}

export function rankTasks(tasks: Task[], context: PrioritizationContext): PrioritizedTask[] {
  return tasks
    .filter((t) => t.status !== "done")
    .map((task) => {
      const reasons = explainTask(task, context);
      return { task, reasons, score: scoreTask(task, reasons, context) };
    })
    .sort((a, b) => b.score - a.score);
}

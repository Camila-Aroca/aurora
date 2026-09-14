// Anything seeded with a date/deadline before "now" at first launch is
// flagged for review rather than assumed complete or failed (brief §21).
import type { Goal, MonthlyObjective, Task } from "@/types/entities";
import { isPast } from "@/utils/dates";

export function applyNeedsReviewToTasks(tasks: Task[]): Task[] {
  return tasks.map((task) => {
    const relevantDate = task.deadline ?? task.date;
    const isUnresolved = task.status === "not_started" || task.status === "in_progress";
    if (relevantDate && isPast(relevantDate) && isUnresolved) {
      return { ...task, status: "needs_review" as const };
    }
    return task;
  });
}

export function applyNeedsReviewToGoals(goals: Goal[]): Goal[] {
  return goals.map((goal) => {
    const isUnresolved = goal.status === "not_started" || goal.status === "active";
    if (goal.targetDate && isPast(goal.targetDate) && isUnresolved) {
      return { ...goal, status: "needs_review" as const };
    }
    return goal;
  });
}

export function applyNeedsReviewToMonthlyObjectives(
  objectives: MonthlyObjective[],
): MonthlyObjective[] {
  return objectives.map((objective) => {
    const monthEnd = `${objective.month}-28`; // conservative: treat month as "past" from the 28th on
    const isUnresolved = objective.status === "not_started" || objective.status === "active";
    if (isPast(monthEnd) && isUnresolved) {
      return { ...objective, status: "needs_review" as const };
    }
    return objective;
  });
}

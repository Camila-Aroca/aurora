// Progress is never purely "% tasks done" unless the goal explicitly opts
// into that mode (brief §10). Each mode is a small pure function.
import type { Goal, MonthlyObjective, Task, WeeklyOutcome } from "@/types/entities";

export function tasksLinkedToGoal(
  goal: Goal,
  allTasks: Task[],
  allObjectives: MonthlyObjective[],
  allOutcomes: WeeklyOutcome[],
): Task[] {
  const objectiveIds = new Set(allObjectives.filter((o) => o.goalId === goal.id).map((o) => o.id));
  const outcomeIds = new Set(
    allOutcomes
      .filter((o) => o.goalId === goal.id || (o.monthlyObjectiveId && objectiveIds.has(o.monthlyObjectiveId)))
      .map((o) => o.id),
  );

  return allTasks.filter(
    (t) =>
      t.goalId === goal.id ||
      (t.monthlyObjectiveId && objectiveIds.has(t.monthlyObjectiveId)) ||
      (t.weeklyOutcomeId && outcomeIds.has(t.weeklyOutcomeId)),
  );
}

export function computeGoalProgress(
  goal: Goal,
  allTasks: Task[],
  allObjectives: MonthlyObjective[],
  allOutcomes: WeeklyOutcome[],
): number {
  switch (goal.progressMode) {
    case "manual_percent":
      return Math.max(0, Math.min(1, (goal.manualProgressPercent ?? 0) / 100));

    case "milestones": {
      if (goal.milestones.length === 0) return 0;
      const done = goal.milestones.filter((m) => m.done).length;
      return done / goal.milestones.length;
    }

    case "hours":
    case "units":
    case "custom_metric": {
      if (!goal.targetUnits || goal.targetUnits <= 0) return 0;
      return Math.max(0, Math.min(1, (goal.currentUnits ?? 0) / goal.targetUnits));
    }

    case "tasks":
    default: {
      const linked = tasksLinkedToGoal(goal, allTasks, allObjectives, allOutcomes);
      if (linked.length === 0) return 0;
      const done = linked.filter((t) => t.status === "done").length;
      return done / linked.length;
    }
  }
}

export function computeMonthlyObjectiveProgress(
  objective: MonthlyObjective,
  allTasks: Task[],
  allOutcomes: WeeklyOutcome[],
): number {
  if (objective.progressMode === "manual_percent") {
    return Math.max(0, Math.min(1, (objective.manualProgressPercent ?? 0) / 100));
  }
  const outcomeIds = new Set(allOutcomes.filter((o) => o.monthlyObjectiveId === objective.id).map((o) => o.id));
  const linked = allTasks.filter(
    (t) => t.monthlyObjectiveId === objective.id || (t.weeklyOutcomeId && outcomeIds.has(t.weeklyOutcomeId)),
  );
  if (linked.length === 0) return 0;
  return linked.filter((t) => t.status === "done").length / linked.length;
}

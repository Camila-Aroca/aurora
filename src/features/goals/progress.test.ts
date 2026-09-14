import { describe, expect, it } from "vitest";
import { computeGoalProgress, tasksLinkedToGoal } from "@/features/goals/progress";
import type { Goal, MonthlyObjective, Task, WeeklyOutcome } from "@/types/entities";

const ts = "2026-07-28T00:00:00.000Z";

function makeGoal(overrides: Partial<Goal> = {}): Goal {
  return {
    id: "goal-1",
    title: "Test goal",
    description: "",
    why: "",
    areaIds: [],
    startDate: "2026-07-01",
    status: "active",
    strategicPriority: "medium",
    horizon: "dated",
    progressMode: "tasks",
    successMetric: "",
    milestones: [],
    risks: "",
    notes: "",
    createdAt: ts,
    updatedAt: ts,
    ...overrides,
  };
}

function makeTask(overrides: Partial<Task> = {}): Task {
  return {
    id: "task-1",
    title: "Test task",
    description: "",
    status: "not_started",
    priority: "medium",
    manualPriorityPin: false,
    effort: "m",
    energy: "medium",
    areaIds: [],
    dependencies: [],
    createdAt: ts,
    updatedAt: ts,
    postponedCount: 0,
    postponeReasons: [],
    notes: "",
    ...overrides,
  };
}

describe("computeGoalProgress", () => {
  it("returns 0 for tasks mode with no linked tasks", () => {
    const goal = makeGoal();
    expect(computeGoalProgress(goal, [], [], [])).toBe(0);
  });

  it("computes ratio of done tasks linked directly by goalId", () => {
    const goal = makeGoal({ id: "g1" });
    const tasks = [
      makeTask({ id: "t1", goalId: "g1", status: "done" }),
      makeTask({ id: "t2", goalId: "g1", status: "not_started" }),
    ];
    expect(computeGoalProgress(goal, tasks, [], [])).toBe(0.5);
  });

  it("follows the goal -> monthly objective -> weekly outcome -> task chain", () => {
    const goal = makeGoal({ id: "g1" });
    const objectives: MonthlyObjective[] = [
      {
        id: "mo1",
        goalId: "g1",
        title: "Objective",
        description: "",
        month: "2026-08",
        areaIds: [],
        status: "active",
        progressMode: "tasks",
        createdAt: ts,
        updatedAt: ts,
      },
    ];
    const outcomes: WeeklyOutcome[] = [
      {
        id: "wo1",
        monthlyObjectiveId: "mo1",
        title: "Outcome",
        description: "",
        isoWeek: "2026-W31",
        areaIds: [],
        status: "planned",
        orderIndex: 0,
        createdAt: ts,
        updatedAt: ts,
      },
    ];
    const tasks = [
      makeTask({ id: "t1", weeklyOutcomeId: "wo1", status: "done" }),
      makeTask({ id: "t2", weeklyOutcomeId: "wo1", status: "done" }),
      makeTask({ id: "t3", weeklyOutcomeId: "wo1", status: "not_started" }),
    ];
    expect(computeGoalProgress(goal, tasks, objectives, outcomes)).toBeCloseTo(2 / 3);
  });

  it("uses manual_percent mode as-is, clamped to [0,1]", () => {
    const goal = makeGoal({ progressMode: "manual_percent", manualProgressPercent: 150 });
    expect(computeGoalProgress(goal, [], [], [])).toBe(1);
  });

  it("uses milestones mode based on done ratio", () => {
    const goal = makeGoal({
      progressMode: "milestones",
      milestones: [
        { id: "m1", title: "A", done: true },
        { id: "m2", title: "B", done: false },
        { id: "m3", title: "C", done: true },
      ],
    });
    expect(computeGoalProgress(goal, [], [], [])).toBeCloseTo(2 / 3);
  });

  it("uses units mode as current/target clamped to [0,1]", () => {
    const goal = makeGoal({ progressMode: "units", currentUnits: 5, targetUnits: 4 });
    expect(computeGoalProgress(goal, [], [], [])).toBe(1);
    const goal2 = makeGoal({ progressMode: "units", currentUnits: 1, targetUnits: 4 });
    expect(computeGoalProgress(goal2, [], [], [])).toBe(0.25);
  });
});

describe("tasksLinkedToGoal", () => {
  it("does not include tasks linked to a different goal's objective", () => {
    const goal = makeGoal({ id: "g1" });
    const objectives: MonthlyObjective[] = [
      {
        id: "mo-other",
        goalId: "g2",
        title: "Other",
        description: "",
        month: "2026-08",
        areaIds: [],
        status: "active",
        progressMode: "tasks",
        createdAt: ts,
        updatedAt: ts,
      },
    ];
    const tasks = [makeTask({ id: "t1", monthlyObjectiveId: "mo-other" })];
    expect(tasksLinkedToGoal(goal, tasks, objectives, [])).toHaveLength(0);
  });
});

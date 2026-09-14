import { describe, expect, it } from "vitest";
import { addDays } from "date-fns";
import { applyNeedsReviewToGoals, applyNeedsReviewToTasks } from "@/data/seed/needsReview";
import { toISODate } from "@/utils/dates";
import type { Goal, Task } from "@/types/entities";

const ts = "2026-07-28T00:00:00.000Z";
const yesterday = toISODate(addDays(new Date(), -1));
const tomorrow = toISODate(addDays(new Date(), 1));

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

describe("applyNeedsReviewToTasks", () => {
  it("flags an unresolved task with a past deadline as needs_review", () => {
    const task = makeTask({ deadline: yesterday, status: "not_started" });
    const [result] = applyNeedsReviewToTasks([task]);
    expect(result!.status).toBe("needs_review");
  });

  it("does not touch a task that is already done", () => {
    const task = makeTask({ deadline: yesterday, status: "done" });
    const [result] = applyNeedsReviewToTasks([task]);
    expect(result!.status).toBe("done");
  });

  it("does not flag a task whose deadline is in the future", () => {
    const task = makeTask({ deadline: tomorrow, status: "not_started" });
    const [result] = applyNeedsReviewToTasks([task]);
    expect(result!.status).toBe("not_started");
  });
});

describe("applyNeedsReviewToGoals", () => {
  it("flags an unresolved goal with a past target date", () => {
    const goal = makeGoal({ targetDate: yesterday, status: "active" });
    const [result] = applyNeedsReviewToGoals([goal]);
    expect(result!.status).toBe("needs_review");
  });

  it("leaves an achieved goal alone even with a past target date", () => {
    const goal = makeGoal({ targetDate: yesterday, status: "achieved" });
    const [result] = applyNeedsReviewToGoals([goal]);
    expect(result!.status).toBe("achieved");
  });
});

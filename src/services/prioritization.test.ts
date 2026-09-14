import { describe, expect, it } from "vitest";
import { addDays } from "date-fns";
import { explainTask, rankTasks } from "@/services/prioritization";
import { toISODate } from "@/utils/dates";
import type { Goal, Task } from "@/types/entities";

const ts = "2026-07-28T00:00:00.000Z";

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
    strategicPriority: "high",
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

describe("explainTask", () => {
  it("explains an imminent deadline", () => {
    const deadline = toISODate(addDays(new Date(), 2));
    const task = makeTask({ deadline });
    const reasons = explainTask(task, { allTasks: [task], goalsById: new Map() });
    expect(reasons.some((r) => r.includes("Deadline in 2 days"))).toBe(true);
  });

  it("explains when a task blocks others", () => {
    const blocker = makeTask({ id: "blocker" });
    const blocked = makeTask({ id: "blocked", dependencies: ["blocker"] });
    const reasons = explainTask(blocker, { allTasks: [blocker, blocked], goalsById: new Map() });
    expect(reasons.some((r) => r.includes("Blocks 1 other task"))).toBe(true);
  });

  it("explains contribution to a high-priority goal", () => {
    const goal = makeGoal({ id: "g1", strategicPriority: "high" });
    const task = makeTask({ goalId: "g1" });
    const reasons = explainTask(task, { allTasks: [task], goalsById: new Map([["g1", goal]]) });
    expect(reasons.some((r) => r.includes("top-priority"))).toBe(true);
  });

  it("explains quick wins by estimated time", () => {
    const task = makeTask({ estimatedMinutes: 15 });
    const reasons = explainTask(task, { allTasks: [task], goalsById: new Map() });
    expect(reasons.some((r) => r.includes("15 minutes"))).toBe(true);
  });

  it("explains postponed tasks", () => {
    const task = makeTask({ postponedCount: 3 });
    const reasons = explainTask(task, { allTasks: [task], goalsById: new Map() });
    expect(reasons.some((r) => r.includes("Postponed 3 times"))).toBe(true);
  });
});

describe("rankTasks", () => {
  it("excludes done tasks", () => {
    const done = makeTask({ id: "d1", status: "done" });
    const pending = makeTask({ id: "p1" });
    const ranked = rankTasks([done, pending], { allTasks: [done, pending], goalsById: new Map() });
    expect(ranked.map((r) => r.task.id)).toEqual(["p1"]);
  });

  it("ranks a critical, urgent task above a low-priority one", () => {
    const urgent = makeTask({ id: "urgent", priority: "critical", deadline: toISODate(new Date()) });
    const low = makeTask({ id: "low", priority: "low" });
    const ranked = rankTasks([low, urgent], { allTasks: [low, urgent], goalsById: new Map() });
    expect(ranked[0]!.task.id).toBe("urgent");
  });

  it("ranks a manually pinned task first regardless of other signals", () => {
    const pinned = makeTask({ id: "pinned", priority: "low", manualPriorityPin: true });
    const urgent = makeTask({ id: "urgent", priority: "critical", deadline: toISODate(new Date()) });
    const ranked = rankTasks([urgent, pinned], { allTasks: [urgent, pinned], goalsById: new Map() });
    expect(ranked[0]!.task.id).toBe("pinned");
  });
});

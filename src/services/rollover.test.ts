import { describe, expect, it } from "vitest";
import { findUnresolvedPreviousTasks, moveTaskToBacklog, removeDependencyReferences, rescheduleTask } from "@/services/rollover";
import type { Task } from "@/types/entities";

const task = (partial: Partial<Task>): Task => ({
  id: "task-1",
  title: "Task",
  description: "",
  status: "not_started",
  priority: "medium",
  manualPriorityPin: false,
  effort: "m",
  energy: "medium",
  areaIds: [],
  dependencies: [],
  createdAt: "2026-08-09T00:00:00.000Z",
  updatedAt: "2026-08-09T00:00:00.000Z",
  postponedCount: 0,
  postponeReasons: [],
  notes: "",
  ...partial,
});

describe("rollover", () => {
  it("finds incomplete dated tasks before today", () => {
    const result = findUnresolvedPreviousTasks(
      [
        task({ id: "old", date: "2026-08-09" }),
        task({ id: "done", date: "2026-08-09", status: "done" }),
        task({ id: "today", date: "2026-08-10" }),
      ],
      "2026-08-10",
    );
    expect(result.map((item) => item.id)).toEqual(["old"]);
  });

  it("reschedules overdue tasks and records a postpone reason", () => {
    const result = rescheduleTask(task({ date: "2026-08-09" }), "2026-08-10", "09:00");
    expect(result.date).toBe("2026-08-10");
    expect(result.startTime).toBe("09:00");
    expect(result.postponedCount).toBe(1);
    expect(result.postponeReasons.length).toBe(1);
  });

  it("moves overdue tasks to backlog without losing metadata", () => {
    const result = moveTaskToBacklog(task({ date: "2026-08-09", deadline: "2026-08-12", projectId: "project" }));
    expect(result.date).toBeUndefined();
    expect(result.startTime).toBeUndefined();
    expect(result.deadline).toBe("2026-08-12");
    expect(result.projectId).toBe("project");
  });

  it("cleans dependency references when a task is deleted", () => {
    const result = removeDependencyReferences([task({ id: "dependent", dependencies: ["task-1"] })], "task-1");
    expect(result[0]!.dependencies).toEqual([]);
  });
});

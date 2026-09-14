import { describe, expect, it } from "vitest";
import { PlanningEngine, type PlanningInput } from "@/services/planning";
import type { Area, Project, Task } from "@/types/entities";

const ts = "2026-08-10T00:00:00.000Z";

function area(): Area {
  return {
    id: "area-study",
    name: "Study",
    icon: "BookOpen",
    color: "lavender",
    description: "",
    orderIndex: 0,
    isPrivate: false,
    status: "active",
    relatedGoalIds: [],
    notes: "",
    createdAt: ts,
    updatedAt: ts,
  };
}

function project(): Project {
  return {
    id: "project-exam",
    name: "Exam",
    description: "",
    areaIds: ["area-study"],
    status: "active",
    notes: "",
    createdAt: ts,
    updatedAt: ts,
  };
}

function existingTask(partial: Partial<Task>): Task {
  return {
    id: "existing",
    title: "Existing",
    description: "",
    status: "not_started",
    priority: "medium",
    manualPriorityPin: false,
    effort: "m",
    energy: "medium",
    areaIds: ["area-study"],
    dependencies: [],
    createdAt: ts,
    updatedAt: ts,
    postponedCount: 0,
    postponeReasons: [],
    notes: "",
    ...partial,
  };
}

describe("PlanningEngine", () => {
  it("orders higher priority tasks before lower priority work", () => {
    const proposal = new PlanningEngine().createProposal(
      {
        rawText: "",
        workingHours: { "2026-08-10": [{ startTime: "09:00", endTime: "12:00" }] },
        tasks: [
          { title: "Low", priority: "low", estimatedMinutes: 60, preferredDate: "2026-08-10" },
          { title: "Critical", priority: "critical", estimatedMinutes: 60, preferredDate: "2026-08-10" },
        ],
      },
      { areas: [area()], projects: [project()], tasks: [], now: new Date("2026-08-10T00:00:00") },
    );
    expect(proposal.tasksToCreate[0]!.title).toBe("Critical");
  });

  it("avoids fixed commitment collisions", () => {
    const input: PlanningInput = {
      rawText: "",
      fixedCommitments: [{ title: "Meeting", date: "2026-08-10", startTime: "09:00", endTime: "10:00" }],
      workingHours: { "2026-08-10": [{ startTime: "09:00", endTime: "12:00" }] },
      tasks: [{ title: "Study", estimatedMinutes: 60, preferredDate: "2026-08-10" }],
    };
    const proposal = new PlanningEngine().createProposal(input, {
      areas: [area()],
      projects: [],
      tasks: [],
      now: new Date("2026-08-10T00:00:00"),
    });
    expect(proposal.tasksToCreate[0]!.startTime).toBe("10:00");
  });

  it("schedules before a deadline when capacity exists", () => {
    const proposal = new PlanningEngine().createProposal(
      {
        rawText: "",
        workingHours: {
          "2026-08-10": [{ startTime: "09:00", endTime: "10:00" }],
          "2026-08-11": [{ startTime: "09:00", endTime: "10:00" }],
        },
        tasks: [{ title: "Due soon", deadline: "2026-08-11", estimatedMinutes: 60 }],
      },
      { areas: [], projects: [], tasks: [], now: new Date("2026-08-10T00:00:00") },
    );
    expect(proposal.tasksToCreate[0]!.date).toBe("2026-08-10");
  });

  it("leaves tasks in backlog when capacity is unavailable", () => {
    const proposal = new PlanningEngine().createProposal(
      {
        rawText: "",
        fixedCommitments: [{ title: "All day", date: "2026-08-10", startTime: "09:00", endTime: "17:00" }],
        workingHours: { "2026-08-10": [{ startTime: "09:00", endTime: "17:00" }] },
        tasks: [{ title: "Cannot fit", deadline: "2026-08-10", estimatedMinutes: 60 }],
      },
      { areas: [], projects: [], tasks: [], now: new Date("2026-08-10T00:00:00") },
    );
    expect(proposal.tasksToCreate[0]!.date).toBeUndefined();
    expect(proposal.unscheduledCount).toBe(1);
  });

  it("does not overlap generated tasks", () => {
    const proposal = new PlanningEngine().createProposal(
      {
        rawText: "",
        workingHours: { "2026-08-10": [{ startTime: "09:00", endTime: "12:00" }] },
        tasks: [
          { title: "One", estimatedMinutes: 60, preferredDate: "2026-08-10" },
          { title: "Two", estimatedMinutes: 60, preferredDate: "2026-08-10" },
        ],
      },
      { areas: [], projects: [], tasks: [], now: new Date("2026-08-10T00:00:00") },
    );
    expect(proposal.tasksToCreate.map((task) => task.startTime)).toEqual(["09:00", "10:00"]);
  });

  it("respects existing scheduled tasks", () => {
    const proposal = new PlanningEngine().createProposal(
      {
        rawText: "",
        workingHours: { "2026-08-10": [{ startTime: "09:00", endTime: "12:00" }] },
        tasks: [{ title: "New", estimatedMinutes: 60, preferredDate: "2026-08-10" }],
      },
      {
        areas: [],
        projects: [],
        tasks: [existingTask({ date: "2026-08-10", startTime: "09:00", endTime: "10:00" })],
        now: new Date("2026-08-10T00:00:00"),
      },
    );
    expect(proposal.tasksToCreate[0]!.startTime).toBe("10:00");
  });
});

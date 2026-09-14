import { describe, expect, it } from "vitest";
import { classificationProvider } from "@/services/ClassificationProvider";
import type { Area, Project } from "@/types/entities";

const ts = "2026-07-28T00:00:00.000Z";

function makeArea(overrides: Partial<Area> = {}): Area {
  return {
    id: "area-1",
    name: "Fitness",
    icon: "Dumbbell",
    color: "sage",
    description: "",
    orderIndex: 0,
    isPrivate: false,
    status: "active",
    relatedGoalIds: [],
    notes: "",
    createdAt: ts,
    updatedAt: ts,
    ...overrides,
  };
}

function makeProject(overrides: Partial<Project> = {}): Project {
  return {
    id: "project-1",
    name: "Capstone",
    description: "",
    areaIds: [],
    status: "active",
    notes: "",
    createdAt: ts,
    updatedAt: ts,
    ...overrides,
  };
}

describe("classificationProvider", () => {
  it("matches an area mentioned by name", () => {
    const areas = [makeArea({ name: "Fitness" })];
    const suggestion = classificationProvider.classify("Book a fitness class for Saturday", { areas, projects: [] });
    expect(suggestion.areaIds).toContain(areas[0]!.id);
  });

  it("matches a project mentioned by name", () => {
    const projects = [makeProject({ name: "Capstone" })];
    const suggestion = classificationProvider.classify("Sketch the capstone idea", { areas: [], projects });
    expect(suggestion.projectId).toBe(projects[0]!.id);
  });

  it("classifies idea-phrased text as a content idea", () => {
    const suggestion = classificationProvider.classify("Idea: retail dataviz project", { areas: [], projects: [] });
    expect(suggestion.itemType).toBe("content_idea");
  });

  it("classifies event-phrased text as an event", () => {
    const suggestion = classificationProvider.classify("Team meeting with the SBG speakers", { areas: [], projects: [] });
    expect(suggestion.itemType).toBe("event");
  });

  it("defaults to task when no stronger signal is present", () => {
    const suggestion = classificationProvider.classify("Buy new running shoes", { areas: [], projects: [] });
    expect(suggestion.itemType).toBe("task");
  });

  it("flags urgency keywords with high priority", () => {
    const suggestion = classificationProvider.classify("This is urgent, needs to happen today", { areas: [], projects: [] });
    expect(suggestion.priority).toBe("high");
  });

  it("always returns human-readable reasons, never an empty list", () => {
    const suggestion = classificationProvider.classify("Buy new running shoes", { areas: [], projects: [] });
    expect(suggestion.reasons.length).toBeGreaterThan(0);
  });
});

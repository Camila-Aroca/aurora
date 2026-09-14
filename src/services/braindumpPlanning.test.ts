import { describe, expect, it } from "vitest";
import { PlanningEngine, planningInputFromBrainDump } from "@/services/planning";

describe("brain dump planning", () => {
  it("stores raw text alongside structured interpretation", () => {
    const input = planningInputFromBrainDump("Study Domain 5\nAnalyze errors");
    expect(input.rawText).toContain("Study Domain 5");
    expect(input.tasks).toHaveLength(2);
  });

  it("reanalysis creates a proposal without reusing old generated task ids", () => {
    const input = planningInputFromBrainDump("Study Domain 5");
    const first = new PlanningEngine().createProposal(input, { areas: [], projects: [], tasks: [], now: new Date("2026-08-10") });
    const second = new PlanningEngine().createProposal(input, { areas: [], projects: [], tasks: [], now: new Date("2026-08-10") });
    expect(second.tasksToCreate[0]!.id).not.toBe(first.tasksToCreate[0]!.id);
  });
});

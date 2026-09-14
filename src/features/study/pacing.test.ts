import { describe, expect, it } from "vitest";
import { addDays } from "date-fns";
import { computeStudyPacing } from "@/features/study/pacing";
import { toISODate } from "@/utils/dates";
import type { StudyPlan, StudySession } from "@/types/entities";

const ts = "2026-07-28T00:00:00.000Z";

function makePlan(overrides: Partial<StudyPlan> = {}): StudyPlan {
  return {
    id: "plan-1",
    name: "Test cert",
    provider: "Test provider",
    startDate: "2026-07-01",
    areaIds: [],
    estimatedHours: 20,
    actualHours: 5,
    status: "active",
    confidenceLevel: 3,
    weakTopics: [],
    notes: "",
    createdAt: ts,
    updatedAt: ts,
    ...overrides,
  };
}

describe("computeStudyPacing", () => {
  it("returns null when there is no exam date", () => {
    expect(computeStudyPacing(makePlan({ examDate: undefined }), [])).toBeNull();
  });

  it("computes required weekly hours from remaining hours and weeks left", () => {
    const examDate = toISODate(addDays(new Date(), 14)); // 2 weeks out
    const plan = makePlan({ examDate, estimatedHours: 20, actualHours: 6 }); // 14h remaining
    const pacing = computeStudyPacing(plan, []);
    expect(pacing).not.toBeNull();
    expect(pacing!.remainingHours).toBe(14);
    expect(pacing!.requiredWeeklyHours).toBeCloseTo(7, 1);
  });

  it("computes current weekly pace from recent sessions", () => {
    const examDate = toISODate(addDays(new Date(), 30));
    const plan = makePlan({ examDate });
    const sessions: StudySession[] = [
      {
        id: "s1",
        studyPlanId: plan.id,
        date: toISODate(addDays(new Date(), -1)),
        plannedMinutes: 60,
        actualMinutes: 180,
        topic: "Topic",
        activityType: "reading",
        focusLevel: 3,
        outcome: "",
        difficulties: "",
        nextStep: "",
        createdAt: ts,
      },
    ];
    const pacing = computeStudyPacing(plan, sessions);
    // 180 minutes over a 21-day recent window, normalized to hours/week.
    expect(pacing!.currentWeeklyHours).toBeCloseTo((180 / 60 / (21 / 7)), 2);
  });

  it("suggests a review pass once estimated hours are already logged", () => {
    const examDate = toISODate(addDays(new Date(), 10));
    const plan = makePlan({ estimatedHours: 10, actualHours: 12, examDate });
    const pacing = computeStudyPacing(plan, []);
    expect(pacing!.message).toContain("review pass");
  });
});

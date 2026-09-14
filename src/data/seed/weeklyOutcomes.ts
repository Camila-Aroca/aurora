import type { WeeklyOutcome } from "@/types/entities";
import { AREA_IDS, GOAL_IDS, MONTHLY_OBJECTIVE_IDS } from "@/data/seed/ids";
import { currentISOWeek } from "@/utils/dates";
import { nowISO } from "@/utils/id";

const ts = nowISO();
const thisWeek = currentISOWeek();

function outcome(partial: Partial<WeeklyOutcome> & Pick<WeeklyOutcome, "id" | "title" | "isoWeek" | "areaIds" | "orderIndex">): WeeklyOutcome {
  return {
    description: "",
    status: "planned",
    createdAt: ts,
    updatedAt: ts,
    ...partial,
  };
}

export const seedWeeklyOutcomes: WeeklyOutcome[] = [
  outcome({
    id: "week-outcome-ai-practitioner-study",
    goalId: GOAL_IDS.awsAiPractitioner,
    title: "Finish AI Practitioner fundamentals module",
    description: "Get through the fundamentals module so the exam stays comfortably on pace for Aug 17.",
    isoWeek: thisWeek,
    areaIds: [AREA_IDS.certifications, AREA_IDS.awsSbg, AREA_IDS.career],
    orderIndex: 0,
  }),
  outcome({
    id: "week-outcome-aurora-vertical-slice",
    monthlyObjectiveId: MONTHLY_OBJECTIVE_IDS.octoberConsolidate,
    goalId: GOAL_IDS.personalApp,
    title: "Aurora: first working vertical slice",
    description: "Goal → month → week → task → calendar → complete → progress, working end to end.",
    isoWeek: thisWeek,
    areaIds: [AREA_IDS.personalApp],
    orderIndex: 1,
  }),
  outcome({
    id: "week-outcome-personal-reset",
    goalId: GOAL_IDS.personalOrg,
    title: "Personal reset before the internship",
    description: "Tuition, bank card, room, and meal prep sorted before Aug 3.",
    isoWeek: thisWeek,
    areaIds: [AREA_IDS.personalAdmin, AREA_IDS.homeOrg, AREA_IDS.mealPlanning],
    orderIndex: 2,
  }),
];

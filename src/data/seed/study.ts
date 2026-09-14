import type { StudyModule, StudyPlan, StudySession } from "@/types/entities";
import { AREA_IDS, STUDY_PLAN_IDS } from "@/data/seed/ids";
import { toISODate, weekDays } from "@/utils/dates";
import { nowISO } from "@/utils/id";
import { addDays } from "date-fns";

const ts = nowISO();
const monday = weekDays()[0]!;

export const seedStudyPlans: StudyPlan[] = [
  {
    id: STUDY_PLAN_IDS.awsAiPractitioner,
    name: "AWS Certified AI Practitioner",
    provider: "AWS Skill Builder",
    examDate: "2026-08-17",
    startDate: "2026-07-01",
    areaIds: [AREA_IDS.certifications, AREA_IDS.awsSbg],
    estimatedHours: 25,
    actualHours: 3,
    status: "active",
    confidenceLevel: 3,
    weakTopics: ["Responsible AI", "Prompt engineering patterns"],
    notes: "Free prep via AWS Skill Builder. Aligns with the SBG role.",
    createdAt: ts,
    updatedAt: ts,
  },
];

export const seedStudyModules: StudyModule[] = [
  {
    id: "study-module-fundamentals",
    studyPlanId: STUDY_PLAN_IDS.awsAiPractitioner,
    title: "AI & ML Fundamentals",
    orderIndex: 0,
    estimatedHours: 6,
    actualHours: 2,
    status: "in_progress",
  },
  {
    id: "study-module-genai",
    studyPlanId: STUDY_PLAN_IDS.awsAiPractitioner,
    title: "Generative AI Fundamentals",
    orderIndex: 1,
    estimatedHours: 6,
    actualHours: 1,
    status: "in_progress",
  },
  {
    id: "study-module-responsible-ai",
    studyPlanId: STUDY_PLAN_IDS.awsAiPractitioner,
    title: "Responsible AI",
    orderIndex: 2,
    estimatedHours: 4,
    actualHours: 0,
    status: "not_started",
  },
  {
    id: "study-module-security",
    studyPlanId: STUDY_PLAN_IDS.awsAiPractitioner,
    title: "Security, Compliance & Governance for AI",
    orderIndex: 3,
    estimatedHours: 5,
    actualHours: 0,
    status: "not_started",
  },
  {
    id: "study-module-practice-exams",
    studyPlanId: STUDY_PLAN_IDS.awsAiPractitioner,
    title: "Practice exams & review",
    orderIndex: 4,
    estimatedHours: 4,
    actualHours: 0,
    status: "not_started",
  },
];

export const seedStudySessions: StudySession[] = [
  {
    id: "study-session-1",
    studyPlanId: STUDY_PLAN_IDS.awsAiPractitioner,
    studyModuleId: "study-module-fundamentals",
    date: toISODate(addDays(monday, -7)),
    plannedMinutes: 90,
    actualMinutes: 80,
    topic: "Intro to AI/ML concepts",
    activityType: "video",
    focusLevel: 4,
    outcome: "Good grasp of the basics; a few unfamiliar terms.",
    difficulties: "Difference between supervised and self-supervised learning.",
    nextStep: "Review the AWS AI/ML services overview.",
    createdAt: ts,
  },
  {
    id: "study-session-2",
    studyPlanId: STUDY_PLAN_IDS.awsAiPractitioner,
    studyModuleId: "study-module-fundamentals",
    date: toISODate(addDays(monday, -4)),
    plannedMinutes: 60,
    actualMinutes: 60,
    topic: "AWS AI/ML services overview",
    activityType: "reading",
    focusLevel: 3,
    outcome: "Covered Bedrock, SageMaker, Comprehend at a high level.",
    difficulties: "",
    nextStep: "Start Generative AI fundamentals module.",
    createdAt: ts,
  },
  {
    id: "study-session-3",
    studyPlanId: STUDY_PLAN_IDS.awsAiPractitioner,
    studyModuleId: "study-module-genai",
    date: toISODate(addDays(monday, -2)),
    plannedMinutes: 60,
    actualMinutes: 45,
    topic: "Generative AI fundamentals",
    activityType: "video",
    focusLevel: 3,
    outcome: "Got through foundation model basics.",
    difficulties: "Ran short on time.",
    nextStep: "Finish the generative AI module this week.",
    createdAt: ts,
  },
];

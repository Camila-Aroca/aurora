import type { AuroraDatabase } from "@/data/persistence/Database";
import { seedAreas } from "@/data/seed/areas";
import type { Task } from "@/types/entities";
import { seedGoals, seedMonthlyObjectives, seedProjects } from "@/data/seed/goals";
import { seedWeeklyOutcomes } from "@/data/seed/weeklyOutcomes";
import { seedTasks } from "@/data/seed/tasks";
import { seedStudyModules, seedStudyPlans, seedStudySessions } from "@/data/seed/study";
import { seedReminders } from "@/data/seed/reminders";
import { seedHabitEntries, seedHabits } from "@/data/seed/habits";
import { seedCalendarBlocks, seedExternalEvents } from "@/data/seed/calendar";
import { seedBraindumpItems } from "@/data/seed/braindump";
import {
  applyNeedsReviewToGoals,
  applyNeedsReviewToMonthlyObjectives,
  applyNeedsReviewToTasks,
} from "@/data/seed/needsReview";
import { AREA_IDS, GOAL_IDS, MONTHLY_OBJECTIVE_IDS, PROJECT_IDS } from "@/data/seed/ids";
import { nowISO } from "@/utils/id";
import { importCurrentWeekPlanIfNeeded } from "@/services/currentWeekImport";

const SEED_FLAG_KEY = "seed.initialized";
const PERSONAL_TASKS_2026_08_FLAG_KEY = "oneOff.personalTasks.2026-08-01-and-2026-08-02";

export async function runSeedIfNeeded(db: AuroraDatabase): Promise<boolean> {
  const alreadySeeded = await db.settings.getValue<boolean>(SEED_FLAG_KEY);
  if (alreadySeeded) {
    await addRequestedPersonalTasksIfNeeded(db);
    await importCurrentWeekPlanIfNeeded();
    return false;
  }

  await Promise.all([
    db.areas.bulkPut(seedAreas),
    db.goals.bulkPut(applyNeedsReviewToGoals(seedGoals)),
    db.monthlyObjectives.bulkPut(applyNeedsReviewToMonthlyObjectives(seedMonthlyObjectives)),
    db.projects.bulkPut(seedProjects),
    db.weeklyOutcomes.bulkPut(seedWeeklyOutcomes),
    db.tasks.bulkPut(applyNeedsReviewToTasks(seedTasks)),
    db.studyPlans.bulkPut(seedStudyPlans),
    db.studyModules.bulkPut(seedStudyModules),
    db.studySessions.bulkPut(seedStudySessions),
    db.reminders.bulkPut(seedReminders),
    db.habits.bulkPut(seedHabits),
    db.habitEntries.bulkPut(seedHabitEntries),
    db.calendarBlocks.bulkPut(seedCalendarBlocks),
    db.externalEvents.bulkPut(seedExternalEvents),
    db.braindumpItems.bulkPut(seedBraindumpItems),
  ]);

  await db.settings.setValue(SEED_FLAG_KEY, true);
  await addRequestedPersonalTasksIfNeeded(db);
  await importCurrentWeekPlanIfNeeded();
  return true;
}

function personalTask(partial: Partial<Task> & Pick<Task, "id" | "title" | "areaIds" | "date">): Task {
  const ts = nowISO();
  return {
    description: "",
    status: "not_started",
    priority: "medium",
    manualPriorityPin: false,
    effort: "m",
    energy: "medium",
    dependencies: [],
    createdAt: ts,
    updatedAt: ts,
    postponedCount: 0,
    postponeReasons: [],
    notes: "",
    ...partial,
  };
}

async function addRequestedPersonalTasksIfNeeded(db: AuroraDatabase): Promise<void> {
  const alreadyAdded = await db.settings.getValue<boolean>(PERSONAL_TASKS_2026_08_FLAG_KEY);
  if (alreadyAdded) return;

  const tasks: Task[] = [
    personalTask({
      id: "oneoff-2026-08-01-ai-practitioner-study-0800",
      title: "Study for AWS AI Practitioner",
      areaIds: [AREA_IDS.certifications],
      goalId: GOAL_IDS.awsAiPractitioner,
      monthlyObjectiveId: MONTHLY_OBJECTIVE_IDS.augustAiPractitioner,
      projectId: PROJECT_IDS.awsAiPractitionerCert,
      date: "2026-08-01",
      startTime: "08:00",
      endTime: "11:00",
      estimatedMinutes: 180,
      priority: "high",
      effort: "l",
      energy: "high",
    }),
    personalTask({
      id: "oneoff-2026-08-01-meal-prep-1100",
      title: "Meal prep",
      areaIds: [AREA_IDS.mealPlanning],
      goalId: GOAL_IDS.mealPlanning,
      date: "2026-08-01",
      startTime: "11:00",
      endTime: "13:00",
      estimatedMinutes: 120,
      priority: "medium",
      effort: "m",
      energy: "medium",
    }),
    personalTask({
      id: "oneoff-2026-08-01-leave-home-boyfriend-1300",
      title: "Leave home to meet my boyfriend",
      areaIds: [AREA_IDS.homeOrg],
      date: "2026-08-01",
      startTime: "13:00",
      endTime: "13:30",
      estimatedMinutes: 30,
      priority: "medium",
      effort: "xs",
      energy: "medium",
    }),
    personalTask({
      id: "oneoff-2026-08-02-ai-practitioner-study-1500",
      title: "Study for AWS AI Practitioner",
      areaIds: [AREA_IDS.certifications],
      goalId: GOAL_IDS.awsAiPractitioner,
      monthlyObjectiveId: MONTHLY_OBJECTIVE_IDS.augustAiPractitioner,
      projectId: PROJECT_IDS.awsAiPractitionerCert,
      date: "2026-08-02",
      startTime: "15:00",
      endTime: "18:00",
      estimatedMinutes: 180,
      priority: "high",
      effort: "l",
      energy: "high",
    }),
    personalTask({
      id: "oneoff-2026-08-02-week-organizing-1800",
      title: "Weekly organizing",
      areaIds: [AREA_IDS.personalAdmin, AREA_IDS.homeOrg],
      goalId: GOAL_IDS.personalOrg,
      date: "2026-08-02",
      startTime: "18:00",
      endTime: "20:00",
      estimatedMinutes: 120,
      priority: "medium",
      effort: "m",
      energy: "medium",
    }),
  ];

  await db.tasks.bulkPut(tasks);
  await db.settings.setValue(PERSONAL_TASKS_2026_08_FLAG_KEY, true);
}

export async function resetAndReseed(db: AuroraDatabase): Promise<void> {
  await Promise.all([
    db.areas.clear(),
    db.goals.clear(),
    db.monthlyObjectives.clear(),
    db.projects.clear(),
    db.weeklyOutcomes.clear(),
    db.tasks.clear(),
    db.studyPlans.clear(),
    db.studyModules.clear(),
    db.studySessions.clear(),
    db.reminders.clear(),
    db.habits.clear(),
    db.habitEntries.clear(),
    db.calendarBlocks.clear(),
    db.externalEvents.clear(),
    db.braindumpItems.clear(),
    db.reviews.clear(),
    db.pomodoroSessions.clear(),
    db.savedInspirations.clear(),
    db.resources.clear(),
  ]);
  await db.settings.setValue(SEED_FLAG_KEY, false);
  await runSeedIfNeeded(db);
}

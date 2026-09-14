import {
  areaRepository,
  braindumpRepository,
  calendarBlockRepository,
  externalEventRepository,
  goalRepository,
  habitEntryRepository,
  habitRepository,
  monthlyObjectiveRepository,
  pomodoroRepository,
  projectRepository,
  reminderRepository,
  reviewRepository,
  studyModuleRepository,
  studyPlanRepository,
  studySessionRepository,
  taskRepository,
  weeklyOutcomeRepository,
} from "@/data/repositories";
import { createEntityHooks } from "@/hooks/createEntityHooks";

export const areaHooks = createEntityHooks("areas", areaRepository);
export const goalHooks = createEntityHooks("goals", goalRepository);
export const monthlyObjectiveHooks = createEntityHooks(
  "monthlyObjectives",
  monthlyObjectiveRepository,
);
export const weeklyOutcomeHooks = createEntityHooks("weeklyOutcomes", weeklyOutcomeRepository);
export const projectHooks = createEntityHooks("projects", projectRepository);
export const taskHooks = createEntityHooks("tasks", taskRepository);
export const calendarBlockHooks = createEntityHooks("calendarBlocks", calendarBlockRepository);
export const reminderHooks = createEntityHooks("reminders", reminderRepository);
export const habitHooks = createEntityHooks("habits", habitRepository);
export const habitEntryHooks = createEntityHooks("habitEntries", habitEntryRepository);
export const studyPlanHooks = createEntityHooks("studyPlans", studyPlanRepository);
export const studyModuleHooks = createEntityHooks("studyModules", studyModuleRepository);
export const studySessionHooks = createEntityHooks("studySessions", studySessionRepository);
export const braindumpHooks = createEntityHooks("braindumpItems", braindumpRepository);
export const reviewHooks = createEntityHooks("reviews", reviewRepository);
export const pomodoroHooks = createEntityHooks("pomodoroSessions", pomodoroRepository);
export const externalEventHooks = createEntityHooks("externalEvents", externalEventRepository);

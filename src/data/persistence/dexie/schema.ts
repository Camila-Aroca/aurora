import Dexie, { type Table } from "dexie";
import type {
  Area,
  AppSetting,
  BraindumpItem,
  CalendarBlock,
  ExternalEvent,
  Goal,
  Habit,
  HabitEntry,
  MonthlyObjective,
  PomodoroSession,
  Project,
  Reminder,
  Review,
  SavedInspiration,
  StudyModule,
  StudyPlan,
  StudySession,
  Task,
  AttachmentOrResource,
  WeeklyOutcome,
} from "@/types/entities";

export const AURORA_SCHEMA_VERSION = 2;

export class AuroraDexie extends Dexie {
  areas!: Table<Area, string>;
  goals!: Table<Goal, string>;
  monthlyObjectives!: Table<MonthlyObjective, string>;
  weeklyOutcomes!: Table<WeeklyOutcome, string>;
  projects!: Table<Project, string>;
  tasks!: Table<Task, string>;
  calendarBlocks!: Table<CalendarBlock, string>;
  reminders!: Table<Reminder, string>;
  habits!: Table<Habit, string>;
  habitEntries!: Table<HabitEntry, string>;
  studyPlans!: Table<StudyPlan, string>;
  studyModules!: Table<StudyModule, string>;
  studySessions!: Table<StudySession, string>;
  braindumpItems!: Table<BraindumpItem, string>;
  reviews!: Table<Review, string>;
  pomodoroSessions!: Table<PomodoroSession, string>;
  savedInspirations!: Table<SavedInspiration, string>;
  externalEvents!: Table<ExternalEvent, string>;
  resources!: Table<AttachmentOrResource, string>;
  settings!: Table<AppSetting, string>;

  constructor(name = "aurora") {
    super(name);

    // v1 schema. Future field/table additions must add a new version block
    // (db.version(2).stores({...}).upgrade(...)) rather than editing this
    // one in place — this mirrors how a SQL migration folder would grow.
    this.version(1).stores({
      areas: "id, status, orderIndex",
      goals: "id, status, horizon, *areaIds",
      monthlyObjectives: "id, goalId, month, *areaIds",
      weeklyOutcomes: "id, monthlyObjectiveId, goalId, projectId, isoWeek, *areaIds",
      projects: "id, goalId, status, *areaIds",
      tasks:
        "id, status, date, deadline, goalId, monthlyObjectiveId, weeklyOutcomeId, projectId, parentTaskId, *areaIds",
      calendarBlocks: "id, date, taskId, type, *areaIds",
      reminders: "id, enabled, areaId",
      habits: "id, status, areaId",
      habitEntries: "id, habitId, date",
      studyPlans: "id, status, *areaIds",
      studyModules: "id, studyPlanId, orderIndex",
      studySessions: "id, studyPlanId, studyModuleId, date",
      braindumpItems: "id, status, capturedAt",
      reviews: "id, type, periodKey",
      pomodoroSessions: "id, taskId, status, startedAt",
      savedInspirations: "id, status, savedAt",
      externalEvents: "id, date, source",
      resources: "id, ownerType, ownerId",
      settings: "key",
    });

    this.version(2)
      .stores({
        areas: "id, status, orderIndex",
        goals: "id, status, horizon, *areaIds",
        monthlyObjectives: "id, goalId, month, *areaIds",
        weeklyOutcomes: "id, monthlyObjectiveId, goalId, projectId, isoWeek, *areaIds",
        projects: "id, goalId, status, *areaIds",
        tasks:
          "id, status, date, deadline, goalId, monthlyObjectiveId, weeklyOutcomeId, projectId, parentTaskId, *areaIds",
        calendarBlocks: "id, date, taskId, type, *areaIds",
        reminders: "id, enabled, areaId",
        habits: "id, status, areaId",
        habitEntries: "id, habitId, date",
        studyPlans: "id, status, *areaIds",
        studyModules: "id, studyPlanId, orderIndex",
        studySessions: "id, studyPlanId, studyModuleId, date",
        braindumpItems: "id, status, capturedAt, lastAnalyzedAt",
        reviews: "id, type, periodKey",
        pomodoroSessions: "id, taskId, status, startedAt",
        savedInspirations: "id, status, savedAt",
        externalEvents: "id, date, source",
        resources: "id, ownerType, ownerId",
        settings: "key",
      })
      .upgrade(async (tx) => {
        const now = new Date().toISOString();
        await tx.table("braindumpItems").toCollection().modify((item) => {
          item.createdAt = item.createdAt ?? item.capturedAt ?? now;
          item.updatedAt = item.updatedAt ?? item.capturedAt ?? now;
          item.generatedTaskIds = item.generatedTaskIds ?? [];
          item.generatedProjectIds = item.generatedProjectIds ?? [];
          item.generatedAreaIds = item.generatedAreaIds ?? [];
        });
      });
  }
}

export const dexieDb = new AuroraDexie();

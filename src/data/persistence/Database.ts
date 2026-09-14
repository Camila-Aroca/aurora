// Storage-agnostic persistence contract. Feature code depends only on this
// interface, never on Dexie/IndexedDB directly, so a future SQLite/Tauri
// implementation can be swapped in without touching UI or service code.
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

export interface EntityTable<T> {
  getAll(): Promise<T[]>;
  getById(id: string): Promise<T | undefined>;
  put(item: T): Promise<void>;
  bulkPut(items: T[]): Promise<void>;
  delete(id: string): Promise<void>;
  clear(): Promise<void>;
}

export interface SettingsTable extends EntityTable<AppSetting> {
  getValue<T>(key: string): Promise<T | undefined>;
  setValue(key: string, value: unknown): Promise<void>;
}

export interface AuroraDatabase {
  areas: EntityTable<Area>;
  goals: EntityTable<Goal>;
  monthlyObjectives: EntityTable<MonthlyObjective>;
  weeklyOutcomes: EntityTable<WeeklyOutcome>;
  projects: EntityTable<Project>;
  tasks: EntityTable<Task>;
  calendarBlocks: EntityTable<CalendarBlock>;
  reminders: EntityTable<Reminder>;
  habits: EntityTable<Habit>;
  habitEntries: EntityTable<HabitEntry>;
  studyPlans: EntityTable<StudyPlan>;
  studyModules: EntityTable<StudyModule>;
  studySessions: EntityTable<StudySession>;
  braindumpItems: EntityTable<BraindumpItem>;
  reviews: EntityTable<Review>;
  pomodoroSessions: EntityTable<PomodoroSession>;
  savedInspirations: EntityTable<SavedInspiration>;
  externalEvents: EntityTable<ExternalEvent>;
  resources: EntityTable<AttachmentOrResource>;
  settings: SettingsTable;
}

export const AURORA_TABLE_NAMES = [
  "areas",
  "goals",
  "monthlyObjectives",
  "weeklyOutcomes",
  "projects",
  "tasks",
  "calendarBlocks",
  "reminders",
  "habits",
  "habitEntries",
  "studyPlans",
  "studyModules",
  "studySessions",
  "braindumpItems",
  "reviews",
  "pomodoroSessions",
  "savedInspirations",
  "externalEvents",
  "resources",
  "settings",
] as const satisfies readonly (keyof AuroraDatabase)[];

export type AuroraTableName = (typeof AURORA_TABLE_NAMES)[number];

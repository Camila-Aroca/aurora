// Core domain types for Aurora. See docs/DATA_MODEL.md for the full reference.

export type ISODate = string; // YYYY-MM-DD
export type ISODateTime = string; // full ISO 8601
export type ISOWeek = string; // YYYY-Www
export type YearMonth = string; // YYYY-MM
export type TimeOfDay = string; // HH:mm

export type AreaColorToken =
  | "dusty-rose"
  | "soft-rose"
  | "sage"
  | "pale-sage"
  | "lavender"
  | "pale-lavender"
  | "gold"
  | "plum-grey";

export interface Area {
  id: string;
  name: string;
  icon: string; // lucide-react icon name
  color: AreaColorToken;
  description: string;
  orderIndex: number;
  isPrivate: boolean;
  status: "active" | "archived";
  relatedGoalIds: string[];
  notes: string;
  createdAt: ISODateTime;
  updatedAt: ISODateTime;
  archivedAt?: ISODateTime;
}

export interface Milestone {
  id: string;
  title: string;
  targetDate?: ISODate;
  done: boolean;
  doneAt?: ISODateTime;
}

export type GoalStatus =
  | "not_started"
  | "active"
  | "on_hold"
  | "achieved"
  | "needs_review"
  | "dropped";

export type ProgressMode =
  | "tasks"
  | "milestones"
  | "manual_percent"
  | "hours"
  | "units"
  | "custom_metric";

export interface Goal {
  id: string;
  title: string;
  description: string;
  why: string;
  areaIds: string[];
  startDate: ISODate;
  targetDate?: ISODate;
  status: GoalStatus;
  strategicPriority: "high" | "medium" | "low";
  horizon: "ongoing" | "dated";
  progressMode: ProgressMode;
  manualProgressPercent?: number;
  targetUnits?: number;
  currentUnits?: number;
  unitLabel?: string;
  successMetric: string;
  milestones: Milestone[];
  risks: string;
  notes: string;
  createdAt: ISODateTime;
  updatedAt: ISODateTime;
}

export type ObjectiveStatus = "not_started" | "active" | "done" | "needs_review";

export interface MonthlyObjective {
  id: string;
  goalId: string;
  title: string;
  description: string;
  month: YearMonth;
  areaIds: string[];
  status: ObjectiveStatus;
  progressMode: ProgressMode;
  manualProgressPercent?: number;
  createdAt: ISODateTime;
  updatedAt: ISODateTime;
}

export type WeeklyOutcomeStatus = "planned" | "on_track" | "at_risk" | "done" | "needs_review";

export interface WeeklyOutcome {
  id: string;
  monthlyObjectiveId?: string;
  goalId?: string;
  projectId?: string;
  title: string;
  description: string;
  isoWeek: ISOWeek;
  areaIds: string[];
  status: WeeklyOutcomeStatus;
  orderIndex: number;
  createdAt: ISODateTime;
  updatedAt: ISODateTime;
}

export type ProjectStatus = "backlog" | "active" | "paused" | "done" | "archived";

export interface Project {
  id: string;
  name: string;
  description: string;
  goalId?: string;
  areaIds: string[];
  status: ProjectStatus;
  startDate?: ISODate;
  targetDate?: ISODate;
  notes: string;
  createdAt: ISODateTime;
  updatedAt: ISODateTime;
}

export type TaskStatus = "not_started" | "in_progress" | "blocked" | "done" | "needs_review";
export type TaskPriority = "low" | "medium" | "high" | "critical";
export type TaskEffort = "xs" | "s" | "m" | "l" | "xl";
export type TaskEnergy = "low" | "medium" | "high";

export interface RecurrenceRule {
  freq: "daily" | "weekly" | "monthly";
  interval: number;
  byWeekday?: number[]; // 0=Sun..6=Sat
  until?: ISODate;
}

export interface Task {
  id: string;
  title: string;
  description: string;
  status: TaskStatus;
  priority: TaskPriority;
  manualPriorityPin: boolean;
  effort: TaskEffort;
  energy: TaskEnergy;
  estimatedMinutes?: number;
  actualMinutes?: number;
  date?: ISODate;
  startTime?: TimeOfDay;
  endTime?: TimeOfDay;
  deadline?: ISODate;
  goalId?: string;
  monthlyObjectiveId?: string;
  weeklyOutcomeId?: string;
  projectId?: string;
  areaIds: string[];
  parentTaskId?: string;
  dependencies: string[];
  recurrence?: RecurrenceRule;
  createdAt: ISODateTime;
  updatedAt: ISODateTime;
  completedAt?: ISODateTime;
  postponedCount: number;
  postponeReasons: string[];
  notes: string;
}

export type CalendarBlockType =
  | "task"
  | "focus"
  | "study"
  | "workout"
  | "event"
  | "personal";

export interface CalendarBlock {
  id: string;
  title: string;
  type: CalendarBlockType;
  date: ISODate;
  startTime: TimeOfDay;
  endTime: TimeOfDay;
  taskId?: string;
  studySessionId?: string;
  areaIds: string[];
  color?: AreaColorToken;
  isAllDay: boolean;
  notes: string;
  createdAt: ISODateTime;
  updatedAt: ISODateTime;
}

export type ReminderType =
  | "checklist"
  | "timed_alert"
  | "soft"
  | "important"
  | "deadline"
  | "followup"
  | "closing_ritual";

export interface Reminder {
  id: string;
  label: string;
  type: ReminderType;
  frequency: "daily" | "weekdays" | "weekly" | "custom";
  byWeekday?: number[];
  time?: TimeOfDay;
  areaId?: string;
  insistence: "low" | "medium" | "high";
  enabled: boolean;
  lastCompletedAt?: ISODateTime;
  snoozedUntil?: ISODateTime;
  createdAt: ISODateTime;
  updatedAt: ISODateTime;
}

export interface Habit {
  id: string;
  name: string;
  areaId?: string;
  type: "binary" | "quantity";
  targetPerWeek?: number;
  unitLabel?: string;
  isPrivate: boolean;
  status: "active" | "archived";
  createdAt: ISODateTime;
  updatedAt: ISODateTime;
}

export interface HabitEntry {
  id: string;
  habitId: string;
  date: ISODate;
  done: boolean;
  quantity?: number;
  note?: string;
  createdAt: ISODateTime;
}

export type StudyPlanStatus = "not_started" | "active" | "done" | "needs_review";

export interface StudyPlan {
  id: string;
  name: string;
  provider: string;
  examDate?: ISODate;
  startDate: ISODate;
  areaIds: string[];
  estimatedHours: number;
  actualHours: number;
  status: StudyPlanStatus;
  confidenceLevel: 1 | 2 | 3 | 4 | 5;
  weakTopics: string[];
  notes: string;
  createdAt: ISODateTime;
  updatedAt: ISODateTime;
}

export interface StudyModule {
  id: string;
  studyPlanId: string;
  title: string;
  orderIndex: number;
  estimatedHours: number;
  actualHours: number;
  status: "not_started" | "in_progress" | "done";
}

export type StudyActivityType = "reading" | "practice" | "video" | "quiz" | "review";

export interface StudySession {
  id: string;
  studyPlanId: string;
  studyModuleId?: string;
  date: ISODate;
  plannedMinutes: number;
  actualMinutes: number;
  topic: string;
  activityType: StudyActivityType;
  focusLevel: 1 | 2 | 3 | 4 | 5;
  outcome: string;
  quizScore?: number;
  difficulties: string;
  nextStep: string;
  createdAt: ISODateTime;
}

export type BraindumpStatus = "inbox" | "processed" | "archived" | "discarded";
export type BraindumpConvertedType =
  | "task"
  | "project"
  | "goal"
  | "note"
  | "content_idea"
  | "resource"
  | "reminder"
  | "event";

export interface ClassificationSuggestion {
  areaIds: string[];
  itemType: BraindumpConvertedType;
  priority?: TaskPriority;
  projectId?: string;
  goalId?: string;
  date?: ISODate;
  reasons: string[];
}

export interface BraindumpItem {
  id: string;
  text: string;
  capturedAt: ISODateTime;
  createdAt?: ISODateTime;
  updatedAt?: ISODateTime;
  source: "quick_capture" | "manual" | "import";
  status: BraindumpStatus;
  convertedToType?: BraindumpConvertedType;
  convertedToId?: string;
  suggestion?: ClassificationSuggestion;
  generatedTaskIds?: string[];
  generatedProjectIds?: string[];
  generatedAreaIds?: string[];
  lastAnalyzedAt?: ISODateTime;
  planningInput?: unknown;
  planningProposal?: unknown;
}

export type ReviewType = "daily" | "weekly" | "monthly" | "annual";

export interface Review {
  id: string;
  type: ReviewType;
  periodKey: string;
  wentWell: string;
  notWell: string;
  blockers: string;
  adjustments: string;
  nextPriorities: string;
  createdAt: ISODateTime;
  updatedAt: ISODateTime;
}

export type PomodoroStatus = "running" | "paused" | "completed" | "abandoned";

export interface PomodoroSession {
  id: string;
  taskId?: string;
  plannedMinutes: number;
  startedAt: ISODateTime;
  endedAt?: ISODateTime;
  status: PomodoroStatus;
  interruptions: number;
  notes: string;
  createdAt: ISODateTime;
}

export interface SavedInspiration {
  id: string;
  platform: string;
  url: string;
  title?: string;
  imageUrl?: string;
  description?: string;
  savedAt: ISODateTime;
  tags: string[];
  suggestedAreaId?: string;
  suggestedProjectId?: string;
  status: "inbox" | "processed" | "used" | "archived";
}

export interface ExternalEvent {
  id: string;
  title: string;
  source: "manual" | "google_calendar";
  externalId?: string;
  date: ISODate;
  startTime?: TimeOfDay;
  endTime?: TimeOfDay;
  isAllDay: boolean;
  location?: string;
  notes: string;
  createdAt: ISODateTime;
  updatedAt: ISODateTime;
}

export interface AttachmentOrResource {
  id: string;
  title: string;
  url?: string;
  filePath?: string;
  type: "link" | "file" | "note";
  ownerType: "area" | "project" | "goal" | "studyPlan";
  ownerId: string;
  createdAt: ISODateTime;
}

export interface AppSetting {
  key: string;
  value: unknown;
  updatedAt: ISODateTime;
}

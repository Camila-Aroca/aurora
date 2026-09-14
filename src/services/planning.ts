import { addDays, differenceInCalendarDays, parseISO } from "date-fns";
import type {
  Area,
  CalendarBlock,
  ISODate,
  Project,
  Task,
  TaskEffort,
  TaskEnergy,
  TaskPriority,
  TimeOfDay,
} from "@/types/entities";
import type { Repository } from "@/data/repositories/createRepository";
import { createId, nowISO } from "@/utils/id";
import { toISODate, todayISO } from "@/utils/dates";
import { DEFAULT_DAILY_CAPACITY_MINUTES } from "@/services/capacity";

export interface PlanningInputTask {
  title: string;
  description?: string;
  notes?: string;
  areaName?: string;
  projectName?: string;
  goalId?: string;
  monthlyObjectiveId?: string;
  weeklyOutcomeId?: string;
  deadline?: ISODate;
  preferredDate?: ISODate;
  preferredStartTime?: TimeOfDay;
  priority?: TaskPriority;
  effort?: TaskEffort;
  energy?: TaskEnergy;
  estimatedMinutes?: number;
  dependencies?: string[];
  recurrence?: Task["recurrence"];
  schedule?: boolean;
}

export interface PlanningInputFixedCommitment {
  title: string;
  date: ISODate;
  startTime: TimeOfDay;
  endTime: TimeOfDay;
  areaName?: string;
  notes?: string;
}

export interface PlanningInputProject {
  name: string;
  description?: string;
  areaName?: string;
  status?: Project["status"];
  targetDate?: ISODate;
  notes?: string;
}

export interface PlanningInput {
  rawText: string;
  tasks: PlanningInputTask[];
  meetings?: PlanningInputFixedCommitment[];
  fixedCommitments?: PlanningInputFixedCommitment[];
  projects?: PlanningInputProject[];
  lifeAreas?: string[];
  goals?: string[];
  deadlines?: ISODate[];
  preferredDates?: ISODate[];
  preferredTimes?: TimeOfDay[];
  unavailablePeriods?: PlanningInputFixedCommitment[];
  workingHours?: Record<ISODate, { startTime: TimeOfDay; endTime: TimeOfDay }[]>;
  desiredStudyWorkBlocks?: PlanningInputTask[];
  priority?: TaskPriority;
  estimatedEffort?: TaskEffort;
  energyRequirement?: TaskEnergy;
  dependencies?: string[];
  notes?: string;
  recurrence?: Task["recurrence"];
}

export interface PlanningProposalTask {
  id: string;
  title: string;
  description: string;
  notes: string;
  status: Task["status"];
  priority: TaskPriority;
  effort: TaskEffort;
  energy: TaskEnergy;
  estimatedMinutes?: number;
  date?: ISODate;
  startTime?: TimeOfDay;
  endTime?: TimeOfDay;
  deadline?: ISODate;
  areaIds: string[];
  areaName?: string;
  projectId?: string;
  projectName?: string;
  goalId?: string;
  monthlyObjectiveId?: string;
  weeklyOutcomeId?: string;
  dependencies: string[];
  recurrence?: Task["recurrence"];
  schedule: boolean;
  explanation: string;
}

export interface PlanningProposal {
  id: string;
  rawText: string;
  createdAt: string;
  tasksToCreate: PlanningProposalTask[];
  projectsToCreate: Project[];
  areasToCreate: Area[];
  calendarBlocksToCreate: CalendarBlock[];
  warnings: string[];
  unscheduledCount: number;
}

export interface PlanningContext {
  areas: Area[];
  projects: Project[];
  tasks: Task[];
  calendarBlocks?: CalendarBlock[];
  now?: Date;
}

const effortMinutes: Record<TaskEffort, number> = { xs: 15, s: 30, m: 60, l: 120, xl: 180 };
const priorityScore: Record<TaskPriority, number> = { critical: 4, high: 3, medium: 2, low: 1 };
const colors: Area["color"][] = ["dusty-rose", "sage", "lavender", "gold", "pale-sage", "soft-rose"];

function minutes(time: TimeOfDay): number {
  const [h, m] = time.split(":").map(Number);
  return (h ?? 0) * 60 + (m ?? 0);
}

function time(mins: number): TimeOfDay {
  return `${String(Math.floor(mins / 60)).padStart(2, "0")}:${String(mins % 60).padStart(2, "0")}`;
}

function overlaps(aStart: TimeOfDay, aEnd: TimeOfDay, bStart: TimeOfDay, bEnd: TimeOfDay): boolean {
  return minutes(aStart) < minutes(bEnd) && minutes(aEnd) > minutes(bStart);
}

function sameName(a: string, b: string): boolean {
  return a.trim().toLowerCase() === b.trim().toLowerCase();
}

function areaIdFor(name: string | undefined, areas: Area[], created: Area[]): string[] {
  if (!name) return [];
  const found = [...areas, ...created].find((area) => sameName(area.name, name));
  return found ? [found.id] : [];
}

function makeArea(name: string, index: number): Area {
  const ts = nowISO();
  return {
    id: createId(),
    name,
    icon: "Sparkles",
    color: colors[index % colors.length]!,
    description: "",
    orderIndex: 100 + index,
    isPrivate: false,
    status: "active",
    relatedGoalIds: [],
    notes: "",
    createdAt: ts,
    updatedAt: ts,
  };
}

function sortedInputTasks(tasks: PlanningInputTask[], today: ISODate): PlanningInputTask[] {
  return [...tasks].sort((a, b) => {
    const deadlineA = a.deadline ? differenceInCalendarDays(parseISO(a.deadline), parseISO(today)) : 999;
    const deadlineB = b.deadline ? differenceInCalendarDays(parseISO(b.deadline), parseISO(today)) : 999;
    return (
      priorityScore[b.priority ?? "medium"] - priorityScore[a.priority ?? "medium"] ||
      deadlineA - deadlineB ||
      (b.estimatedMinutes ?? effortMinutes[b.effort ?? "m"]) - (a.estimatedMinutes ?? effortMinutes[a.effort ?? "m"])
    );
  });
}

export class PlanningEngine {
  createProposal(input: PlanningInput, context: PlanningContext): PlanningProposal {
    const ts = nowISO();
    const today = toISODate(context.now ?? new Date());
    const allCommitments = [
      ...(input.fixedCommitments ?? []),
      ...(input.meetings ?? []),
      ...(input.unavailablePeriods ?? []),
      ...context.tasks
        .filter((task) => task.date && task.startTime)
        .map((task) => ({
          title: task.title,
          date: task.date!,
          startTime: task.startTime!,
          endTime: task.endTime ?? time(minutes(task.startTime!) + (task.estimatedMinutes ?? 30)),
        })),
      ...(context.calendarBlocks ?? []),
    ];

    const neededAreaNames = new Set<string>();
    for (const name of input.lifeAreas ?? []) neededAreaNames.add(name);
    for (const task of input.tasks) if (task.areaName) neededAreaNames.add(task.areaName);
    for (const project of input.projects ?? []) if (project.areaName) neededAreaNames.add(project.areaName);
    for (const commitment of allCommitments) {
      const areaName = "areaName" in commitment && typeof commitment.areaName === "string" ? commitment.areaName : undefined;
      if (areaName) neededAreaNames.add(areaName);
    }

    const areasToCreate = [...neededAreaNames]
      .filter((name) => !context.areas.some((area) => sameName(area.name, name)))
      .map((name, index) => makeArea(name, index));

    const projectsToCreate: Project[] = [];
    for (const projectInput of input.projects ?? []) {
      const existing = context.projects.find((project) => sameName(project.name, projectInput.name));
      if (existing) continue;
      projectsToCreate.push({
        id: createId(),
        name: projectInput.name,
        description: projectInput.description ?? "",
        areaIds: areaIdFor(projectInput.areaName, context.areas, areasToCreate),
        status: projectInput.status ?? "active",
        targetDate: projectInput.targetDate,
        notes: projectInput.notes ?? "",
        createdAt: ts,
        updatedAt: ts,
      });
    }

    const warnings: string[] = [];
    const dayLoad = new Map<ISODate, number>();
    const occupied = new Map<ISODate, { startTime: TimeOfDay; endTime: TimeOfDay }[]>();
    for (const commitment of allCommitments) {
      const entries = occupied.get(commitment.date) ?? [];
      entries.push({ startTime: commitment.startTime, endTime: commitment.endTime });
      occupied.set(commitment.date, entries);
      dayLoad.set(commitment.date, (dayLoad.get(commitment.date) ?? 0) + (minutes(commitment.endTime) - minutes(commitment.startTime)));
    }

    const tasksToCreate: PlanningProposalTask[] = [];
    for (const taskInput of sortedInputTasks(input.tasks, today)) {
      const estimatedMinutes = taskInput.estimatedMinutes ?? effortMinutes[taskInput.effort ?? "m"];
      const schedule = taskInput.schedule !== false;
      let date = schedule ? taskInput.preferredDate : undefined;
      let startTime = schedule ? taskInput.preferredStartTime : undefined;
      let endTime: TimeOfDay | undefined;
      let explanation = "Left in backlog for review.";

      if (schedule) {
        const latest = taskInput.deadline ?? toISODate(addDays(parseISO(today), 14));
        const candidates: ISODate[] = [];
        if (date) candidates.push(date);
        for (let d = parseISO(today); toISODate(d) <= latest; d = addDays(d, 1)) {
          const iso = toISODate(d);
          if (!candidates.includes(iso)) candidates.push(iso);
        }

        let placed = false;
        for (const candidate of candidates) {
          const windows = input.workingHours?.[candidate] ?? [{ startTime: "09:00", endTime: "21:00" }];
          const existing = occupied.get(candidate) ?? [];
          for (const window of windows) {
            for (let cursor = minutes(window.startTime); cursor + estimatedMinutes <= minutes(window.endTime); cursor += 30) {
              const candidateStart = time(cursor);
              const candidateEnd = time(cursor + estimatedMinutes);
              const collides = existing.some((slot) => overlaps(candidateStart, candidateEnd, slot.startTime, slot.endTime));
              const load = (dayLoad.get(candidate) ?? 0) + estimatedMinutes;
              const capacity = DEFAULT_DAILY_CAPACITY_MINUTES + 180;
              if (!collides && load <= capacity) {
                date = candidate;
                startTime = candidateStart;
                endTime = candidateEnd;
                existing.push({ startTime, endTime });
                occupied.set(candidate, existing);
                dayLoad.set(candidate, load);
                explanation = taskInput.deadline
                  ? `Scheduled ${candidate} ${startTime} because it fits before the ${taskInput.deadline} deadline without overlapping existing commitments.`
                  : `Scheduled ${candidate} ${startTime} because that slot had available capacity.`;
                placed = true;
                break;
              }
            }
            if (placed) break;
          }
          if (placed) break;
        }
        if (!placed) {
          date = undefined;
          startTime = undefined;
          endTime = undefined;
          warnings.push(`Could not schedule "${taskInput.title}" without exceeding available capacity.`);
        }
      }

      const projectName = taskInput.projectName;
      const project = projectName
        ? context.projects.find((p) => sameName(p.name, projectName)) ??
          projectsToCreate.find((p) => sameName(p.name, projectName))
        : undefined;

      tasksToCreate.push({
        id: createId(),
        title: taskInput.title,
        description: taskInput.description ?? "",
        notes: taskInput.notes ?? "",
        status: "not_started",
        priority: taskInput.priority ?? input.priority ?? "medium",
        effort: taskInput.effort ?? input.estimatedEffort ?? "m",
        energy: taskInput.energy ?? input.energyRequirement ?? "medium",
        estimatedMinutes,
        date,
        startTime,
        endTime,
        deadline: taskInput.deadline,
        areaIds: areaIdFor(taskInput.areaName, context.areas, areasToCreate),
        areaName: taskInput.areaName,
        projectId: project?.id,
        projectName: taskInput.projectName,
        goalId: taskInput.goalId,
        monthlyObjectiveId: taskInput.monthlyObjectiveId,
        weeklyOutcomeId: taskInput.weeklyOutcomeId,
        dependencies: taskInput.dependencies ?? [],
        recurrence: taskInput.recurrence,
        schedule: Boolean(date),
        explanation,
      });
    }

    const unscheduledCount = tasksToCreate.filter((task) => !task.date).length;
    if (unscheduledCount > 0) {
      warnings.push(`${unscheduledCount} task${unscheduledCount === 1 ? "" : "s"} remain in backlog.`);
    }

    return {
      id: createId(),
      rawText: input.rawText,
      createdAt: ts,
      tasksToCreate,
      projectsToCreate,
      areasToCreate,
      calendarBlocksToCreate: [],
      warnings,
      unscheduledCount,
    };
  }
}

export interface PlanningCommitRepositories {
  areaRepository: Repository<Area>;
  projectRepository: Repository<Project>;
  taskRepository: Repository<Task>;
  calendarBlockRepository: Repository<CalendarBlock>;
}

export async function commitPlanningProposal(
  proposal: PlanningProposal,
  repositories: PlanningCommitRepositories,
): Promise<{ taskIds: string[]; projectIds: string[]; areaIds: string[]; calendarBlockIds: string[] }> {
  const ts = nowISO();
  await repositories.areaRepository.saveMany(proposal.areasToCreate);
  await repositories.projectRepository.saveMany(proposal.projectsToCreate);
  const tasks: Task[] = proposal.tasksToCreate.map((task) => ({
    id: task.id,
    title: task.title,
    description: task.description,
    status: task.status,
    priority: task.priority,
    manualPriorityPin: false,
    effort: task.effort,
    energy: task.energy,
    estimatedMinutes: task.estimatedMinutes,
    date: task.schedule ? task.date : undefined,
    startTime: task.schedule ? task.startTime : undefined,
    endTime: task.schedule ? task.endTime : undefined,
    deadline: task.deadline,
    goalId: task.goalId,
    monthlyObjectiveId: task.monthlyObjectiveId,
    weeklyOutcomeId: task.weeklyOutcomeId,
    projectId: task.projectId,
    areaIds: task.areaIds,
    dependencies: task.dependencies,
    recurrence: task.recurrence,
    createdAt: ts,
    updatedAt: ts,
    postponedCount: 0,
    postponeReasons: [],
    notes: [task.notes, task.explanation].filter(Boolean).join("\n\n"),
  }));
  await repositories.taskRepository.saveMany(tasks);
  await repositories.calendarBlockRepository.saveMany(proposal.calendarBlocksToCreate);
  return {
    taskIds: tasks.map((task) => task.id),
    projectIds: proposal.projectsToCreate.map((project) => project.id),
    areaIds: proposal.areasToCreate.map((area) => area.id),
    calendarBlockIds: proposal.calendarBlocksToCreate.map((block) => block.id),
  };
}

export function planningInputFromBrainDump(rawText: string): PlanningInput {
  const lines = rawText
    .split(/\n|;|\u2022/)
    .map((line) => line.trim())
    .filter(Boolean);
  const tasks = lines.length > 1 ? lines : [rawText.trim()].filter(Boolean);
  return {
    rawText,
    tasks: tasks.map((title) => ({
      title: title.replace(/^[-*]\s*/, ""),
      priority: /\b(urgent|critical|asap|deadline|exam|due)\b/i.test(title) ? "high" : "medium",
      effort: /\b(big|finish|build|write|study|practice exam)\b/i.test(title) ? "l" : "m",
      energy: /\b(exam|analyze|build|strategy|write|study)\b/i.test(title) ? "high" : "medium",
      estimatedMinutes: /\b(quick|email|link)\b/i.test(title) ? 30 : 60,
      deadline: /\bexam\b/i.test(title) ? todayISO() : undefined,
      schedule: true,
    })),
  };
}

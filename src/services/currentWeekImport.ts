import {
  areaRepository,
  calendarBlockRepository,
  projectRepository,
  settingsTable,
  taskRepository,
} from "@/data/repositories";
import type { Area, CalendarBlock, Project, Task } from "@/types/entities";
import { createId, nowISO } from "@/utils/id";

export const WEEK_PLAN_IMPORT_MARKER = "weekPlanImport:2026-08-10";

type AreaKey = "internship" | "study" | "sbg" | "freelance" | "aurora" | "fitness";
type ProjectKey =
  | "dashboard"
  | "governance"
  | "knowledge"
  | "aiExam"
  | "sbgStrategy"
  | "companyWebsite"
  | "aurora";

interface ImportSummary {
  importedAt: string;
  marker: string;
  createdAreaIds: string[];
  reusedAreaIds: string[];
  createdProjectIds: string[];
  reusedProjectIds: string[];
  createdTaskIds: string[];
  skippedTaskIds: string[];
  createdCalendarBlockIds: string[];
  skippedCalendarBlockIds: string[];
  validation: ValidationResult;
}

interface ValidationResult {
  duplicateAreaNames: string[];
  duplicateProjectNames: string[];
  invalidTaskRelationshipIds: string[];
  invalidCalendarBlockRelationshipIds: string[];
  createdTimedTaskCount: number;
  createdDatedUntimedTaskCount: number;
  createdBacklogTaskCount: number;
  createdCalendarBlockCount: number;
  createdTaskOverlaps: string[];
}

function normalize(value: string): string {
  return value
    .trim()
    .toLowerCase()
    .replace(/&/g, "and")
    .replace(/[—–-]/g, " ")
    .replace(/[/]+/g, " ")
    .replace(/\s+/g, " ");
}

function equivalentName(actual: string, aliases: string[]): boolean {
  const normalized = normalize(actual);
  return aliases.some((alias) => normalize(alias) === normalized);
}

function makeArea(name: string, icon: string, color: Area["color"], orderIndex: number): Area {
  const ts = nowISO();
  return {
    id: createId(),
    name,
    icon,
    color,
    description: "",
    orderIndex,
    isPrivate: false,
    status: "active",
    relatedGoalIds: [],
    notes: "",
    createdAt: ts,
    updatedAt: ts,
  };
}

function makeProject(name: string, areaIds: string[], options: Partial<Project> = {}): Project {
  const ts = nowISO();
  return {
    id: createId(),
    name,
    description: "",
    areaIds,
    status: "active",
    notes: "",
    createdAt: ts,
    updatedAt: ts,
    ...options,
  };
}

function makeTask(partial: Partial<Task> & Pick<Task, "title" | "areaIds" | "projectId">): Task {
  const ts = nowISO();
  return {
    id: createId(),
    description: "",
    status: "not_started",
    priority: "medium",
    manualPriorityPin: true,
    effort: "m",
    energy: "medium",
    dependencies: [],
    createdAt: ts,
    updatedAt: ts,
    postponedCount: 0,
    postponeReasons: [],
    notes: "",
    ...partial,
    actualMinutes: undefined,
  };
}

function makeCalendarBlock(partial: Omit<CalendarBlock, "id" | "createdAt" | "updatedAt" | "isAllDay">): CalendarBlock {
  const ts = nowISO();
  return {
    id: createId(),
    isAllDay: false,
    createdAt: ts,
    updatedAt: ts,
    ...partial,
  };
}

function taskKey(task: Pick<Task, "title" | "projectId" | "date" | "startTime" | "endTime">): string {
  return [normalize(task.title), task.projectId ?? "", task.date ?? "", task.startTime ?? "", task.endTime ?? ""].join("|");
}

function blockKey(block: Pick<CalendarBlock, "title" | "date" | "startTime" | "endTime">): string {
  return [normalize(block.title), block.date, block.startTime, block.endTime].join("|");
}

async function resolveAreas(): Promise<{
  areas: Record<AreaKey, Area>;
  created: Area[];
  reused: Area[];
}> {
  const existing = await areaRepository.list();
  const specs: Record<AreaKey, { aliases: string[]; create: Area }> = {
    internship: {
      aliases: ["Internship"],
      create: makeArea("Internship", "Briefcase", "plum-grey", 0),
    },
    study: {
      aliases: ["Certifications / Study", "Certifications & Study", "Certifications and Study"],
      create: makeArea("Certifications & Study", "BadgeCheck", "pale-lavender", 5),
    },
    sbg: {
      aliases: ["AWS Student Builder Group", "AWS SBG", "AWS Student Builder Group / AWS SBG"],
      create: makeArea("AWS Student Builder Group", "Users", "sage", 4),
    },
    freelance: {
      aliases: ["Work / Freelance / Career", "Work / Freelance", "Work, Networking & Professional Development", "Career"],
      create: makeArea("Work / Freelance / Career", "Network", "plum-grey", 14),
    },
    aurora: {
      aliases: ["Personal Projects / Aurora", "Personal Portfolio Project", "Personal Projects", "Aurora"],
      create: makeArea("Personal Projects / Aurora", "LayoutDashboard", "dusty-rose", 15),
    },
    fitness: {
      aliases: ["Fitness"],
      create: makeArea("Fitness", "Dumbbell", "sage", 6),
    },
  };

  const created: Area[] = [];
  const reused: Area[] = [];
  const areas = {} as Record<AreaKey, Area>;

  for (const [key, spec] of Object.entries(specs) as [AreaKey, (typeof specs)[AreaKey]][]) {
    const match = existing.find((area) => equivalentName(area.name, spec.aliases)) ?? created.find((area) => equivalentName(area.name, spec.aliases));
    if (match) {
      areas[key] = match;
      reused.push(match);
    } else {
      areas[key] = spec.create;
      created.push(spec.create);
    }
  }

  if (created.length > 0) await areaRepository.saveMany(created);
  return { areas, created, reused };
}

async function resolveProjects(areas: Record<AreaKey, Area>): Promise<{
  projects: Record<ProjectKey, Project>;
  created: Project[];
  reused: Project[];
}> {
  const existing = await projectRepository.list();
  const specs: Record<ProjectKey, { aliases: string[]; create: Project }> = {
    dashboard: {
      aliases: ["Internship — Division Dashboard Project"],
      create: makeProject("Internship — Division Dashboard Project", [areas.internship.id]),
    },
    governance: {
      aliases: ["Internship — Data Governance Project"],
      create: makeProject("Internship — Data Governance Project", [areas.internship.id]),
    },
    knowledge: {
      aliases: ["Internship — Knowledge & Documentation System"],
      create: makeProject("Internship — Knowledge & Documentation System", [areas.internship.id]),
    },
    aiExam: {
      aliases: ["AWS Certified AI Practitioner — August 17 Exam", "AWS AI Practitioner certification"],
      create: makeProject("AWS Certified AI Practitioner — August 17 Exam", [areas.study.id], {
        targetDate: "2026-08-17",
      }),
    },
    sbgStrategy: {
      aliases: ["AWS SBG — Semester 2 2026 Strategy"],
      create: makeProject("AWS SBG — Semester 2 2026 Strategy", [areas.sbg.id]),
    },
    companyWebsite: {
      aliases: ["Company Website", "Freelance company website"],
      create: makeProject("Company Website", [areas.freelance.id]),
    },
    aurora: {
      aliases: ["Aurora", "Aurora — personal productivity app"],
      create: makeProject("Aurora", [areas.aurora.id]),
    },
  };

  const created: Project[] = [];
  const reused: Project[] = [];
  const projects = {} as Record<ProjectKey, Project>;

  for (const [key, spec] of Object.entries(specs) as [ProjectKey, (typeof specs)[ProjectKey]][]) {
    const match = existing.find((project) => equivalentName(project.name, spec.aliases)) ?? created.find((project) => equivalentName(project.name, spec.aliases));
    if (match) {
      projects[key] = match;
      reused.push(match);
    } else {
      projects[key] = spec.create;
      created.push(spec.create);
    }
  }

  if (created.length > 0) await projectRepository.saveMany(created);
  return { projects, created, reused };
}

function weekCalendarBlocks(areas: Record<AreaKey, Area>): CalendarBlock[] {
  return [
    makeCalendarBlock({ title: "Gym", type: "workout", date: "2026-08-10", startTime: "06:30", endTime: "08:00", areaIds: [areas.fitness.id], color: areas.fitness.color, notes: "" }),
    makeCalendarBlock({ title: "Internship — Office", type: "event", date: "2026-08-10", startTime: "09:00", endTime: "18:00", areaIds: [areas.internship.id], color: areas.internship.color, notes: "" }),
    makeCalendarBlock({ title: "Gym", type: "workout", date: "2026-08-11", startTime: "06:30", endTime: "08:00", areaIds: [areas.fitness.id], color: areas.fitness.color, notes: "" }),
    makeCalendarBlock({ title: "Internship — Office", type: "event", date: "2026-08-11", startTime: "09:00", endTime: "15:00", areaIds: [areas.internship.id], color: areas.internship.color, notes: "Exceptional early finish this week. Leave Tuesday evening unscheduled." }),
    makeCalendarBlock({ title: "Internship — Work From Home", type: "event", date: "2026-08-12", startTime: "09:00", endTime: "18:00", areaIds: [areas.internship.id], color: areas.internship.color, notes: "" }),
    makeCalendarBlock({ title: "Internship — Work From Home", type: "event", date: "2026-08-13", startTime: "09:00", endTime: "18:00", areaIds: [areas.internship.id], color: areas.internship.color, notes: "" }),
    makeCalendarBlock({ title: "Internship — Work From Home", type: "event", date: "2026-08-14", startTime: "09:00", endTime: "13:00", areaIds: [areas.internship.id], color: areas.internship.color, notes: "" }),
    makeCalendarBlock({ title: "AWS SBG Semester Strategy Meeting", type: "event", date: "2026-08-14", startTime: "13:30", endTime: "14:30", areaIds: [areas.sbg.id], color: areas.sbg.color, notes: "Semester 2 2026 strategy meeting." }),
  ];
}

function weekTasks(areas: Record<AreaKey, Area>, projects: Record<ProjectKey, Project>): Task[] {
  const ai = { areaIds: [areas.study.id], projectId: projects.aiExam.id, deadline: "2026-08-17" };
  const internship = { areaIds: [areas.internship.id] };
  const sbg = { areaIds: [areas.sbg.id], projectId: projects.sbgStrategy.id };
  const website = { areaIds: [areas.freelance.id], projectId: projects.companyWebsite.id };
  const aurora = { areaIds: [areas.aurora.id], projectId: projects.aurora.id };

  return [
    makeTask({ ...ai, title: "Finish AI Practitioner Domain 4", date: "2026-08-10", startTime: "19:30", endTime: "21:00", priority: "critical", effort: "m", energy: "high", estimatedMinutes: 90 }),
    makeTask({ ...ai, title: "Domain 4 Practice Exam", date: "2026-08-10", startTime: "21:10", endTime: "22:00", priority: "critical", effort: "m", energy: "medium", estimatedMinutes: 50 }),
    makeTask({ ...ai, title: "AI Practitioner Domain 5", date: "2026-08-11", startTime: "13:00", endTime: "14:00", priority: "critical", effort: "m", energy: "high", estimatedMinutes: 60 }),
    makeTask({ ...ai, title: "Optional — Continue Domain 5 if I feel like studying", priority: "medium", effort: "s", energy: "low", estimatedMinutes: 30 }),
    makeTask({ ...ai, title: "Finish AI Practitioner Domain 5", date: "2026-08-12", startTime: "13:00", endTime: "14:00", priority: "critical", effort: "m", energy: "high", estimatedMinutes: 60 }),
    makeTask({ ...ai, title: "Domain 5 Practice Exam", date: "2026-08-12", startTime: "18:30", endTime: "19:30", priority: "critical", effort: "m", energy: "high", estimatedMinutes: 60 }),
    makeTask({ ...ai, title: "Review Domain 5 mistakes + update Knowledge Gap Tracker", date: "2026-08-12", startTime: "19:30", endTime: "20:00", priority: "critical", effort: "s", energy: "medium", estimatedMinutes: 30 }),
    makeTask({ ...ai, title: "AI Practitioner — targeted weak-area review", date: "2026-08-13", startTime: "13:00", endTime: "14:00", priority: "critical", effort: "m", energy: "high", estimatedMinutes: 60 }),
    makeTask({ ...ai, title: "Full Mixed Practice Exam #1", date: "2026-08-13", startTime: "18:45", endTime: "20:15", priority: "critical", effort: "l", energy: "high", estimatedMinutes: 90 }),
    makeTask({ ...ai, title: "Analyze Mock #1 wrong / guessed / uncertain answers", date: "2026-08-13", startTime: "20:15", endTime: "20:45", priority: "critical", effort: "s", energy: "medium", estimatedMinutes: 30 }),
    makeTask({ ...ai, title: "Full Mixed Practice Exam #2", date: "2026-08-15", startTime: "10:00", endTime: "11:30", priority: "critical", effort: "l", energy: "high", estimatedMinutes: 90 }),
    makeTask({ ...ai, title: "Analyze Mock #2 + targeted remediation", date: "2026-08-15", startTime: "11:45", endTime: "13:00", priority: "critical", effort: "m", energy: "high", estimatedMinutes: 75 }),
    makeTask({ ...ai, title: "Full Mixed Practice Exam #3 / official-style mock", date: "2026-08-16", startTime: "10:00", endTime: "11:30", priority: "critical", effort: "l", energy: "high", estimatedMinutes: 90 }),
    makeTask({ ...ai, title: "Analyze remaining AI Practitioner weak areas", date: "2026-08-16", startTime: "11:45", endTime: "12:45", priority: "critical", effort: "m", energy: "medium", estimatedMinutes: 60 }),
    makeTask({ ...ai, title: "Light final AI Practitioner review", date: "2026-08-16", startTime: "18:00", endTime: "19:00", priority: "high", effort: "s", energy: "low", estimatedMinutes: 60 }),
    makeTask({
      ...ai,
      title: "AI Practitioner Knowledge Gap Tracker",
      priority: "critical",
      effort: "m",
      energy: "medium",
      description: "Track every topic from mixed practice exams where the answer was wrong, guessed, uncertain, or eliminated without complete understanding. Use this to drive targeted remediation instead of rereading entire domains.",
    }),

    makeTask({ ...internship, projectId: projects.knowledge.id, title: "Create Internship Knowledge Base structure", date: "2026-08-10", priority: "high", effort: "m", energy: "medium", estimatedMinutes: 60 }),
    makeTask({ ...internship, projectId: projects.knowledge.id, title: "Process today's meeting notes into project documentation", date: "2026-08-10", priority: "high", effort: "s", energy: "medium", estimatedMinutes: 30 }),
    makeTask({ ...internship, projectId: projects.knowledge.id, title: "Process this week's Teams links and resources", date: "2026-08-11", priority: "high", effort: "s", energy: "low", estimatedMinutes: 45 }),
    makeTask({ ...internship, projectId: projects.knowledge.id, title: "Process relevant internship email resources", date: "2026-08-11", priority: "high", effort: "s", energy: "low", estimatedMinutes: 30 }),
    makeTask({ ...internship, projectId: projects.knowledge.id, title: "Update project documentation from meetings", date: "2026-08-11", priority: "high", effort: "s", energy: "medium", estimatedMinutes: 30 }),
    makeTask({ ...internship, projectId: projects.dashboard.id, title: "Organize Division Dashboard Project documentation", date: "2026-08-12", priority: "high", effort: "m", energy: "medium", estimatedMinutes: 60 }),
    makeTask({
      ...internship,
      projectId: projects.knowledge.id,
      title: "Build Business Process + Stakeholder glossary",
      date: "2026-08-12",
      priority: "medium",
      effort: "s",
      energy: "medium",
      estimatedMinutes: 45,
      description: "Document important business terminology, processes, stakeholders, ownership, systems, teams and responsibilities as they become clear.",
    }),
    makeTask({ ...internship, projectId: projects.governance.id, title: "Organize Data Governance Project documentation", date: "2026-08-13", priority: "high", effort: "m", energy: "medium", estimatedMinutes: 60 }),
    makeTask({ ...internship, projectId: projects.knowledge.id, title: "Document internship decisions + open questions", date: "2026-08-13", priority: "high", effort: "s", energy: "medium", estimatedMinutes: 30 }),
    makeTask({
      ...internship,
      projectId: projects.knowledge.id,
      title: "Investigate Copilot / Teams meeting-note agent",
      date: "2026-08-13",
      priority: "medium",
      effort: "s",
      energy: "medium",
      estimatedMinutes: 45,
      description: "Investigate whether the corporate Microsoft environment allows a useful Copilot/Teams workflow for meeting notes because the current internal transcription assistant is inadequate.",
    }),
    makeTask({
      ...internship,
      projectId: projects.knowledge.id,
      title: "Define safe Internship RAG documentation workflow",
      date: "2026-08-13",
      priority: "medium",
      effort: "s",
      energy: "medium",
      estimatedMinutes: 45,
      description: "Define how project documentation, business-process knowledge, Teams/email resources and meeting notes can be structured for future retrieval. Do not send confidential or company information to external AI services unless explicitly allowed by company policy.",
    }),
    makeTask({
      ...internship,
      projectId: projects.knowledge.id,
      title: "Weekly Internship Review",
      date: "2026-08-14",
      priority: "high",
      effort: "s",
      energy: "medium",
      estimatedMinutes: 45,
      description: "Review what I learned, what I completed, Dashboard Project status, Data Governance Project status, meetings, decisions, outstanding questions, documentation created, and next week's priorities.",
    }),

    makeTask({
      ...sbg,
      title: "Research AWS Skill Builder / SBG certification-prep voucher perk",
      date: "2026-08-13",
      startTime: "20:45",
      endTime: "21:30",
      priority: "high",
      effort: "s",
      energy: "medium",
      estimatedMinutes: 45,
      description: "Research the current/new AWS SBG or Skill Builder benefit involving vouchers or rewards for participants who complete specified courses and/or practice exams. Capture eligibility, requirements, verification, limits and how it could fit into our Practitioner prep events.",
    }),
    makeTask({
      ...sbg,
      title: "Prepare AWS SBG Semester Strategy Meeting",
      date: "2026-08-14",
      startTime: "07:45",
      endTime: "08:45",
      priority: "high",
      effort: "m",
      energy: "medium",
      estimatedMinutes: 60,
      description: "Prepare the Friday planning meeting covering semester strategy, online-first events, Cloud Practitioner prep series, AI Practitioner prep series, voucher benefit, inactive team members / ownership, Study Hub, DevOps Day, August 19 viability, October in-person meetup, CITT as preferred Duoc organizational path, Link Hub, post-event survey, attendance certificates, and full-series credentials.",
    }),
    makeTask({ ...sbg, title: "Capture AWS SBG meeting decisions + assign next actions", date: "2026-08-14", startTime: "14:45", endTime: "15:15", priority: "high", effort: "s", energy: "low", estimatedMinutes: 30 }),

    makeTask({ ...website, title: "Company Website — Finish remaining implementation", date: "2026-08-12", startTime: "20:15", endTime: "21:45", priority: "high", effort: "l", energy: "high", estimatedMinutes: 90 }),
    makeTask({ ...website, title: "Company Website — Final QA, responsive review & remaining corrections", date: "2026-08-14", startTime: "15:30", endTime: "17:30", priority: "high", effort: "l", energy: "medium", estimatedMinutes: 120 }),
    makeTask({
      ...website,
      title: "Company Website — contingency / final publish buffer",
      date: "2026-08-15",
      startTime: "15:00",
      endTime: "16:00",
      priority: "medium",
      effort: "s",
      energy: "medium",
      estimatedMinutes: 60,
      description: "Use only if remaining website work exists. Otherwise this task can be marked unnecessary/completed after confirming no remaining work.",
    }),

    makeTask({ ...sbg, title: "Define Cloud Practitioner Prep Series roadmap", priority: "medium", notes: "Potential owners: Gastón + Alonso. They already completed one event. Plan approximately 2–3 remaining sessions." }),
    makeTask({ ...sbg, title: "Define AI Practitioner Prep Series roadmap", priority: "high", notes: "Owner: Camila. Target: 3–4 sessions, approximately 90 minutes, Monday evenings around 19:00–19:30. Tentative first session around Monday August 31, 2026 after passing the August 17 exam. Longer-term objective: build a visible professional voice around AWS + AI." }),
    makeTask({ ...sbg, title: "Discuss Study Hub future with Axel", priority: "medium", notes: "Investigate improving Study Hub design and preferably integrating Study Hub directly into the existing official SBG website." }),
    makeTask({ ...sbg, title: "Get DevOps Day update from Axel", priority: "medium" }),
    makeTask({ ...sbg, title: "Define participation expectations for inactive SBG members", priority: "high", notes: "Clarify ownership, expected contribution, whether people want lighter roles and whether inactive positions should eventually be filled by more active members." }),
    makeTask({ ...sbg, title: "Create AWS SBG Link Hub", priority: "medium", notes: "Include Meetup, official website, Instagram, LinkedIn SBG group, member profiles, resource repository, and Study Hub." }),
    makeTask({ ...sbg, title: "Design Post-Event Survey", priority: "low", notes: "Capture name, email, institution/company, student/professional, AWS experience, certification interest, event rating, useful topics, desired future events, and future-event interest. Include CTA encouraging attendees to share participation on social media and tag the SBG." }),
    makeTask({ ...sbg, title: "Design Attendance Certificate template", priority: "low" }),
    makeTask({ ...sbg, title: "Design Practitioner Series Completion Credential", priority: "low", notes: "Create concepts for AWS Cloud Practitioner Prep Series and AWS AI Practitioner Prep Series." }),
    makeTask({ ...sbg, title: "Plan October AWS Practitioner Community Meetup", priority: "low", notes: "Prefer working through CITT. Potentially bring together online certification-prep attendees. Possible networking, exam experiences, merch, certificates and possibly vouchers." }),

    makeTask({ ...aurora, title: "Editable Brain Dumps", priority: "high" }),
    makeTask({ ...aurora, title: "Unfinished Task Daily Rollover", priority: "high", notes: "When Aurora opens and previous dated tasks remain incomplete, show a review flow allowing reschedule / backlog / delete / ask later." }),
    makeTask({ ...aurora, title: "Mobile / PWA access", priority: "high" }),
    makeTask({ ...aurora, title: "Cross-device synchronization", priority: "medium" }),
    makeTask({ ...aurora, title: "Calendar integrations", priority: "medium" }),
    makeTask({ ...aurora, title: "Intelligent Brain Dump → structured planning", priority: "medium", notes: "DEFERRED. Do NOT implement now." }),
    makeTask({ ...aurora, title: "AWS-backed Aurora architecture", priority: "low" }),
    makeTask({ ...aurora, title: "Aurora public case study / LinkedIn / articles / future talk material", priority: "low" }),
  ];
}

function findDuplicateNames(items: { name: string }[]): string[] {
  const counts = new Map<string, number>();
  for (const item of items) counts.set(normalize(item.name), (counts.get(normalize(item.name)) ?? 0) + 1);
  return [...counts.entries()].filter(([, count]) => count > 1).map(([name]) => name);
}

function findTaskOverlaps(tasks: Task[]): string[] {
  const byDate = new Map<string, Task[]>();
  for (const task of tasks) {
    if (!task.date || !task.startTime || !task.endTime) continue;
    byDate.set(task.date, [...(byDate.get(task.date) ?? []), task]);
  }
  const overlaps: string[] = [];
  for (const [date, dayTasks] of byDate) {
    const sorted = dayTasks.sort((a, b) => a.startTime!.localeCompare(b.startTime!));
    for (let i = 1; i < sorted.length; i += 1) {
      const previous = sorted[i - 1]!;
      const current = sorted[i]!;
      if (previous.endTime! > current.startTime!) overlaps.push(`${date}: ${previous.title} overlaps ${current.title}`);
    }
  }
  return overlaps;
}

async function validateImport(createdTasks: Task[], createdCalendarBlocks: CalendarBlock[]): Promise<ValidationResult> {
  const [areas, projects] = await Promise.all([areaRepository.list(), projectRepository.list()]);
  const areaIds = new Set(areas.map((area) => area.id));
  const projectIds = new Set(projects.map((project) => project.id));

  return {
    duplicateAreaNames: findDuplicateNames(areas),
    duplicateProjectNames: findDuplicateNames(projects),
    invalidTaskRelationshipIds: createdTasks
      .filter((task) => !task.areaIds.every((areaId) => areaIds.has(areaId)) || !projectIds.has(task.projectId ?? ""))
      .map((task) => task.id),
    invalidCalendarBlockRelationshipIds: createdCalendarBlocks
      .filter((block) => !block.areaIds.every((areaId) => areaIds.has(areaId)))
      .map((block) => block.id),
    createdTimedTaskCount: createdTasks.filter((task) => task.date && task.startTime).length,
    createdDatedUntimedTaskCount: createdTasks.filter((task) => task.date && !task.startTime).length,
    createdBacklogTaskCount: createdTasks.filter((task) => !task.date && !task.startTime).length,
    createdCalendarBlockCount: createdCalendarBlocks.length,
    createdTaskOverlaps: findTaskOverlaps(createdTasks),
  };
}

export async function importWeekPlan20260810(): Promise<ImportSummary | null> {
  const existingMarker = await settingsTable.getValue<ImportSummary>(WEEK_PLAN_IMPORT_MARKER);
  if (existingMarker) return null;

  const { areas, created: createdAreas, reused: reusedAreas } = await resolveAreas();
  const { projects, created: createdProjects, reused: reusedProjects } = await resolveProjects(areas);
  const existingTasks = await taskRepository.list();
  const existingBlocks = await calendarBlockRepository.list();
  const existingTaskKeys = new Set(existingTasks.map(taskKey));
  const existingBlockKeys = new Set(existingBlocks.map(blockKey));

  const newTasks = weekTasks(areas, projects);
  const tasksToCreate: Task[] = [];
  const skippedTaskIds: string[] = [];
  for (const task of newTasks) {
    const key = taskKey(task);
    if (existingTaskKeys.has(key)) {
      const existing = existingTasks.find((candidate) => taskKey(candidate) === key);
      if (existing) skippedTaskIds.push(existing.id);
    } else {
      existingTaskKeys.add(key);
      tasksToCreate.push(task);
    }
  }

  const newBlocks = weekCalendarBlocks(areas);
  const blocksToCreate: CalendarBlock[] = [];
  const skippedCalendarBlockIds: string[] = [];
  for (const block of newBlocks) {
    const key = blockKey(block);
    if (existingBlockKeys.has(key)) {
      const existing = existingBlocks.find((candidate) => blockKey(candidate) === key);
      if (existing) skippedCalendarBlockIds.push(existing.id);
    } else {
      existingBlockKeys.add(key);
      blocksToCreate.push(block);
    }
  }

  if (tasksToCreate.length > 0) await taskRepository.saveMany(tasksToCreate);
  if (blocksToCreate.length > 0) await calendarBlockRepository.saveMany(blocksToCreate);

  const validation = await validateImport(tasksToCreate, blocksToCreate);
  const summary: ImportSummary = {
    importedAt: nowISO(),
    marker: WEEK_PLAN_IMPORT_MARKER,
    createdAreaIds: createdAreas.map((area) => area.id),
    reusedAreaIds: reusedAreas.map((area) => area.id),
    createdProjectIds: createdProjects.map((project) => project.id),
    reusedProjectIds: reusedProjects.map((project) => project.id),
    createdTaskIds: tasksToCreate.map((task) => task.id),
    skippedTaskIds,
    createdCalendarBlockIds: blocksToCreate.map((block) => block.id),
    skippedCalendarBlockIds,
    validation,
  };

  await settingsTable.setValue(WEEK_PLAN_IMPORT_MARKER, summary);
  return summary;
}

export async function importCurrentWeekPlanIfNeeded(): Promise<boolean> {
  return (await importWeekPlan20260810()) !== null;
}

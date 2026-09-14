import type { CalendarBlock, ExternalEvent } from "@/types/entities";
import { AREA_IDS } from "@/data/seed/ids";
import { todayISO } from "@/utils/dates";
import { nowISO } from "@/utils/id";

const ts = nowISO();
const today = todayISO();

export const seedCalendarBlocks: CalendarBlock[] = [
  {
    id: "block-aurora-focus",
    title: "Focus: Aurora deep work",
    type: "focus",
    date: today,
    startTime: "10:00",
    endTime: "12:30",
    taskId: "task-aurora-vertical-slice",
    areaIds: [AREA_IDS.personalApp],
    isAllDay: false,
    notes: "",
    createdAt: ts,
    updatedAt: ts,
  },
];

export const seedExternalEvents: ExternalEvent[] = [
  {
    id: "event-internship-start",
    title: "Internship starts",
    source: "manual",
    date: "2026-08-03",
    isAllDay: true,
    notes: "Mon–Thu 09:00–18:00, Fri 09:00–13:00 from here on.",
    createdAt: ts,
    updatedAt: ts,
  },
  {
    id: "event-ai-practitioner-exam",
    title: "AWS AI Practitioner exam",
    source: "manual",
    date: "2026-08-17",
    isAllDay: true,
    notes: "",
    createdAt: ts,
    updatedAt: ts,
  },
  {
    id: "event-sbg-inperson",
    title: "AWS SBG in-person event",
    source: "manual",
    date: "2026-08-19",
    isAllDay: true,
    notes: "Speakers, topic, prize to be confirmed in July.",
    createdAt: ts,
    updatedAt: ts,
  },
  {
    id: "event-pl300-exam",
    title: "PL-300 exam",
    source: "manual",
    date: "2026-09-11",
    isAllDay: true,
    notes: "",
    createdAt: ts,
    updatedAt: ts,
  },
  {
    id: "event-cloud-practitioner-exam",
    title: "AWS Cloud Practitioner exam",
    source: "manual",
    date: "2026-09-30",
    isAllDay: true,
    notes: "Approximate — end of September, editable.",
    createdAt: ts,
    updatedAt: ts,
  },
];

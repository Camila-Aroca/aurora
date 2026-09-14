import type { Reminder } from "@/types/entities";
import { AREA_IDS } from "@/data/seed/ids";
import { nowISO } from "@/utils/id";

const ts = nowISO();

function reminder(partial: Partial<Reminder> & Pick<Reminder, "id" | "label" | "type" | "frequency">): Reminder {
  return {
    insistence: "medium",
    enabled: true,
    createdAt: ts,
    updatedAt: ts,
    ...partial,
  };
}

export const seedReminders: Reminder[] = [
  reminder({
    id: "reminder-check-email",
    label: "Check email",
    type: "checklist",
    frequency: "daily",
    time: "09:00",
    insistence: "low",
  }),
  reminder({
    id: "reminder-check-slack",
    label: "Check Slack",
    type: "checklist",
    frequency: "daily",
    time: "09:05",
    insistence: "low",
  }),
  reminder({
    id: "reminder-check-calendar",
    label: "Check calendar",
    type: "checklist",
    frequency: "daily",
    time: "08:45",
    insistence: "medium",
  }),
  reminder({
    id: "reminder-journaling",
    label: "Journaling",
    type: "soft",
    frequency: "daily",
    time: "21:30",
    areaId: AREA_IDS.spirituality,
    insistence: "low",
  }),
  reminder({
    id: "reminder-pray",
    label: "Pray",
    type: "soft",
    frequency: "daily",
    time: "07:30",
    areaId: AREA_IDS.spirituality,
    insistence: "low",
  }),
  reminder({
    id: "reminder-prep-tomorrow",
    label: "Prepare tomorrow",
    type: "closing_ritual",
    frequency: "daily",
    time: "21:45",
    insistence: "medium",
  }),
  reminder({
    id: "reminder-log-workout",
    label: "Log today's workout",
    type: "checklist",
    frequency: "daily",
    time: "20:00",
    areaId: AREA_IDS.fitness,
    insistence: "low",
  }),
];

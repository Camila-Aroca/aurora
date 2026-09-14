import type { Habit, HabitEntry } from "@/types/entities";
import { AREA_IDS } from "@/data/seed/ids";
import { toISODate, weekDays } from "@/utils/dates";
import { nowISO } from "@/utils/id";

const ts = nowISO();
const monday = weekDays()[0]!;

export const seedHabits: Habit[] = [
  {
    id: "habit-gym",
    name: "Gym session",
    areaId: AREA_IDS.fitness,
    type: "binary",
    targetPerWeek: 4,
    isPrivate: false,
    status: "active",
    createdAt: ts,
    updatedAt: ts,
  },
  {
    id: "habit-running",
    name: "Run",
    areaId: AREA_IDS.running,
    type: "binary",
    targetPerWeek: 2,
    isPrivate: false,
    status: "active",
    createdAt: ts,
    updatedAt: ts,
  },
  {
    id: "habit-journaling",
    name: "Journaling",
    areaId: AREA_IDS.spirituality,
    type: "binary",
    targetPerWeek: 7,
    isPrivate: true,
    status: "active",
    createdAt: ts,
    updatedAt: ts,
  },
];

export const seedHabitEntries: HabitEntry[] = [
  {
    id: "habit-entry-gym-1",
    habitId: "habit-gym",
    date: toISODate(monday),
    done: true,
    createdAt: ts,
  },
  {
    id: "habit-entry-journal-1",
    habitId: "habit-journaling",
    date: toISODate(monday),
    done: true,
    createdAt: ts,
  },
];

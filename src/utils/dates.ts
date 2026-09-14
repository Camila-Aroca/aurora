import {
  addDays,
  eachDayOfInterval,
  endOfWeek,
  format,
  getISOWeek,
  getISOWeekYear,
  isBefore,
  isToday as dfIsToday,
  parseISO,
  startOfWeek,
} from "date-fns";
import type { ISODate, ISOWeek } from "@/types/entities";

export const DATE_FMT = "yyyy-MM-dd";

export function todayISO(): ISODate {
  return format(new Date(), DATE_FMT);
}

export function toISODate(date: Date): ISODate {
  return format(date, DATE_FMT);
}

export function parseISODate(date: ISODate): Date {
  return parseISO(date);
}

export function isPast(date: ISODate): boolean {
  return isBefore(parseISODate(date), parseISODate(todayISO()));
}

export function isToday(date: ISODate): boolean {
  return dfIsToday(parseISODate(date));
}

export function currentISOWeek(): ISOWeek {
  return isoWeekOf(new Date());
}

export function isoWeekOf(date: Date): ISOWeek {
  const week = getISOWeek(date);
  const year = getISOWeekYear(date);
  return `${year}-W${String(week).padStart(2, "0")}`;
}

export function weekDays(referenceDate: Date = new Date()): Date[] {
  const start = startOfWeek(referenceDate, { weekStartsOn: 1 });
  const end = endOfWeek(referenceDate, { weekStartsOn: 1 });
  return eachDayOfInterval({ start, end });
}

export function isoWeekDateRange(isoWeek: ISOWeek): { start: ISODate; end: ISODate } {
  const [yearStr, weekStr] = isoWeek.split("-W");
  const year = Number(yearStr);
  const week = Number(weekStr);
  // ISO week 1 contains Jan 4th.
  const jan4 = new Date(Date.UTC(year, 0, 4));
  const jan4Day = jan4.getUTCDay() || 7;
  const week1Monday = addDays(jan4, 1 - jan4Day);
  const start = addDays(week1Monday, (week - 1) * 7);
  const end = addDays(start, 6);
  return { start: toISODate(start), end: toISODate(end) };
}

export function formatFriendlyDate(date: ISODate): string {
  return format(parseISODate(date), "EEEE, MMMM d");
}

export function formatShortDate(date: ISODate): string {
  return format(parseISODate(date), "MMM d");
}

export function formatMonthLabel(month: string): string {
  return format(parseISO(`${month}-01`), "MMMM yyyy");
}

export function greetingForHour(hour: number): string {
  if (hour < 5) return "Still up, Camila";
  if (hour < 12) return "Good morning, Camila";
  if (hour < 18) return "Good afternoon, Camila";
  return "Good evening, Camila";
}

// Transparent, editable pacing suggestion (brief §12) — plain arithmetic,
// not an opaque model. The UI shows the inputs alongside the conclusion.
import { differenceInCalendarDays, parseISO } from "date-fns";
import type { StudyPlan, StudySession } from "@/types/entities";
import { todayISO } from "@/utils/dates";

export interface PacingSuggestion {
  currentWeeklyHours: number;
  requiredWeeklyHours: number;
  weeksRemaining: number;
  remainingHours: number;
  daysRemaining: number;
  message: string;
}

const RECENT_WINDOW_DAYS = 21;

export function computeStudyPacing(plan: StudyPlan, sessions: StudySession[]): PacingSuggestion | null {
  if (!plan.examDate) return null;

  const daysRemaining = Math.max(differenceInCalendarDays(parseISO(plan.examDate), parseISO(todayISO())), 0);
  const weeksRemaining = Math.max(daysRemaining / 7, 1 / 7);
  const remainingHours = Math.max(plan.estimatedHours - plan.actualHours, 0);
  const requiredWeeklyHours = remainingHours / weeksRemaining;

  const recentMinutes = sessions
    .filter((s) => differenceInCalendarDays(parseISO(todayISO()), parseISO(s.date)) <= RECENT_WINDOW_DAYS)
    .reduce((sum, s) => sum + s.actualMinutes, 0);
  const currentWeeklyHours = recentMinutes / 60 / (RECENT_WINDOW_DAYS / 7);

  const message =
    remainingHours <= 0
      ? "You've already logged your estimated hours — consider a review pass or practice exams."
      : `Your current pace is ${currentWeeklyHours.toFixed(1)} hours/week. To finish the remaining modules before the exam, you'd need about ${requiredWeeklyHours.toFixed(1)} hours/week.`;

  return {
    currentWeeklyHours,
    requiredWeeklyHours,
    weeksRemaining,
    remainingHours,
    daysRemaining,
    message,
  };
}

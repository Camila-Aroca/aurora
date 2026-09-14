export type LoadLevel = "light" | "balanced" | "heavy" | "overloaded";

export const DEFAULT_DAILY_CAPACITY_MINUTES = 360; // 6 hours of focused capacity

export function computeLoadLevel(plannedMinutes: number, capacityMinutes: number): LoadLevel {
  if (capacityMinutes <= 0) return "balanced";
  const ratio = plannedMinutes / capacityMinutes;
  if (ratio < 0.5) return "light";
  if (ratio < 0.85) return "balanced";
  if (ratio <= 1.05) return "heavy";
  return "overloaded";
}

export const loadLevelCopy: Record<LoadLevel, string> = {
  light: "Light day",
  balanced: "Balanced day",
  heavy: "Full day",
  overloaded: "More planned than usual capacity",
};

// Compact form for tight spaces (week-day columns, small badges) where the
// full sentence wraps awkwardly.
export const loadLevelShortCopy: Record<LoadLevel, string> = {
  light: "Light",
  balanced: "Balanced",
  heavy: "Full",
  overloaded: "Overloaded",
};

// Rule-based classifier for the MVP. Kept behind an interface so a real
// model can be swapped in later (Phase 3) without the Braindump UI changing —
// suggestions are always proposals the user confirms, never auto-applied.
import { addDays } from "date-fns";
import type { Area, BraindumpConvertedType, ClassificationSuggestion, Project } from "@/types/entities";
import { toISODate, todayISO } from "@/utils/dates";

export interface ClassificationContext {
  areas: Area[];
  projects: Project[];
}

export interface ClassificationProvider {
  classify(text: string, context: ClassificationContext): ClassificationSuggestion;
}

const WEEKDAYS = ["sunday", "monday", "tuesday", "wednesday", "thursday", "friday", "saturday"];

const URGENT_WORDS = ["urgent", "asap", "deadline", "due", "today", "critical", "important"];
const EVENT_WORDS = ["meeting", "call", "event", "appointment", "session", "talk", "charla"];
const IDEA_WORDS = ["idea:", "idea for", "what if", "concept for"];
const NOTE_WORDS = ["remember that", "note:", "fyi"];

function findMentionedDate(lowerText: string): string | undefined {
  if (lowerText.includes("today")) return todayISO();
  if (lowerText.includes("tomorrow")) return toISODate(addDays(new Date(), 1));
  for (let i = 0; i < WEEKDAYS.length; i++) {
    if (lowerText.includes(WEEKDAYS[i]!)) {
      const today = new Date();
      const todayDow = today.getDay();
      let delta = i - todayDow;
      if (delta <= 0) delta += 7;
      return toISODate(addDays(today, delta));
    }
  }
  return undefined;
}

class RuleBasedClassificationProvider implements ClassificationProvider {
  classify(text: string, context: ClassificationContext): ClassificationSuggestion {
    const lower = text.toLowerCase();
    const reasons: string[] = [];

    const matchedAreas = context.areas.filter((area) => {
      const nameWords = area.name.toLowerCase().split(/\W+/).filter((w) => w.length > 3);
      return nameWords.some((word) => lower.includes(word));
    });
    if (matchedAreas.length > 0) {
      reasons.push(`Mentions "${matchedAreas[0]!.name}"`);
    }

    const matchedProject = context.projects.find((project) => {
      const words = project.name.toLowerCase().split(/\W+/).filter((w) => w.length > 3);
      return words.some((word) => lower.includes(word));
    });
    if (matchedProject) {
      reasons.push(`Sounds related to project "${matchedProject.name}"`);
    }

    let itemType: BraindumpConvertedType = "task";
    if (IDEA_WORDS.some((w) => lower.includes(w))) {
      itemType = "content_idea";
      reasons.push("Phrased like an idea, not an action");
    } else if (EVENT_WORDS.some((w) => lower.includes(w))) {
      itemType = "event";
      reasons.push("Mentions a meeting/event-like word");
    } else if (NOTE_WORDS.some((w) => lower.includes(w))) {
      itemType = "note";
      reasons.push("Phrased like something to remember, not do");
    } else {
      reasons.push("No stronger signal found — defaulting to a task");
    }

    const priority = URGENT_WORDS.some((w) => lower.includes(w)) ? "high" : undefined;
    if (priority) reasons.push("Contains an urgency keyword");

    const date = findMentionedDate(lower);
    if (date) reasons.push(`Mentions a date (${date})`);

    return {
      areaIds: matchedAreas.map((a) => a.id),
      itemType,
      priority,
      projectId: matchedProject?.id,
      date,
      reasons,
    };
  }
}

export const classificationProvider: ClassificationProvider = new RuleBasedClassificationProvider();

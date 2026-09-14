import type { BraindumpItem } from "@/types/entities";
import { nowISO } from "@/utils/id";

const ts = nowISO();

export const seedBraindumpItems: BraindumpItem[] = [
  {
    id: "braindump-mini-focus-window",
    text: "Idea: a tiny always-on-top focus window for the pomodoro timer",
    capturedAt: ts,
    source: "manual",
    status: "inbox",
  },
  {
    id: "braindump-retail-dataviz",
    text: "Retail/fashion trend dataviz — could be the July creative project if there's time",
    capturedAt: ts,
    source: "manual",
    status: "inbox",
  },
  {
    id: "braindump-skincare-list",
    text: "Make one shopping list for skincare + makeup essentials before restocking",
    capturedAt: ts,
    source: "manual",
    status: "inbox",
  },
];

import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { AURORA_TABLE_NAMES } from "@/data/persistence/Database";
import { db } from "@/data/persistence/dexie/DexieDatabase";
import {
  WEEK_PLAN_IMPORT_MARKER,
  importWeekPlan20260810,
} from "@/services/currentWeekImport";

async function clearAuroraData() {
  await Promise.all(AURORA_TABLE_NAMES.map((tableName) => db[tableName].clear()));
}

describe("current week plan import", () => {
  beforeEach(clearAuroraData);
  afterEach(clearAuroraData);

  it("imports the August 10 2026 plan once", async () => {
    const firstRun = await importWeekPlan20260810();

    expect(firstRun).not.toBeNull();
    expect(firstRun?.marker).toBe(WEEK_PLAN_IMPORT_MARKER);
    expect(firstRun?.createdTaskIds).toHaveLength(52);
    expect(firstRun?.createdCalendarBlockIds).toHaveLength(8);
    expect(firstRun?.validation.createdTimedTaskCount).toBe(22);
    expect(firstRun?.validation.createdDatedUntimedTaskCount).toBe(12);
    expect(firstRun?.validation.createdBacklogTaskCount).toBe(18);
    expect(firstRun?.validation.duplicateAreaNames).toEqual([]);
    expect(firstRun?.validation.duplicateProjectNames).toEqual([]);
    expect(firstRun?.validation.invalidTaskRelationshipIds).toEqual([]);
    expect(firstRun?.validation.invalidCalendarBlockRelationshipIds).toEqual([]);
    expect(firstRun?.validation.createdTaskOverlaps).toEqual([]);

    const tasksAfterFirstRun = await db.tasks.getAll();
    const blocksAfterFirstRun = await db.calendarBlocks.getAll();
    expect(tasksAfterFirstRun).toHaveLength(52);
    expect(blocksAfterFirstRun).toHaveLength(8);
    expect(await db.settings.getValue(WEEK_PLAN_IMPORT_MARKER)).toBeDefined();

    const secondRun = await importWeekPlan20260810();

    expect(secondRun).toBeNull();
    expect(await db.tasks.getAll()).toHaveLength(tasksAfterFirstRun.length);
    expect(await db.calendarBlocks.getAll()).toHaveLength(blocksAfterFirstRun.length);
  });
});

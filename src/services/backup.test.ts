import { afterEach, describe, expect, it } from "vitest";
import { AURORA_TABLE_NAMES, type AuroraTableName } from "@/data/persistence/Database";
import { createDexieDatabase, replaceDexieData } from "@/data/persistence/dexie/DexieDatabase";
import { AuroraDexie, AURORA_SCHEMA_VERSION } from "@/data/persistence/dexie/schema";
import {
  AURORA_APP_VERSION,
  AURORA_BACKUP_FORMAT,
  AURORA_BACKUP_FORMAT_VERSION,
  RESET_CONFIRMATION_PHRASE,
  type AuroraBackup,
  type AuroraBackupData,
  canResetAurora,
  createAuroraBackup,
  parseBackupJson,
  restoreAuroraPreferences,
  validateAuroraBackup,
} from "@/services/backup";
import { resetAndReseed } from "@/data/seed";
import type { Area } from "@/types/entities";

const testDatabases: AuroraDexie[] = [];

function makeDb() {
  const instance = new AuroraDexie(`aurora-test-${crypto.randomUUID()}`);
  testDatabases.push(instance);
  return { instance, db: createDexieDatabase(instance) };
}

function emptyData(): AuroraBackupData {
  return Object.fromEntries(AURORA_TABLE_NAMES.map((tableName) => [tableName, []])) as unknown as AuroraBackupData;
}

function makeArea(id = "area-test"): Area {
  return {
    id,
    name: "Test Area",
    icon: "Sparkles",
    color: "sage",
    description: "",
    orderIndex: 0,
    isPrivate: false,
    status: "active",
    relatedGoalIds: [],
    notes: "",
    createdAt: "2026-08-05T00:00:00.000Z",
    updatedAt: "2026-08-05T00:00:00.000Z",
  };
}

function makeBackup(overrides: Partial<AuroraBackup> = {}): AuroraBackup {
  return {
    format: AURORA_BACKUP_FORMAT,
    formatVersion: AURORA_BACKUP_FORMAT_VERSION,
    schemaVersion: AURORA_SCHEMA_VERSION,
    appVersion: AURORA_APP_VERSION,
    exportedAt: "2026-08-05T12:00:00.000Z",
    data: emptyData(),
    preferences: {},
    ...overrides,
  };
}

afterEach(async () => {
  await Promise.all(testDatabases.map((instance) => instance.delete()));
  testDatabases.length = 0;
  window.localStorage.clear();
});

describe("Aurora backups", () => {
  it("exports every registered Dexie table", async () => {
    const { db } = makeDb();
    const backup = await createAuroraBackup(db, window.localStorage, new Date("2026-08-05T12:00:00.000Z"));
    expect(Object.keys(backup.data).sort()).toEqual([...AURORA_TABLE_NAMES].sort());
  });

  it("includes empty tables", async () => {
    const { db } = makeDb();
    const backup = await createAuroraBackup(db);
    for (const tableName of AURORA_TABLE_NAMES) {
      expect(Array.isArray(backup.data[tableName])).toBe(true);
      expect(backup.data[tableName]).toHaveLength(0);
    }
  });

  it("contains valid metadata", async () => {
    const { db } = makeDb();
    const backup = await createAuroraBackup(db, undefined, new Date("2026-08-05T12:00:00.000Z"));
    expect(backup.format).toBe(AURORA_BACKUP_FORMAT);
    expect(backup.formatVersion).toBe(AURORA_BACKUP_FORMAT_VERSION);
    expect(backup.schemaVersion).toBe(AURORA_SCHEMA_VERSION);
    expect(backup.appVersion).toBe(AURORA_APP_VERSION);
    expect(backup.exportedAt).toBe("2026-08-05T12:00:00.000Z");
  });

  it("includes the theme preference", async () => {
    const { db } = makeDb();
    window.localStorage.setItem("aurora.theme", "dark");
    const backup = await createAuroraBackup(db, window.localStorage);
    expect(backup.preferences.theme).toBe("dark");
  });

  it("accepts a valid backup", () => {
    const backup = makeBackup();
    const result = validateAuroraBackup(backup);
    expect(result.summary.schemaVersion).toBe(AURORA_SCHEMA_VERSION);
    expect(result.summary.tableCounts.settings).toBe(0);
  });

  it("rejects invalid JSON", () => {
    expect(() => parseBackupJson("{nope")).toThrow("valid JSON");
  });

  it("rejects unrelated JSON", () => {
    expect(() => validateAuroraBackup({ hello: "world" })).toThrow("not an Aurora backup");
  });

  it("rejects an unsupported format version", () => {
    expect(() => validateAuroraBackup({ ...makeBackup(), formatVersion: 999 })).toThrow("format version");
  });

  it("rejects an unsupported schema version", () => {
    expect(() => validateAuroraBackup({ ...makeBackup(), schemaVersion: 999 })).toThrow("schema version");
  });

  it("replaces existing data correctly", async () => {
    const { db, instance } = makeDb();
    await db.areas.put(makeArea("old-area"));
    const data = emptyData();
    data.areas = [makeArea("new-area") as unknown as Record<string, unknown>];

    await replaceDexieData(data, instance);

    expect(await db.areas.getById("old-area")).toBeUndefined();
    expect(await db.areas.getById("new-area")).toBeDefined();
  });

  it("does not leave partial data when a restore fails", async () => {
    const { db, instance } = makeDb();
    await db.areas.put(makeArea("original-area"));
    const data = emptyData();
    data.areas = [makeArea("replacement-area") as unknown as Record<string, unknown>];
    data.goals = [{ title: "invalid missing id" }];

    await expect(replaceDexieData(data, instance)).rejects.toBeTruthy();

    expect(await db.areas.getById("original-area")).toBeDefined();
    expect(await db.areas.getById("replacement-area")).toBeUndefined();
  });

  it("restores the theme preference", () => {
    restoreAuroraPreferences({ theme: "light" }, window.localStorage);
    expect(window.localStorage.getItem("aurora.theme")).toBe("light");
  });

  it("reset still clears and reseeds data", async () => {
    const { db } = makeDb();
    await db.areas.put(makeArea("temporary-area"));

    await resetAndReseed(db);

    expect(await db.areas.getById("temporary-area")).toBeUndefined();
    expect((await db.tasks.getAll()).length).toBeGreaterThan(0);
    expect(await db.settings.getValue<boolean>("seed.initialized")).toBe(true);
  });

  it("reset cannot run without explicit confirmation", () => {
    expect(canResetAurora("")).toBe(false);
    expect(canResetAurora("reset aurora")).toBe(false);
    expect(canResetAurora(RESET_CONFIRMATION_PHRASE)).toBe(true);
  });

  it("validates every table payload by name", () => {
    const tableName: AuroraTableName = "tasks";
    const backup = makeBackup({ data: { ...emptyData(), [tableName]: [{ id: "task-1" }] } });
    expect(validateAuroraBackup(backup).summary.tableCounts[tableName]).toBe(1);
  });
});

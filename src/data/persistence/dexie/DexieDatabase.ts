import type { Table } from "dexie";
import {
  AURORA_TABLE_NAMES,
  type AuroraDatabase,
  type AuroraTableName,
  type EntityTable,
  type SettingsTable,
} from "@/data/persistence/Database";
import { AuroraDexie, dexieDb } from "@/data/persistence/dexie/schema";
import type { AppSetting } from "@/types/entities";

function makeTable<T, K extends string>(table: Table<T, K>): EntityTable<T> {
  return {
    async getAll() {
      return table.toArray();
    },
    async getById(id) {
      return table.get(id as K);
    },
    async put(item) {
      await table.put(item);
    },
    async bulkPut(items) {
      await table.bulkPut(items);
    },
    async delete(id) {
      await table.delete(id as K);
    },
    async clear() {
      await table.clear();
    },
  };
}

function makeSettingsTable(table: Table<AppSetting, string>): SettingsTable {
  const base = makeTable(table);
  return {
    ...base,
    async getValue<T>(key: string) {
      const row = await table.get(key);
      return row?.value as T | undefined;
    },
    async setValue(key: string, value: unknown) {
      await table.put({ key, value, updatedAt: new Date().toISOString() });
    },
  };
}

export function createDexieDatabase(instance: AuroraDexie = dexieDb): AuroraDatabase {
  return {
    areas: makeTable(instance.areas),
    goals: makeTable(instance.goals),
    monthlyObjectives: makeTable(instance.monthlyObjectives),
    weeklyOutcomes: makeTable(instance.weeklyOutcomes),
    projects: makeTable(instance.projects),
    tasks: makeTable(instance.tasks),
    calendarBlocks: makeTable(instance.calendarBlocks),
    reminders: makeTable(instance.reminders),
    habits: makeTable(instance.habits),
    habitEntries: makeTable(instance.habitEntries),
    studyPlans: makeTable(instance.studyPlans),
    studyModules: makeTable(instance.studyModules),
    studySessions: makeTable(instance.studySessions),
    braindumpItems: makeTable(instance.braindumpItems),
    reviews: makeTable(instance.reviews),
    pomodoroSessions: makeTable(instance.pomodoroSessions),
    savedInspirations: makeTable(instance.savedInspirations),
    externalEvents: makeTable(instance.externalEvents),
    resources: makeTable(instance.resources),
    settings: makeSettingsTable(instance.settings),
  };
}

type BackupRecord = Record<string, unknown>;
type BackupData = Record<AuroraTableName, BackupRecord[]>;

export async function replaceDexieData(data: BackupData, instance: AuroraDexie = dexieDb): Promise<void> {
  const tables = AURORA_TABLE_NAMES.map((tableName) => instance[tableName] as unknown as Table<BackupRecord, string>);
  await instance.transaction("rw", tables, async () => {
    for (const tableName of AURORA_TABLE_NAMES) {
      const table = instance[tableName] as unknown as Table<BackupRecord, string>;
      await table.clear();
      if (data[tableName].length > 0) {
        await table.bulkPut(data[tableName]);
      }
    }
  });
}

export const db: AuroraDatabase = createDexieDatabase();

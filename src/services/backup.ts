import {
  AURORA_TABLE_NAMES,
  type AuroraDatabase,
  type AuroraTableName,
} from "@/data/persistence/Database";
import { AURORA_SCHEMA_VERSION } from "@/data/persistence/dexie/schema";

export const AURORA_BACKUP_FORMAT = "aurora-backup";
export const AURORA_BACKUP_FORMAT_VERSION = 1;
export const AURORA_APP_VERSION = "0.1.0";
export const AURORA_THEME_KEY = "aurora.theme";
export const RESET_CONFIRMATION_PHRASE = "RESET AURORA";

export type AuroraBackupData = Record<AuroraTableName, Record<string, unknown>[]>;

export interface AuroraBackupPreferences {
  theme?: "light" | "dark";
}

export interface AuroraBackup {
  format: typeof AURORA_BACKUP_FORMAT;
  formatVersion: typeof AURORA_BACKUP_FORMAT_VERSION;
  schemaVersion: typeof AURORA_SCHEMA_VERSION;
  appVersion: string;
  exportedAt: string;
  data: AuroraBackupData;
  preferences: AuroraBackupPreferences;
}

export interface BackupSummary {
  exportedAt: string;
  schemaVersion: number;
  formatVersion: number;
  tableCounts: Record<AuroraTableName, number>;
  totalRecords: number;
  restoresTheme: boolean;
}

interface ValidationResult {
  backup: AuroraBackup;
  summary: BackupSummary;
}

function emptyBackupData(): AuroraBackupData {
  return Object.fromEntries(AURORA_TABLE_NAMES.map((tableName) => [tableName, []])) as unknown as AuroraBackupData;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function getThemePreference(storage: Pick<Storage, "getItem"> | undefined): AuroraBackupPreferences {
  const theme = storage?.getItem(AURORA_THEME_KEY);
  return theme === "dark" || theme === "light" ? { theme } : {};
}

export function canResetAurora(confirmation: string): boolean {
  return confirmation.trim() === RESET_CONFIRMATION_PHRASE;
}

export function backupFileName(exportedAt = new Date()): string {
  const stamp = exportedAt
    .toISOString()
    .slice(0, 16)
    .replace("T", "-")
    .replace(":", "");
  return `aurora-backup-${stamp}.json`;
}

export async function createAuroraBackup(
  db: AuroraDatabase,
  storage: Pick<Storage, "getItem"> | undefined = typeof window === "undefined" ? undefined : window.localStorage,
  exportedAt = new Date(),
): Promise<AuroraBackup> {
  const data = emptyBackupData();
  for (const tableName of AURORA_TABLE_NAMES) {
    data[tableName] = (await db[tableName].getAll()) as unknown as Record<string, unknown>[];
  }

  return {
    format: AURORA_BACKUP_FORMAT,
    formatVersion: AURORA_BACKUP_FORMAT_VERSION,
    schemaVersion: AURORA_SCHEMA_VERSION,
    appVersion: AURORA_APP_VERSION,
    exportedAt: exportedAt.toISOString(),
    data,
    preferences: getThemePreference(storage),
  };
}

export function serializeAuroraBackup(backup: AuroraBackup): string {
  return `${JSON.stringify(backup, null, 2)}\n`;
}

export function downloadJsonFile(contents: string, filename: string): void {
  const blob = new Blob([contents], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
}

export async function downloadAuroraBackup(
  db: AuroraDatabase,
  storage?: Pick<Storage, "getItem">,
  exportedAt = new Date(),
): Promise<AuroraBackup> {
  const backup = await createAuroraBackup(db, storage, exportedAt);
  downloadJsonFile(serializeAuroraBackup(backup), backupFileName(exportedAt));
  return backup;
}

export async function readTextFile(file: File): Promise<string> {
  return file.text();
}

export function parseBackupJson(text: string): unknown {
  try {
    return JSON.parse(text);
  } catch {
    throw new Error("This file is not valid JSON.");
  }
}

function buildSummary(backup: AuroraBackup): BackupSummary {
  const tableCounts = Object.fromEntries(
    AURORA_TABLE_NAMES.map((tableName) => [tableName, backup.data[tableName].length]),
  ) as Record<AuroraTableName, number>;
  return {
    exportedAt: backup.exportedAt,
    schemaVersion: backup.schemaVersion,
    formatVersion: backup.formatVersion,
    tableCounts,
    totalRecords: Object.values(tableCounts).reduce((sum, count) => sum + count, 0),
    restoresTheme: backup.preferences.theme === "dark" || backup.preferences.theme === "light",
  };
}

export function validateAuroraBackup(value: unknown): ValidationResult {
  if (!isRecord(value)) {
    throw new Error("This file is not an Aurora backup.");
  }
  if (value.format !== AURORA_BACKUP_FORMAT) {
    throw new Error("This file is not an Aurora backup.");
  }
  if (value.formatVersion !== AURORA_BACKUP_FORMAT_VERSION) {
    throw new Error("This backup format version is not supported.");
  }
  if (typeof value.schemaVersion !== "number" || value.schemaVersion > AURORA_SCHEMA_VERSION) {
    throw new Error("This backup schema version is not supported.");
  }
  if (typeof value.exportedAt !== "string" || Number.isNaN(Date.parse(value.exportedAt))) {
    throw new Error("This backup has an invalid export date.");
  }
  if (typeof value.appVersion !== "string") {
    throw new Error("This backup is missing the Aurora app version.");
  }
  if (!isRecord(value.data)) {
    throw new Error("This backup is missing table data.");
  }
  if (!isRecord(value.preferences)) {
    throw new Error("This backup is missing preferences.");
  }

  const data = emptyBackupData();
  for (const tableName of AURORA_TABLE_NAMES) {
    const tablePayload = value.data[tableName];
    if (!Array.isArray(tablePayload)) {
      throw new Error(`This backup is missing the ${tableName} table.`);
    }
    for (const record of tablePayload) {
      if (!isRecord(record)) {
        throw new Error(`The ${tableName} table contains an invalid record.`);
      }
      if (tableName === "settings") {
        if (typeof record.key !== "string") {
          throw new Error("The settings table contains a record without a key.");
        }
      } else if (typeof record.id !== "string") {
        throw new Error(`The ${tableName} table contains a record without an id.`);
      }
    }
    data[tableName] = tablePayload as Record<string, unknown>[];
  }

  const preferences: AuroraBackupPreferences = {};
  if (value.preferences.theme === "dark" || value.preferences.theme === "light") {
    preferences.theme = value.preferences.theme;
  }

  const backup: AuroraBackup = {
    format: AURORA_BACKUP_FORMAT,
    formatVersion: AURORA_BACKUP_FORMAT_VERSION,
    schemaVersion: AURORA_SCHEMA_VERSION,
    appVersion: value.appVersion,
    exportedAt: value.exportedAt,
    data,
    preferences,
  };

  return { backup, summary: buildSummary(backup) };
}

export function restoreAuroraPreferences(
  preferences: AuroraBackupPreferences,
  storage: Pick<Storage, "setItem"> | undefined = typeof window === "undefined" ? undefined : window.localStorage,
): void {
  if (preferences.theme && storage) {
    storage.setItem(AURORA_THEME_KEY, preferences.theme);
  }
}

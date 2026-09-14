import { useRef, useState } from "react";
import {
  Cloud,
  Download,
  FileUp,
  Github,
  Mail,
  Moon,
  Music,
  Plus,
  RotateCcw,
  Settings as SettingsIcon,
  Sparkles,
  Sun,
} from "lucide-react";
import { PageHeader } from "@/components/PageHeader";
import { Card, CardHeader, CardTitle } from "@/design-system/Card";
import { Button } from "@/design-system/Button";
import { Checkbox, FieldLabel, Input } from "@/design-system/Field";
import { Modal } from "@/design-system/Modal";
import { reminderHooks } from "@/hooks/entities";
import { useSetting } from "@/hooks/useSetting";
import { DEFAULT_DAILY_CAPACITY_MINUTES } from "@/services/capacity";
import { ReminderModal } from "@/features/settings/ReminderModal";
import { db, replaceDexieData } from "@/data/persistence/dexie/DexieDatabase";
import { resetAndReseed } from "@/data/seed";
import { useQueryClient } from "@tanstack/react-query";
import type { Reminder } from "@/types/entities";
import { cn } from "@/utils/cn";
import { useUIStore } from "@/app/store";
import {
  RESET_CONFIRMATION_PHRASE,
  type AuroraBackup,
  type BackupSummary,
  canResetAurora,
  downloadAuroraBackup,
  parseBackupJson,
  readTextFile,
  restoreAuroraPreferences,
  validateAuroraBackup,
} from "@/services/backup";

type OperationStatus = { tone: "success" | "error" | "info"; message: string };

export function SettingsPage() {
  const { data: reminders = [] } = reminderHooks.useList();
  const saveReminder = reminderHooks.useSave();
  const { value: capacityMinutes, setValue: setCapacityMinutes } = useSetting<number>(
    "capacity.dailyMinutes",
    DEFAULT_DAILY_CAPACITY_MINUTES,
  );
  const { value: showWeekends, setValue: setShowWeekends } = useSetting<boolean>("calendar.showWeekends", true);
  const [editingReminder, setEditingReminder] = useState<Reminder | null>(null);
  const [creatingReminder, setCreatingReminder] = useState(false);
  const [resetting, setResetting] = useState(false);
  const [exporting, setExporting] = useState(false);
  const [importing, setImporting] = useState(false);
  const [status, setStatus] = useState<OperationStatus | null>(null);
  const [pendingBackup, setPendingBackup] = useState<AuroraBackup | null>(null);
  const [backupSummary, setBackupSummary] = useState<BackupSummary | null>(null);
  const [resetConfirmation, setResetConfirmation] = useState("");
  const fileInputRef = useRef<HTMLInputElement>(null);
  const queryClient = useQueryClient();
  const theme = useUIStore((s) => s.theme);
  const toggleTheme = useUIStore((s) => s.toggleTheme);

  async function handleExport() {
    setExporting(true);
    setStatus(null);
    try {
      const backup = await downloadAuroraBackup(db);
      setStatus({
        tone: "success",
        message: `Backup exported with ${Object.values(backup.data).reduce((sum, rows) => sum + rows.length, 0)} records.`,
      });
    } catch (error) {
      setStatus({
        tone: "error",
        message: error instanceof Error ? error.message : "Aurora could not export a backup.",
      });
    } finally {
      setExporting(false);
    }
  }

  async function handleImportFile(file: File) {
    setImporting(true);
    setStatus(null);
    setPendingBackup(null);
    setBackupSummary(null);
    try {
      const parsed = parseBackupJson(await readTextFile(file));
      const { backup, summary } = validateAuroraBackup(parsed);
      setPendingBackup(backup);
      setBackupSummary(summary);
    } catch (error) {
      setStatus({
        tone: "error",
        message: error instanceof Error ? error.message : "Aurora could not read that backup file.",
      });
    } finally {
      setImporting(false);
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  }

  async function confirmImport() {
    if (!pendingBackup) return;
    setImporting(true);
    setStatus(null);
    try {
      await downloadAuroraBackup(db);
      await replaceDexieData(pendingBackup.data);
      restoreAuroraPreferences(pendingBackup.preferences);
      await queryClient.invalidateQueries();
      setStatus({ tone: "success", message: "Backup restored. Reloading Aurora…" });
      window.setTimeout(() => window.location.reload(), 300);
    } catch (error) {
      setStatus({
        tone: "error",
        message: error instanceof Error ? error.message : "Aurora could not restore this backup.",
      });
    } finally {
      setImporting(false);
      setPendingBackup(null);
      setBackupSummary(null);
    }
  }

  async function handleReset() {
    if (!canResetAurora(resetConfirmation)) return;
    setResetting(true);
    setStatus(null);
    try {
      await resetAndReseed(db);
      await queryClient.invalidateQueries();
      setResetConfirmation("");
      setStatus({ tone: "success", message: "Demo data reset complete." });
    } catch (error) {
      setStatus({
        tone: "error",
        message: error instanceof Error ? error.message : "Aurora could not reset demo data.",
      });
    } finally {
      setResetting(false);
    }
  }

  return (
    <div className="mx-auto max-w-3xl px-8 py-8">
      <PageHeader icon={<SettingsIcon size={22} />} title="Settings" subtitle="Capacity, reminders, and data." />

      <Card className="mb-4">
        <CardHeader>
          <CardTitle>Appearance</CardTitle>
        </CardHeader>
        <div className="flex items-center justify-between gap-4 rounded-xl border border-burgundy/10 bg-cream/50 px-4 py-3 dark:border-ivory/10 dark:bg-white/[0.06]">
          <div>
            <p className="text-sm font-medium text-charcoal dark:text-ivory">Theme</p>
            <p className="text-xs text-text-muted dark:text-ivory/55">
              {theme === "dark" ? "Dark editorial mode is active." : "Light editorial mode is active."}
            </p>
          </div>
          <Button variant="secondary" onClick={toggleTheme}>
            {theme === "dark" ? <Sun size={14} /> : <Moon size={14} />}
            {theme === "dark" ? "Light mode" : "Dark mode"}
          </Button>
        </div>
      </Card>

      <Card className="mb-4">
        <CardHeader>
          <CardTitle>Capacity & calendar</CardTitle>
        </CardHeader>
        <div className="grid grid-cols-2 gap-4">
          <div>
            <FieldLabel htmlFor="capacity-minutes">Daily capacity (minutes)</FieldLabel>
            <Input
              id="capacity-minutes"
              type="number"
              value={capacityMinutes}
              onChange={(e) => setCapacityMinutes(Number(e.target.value))}
            />
          </div>
          <div className="flex items-end gap-2 pb-2">
            <Checkbox id="show-weekends" checked={showWeekends} onChange={(e) => setShowWeekends(e.target.checked)} />
            <label htmlFor="show-weekends" className="text-sm text-charcoal/70 dark:text-ivory/70">
              Show weekends on calendar
            </label>
          </div>
        </div>
      </Card>

      <Card className="mb-4">
        <CardHeader>
          <CardTitle>Reminders</CardTitle>
          <Button size="sm" onClick={() => setCreatingReminder(true)}>
            <Plus size={13} /> New reminder
          </Button>
        </CardHeader>
        <div className="space-y-2">
          {reminders.map((r) => (
            <div key={r.id} className="flex items-center justify-between rounded-lg bg-cream/50 px-3 py-2 dark:bg-white/[0.06]">
              <button onClick={() => setEditingReminder(r)} className="text-left text-sm">
                <span className={cn("font-medium text-charcoal dark:text-ivory", !r.enabled && "text-charcoal/40 dark:text-ivory/35")}>{r.label}</span>
                <span className="ml-2 text-xs text-charcoal/40 dark:text-ivory/40">
                  {r.frequency} {r.time ? `· ${r.time}` : ""}
                </span>
              </button>
              <Checkbox
                checked={r.enabled}
                onChange={() => saveReminder.mutate({ ...r, enabled: !r.enabled })}
                aria-label={`Enable ${r.label}`}
              />
            </div>
          ))}
        </div>
      </Card>

      <Card className="mb-4">
        <CardHeader>
          <CardTitle>Coming later</CardTitle>
        </CardHeader>
        <p className="mb-3 text-sm text-charcoal/50 dark:text-ivory/55">
          These connect to external services and ship in a later phase — visible now so the picture stays honest about what's real today.
        </p>
        <div className="grid grid-cols-2 gap-2">
          {[
            { icon: Cloud, label: "Google Calendar import" },
            { icon: Mail, label: "Gmail quick-review" },
            { icon: Music, label: "Spotify" },
            { icon: Sparkles, label: "System notifications" },
            { icon: Github, label: "Saved inspiration import" },
          ].map(({ icon: Icon, label }) => (
            <div
              key={label}
              className="flex cursor-not-allowed items-center gap-2 rounded-lg border border-dashed border-charcoal/15 px-3 py-2 text-sm text-charcoal/35 dark:border-ivory/10 dark:text-ivory/35"
            >
              <Icon size={14} /> {label}
            </div>
          ))}
        </div>
      </Card>

      <Card className="mb-4">
        <CardHeader>
          <CardTitle>Data & backups</CardTitle>
        </CardHeader>
        <p className="mb-4 text-sm text-charcoal/55 dark:text-ivory/55">
          Backups include every Aurora table stored in this browser plus the theme preference. Use this before moving data between localhost and a hosted Amplify URL.
        </p>
        {status && (
          <div
            className={cn(
              "mb-4 rounded-lg border px-3 py-2 text-sm",
              status.tone === "success" && "border-sage/35 bg-pale-sage/35 text-charcoal dark:border-sage/40 dark:bg-sage/15 dark:text-ivory",
              status.tone === "error" && "border-dusty-rose/40 bg-soft-rose/20 text-burgundy dark:border-dusty-rose/40 dark:bg-dusty-rose/15 dark:text-soft-rose",
              status.tone === "info" && "border-burgundy/10 bg-cream/50 text-charcoal/70 dark:border-ivory/10 dark:bg-white/[0.06] dark:text-ivory/70",
            )}
          >
            {status.message}
          </div>
        )}
        <div className="flex flex-wrap gap-2">
          <Button variant="secondary" onClick={handleExport} disabled={exporting || importing}>
            <Download size={14} /> {exporting ? "Exporting…" : "Export Aurora backup"}
          </Button>
          <Button variant="secondary" onClick={() => fileInputRef.current?.click()} disabled={exporting || importing}>
            <FileUp size={14} /> {importing ? "Reading…" : "Import or restore backup"}
          </Button>
          <input
            ref={fileInputRef}
            type="file"
            accept="application/json,.json"
            className="sr-only"
            onChange={(event) => {
              const file = event.target.files?.[0];
              if (file) void handleImportFile(file);
            }}
          />
        </div>
      </Card>

      <Card className="border-dusty-rose/35 bg-soft-rose/10 dark:border-dusty-rose/30 dark:bg-dusty-rose/10">
        <CardHeader>
          <CardTitle>Danger zone</CardTitle>
        </CardHeader>
        <p className="mb-3 text-sm text-charcoal/65 dark:text-ivory/65">
          Reset demo data clears tasks, goals, areas, calendar blocks, reminders, study data, braindump items, reviews, pomodoro sessions, saved inspirations, resources, and settings stored in this browser. Browser-local Aurora data cannot be recovered afterward unless you have a backup.
        </p>
        <p className="mb-4 text-sm text-charcoal/55 dark:text-ivory/55">
          Export a backup first if you may need the current data later. To enable reset, type <span className="font-semibold text-burgundy dark:text-soft-rose">{RESET_CONFIRMATION_PHRASE}</span>.
        </p>
        <div className="mb-3 max-w-sm">
          <FieldLabel htmlFor="reset-confirmation">Reset confirmation</FieldLabel>
          <Input
            id="reset-confirmation"
            value={resetConfirmation}
            onChange={(event) => setResetConfirmation(event.target.value)}
            placeholder={RESET_CONFIRMATION_PHRASE}
            aria-describedby="reset-confirmation-help"
          />
          <p id="reset-confirmation-help" className="mt-1 text-xs text-charcoal/45 dark:text-ivory/45">
            The phrase must match exactly.
          </p>
        </div>
        <Button variant="danger" onClick={handleReset} disabled={resetting || !canResetAurora(resetConfirmation)}>
          <RotateCcw size={14} /> {resetting ? "Resetting…" : "Reset demo data"}
        </Button>
      </Card>

      {backupSummary && pendingBackup && (
        <Modal open={!!backupSummary} onClose={() => {
          if (!importing) {
            setBackupSummary(null);
            setPendingBackup(null);
          }
        }} title="Restore Aurora backup">
          <div className="space-y-4">
            <p className="text-sm text-charcoal/65 dark:text-ivory/65">
              Restoring this backup will replace the data currently stored in this browser. Aurora will automatically download a backup of the current data first.
            </p>
            <div className="rounded-xl border border-burgundy/10 bg-cream/45 p-3 text-sm dark:border-ivory/10 dark:bg-white/[0.06]">
              <dl className="grid grid-cols-2 gap-2">
                <div>
                  <dt className="text-xs text-charcoal/45 dark:text-ivory/45">Export date</dt>
                  <dd className="font-medium text-charcoal dark:text-ivory">{new Date(backupSummary.exportedAt).toLocaleString()}</dd>
                </div>
                <div>
                  <dt className="text-xs text-charcoal/45 dark:text-ivory/45">Schema</dt>
                  <dd className="font-medium text-charcoal dark:text-ivory">v{backupSummary.schemaVersion}</dd>
                </div>
                <div>
                  <dt className="text-xs text-charcoal/45 dark:text-ivory/45">Records</dt>
                  <dd className="font-medium text-charcoal dark:text-ivory">{backupSummary.totalRecords}</dd>
                </div>
                <div>
                  <dt className="text-xs text-charcoal/45 dark:text-ivory/45">Theme</dt>
                  <dd className="font-medium text-charcoal dark:text-ivory">{backupSummary.restoresTheme ? "Included" : "Not included"}</dd>
                </div>
              </dl>
            </div>
            <div className="max-h-44 overflow-auto rounded-xl border border-burgundy/10 dark:border-ivory/10">
              {Object.entries(backupSummary.tableCounts).map(([tableName, count]) => (
                <div key={tableName} className="flex items-center justify-between border-b border-burgundy/5 px-3 py-2 text-sm last:border-b-0 dark:border-ivory/5">
                  <span className="font-medium text-charcoal dark:text-ivory">{tableName}</span>
                  <span className="text-charcoal/50 dark:text-ivory/50">{count}</span>
                </div>
              ))}
            </div>
            <div className="flex justify-end gap-2">
              <Button variant="ghost" onClick={() => {
                setBackupSummary(null);
                setPendingBackup(null);
              }} disabled={importing}>
                Cancel
              </Button>
              <Button variant="danger" onClick={confirmImport} disabled={importing}>
                {importing ? "Restoring…" : "Replace current data"}
              </Button>
            </div>
          </div>
        </Modal>
      )}
      {editingReminder && <ReminderModal open={!!editingReminder} onClose={() => setEditingReminder(null)} reminder={editingReminder} />}
      {creatingReminder && <ReminderModal open={creatingReminder} onClose={() => setCreatingReminder(false)} />}
    </div>
  );
}

import { addDays } from "date-fns";
import { useEffect, useMemo, useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { AlertTriangle, CalendarPlus, Inbox, Trash2 } from "lucide-react";
import { Modal } from "@/design-system/Modal";
import { Button } from "@/design-system/Button";
import { FieldLabel } from "@/design-system/Field";
import { DatePickerField } from "@/design-system/DatePickerField";
import { TimePickerField } from "@/design-system/TimePickerField";
import { settingsTable, taskRepository } from "@/data/repositories";
import { findUnresolvedPreviousTasks, moveTaskToBacklog, removeDependencyReferences, rescheduleTask } from "@/services/rollover";
import { taskHooks } from "@/hooks/entities";
import { toISODate, todayISO } from "@/utils/dates";
import type { Task } from "@/types/entities";

const DISMISS_KEY = "rollover.dismissedDate";

export function UnfinishedTasksModal() {
  const { data: tasks = [] } = taskHooks.useList();
  const [dismissed, setDismissed] = useState(false);
  const [selectedIds, setSelectedIds] = useState<Set<string>>(() => new Set());
  const [rescheduleDates, setRescheduleDates] = useState<Record<string, string>>({});
  const [rescheduleTimes, setRescheduleTimes] = useState<Record<string, string | undefined>>({});
  const queryClient = useQueryClient();
  const today = todayISO();

  const unresolved = useMemo(() => findUnresolvedPreviousTasks(tasks, today), [tasks, today]);
  const selectedTasks = unresolved.filter((task) => selectedIds.has(task.id));

  async function wasDismissedToday() {
    return (await settingsTable.getValue<string>(DISMISS_KEY)) === today;
  }

  const open = unresolved.length > 0 && !dismissed;

  async function refresh() {
    await queryClient.invalidateQueries({ queryKey: [taskHooks.queryKey] });
  }

  async function dismiss() {
    await settingsTable.setValue(DISMISS_KEY, today);
    setDismissed(true);
  }

  useEffect(() => {
    wasDismissedToday().then((value) => setDismissed(value));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [today]);

  async function save(task: Task) {
    await taskRepository.save(task);
    await refresh();
  }

  async function deleteTask(task: Task) {
    if (!window.confirm(`Delete "${task.title}"?`)) return;
    const cleaned = removeDependencyReferences(tasks, task.id);
    await taskRepository.saveMany(cleaned);
    await taskRepository.remove(task.id);
    await refresh();
  }

  async function rescheduleAllToToday() {
    await taskRepository.saveMany(unresolved.map((task) => rescheduleTask(task, today)));
    await refresh();
  }

  async function moveSelectedToBacklog() {
    await taskRepository.saveMany(selectedTasks.map(moveTaskToBacklog));
    setSelectedIds(new Set());
    await refresh();
  }

  function toggleSelected(taskId: string) {
    setSelectedIds((current) => {
      const next = new Set(current);
      if (next.has(taskId)) next.delete(taskId);
      else next.add(taskId);
      return next;
    });
  }

  return (
    <Modal open={open} onClose={dismiss} title="You still have unfinished tasks" className="max-w-3xl">
      <div className="space-y-4">
        <div className="flex items-start gap-2 rounded-lg bg-gold/10 p-3 text-sm text-charcoal dark:text-ivory">
          <AlertTriangle size={16} className="mt-0.5 shrink-0 text-gold" />
          <p>Choose what should happen to each older dated task. Backlog keeps the work without pretending it still belongs yesterday.</p>
        </div>
        <div className="max-h-[52vh] space-y-3 overflow-y-auto pr-1">
          {unresolved.map((task) => (
            <div key={task.id} className="rounded-lg border border-charcoal/10 p-3 dark:border-ivory/10">
              <div className="flex items-start gap-2">
                <input type="checkbox" checked={selectedIds.has(task.id)} onChange={() => toggleSelected(task.id)} />
                <div className="min-w-0 flex-1">
                  <p className="font-medium text-charcoal dark:text-ivory">{task.title}</p>
                  <p className="text-xs text-charcoal/45 dark:text-ivory/50">Scheduled {task.date}</p>
                </div>
              </div>
              <div className="mt-3 grid gap-3 sm:grid-cols-[1fr_1fr_auto_auto_auto] sm:items-end">
                <div>
                  <FieldLabel>Date</FieldLabel>
                  <DatePickerField
                    value={rescheduleDates[task.id] ?? today}
                    onChange={(date) => setRescheduleDates((current) => ({ ...current, [task.id]: date ?? today }))}
                  />
                </div>
                <div>
                  <FieldLabel>Time</FieldLabel>
                  <TimePickerField
                    value={rescheduleTimes[task.id]}
                    onChange={(time) => setRescheduleTimes((current) => ({ ...current, [task.id]: time }))}
                  />
                </div>
                <Button
                  size="sm"
                  onClick={() => save(rescheduleTask(task, rescheduleDates[task.id] ?? today, rescheduleTimes[task.id]))}
                >
                  <CalendarPlus size={13} /> Reschedule
                </Button>
                <Button size="sm" variant="secondary" onClick={() => save(moveTaskToBacklog(task))}>
                  <Inbox size={13} /> Backlog
                </Button>
                <Button size="sm" variant="ghost" onClick={() => deleteTask(task)}>
                  <Trash2 size={13} /> Delete
                </Button>
              </div>
            </div>
          ))}
        </div>
        <div className="flex flex-wrap justify-between gap-2 border-t border-charcoal/[0.06] pt-4 dark:border-ivory/10">
          <div className="flex flex-wrap gap-2">
            <Button variant="secondary" onClick={rescheduleAllToToday}>
              Reschedule all to today
            </Button>
            <Button variant="secondary" disabled={selectedTasks.length === 0} onClick={moveSelectedToBacklog}>
              Move selected to backlog
            </Button>
          </div>
          <div className="flex gap-2">
            <Button variant="ghost" onClick={dismiss}>
              Ask me later
            </Button>
            <Button variant="secondary" onClick={() => save(rescheduleTask(unresolved[0]!, toISODate(addDays(new Date(), 1))))}>
              Tomorrow for first
            </Button>
          </div>
        </div>
      </div>
    </Modal>
  );
}

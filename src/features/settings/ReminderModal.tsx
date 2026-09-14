import { useEffect, useState } from "react";
import { Modal } from "@/design-system/Modal";
import { Button } from "@/design-system/Button";
import { FieldLabel, Input, Select } from "@/design-system/Field";
import { areaHooks, reminderHooks } from "@/hooks/entities";
import { createId, nowISO } from "@/utils/id";
import type { Reminder, ReminderType } from "@/types/entities";

interface ReminderModalProps {
  open: boolean;
  onClose: () => void;
  reminder?: Reminder;
}

function emptyReminder(): Reminder {
  const ts = nowISO();
  return {
    id: createId(),
    label: "",
    type: "checklist",
    frequency: "daily",
    insistence: "medium",
    enabled: true,
    createdAt: ts,
    updatedAt: ts,
  };
}

export function ReminderModal({ open, onClose, reminder }: ReminderModalProps) {
  const [draft, setDraft] = useState<Reminder>(() => reminder ?? emptyReminder());
  const { data: areas = [] } = areaHooks.useList();
  const saveReminder = reminderHooks.useSave();

  useEffect(() => {
    if (open) setDraft(reminder ?? emptyReminder());
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, reminder?.id]);

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!draft.label.trim()) return;
    saveReminder.mutate({ ...draft, updatedAt: nowISO() }, { onSuccess: onClose });
  }

  return (
    <Modal open={open} onClose={onClose} title={reminder ? "Edit reminder" : "New reminder"}>
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <FieldLabel htmlFor="reminder-label">Label</FieldLabel>
          <Input
            id="reminder-label"
            autoFocus
            value={draft.label}
            onChange={(e) => setDraft((d) => ({ ...d, label: e.target.value }))}
            required
          />
        </div>
        <div className="grid grid-cols-2 gap-4">
          <div>
            <FieldLabel htmlFor="reminder-type">Type</FieldLabel>
            <Select
              id="reminder-type"
              value={draft.type}
              onChange={(e) => setDraft((d) => ({ ...d, type: e.target.value as ReminderType }))}
            >
              <option value="checklist">Checklist</option>
              <option value="timed_alert">Timed alert</option>
              <option value="soft">Soft</option>
              <option value="important">Important</option>
              <option value="deadline">Deadline</option>
              <option value="followup">Follow-up</option>
              <option value="closing_ritual">Closing ritual</option>
            </Select>
          </div>
          <div>
            <FieldLabel htmlFor="reminder-frequency">Frequency</FieldLabel>
            <Select
              id="reminder-frequency"
              value={draft.frequency}
              onChange={(e) => setDraft((d) => ({ ...d, frequency: e.target.value as Reminder["frequency"] }))}
            >
              <option value="daily">Daily</option>
              <option value="weekdays">Weekdays</option>
              <option value="weekly">Weekly</option>
              <option value="custom">Custom</option>
            </Select>
          </div>
          <div>
            <FieldLabel htmlFor="reminder-time">Time</FieldLabel>
            <Input
              id="reminder-time"
              type="time"
              value={draft.time ?? ""}
              onChange={(e) => setDraft((d) => ({ ...d, time: e.target.value || undefined }))}
            />
          </div>
          <div>
            <FieldLabel htmlFor="reminder-insistence">Insistence</FieldLabel>
            <Select
              id="reminder-insistence"
              value={draft.insistence}
              onChange={(e) => setDraft((d) => ({ ...d, insistence: e.target.value as Reminder["insistence"] }))}
            >
              <option value="low">Low</option>
              <option value="medium">Medium</option>
              <option value="high">High</option>
            </Select>
          </div>
          <div>
            <FieldLabel htmlFor="reminder-area">Area</FieldLabel>
            <Select
              id="reminder-area"
              value={draft.areaId ?? ""}
              onChange={(e) => setDraft((d) => ({ ...d, areaId: e.target.value || undefined }))}
            >
              <option value="">None</option>
              {areas.map((a) => (
                <option key={a.id} value={a.id}>
                  {a.name}
                </option>
              ))}
            </Select>
          </div>
        </div>
        <div className="flex justify-end gap-2 pt-2">
          <Button type="button" variant="ghost" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit">{reminder ? "Save changes" : "Create reminder"}</Button>
        </div>
      </form>
    </Modal>
  );
}

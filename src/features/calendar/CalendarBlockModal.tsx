import { useEffect, useState } from "react";
import { Trash2 } from "lucide-react";
import { Modal } from "@/design-system/Modal";
import { Button } from "@/design-system/Button";
import { FieldLabel, Select, Textarea, Input } from "@/design-system/Field";
import { DatePickerField } from "@/design-system/DatePickerField";
import { TimePickerField } from "@/design-system/TimePickerField";
import { AreaIcon } from "@/design-system/AreaIcon";
import { areaHooks, calendarBlockHooks } from "@/hooks/entities";
import type { CalendarBlock, CalendarBlockType } from "@/types/entities";
import { nowISO } from "@/utils/id";
import { cn } from "@/utils/cn";

interface CalendarBlockModalProps {
  open: boolean;
  onClose: () => void;
  block: CalendarBlock;
}

export function CalendarBlockModal({ open, onClose, block }: CalendarBlockModalProps) {
  const [draft, setDraft] = useState(block);
  const { data: areas = [] } = areaHooks.useList();
  const saveBlock = calendarBlockHooks.useSave();
  const removeBlock = calendarBlockHooks.useRemove();

  useEffect(() => {
    if (open) setDraft(block);
  }, [block, open]);

  function update<K extends keyof CalendarBlock>(key: K, value: CalendarBlock[K]) {
    setDraft((current) => ({ ...current, [key]: value }));
  }

  function toggleArea(areaId: string) {
    setDraft((current) =>
      current.areaIds.includes(areaId)
        ? { ...current, areaIds: current.areaIds.filter((id) => id !== areaId) }
        : { ...current, areaIds: [...current.areaIds, areaId] },
    );
  }

  function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    if (!draft.title.trim()) return;
    saveBlock.mutate({ ...draft, updatedAt: nowISO() }, { onSuccess: onClose });
  }

  return (
    <Modal open={open} onClose={onClose} title="Edit schedule block" className="max-w-xl">
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <FieldLabel htmlFor="calendar-block-title">Title</FieldLabel>
          <Input
            id="calendar-block-title"
            autoFocus
            value={draft.title}
            onChange={(event) => update("title", event.target.value)}
            required
          />
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <FieldLabel htmlFor="calendar-block-date">Date</FieldLabel>
            <DatePickerField id="calendar-block-date" value={draft.date} onChange={(value) => update("date", value ?? draft.date)} />
          </div>
          <div>
            <FieldLabel htmlFor="calendar-block-type">Type</FieldLabel>
            <Select id="calendar-block-type" value={draft.type} onChange={(event) => update("type", event.target.value as CalendarBlockType)}>
              <option value="event">Event</option>
              <option value="focus">Focus</option>
              <option value="study">Study</option>
              <option value="workout">Workout</option>
              <option value="personal">Personal</option>
              <option value="task">Task</option>
            </Select>
          </div>
          <div>
            <FieldLabel htmlFor="calendar-block-start">Start time</FieldLabel>
            <TimePickerField value={draft.startTime} onChange={(value) => update("startTime", value ?? draft.startTime)} />
          </div>
          <div>
            <FieldLabel htmlFor="calendar-block-end">End time</FieldLabel>
            <TimePickerField value={draft.endTime} onChange={(value) => update("endTime", value ?? draft.endTime)} />
          </div>
        </div>

        <div>
          <FieldLabel>Areas</FieldLabel>
          <div className="flex flex-wrap gap-1.5">
            {areas.map((area) => (
              <button
                type="button"
                key={area.id}
                onClick={() => toggleArea(area.id)}
                className={cn(
                  "flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-medium transition-colors duration-fast",
                  draft.areaIds.includes(area.id)
                    ? "border-dusty-rose bg-dusty-rose/15 text-plum-grey"
                    : "border-charcoal/10 text-charcoal/60 hover:bg-cream dark:text-ivory/60 dark:hover:bg-white/[0.06]",
                )}
              >
                <AreaIcon name={area.icon} size={12} />
                {area.name}
              </button>
            ))}
          </div>
        </div>

        <div>
          <FieldLabel htmlFor="calendar-block-notes">Notes</FieldLabel>
          <Textarea id="calendar-block-notes" value={draft.notes} onChange={(event) => update("notes", event.target.value)} rows={3} />
        </div>

        <div className="flex items-center justify-between gap-2 pt-2">
          <Button
            type="button"
            variant="ghost"
            className="text-dusty-rose hover:bg-dusty-rose/10"
            onClick={() => {
              if (window.confirm(`Delete "${block.title}"? This can't be undone.`)) {
                removeBlock.mutate(block.id, { onSuccess: onClose });
              }
            }}
          >
            <Trash2 size={14} /> Delete
          </Button>
          <div className="flex gap-2">
            <Button type="button" variant="ghost" onClick={onClose}>
              Cancel
            </Button>
            <Button type="submit">Save changes</Button>
          </div>
        </div>
      </form>
    </Modal>
  );
}

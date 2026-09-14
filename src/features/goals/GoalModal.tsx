import { useEffect, useState } from "react";
import { Modal } from "@/design-system/Modal";
import { Button } from "@/design-system/Button";
import { FieldLabel, Input, Select, Textarea } from "@/design-system/Field";
import { areaHooks, goalHooks } from "@/hooks/entities";
import { createId, nowISO } from "@/utils/id";
import { todayISO } from "@/utils/dates";
import type { Goal, ProgressMode } from "@/types/entities";
import { AreaIcon } from "@/design-system/AreaIcon";
import { cn } from "@/utils/cn";

interface GoalModalProps {
  open: boolean;
  onClose: () => void;
  goal?: Goal;
}

function emptyGoal(): Goal {
  const ts = nowISO();
  return {
    id: createId(),
    title: "",
    description: "",
    why: "",
    areaIds: [],
    startDate: todayISO(),
    status: "not_started",
    strategicPriority: "medium",
    horizon: "dated",
    progressMode: "tasks",
    successMetric: "",
    milestones: [],
    risks: "",
    notes: "",
    createdAt: ts,
    updatedAt: ts,
  };
}

export function GoalModal({ open, onClose, goal }: GoalModalProps) {
  const [draft, setDraft] = useState<Goal>(() => goal ?? emptyGoal());
  const { data: areas = [] } = areaHooks.useList();
  const saveGoal = goalHooks.useSave();

  useEffect(() => {
    if (open) setDraft(goal ?? emptyGoal());
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, goal?.id]);

  function update<K extends keyof Goal>(key: K, value: Goal[K]) {
    setDraft((d) => ({ ...d, [key]: value }));
  }

  function toggleArea(areaId: string) {
    setDraft((d) =>
      d.areaIds.includes(areaId) ? { ...d, areaIds: d.areaIds.filter((id) => id !== areaId) } : { ...d, areaIds: [...d.areaIds, areaId] },
    );
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!draft.title.trim()) return;
    saveGoal.mutate({ ...draft, updatedAt: nowISO() }, { onSuccess: onClose });
  }

  return (
    <Modal open={open} onClose={onClose} title={goal ? "Edit goal" : "New long-term goal"} className="max-w-2xl">
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <FieldLabel htmlFor="goal-title">Title</FieldLabel>
          <Input id="goal-title" autoFocus value={draft.title} onChange={(e) => update("title", e.target.value)} required />
        </div>
        <div>
          <FieldLabel htmlFor="goal-why">Why this matters</FieldLabel>
          <Textarea id="goal-why" value={draft.why} onChange={(e) => update("why", e.target.value)} rows={2} />
        </div>
        <div>
          <FieldLabel htmlFor="goal-description">Description</FieldLabel>
          <Textarea id="goal-description" value={draft.description} onChange={(e) => update("description", e.target.value)} rows={2} />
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
                    : "border-charcoal/10 text-charcoal/60 hover:bg-cream",
                )}
              >
                <AreaIcon name={area.icon} size={12} />
                {area.name}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3">
          <div>
            <FieldLabel htmlFor="goal-start">Start date</FieldLabel>
            <Input id="goal-start" type="date" value={draft.startDate} onChange={(e) => update("startDate", e.target.value)} />
          </div>
          <div>
            <FieldLabel htmlFor="goal-target">Target date</FieldLabel>
            <Input
              id="goal-target"
              type="date"
              value={draft.targetDate ?? ""}
              onChange={(e) => update("targetDate", e.target.value || undefined)}
            />
          </div>
          <div>
            <FieldLabel htmlFor="goal-horizon">Horizon</FieldLabel>
            <Select id="goal-horizon" value={draft.horizon} onChange={(e) => update("horizon", e.target.value as Goal["horizon"])}>
              <option value="dated">Has a close date</option>
              <option value="ongoing">Ongoing</option>
            </Select>
          </div>
          <div>
            <FieldLabel htmlFor="goal-priority">Strategic priority</FieldLabel>
            <Select
              id="goal-priority"
              value={draft.strategicPriority}
              onChange={(e) => update("strategicPriority", e.target.value as Goal["strategicPriority"])}
            >
              <option value="high">High</option>
              <option value="medium">Medium</option>
              <option value="low">Low</option>
            </Select>
          </div>
          <div>
            <FieldLabel htmlFor="goal-status">Status</FieldLabel>
            <Select id="goal-status" value={draft.status} onChange={(e) => update("status", e.target.value as Goal["status"])}>
              <option value="not_started">Not started</option>
              <option value="active">Active</option>
              <option value="on_hold">On hold</option>
              <option value="achieved">Achieved</option>
              <option value="needs_review">Needs review</option>
              <option value="dropped">Dropped</option>
            </Select>
          </div>
          <div>
            <FieldLabel htmlFor="goal-progress-mode">Progress tracked by</FieldLabel>
            <Select
              id="goal-progress-mode"
              value={draft.progressMode}
              onChange={(e) => update("progressMode", e.target.value as ProgressMode)}
            >
              <option value="tasks">Tasks completed</option>
              <option value="milestones">Milestones</option>
              <option value="manual_percent">Manual %</option>
              <option value="hours">Hours</option>
              <option value="units">Units</option>
              <option value="custom_metric">Custom metric</option>
            </Select>
          </div>
        </div>

        {draft.progressMode === "manual_percent" && (
          <div>
            <FieldLabel htmlFor="goal-manual-pct">Manual progress (%)</FieldLabel>
            <Input
              id="goal-manual-pct"
              type="number"
              min={0}
              max={100}
              value={draft.manualProgressPercent ?? 0}
              onChange={(e) => update("manualProgressPercent", Number(e.target.value))}
            />
          </div>
        )}

        {(draft.progressMode === "hours" || draft.progressMode === "units" || draft.progressMode === "custom_metric") && (
          <div className="grid grid-cols-3 gap-4">
            <div>
              <FieldLabel htmlFor="goal-current-units">Current</FieldLabel>
              <Input
                id="goal-current-units"
                type="number"
                value={draft.currentUnits ?? 0}
                onChange={(e) => update("currentUnits", Number(e.target.value))}
              />
            </div>
            <div>
              <FieldLabel htmlFor="goal-target-units">Target</FieldLabel>
              <Input
                id="goal-target-units"
                type="number"
                value={draft.targetUnits ?? 0}
                onChange={(e) => update("targetUnits", Number(e.target.value))}
              />
            </div>
            <div>
              <FieldLabel htmlFor="goal-unit-label">Unit label</FieldLabel>
              <Input id="goal-unit-label" value={draft.unitLabel ?? ""} onChange={(e) => update("unitLabel", e.target.value)} />
            </div>
          </div>
        )}

        <div>
          <FieldLabel htmlFor="goal-metric">Success metric</FieldLabel>
          <Input id="goal-metric" value={draft.successMetric} onChange={(e) => update("successMetric", e.target.value)} />
        </div>

        <div>
          <FieldLabel htmlFor="goal-risks">Risks / blockers</FieldLabel>
          <Textarea id="goal-risks" value={draft.risks} onChange={(e) => update("risks", e.target.value)} rows={2} />
        </div>

        <div className="flex justify-end gap-2 pt-2">
          <Button type="button" variant="ghost" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit">{goal ? "Save changes" : "Create goal"}</Button>
        </div>
      </form>
    </Modal>
  );
}

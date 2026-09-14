import { useEffect, useState } from "react";
import { Trash2 } from "lucide-react";
import { Modal } from "@/design-system/Modal";
import { Button } from "@/design-system/Button";
import { FieldLabel, Input, Select, Textarea } from "@/design-system/Field";
import { DatePickerField } from "@/design-system/DatePickerField";
import { TimePickerField } from "@/design-system/TimePickerField";
import { areaHooks, goalHooks, monthlyObjectiveHooks, projectHooks, taskHooks, weeklyOutcomeHooks } from "@/hooks/entities";
import { createId, nowISO } from "@/utils/id";
import { todayISO } from "@/utils/dates";
import type { Task, TaskEffort, TaskEnergy, TaskPriority } from "@/types/entities";
import { AreaIcon } from "@/design-system/AreaIcon";
import { cn } from "@/utils/cn";

interface TaskModalProps {
  open: boolean;
  onClose: () => void;
  task?: Task;
  initial?: Partial<Task>;
  onSaved?: (task: Task) => void;
}

function emptyTask(initial?: Partial<Task>): Task {
  const ts = nowISO();
  return {
    id: createId(),
    title: "",
    description: "",
    status: "not_started",
    priority: "medium",
    manualPriorityPin: false,
    effort: "m",
    energy: "medium",
    areaIds: [],
    dependencies: [],
    createdAt: ts,
    updatedAt: ts,
    postponedCount: 0,
    postponeReasons: [],
    notes: "",
    date: todayISO(),
    deadline: todayISO(),
    ...initial,
  };
}

export function TaskModal({ open, onClose, task, initial, onSaved }: TaskModalProps) {
  const [draft, setDraft] = useState<Task>(() => task ?? emptyTask(initial));
  const { data: areas = [] } = areaHooks.useList();
  const { data: goals = [] } = goalHooks.useList();
  const { data: objectives = [] } = monthlyObjectiveHooks.useList();
  const { data: outcomes = [] } = weeklyOutcomeHooks.useList();
  const { data: projects = [] } = projectHooks.useList();
  const saveTask = taskHooks.useSave();
  const removeTask = taskHooks.useRemove();

  useEffect(() => {
    if (open) setDraft(task ?? emptyTask(initial));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, task?.id]);

  function update<K extends keyof Task>(key: K, value: Task[K]) {
    setDraft((d) => ({ ...d, [key]: value }));
  }

  function toggleArea(areaId: string) {
    setDraft((d) =>
      d.areaIds.includes(areaId)
        ? { ...d, areaIds: d.areaIds.filter((id) => id !== areaId) }
        : { ...d, areaIds: [...d.areaIds, areaId] },
    );
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!draft.title.trim()) return;
    const toSave: Task = { ...draft, updatedAt: nowISO() };
    saveTask.mutate(toSave, {
      onSuccess: () => {
        onSaved?.(toSave);
        onClose();
      },
    });
  }

  const filteredObjectives = objectives.filter((o) => !draft.goalId || o.goalId === draft.goalId);
  const filteredOutcomes = outcomes.filter(
    (o) => !draft.monthlyObjectiveId || o.monthlyObjectiveId === draft.monthlyObjectiveId,
  );

  return (
    <Modal open={open} onClose={onClose} title={task ? "Edit task" : "New task"} className="max-w-2xl">
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <FieldLabel htmlFor="task-title">Title</FieldLabel>
          <Input
            id="task-title"
            autoFocus
            value={draft.title}
            onChange={(e) => update("title", e.target.value)}
            placeholder="What needs to happen?"
            required
          />
        </div>

        <div>
          <FieldLabel htmlFor="task-description">Description</FieldLabel>
          <Textarea
            id="task-description"
            value={draft.description}
            onChange={(e) => update("description", e.target.value)}
            rows={2}
          />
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

        <div className="grid grid-cols-2 gap-4">
          <div>
            <FieldLabel htmlFor="task-date">Date</FieldLabel>
            <DatePickerField id="task-date" value={draft.date} onChange={(v) => update("date", v)} />
          </div>
          <div>
            <FieldLabel htmlFor="task-deadline">Deadline</FieldLabel>
            <DatePickerField id="task-deadline" value={draft.deadline} onChange={(v) => update("deadline", v)} clearable />
          </div>
          <div>
            <FieldLabel htmlFor="task-start">Start time</FieldLabel>
            <TimePickerField value={draft.startTime} onChange={(v) => update("startTime", v)} />
          </div>
          <div>
            <FieldLabel htmlFor="task-end">End time</FieldLabel>
            <TimePickerField value={draft.endTime} onChange={(v) => update("endTime", v)} />
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3">
          <div>
            <FieldLabel htmlFor="task-estimate">Est. minutes</FieldLabel>
            <Input
              id="task-estimate"
              type="number"
              min={0}
              value={draft.estimatedMinutes ?? ""}
              onChange={(e) => update("estimatedMinutes", e.target.value ? Number(e.target.value) : undefined)}
            />
          </div>
          <div>
            <FieldLabel htmlFor="task-status">Status</FieldLabel>
            <Select id="task-status" value={draft.status} onChange={(e) => update("status", e.target.value as Task["status"])}>
              <option value="not_started">Not started</option>
              <option value="in_progress">In progress</option>
              <option value="blocked">Blocked</option>
              <option value="done">Done</option>
              <option value="needs_review">Needs review</option>
            </Select>
          </div>
        </div>

        <div className="grid grid-cols-3 gap-4">
          <div>
            <FieldLabel htmlFor="task-priority">Priority</FieldLabel>
            <Select
              id="task-priority"
              value={draft.priority}
              onChange={(e) => update("priority", e.target.value as TaskPriority)}
            >
              <option value="low">Low</option>
              <option value="medium">Medium</option>
              <option value="high">High</option>
              <option value="critical">Critical</option>
            </Select>
          </div>
          <div>
            <FieldLabel htmlFor="task-effort">Effort</FieldLabel>
            <Select id="task-effort" value={draft.effort} onChange={(e) => update("effort", e.target.value as TaskEffort)}>
              <option value="xs">XS</option>
              <option value="s">S</option>
              <option value="m">M</option>
              <option value="l">L</option>
              <option value="xl">XL</option>
            </Select>
          </div>
          <div>
            <FieldLabel htmlFor="task-energy">Energy</FieldLabel>
            <Select id="task-energy" value={draft.energy} onChange={(e) => update("energy", e.target.value as TaskEnergy)}>
              <option value="low">Low</option>
              <option value="medium">Medium</option>
              <option value="high">High</option>
            </Select>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <FieldLabel htmlFor="task-goal">Goal</FieldLabel>
            <Select
              id="task-goal"
              value={draft.goalId ?? ""}
              onChange={(e) =>
                setDraft((d) => ({
                  ...d,
                  goalId: e.target.value || undefined,
                  monthlyObjectiveId: undefined,
                  weeklyOutcomeId: undefined,
                }))
              }
            >
              <option value="">None</option>
              {goals.map((g) => (
                <option key={g.id} value={g.id}>
                  {g.title}
                </option>
              ))}
            </Select>
          </div>
          <div>
            <FieldLabel htmlFor="task-objective">Monthly objective</FieldLabel>
            <Select
              id="task-objective"
              value={draft.monthlyObjectiveId ?? ""}
              onChange={(e) => setDraft((d) => ({ ...d, monthlyObjectiveId: e.target.value || undefined, weeklyOutcomeId: undefined }))}
            >
              <option value="">None</option>
              {filteredObjectives.map((o) => (
                <option key={o.id} value={o.id}>
                  {o.title}
                </option>
              ))}
            </Select>
          </div>
          <div>
            <FieldLabel htmlFor="task-outcome">Weekly outcome</FieldLabel>
            <Select
              id="task-outcome"
              value={draft.weeklyOutcomeId ?? ""}
              onChange={(e) => update("weeklyOutcomeId", e.target.value || undefined)}
            >
              <option value="">None</option>
              {filteredOutcomes.map((o) => (
                <option key={o.id} value={o.id}>
                  {o.title}
                </option>
              ))}
            </Select>
          </div>
          <div>
            <FieldLabel htmlFor="task-project">Project</FieldLabel>
            <Select id="task-project" value={draft.projectId ?? ""} onChange={(e) => update("projectId", e.target.value || undefined)}>
              <option value="">None</option>
              {projects.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name}
                </option>
              ))}
            </Select>
          </div>
        </div>

        <div>
          <FieldLabel htmlFor="task-notes">Notes</FieldLabel>
          <Textarea id="task-notes" value={draft.notes} onChange={(e) => update("notes", e.target.value)} rows={2} />
        </div>

        <div className="flex items-center justify-between gap-2 pt-2">
          {task ? (
            <Button
              type="button"
              variant="ghost"
              className="text-dusty-rose hover:bg-dusty-rose/10"
              onClick={() => {
                if (window.confirm(`Delete "${task.title}"? This can't be undone.`)) {
                  removeTask.mutate(task.id, { onSuccess: onClose });
                }
              }}
            >
              <Trash2 size={14} /> Delete
            </Button>
          ) : (
            <span />
          )}
          <div className="flex gap-2">
            <Button type="button" variant="ghost" onClick={onClose}>
              Cancel
            </Button>
            <Button type="submit">{task ? "Save changes" : "Create task"}</Button>
          </div>
        </div>
      </form>
    </Modal>
  );
}

import { useMemo, useState } from "react";
import { motion } from "framer-motion";
import { Archive, Edit3, Inbox, Plus, Sparkles, Trash2 } from "lucide-react";
import { PageHeader } from "@/components/PageHeader";
import { Card } from "@/design-system/Card";
import { Button } from "@/design-system/Button";
import { Badge } from "@/design-system/Badge";
import { EmptyState } from "@/design-system/EmptyState";
import { FieldLabel, Input, Select, Textarea } from "@/design-system/Field";
import { DatePickerField } from "@/design-system/DatePickerField";
import { TimePickerField } from "@/design-system/TimePickerField";
import { Modal } from "@/design-system/Modal";
import { areaHooks, braindumpHooks, goalHooks, projectHooks, taskHooks } from "@/hooks/entities";
import { classificationProvider } from "@/services/ClassificationProvider";
import { TaskModal } from "@/features/tasks/TaskModal";
import { AreaIcon } from "@/design-system/AreaIcon";
import { areaColorClasses } from "@/design-system/tokens";
import { nowISO, createId } from "@/utils/id";
import type { BraindumpItem, TaskEffort, TaskEnergy, TaskPriority } from "@/types/entities";
import { cn } from "@/utils/cn";
import { PlanningEngine, commitPlanningProposal, planningInputFromBrainDump, type PlanningProposal, type PlanningProposalTask } from "@/services/planning";
import { areaRepository, calendarBlockRepository, projectRepository, taskRepository } from "@/data/repositories";

export function BraindumpPage() {
  const { data: items = [] } = braindumpHooks.useList();
  const { data: areas = [] } = areaHooks.useList();
  const { data: projects = [] } = projectHooks.useList();
  const { data: tasks = [] } = taskHooks.useList();
  const saveItem = braindumpHooks.useSave();
  const saveGoal = goalHooks.useSave();
  const saveProject = projectHooks.useSave();

  const [taskModalItem, setTaskModalItem] = useState<BraindumpItem | null>(null);
  const [editingItem, setEditingItem] = useState<BraindumpItem | null>(null);
  const [proposalItem, setProposalItem] = useState<BraindumpItem | null>(null);
  const [proposal, setProposal] = useState<PlanningProposal | null>(null);

  const inboxItems = useMemo(
    () => items.filter((i) => i.status === "inbox").sort((a, b) => b.capturedAt.localeCompare(a.capturedAt)),
    [items],
  );
  const processedCount = items.length - inboxItems.length;

  function withBrainDumpDefaults(item: BraindumpItem): BraindumpItem {
    return {
      ...item,
      createdAt: item.createdAt ?? item.capturedAt,
      updatedAt: item.updatedAt ?? item.capturedAt,
      generatedTaskIds: item.generatedTaskIds ?? [],
      generatedProjectIds: item.generatedProjectIds ?? [],
      generatedAreaIds: item.generatedAreaIds ?? [],
    };
  }

  function markStatus(item: BraindumpItem, status: BraindumpItem["status"], extra?: Partial<BraindumpItem>) {
    saveItem.mutate({ ...withBrainDumpDefaults(item), status, updatedAt: nowISO(), ...extra });
  }

  function analyze(item: BraindumpItem) {
    const hasGenerated = (item.generatedTaskIds?.length ?? 0) > 0 || Boolean(item.convertedToId);
    if (hasGenerated && !window.confirm("This brain dump already produced tasks. Re-run analysis without duplicating old tasks?")) return;
    const input = planningInputFromBrainDump(item.text);
    const next = new PlanningEngine().createProposal(input, { areas, projects, tasks });
    setProposalItem(item);
    setProposal(next);
    saveItem.mutate({
      ...withBrainDumpDefaults(item),
      planningInput: input,
      planningProposal: next,
      lastAnalyzedAt: nowISO(),
      updatedAt: nowISO(),
    });
  }

  async function confirmProposal(nextProposal: PlanningProposal) {
    if (!proposalItem) return;
    const result = await commitPlanningProposal(nextProposal, {
      areaRepository,
      projectRepository,
      taskRepository,
      calendarBlockRepository,
    });
    saveItem.mutate({
      ...withBrainDumpDefaults(proposalItem),
      status: "processed",
      convertedToType: "task",
      convertedToId: result.taskIds[0],
      generatedTaskIds: result.taskIds,
      generatedProjectIds: result.projectIds,
      generatedAreaIds: result.areaIds,
      planningProposal: nextProposal,
      lastAnalyzedAt: nowISO(),
      updatedAt: nowISO(),
    });
    setProposal(null);
    setProposalItem(null);
  }

  function convertToProject(item: BraindumpItem) {
    const id = createId();
    saveProject.mutate({
      id,
      name: item.text,
      description: "",
      areaIds: [],
      status: "backlog",
      notes: "",
      createdAt: nowISO(),
      updatedAt: nowISO(),
    });
    markStatus(item, "processed", { convertedToType: "project", convertedToId: id });
  }

  function convertToGoal(item: BraindumpItem) {
    const id = createId();
    saveGoal.mutate({
      id,
      title: item.text,
      description: "",
      why: "",
      areaIds: [],
      startDate: nowISO().slice(0, 10),
      status: "not_started",
      strategicPriority: "medium",
      horizon: "dated",
      progressMode: "tasks",
      successMetric: "",
      milestones: [],
      risks: "",
      notes: "",
      createdAt: nowISO(),
      updatedAt: nowISO(),
    });
    markStatus(item, "processed", { convertedToType: "goal", convertedToId: id });
  }

  return (
    <div className="mx-auto max-w-3xl px-8 py-8">
      <PageHeader
        icon={<Inbox size={22} />}
        title="Braindump"
        subtitle={`${inboxItems.length} item${inboxItems.length === 1 ? "" : "s"} to process · ${processedCount} processed`}
      />

      {inboxItems.length === 0 ? (
        <EmptyState
          title="Inbox zero"
          description="Press C anywhere to capture a new idea instantly — no need to organize it now."
        />
      ) : (
        <div className="space-y-3">
          {inboxItems.map((item) => {
            const suggestion = classificationProvider.classify(item.text, { areas, projects });
            const primaryArea = areas.find((a) => suggestion.areaIds.includes(a.id));
            return (
              <motion.div key={item.id} layout initial={false} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                <Card className={cn("border-l-4", primaryArea ? areaColorClasses[primaryArea.color].borderLeft : "border-l-charcoal/20")}>
                  <p className="whitespace-pre-wrap text-sm text-charcoal dark:text-ivory">{item.text}</p>
                  <div className="mt-2 flex flex-wrap items-center gap-1.5">
                    <Badge tone="lavender">Suggested: {suggestion.itemType.replace("_", " ")}</Badge>
                    {suggestion.areaIds.map((areaId) => {
                      const area = areas.find((a) => a.id === areaId);
                      if (!area) return null;
                      return (
                        <span
                          key={areaId}
                          className={cn(
                            "inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-medium",
                            areaColorClasses[area.color].bg,
                            areaColorClasses[area.color].solidText,
                          )}
                        >
                          <AreaIcon name={area.icon} size={11} /> {area.name}
                        </span>
                      );
                    })}
                    {suggestion.priority && <Badge tone="gold">{suggestion.priority} priority</Badge>}
                    {suggestion.date && <Badge tone="rose">on {suggestion.date}</Badge>}
                  </div>
                  <p className="mt-1.5 text-xs text-charcoal/40 dark:text-ivory/50">{suggestion.reasons.join(" · ")}</p>

                  <div className="mt-3 flex flex-wrap items-center gap-2 border-t border-charcoal/[0.06] pt-3 dark:border-ivory/10">
                    <Button size="sm" onClick={() => setTaskModalItem(item)}>
                      <Sparkles size={13} /> Convert to task
                    </Button>
                    <Button size="sm" variant="secondary" onClick={() => analyze(item)}>
                      <Sparkles size={13} /> Analyze
                    </Button>
                    <Button size="sm" variant="ghost" onClick={() => setEditingItem(item)}>
                      <Edit3 size={13} /> Edit
                    </Button>
                    <Button size="sm" variant="secondary" onClick={() => convertToProject(item)}>
                      To project
                    </Button>
                    <Button size="sm" variant="secondary" onClick={() => convertToGoal(item)}>
                      To goal
                    </Button>
                    <Button size="sm" variant="ghost" onClick={() => markStatus(item, "processed", { convertedToType: "note" })}>
                      Keep as note
                    </Button>
                    <button
                      title="Coming later: content idea board"
                      disabled
                      className={cn("ml-auto text-xs text-charcoal/30 cursor-not-allowed dark:text-ivory/30")}
                    >
                      Content idea (coming later)
                    </button>
                    <Button size="sm" variant="ghost" onClick={() => markStatus(item, "archived")}>
                      <Archive size={13} />
                    </Button>
                    <Button size="sm" variant="ghost" onClick={() => markStatus(item, "discarded")}>
                      <Trash2 size={13} />
                    </Button>
                  </div>
                </Card>
              </motion.div>
            );
          })}
        </div>
      )}

      {taskModalItem && (
        <TaskModal
          open={!!taskModalItem}
          onClose={() => setTaskModalItem(null)}
          initial={{
            title: taskModalItem.text,
            areaIds: classificationProvider.classify(taskModalItem.text, { areas, projects }).areaIds,
            priority: classificationProvider.classify(taskModalItem.text, { areas, projects }).priority ?? "medium",
            date: classificationProvider.classify(taskModalItem.text, { areas, projects }).date,
            projectId: classificationProvider.classify(taskModalItem.text, { areas, projects }).projectId,
          }}
          onSaved={(task) => {
            markStatus(taskModalItem, "processed", { convertedToType: "task", convertedToId: task.id });
            setTaskModalItem(null);
          }}
        />
      )}
      {editingItem && (
        <EditBrainDumpModal
          item={withBrainDumpDefaults(editingItem)}
          onClose={() => setEditingItem(null)}
          onSave={(item, reanalyze) => {
            saveItem.mutate({ ...item, updatedAt: nowISO() }, { onSuccess: () => reanalyze && analyze(item) });
            setEditingItem(null);
          }}
        />
      )}
      {proposal && (
        <PlanningProposalModal
          proposal={proposal}
          areas={areas}
          projects={projects}
          onChange={setProposal}
          onClose={() => {
            setProposal(null);
            setProposalItem(null);
          }}
          onConfirm={confirmProposal}
        />
      )}
    </div>
  );
}

function EditBrainDumpModal({
  item,
  onClose,
  onSave,
}: {
  item: BraindumpItem;
  onClose: () => void;
  onSave: (item: BraindumpItem, reanalyze: boolean) => void;
}) {
  const [text, setText] = useState(item.text);

  return (
    <Modal open onClose={onClose} title="Edit brain dump" className="max-w-2xl">
      <div className="space-y-4">
        <div>
          <FieldLabel htmlFor="brain-dump-edit">Raw text</FieldLabel>
          <Textarea id="brain-dump-edit" rows={8} value={text} onChange={(event) => setText(event.target.value)} />
        </div>
        <p className="text-xs text-charcoal/45 dark:text-ivory/50">
          Created {item.createdAt?.slice(0, 10) ?? item.capturedAt.slice(0, 10)}
          {item.lastAnalyzedAt ? ` · last analyzed ${item.lastAnalyzedAt.slice(0, 10)}` : ""}
        </p>
        <div className="flex justify-end gap-2">
          <Button variant="secondary" onClick={() => onSave({ ...item, text }, false)}>
            Save
          </Button>
          <Button onClick={() => onSave({ ...item, text }, true)}>
            Save and analyze
          </Button>
        </div>
      </div>
    </Modal>
  );
}

function PlanningProposalModal({
  proposal,
  areas,
  projects,
  onChange,
  onClose,
  onConfirm,
}: {
  proposal: PlanningProposal;
  areas: { id: string; name: string }[];
  projects: { id: string; name: string }[];
  onChange: (proposal: PlanningProposal) => void;
  onClose: () => void;
  onConfirm: (proposal: PlanningProposal) => void;
}) {
  function updateTask(index: number, patch: Partial<PlanningProposalTask>) {
    onChange({
      ...proposal,
      tasksToCreate: proposal.tasksToCreate.map((task, i) => (i === index ? { ...task, ...patch } : task)),
    });
  }

  function removeTask(index: number) {
    onChange({ ...proposal, tasksToCreate: proposal.tasksToCreate.filter((_, i) => i !== index) });
  }

  function addTask() {
    onChange({
      ...proposal,
      tasksToCreate: [
        ...proposal.tasksToCreate,
        {
          id: createId(),
          title: "",
          description: "",
          notes: "",
          status: "not_started",
          priority: "medium",
          effort: "m",
          energy: "medium",
          estimatedMinutes: 60,
          areaIds: [],
          dependencies: [],
          schedule: false,
          explanation: "Added during review.",
        },
      ],
    });
  }

  return (
    <Modal open onClose={onClose} title="Planning proposal" className="max-w-5xl">
      <div className="space-y-4">
        {proposal.warnings.length > 0 && (
          <div className="rounded-lg border border-dusty-rose/30 bg-dusty-rose/10 p-3 text-sm text-charcoal dark:text-ivory">
            {proposal.warnings.join(" ")}
          </div>
        )}
        <div className="max-h-[62vh] space-y-3 overflow-y-auto pr-1">
          {proposal.tasksToCreate.map((task, index) => (
            <div key={task.id} className="rounded-lg border border-charcoal/10 p-3 dark:border-ivory/10">
              <div className="grid gap-3 md:grid-cols-[1.5fr_1fr_1fr]">
                <div>
                  <FieldLabel>Title</FieldLabel>
                  <Input value={task.title} onChange={(event) => updateTask(index, { title: event.target.value })} />
                </div>
                <div>
                  <FieldLabel>Area</FieldLabel>
                  <Select
                    value={task.areaIds[0] ?? ""}
                    onChange={(event) => updateTask(index, { areaIds: event.target.value ? [event.target.value] : [] })}
                  >
                    <option value="">None</option>
                    {areas.map((area) => (
                      <option key={area.id} value={area.id}>
                        {area.name}
                      </option>
                    ))}
                  </Select>
                </div>
                <div>
                  <FieldLabel>Project</FieldLabel>
                  <Select value={task.projectId ?? ""} onChange={(event) => updateTask(index, { projectId: event.target.value || undefined })}>
                    <option value="">None</option>
                    {projects.map((project) => (
                      <option key={project.id} value={project.id}>
                        {project.name}
                      </option>
                    ))}
                    {proposal.projectsToCreate.map((project) => (
                      <option key={project.id} value={project.id}>
                        {project.name} (new)
                      </option>
                    ))}
                  </Select>
                </div>
              </div>
              <div className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-6">
                <div>
                  <FieldLabel>Priority</FieldLabel>
                  <Select value={task.priority} onChange={(event) => updateTask(index, { priority: event.target.value as TaskPriority })}>
                    <option value="low">Low</option>
                    <option value="medium">Medium</option>
                    <option value="high">High</option>
                    <option value="critical">Critical</option>
                  </Select>
                </div>
                <div>
                  <FieldLabel>Effort</FieldLabel>
                  <Select value={task.effort} onChange={(event) => updateTask(index, { effort: event.target.value as TaskEffort })}>
                    <option value="xs">XS</option>
                    <option value="s">S</option>
                    <option value="m">M</option>
                    <option value="l">L</option>
                    <option value="xl">XL</option>
                  </Select>
                </div>
                <div>
                  <FieldLabel>Energy</FieldLabel>
                  <Select value={task.energy} onChange={(event) => updateTask(index, { energy: event.target.value as TaskEnergy })}>
                    <option value="low">Low</option>
                    <option value="medium">Medium</option>
                    <option value="high">High</option>
                  </Select>
                </div>
                <div>
                  <FieldLabel>Date</FieldLabel>
                  <DatePickerField value={task.date} onChange={(date) => updateTask(index, { date, schedule: Boolean(date) })} clearable />
                </div>
                <div>
                  <FieldLabel>Start</FieldLabel>
                  <TimePickerField value={task.startTime} onChange={(startTime) => updateTask(index, { startTime })} />
                </div>
                <div>
                  <FieldLabel>End</FieldLabel>
                  <TimePickerField value={task.endTime} onChange={(endTime) => updateTask(index, { endTime })} />
                </div>
              </div>
              <div className="mt-3 flex flex-wrap items-center gap-2">
                <label className="inline-flex items-center gap-2 text-xs text-charcoal/60 dark:text-ivory/60">
                  <input
                    type="checkbox"
                    checked={task.schedule}
                    onChange={(event) => updateTask(index, { schedule: event.target.checked, date: event.target.checked ? task.date : undefined })}
                  />
                  Schedule
                </label>
                <p className="flex-1 text-xs text-charcoal/45 dark:text-ivory/50">{task.explanation}</p>
                <Button size="sm" variant="ghost" onClick={() => removeTask(index)}>
                  <Trash2 size={13} /> Remove
                </Button>
              </div>
            </div>
          ))}
        </div>
        <div className="flex flex-wrap justify-between gap-2 border-t border-charcoal/[0.06] pt-4 dark:border-ivory/10">
          <Button variant="secondary" onClick={addTask}>
            <Plus size={14} /> Add task
          </Button>
          <div className="flex gap-2">
            <Button variant="ghost" onClick={onClose}>
              Cancel
            </Button>
            <Button onClick={() => onConfirm(proposal)}>
              Approve all
            </Button>
          </div>
        </div>
      </div>
    </Modal>
  );
}

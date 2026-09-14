import { useState } from "react";
import { ChevronDown, ChevronRight, Plus } from "lucide-react";
import type { Goal, MonthlyObjective, Task, WeeklyOutcome } from "@/types/entities";
import { monthlyObjectiveHooks, weeklyOutcomeHooks } from "@/hooks/entities";
import { computeMonthlyObjectiveProgress } from "@/features/goals/progress";
import { ProgressBar } from "@/design-system/ProgressBar";
import { Button } from "@/design-system/Button";
import { Input } from "@/design-system/Field";
import { createId, nowISO } from "@/utils/id";
import { currentISOWeek, formatMonthLabel } from "@/utils/dates";
import { TaskModal } from "@/features/tasks/TaskModal";
import { cn } from "@/utils/cn";

export function GoalHierarchy({
  goal,
  objectives,
  outcomes,
  tasks,
}: {
  goal: Goal;
  objectives: MonthlyObjective[];
  outcomes: WeeklyOutcome[];
  tasks: Task[];
}) {
  const goalObjectives = objectives.filter((o) => o.goalId === goal.id);
  const [newObjectiveTitle, setNewObjectiveTitle] = useState("");
  const [newObjectiveMonth, setNewObjectiveMonth] = useState(new Date().toISOString().slice(0, 7));
  const saveObjective = monthlyObjectiveHooks.useSave();

  function addObjective() {
    if (!newObjectiveTitle.trim()) return;
    saveObjective.mutate({
      id: createId(),
      goalId: goal.id,
      title: newObjectiveTitle.trim(),
      description: "",
      month: newObjectiveMonth,
      areaIds: goal.areaIds,
      status: "active",
      progressMode: "tasks",
      createdAt: nowISO(),
      updatedAt: nowISO(),
    });
    setNewObjectiveTitle("");
  }

  return (
    <div className="space-y-2 border-t border-charcoal/[0.06] pt-3 dark:border-ivory/10">
      {goalObjectives.map((objective) => (
        <ObjectiveRow key={objective.id} objective={objective} outcomes={outcomes} tasks={tasks} />
      ))}
      <div className="flex gap-2">
        <Input
          value={newObjectiveTitle}
          onChange={(e) => setNewObjectiveTitle(e.target.value)}
          placeholder="Add a monthly objective…"
          className="text-xs"
        />
        <Input
          type="month"
          value={newObjectiveMonth}
          onChange={(e) => setNewObjectiveMonth(e.target.value)}
          className="w-36 text-xs"
        />
        <Button size="sm" variant="secondary" onClick={addObjective}>
          <Plus size={13} />
        </Button>
      </div>
    </div>
  );
}

function ObjectiveRow({
  objective,
  outcomes,
  tasks,
}: {
  objective: MonthlyObjective;
  outcomes: WeeklyOutcome[];
  tasks: Task[];
}) {
  const [expanded, setExpanded] = useState(false);
  const progress = computeMonthlyObjectiveProgress(objective, tasks, outcomes);
  const objectiveOutcomes = outcomes.filter((o) => o.monthlyObjectiveId === objective.id);
  const saveOutcome = weeklyOutcomeHooks.useSave();
  const [newOutcomeTitle, setNewOutcomeTitle] = useState("");

  function addOutcome() {
    if (!newOutcomeTitle.trim()) return;
    saveOutcome.mutate({
      id: createId(),
      monthlyObjectiveId: objective.id,
      goalId: objective.goalId,
      title: newOutcomeTitle.trim(),
      description: "",
      isoWeek: currentISOWeek(),
      areaIds: objective.areaIds,
      status: "planned",
      orderIndex: objectiveOutcomes.length,
      createdAt: nowISO(),
      updatedAt: nowISO(),
    });
    setNewOutcomeTitle("");
  }

  return (
    <div className="rounded-lg border-2 border-charcoal/10 bg-cream/50 p-2.5 dark:border-ivory/10 dark:bg-white/[0.045]">
      <button onClick={() => setExpanded((e) => !e)} className="flex w-full items-center gap-2 text-left">
        {expanded ? <ChevronDown size={14} /> : <ChevronRight size={14} />}
        <span className="flex-1 text-sm font-medium text-charcoal dark:text-ivory">{objective.title}</span>
        <span className="text-xs text-charcoal/40 dark:text-ivory/45">{formatMonthLabel(objective.month)}</span>
        <span className="w-16">
          <ProgressBar value={progress} />
        </span>
      </button>
      {expanded && (
        <div className="mt-2 space-y-2 pl-6">
          {objectiveOutcomes.map((outcome) => (
            <OutcomeRow key={outcome.id} outcome={outcome} tasks={tasks} />
          ))}
          <div className="flex gap-2">
            <Input
              value={newOutcomeTitle}
              onChange={(e) => setNewOutcomeTitle(e.target.value)}
              placeholder="Add a weekly outcome…"
              className="text-xs"
            />
            <Button size="sm" variant="secondary" onClick={addOutcome}>
              <Plus size={13} />
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}

function OutcomeRow({ outcome, tasks }: { outcome: WeeklyOutcome; tasks: Task[] }) {
  const [expanded, setExpanded] = useState(false);
  const [creatingTask, setCreatingTask] = useState(false);
  const outcomeTasks = tasks.filter((t) => t.weeklyOutcomeId === outcome.id);
  const doneCount = outcomeTasks.filter((t) => t.status === "done").length;

  return (
    <div className="rounded-md border-2 border-charcoal/10 bg-ivory p-2 dark:border-ivory/10 dark:bg-white/[0.035]">
      <button onClick={() => setExpanded((e) => !e)} className="flex w-full items-center gap-2 text-left">
        {expanded ? <ChevronDown size={12} /> : <ChevronRight size={12} />}
        <span className={cn("flex-1 text-xs font-medium text-charcoal dark:text-ivory", outcome.status === "done" && "text-charcoal/40 line-through dark:text-ivory/40")}>
          {outcome.title}
        </span>
        <span className="text-[11px] text-charcoal/40 dark:text-ivory/45">
          {doneCount}/{outcomeTasks.length} tasks
        </span>
      </button>
      {expanded && (
        <div className="mt-2 space-y-1 pl-5">
          {outcomeTasks.map((task) => (
            <div key={task.id} className={cn("text-xs text-charcoal/70 dark:text-ivory/65", task.status === "done" && "text-charcoal/35 line-through dark:text-ivory/35")}>
              {task.title}
            </div>
          ))}
          <button onClick={() => setCreatingTask(true)} className="text-xs text-dusty-rose hover:underline">
            + Add task
          </button>
        </div>
      )}
      {creatingTask && (
        <TaskModal
          open={creatingTask}
          onClose={() => setCreatingTask(false)}
          initial={{
            weeklyOutcomeId: outcome.id,
            monthlyObjectiveId: outcome.monthlyObjectiveId,
            goalId: outcome.goalId,
            areaIds: outcome.areaIds,
          }}
        />
      )}
    </div>
  );
}

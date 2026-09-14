import { useMemo, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { ArrowLeft, Lock, Pencil, Plus } from "lucide-react";
import { Card, CardHeader, CardTitle } from "@/design-system/Card";
import { Button } from "@/design-system/Button";
import { ProgressBar } from "@/design-system/ProgressBar";
import { EmptyState } from "@/design-system/EmptyState";
import { AreaIcon } from "@/design-system/AreaIcon";
import { areaColorClasses } from "@/design-system/tokens";
import { areaHooks, goalHooks, monthlyObjectiveHooks, projectHooks, taskHooks, weeklyOutcomeHooks } from "@/hooks/entities";
import { computeGoalProgress } from "@/features/goals/progress";
import { TaskItem } from "@/features/tasks/TaskItem";
import { TaskModal } from "@/features/tasks/TaskModal";
import { AreaModal } from "@/features/areas/AreaModal";
import { todayISO } from "@/utils/dates";
import type { Task } from "@/types/entities";

export function AreaDetailPage() {
  const { areaId } = useParams<{ areaId: string }>();
  const navigate = useNavigate();
  const { data: areas = [] } = areaHooks.useList();
  const { data: goals = [] } = goalHooks.useList();
  const { data: objectives = [] } = monthlyObjectiveHooks.useList();
  const { data: outcomes = [] } = weeklyOutcomeHooks.useList();
  const { data: projects = [] } = projectHooks.useList();
  const { data: tasks = [] } = taskHooks.useList();

  const [editingArea, setEditingArea] = useState(false);
  const [editingTask, setEditingTask] = useState<Task | null>(null);
  const [creatingTask, setCreatingTask] = useState(false);

  const area = areas.find((a) => a.id === areaId);
  const today = todayISO();

  const areaGoals = useMemo(() => goals.filter((g) => area && g.areaIds.includes(area.id)), [goals, area]);
  const areaProjects = useMemo(() => projects.filter((p) => area && p.areaIds.includes(area.id) && p.status !== "archived"), [projects, area]);
  const areaTasks = useMemo(() => tasks.filter((t) => area && t.areaIds.includes(area.id)), [tasks, area]);
  const pendingTasks = areaTasks.filter((t) => t.status !== "done").sort((a, b) => (a.date ?? "9999").localeCompare(b.date ?? "9999"));
  const upcoming = areaTasks.filter((t) => t.deadline && t.deadline >= today).sort((a, b) => a.deadline!.localeCompare(b.deadline!));

  if (!area) {
    return (
      <div className="mx-auto max-w-3xl px-8 py-8">
        <EmptyState title="Area not found" />
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-5xl px-8 py-8">
      <button onClick={() => navigate("/areas")} className="mb-4 inline-flex items-center gap-1 text-sm text-charcoal/50 hover:text-charcoal dark:text-ivory/55 dark:hover:text-ivory">
        <ArrowLeft size={14} /> All areas
      </button>

      <div className="mb-6 flex items-start justify-between gap-4">
        <div className="flex items-center gap-3">
          <span className={`flex h-12 w-12 items-center justify-center rounded-xl ${areaColorClasses[area.color].soft}`}>
            <AreaIcon name={area.icon} size={24} className={areaColorClasses[area.color].text} />
          </span>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="font-display text-2xl text-charcoal dark:text-ivory">{area.name}</h1>
              {area.isPrivate && <Lock size={14} className="text-charcoal/40 dark:text-ivory/45" />}
            </div>
            <p className="text-sm text-charcoal/55 dark:text-ivory/60">{area.description}</p>
          </div>
        </div>
        <Button variant="secondary" size="sm" onClick={() => setEditingArea(true)}>
          <Pencil size={13} /> Edit
        </Button>
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        <div className="space-y-4 lg:col-span-2">
          <Card>
            <CardHeader>
              <CardTitle>This week's tasks</CardTitle>
              <Button size="sm" variant="secondary" onClick={() => setCreatingTask(true)}>
                <Plus size={13} /> Add
              </Button>
            </CardHeader>
            {pendingTasks.length === 0 ? (
              <EmptyState title="Nothing pending" description="This area is clear for now." />
            ) : (
              <div className="space-y-2">
                {pendingTasks.slice(0, 12).map((task) => (
                  <TaskItem key={task.id} task={task} areas={areas} onEdit={setEditingTask} compact />
                ))}
              </div>
            )}
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Active projects</CardTitle>
            </CardHeader>
            {areaProjects.length === 0 ? (
              <p className="text-sm text-charcoal/40 dark:text-ivory/55">No active projects linked to this area yet.</p>
            ) : (
              <ul className="space-y-2">
                {areaProjects.map((p) => (
                  <li key={p.id} className="rounded-lg bg-cream/60 px-3 py-2 text-sm dark:bg-white/[0.06] dark:text-ivory">
                    {p.name}
                  </li>
                ))}
              </ul>
            )}
          </Card>
        </div>

        <div className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Goals</CardTitle>
            </CardHeader>
            {areaGoals.length === 0 ? (
              <p className="text-sm text-charcoal/40 dark:text-ivory/55">No goals linked yet.</p>
            ) : (
              <div className="space-y-3">
                {areaGoals.map((g) => {
                  const progress = computeGoalProgress(g, tasks, objectives, outcomes);
                  return (
                    <div key={g.id}>
                      <p className="mb-1 text-sm font-medium text-charcoal dark:text-ivory">{g.title}</p>
                      <ProgressBar value={progress} />
                    </div>
                  );
                })}
              </div>
            )}
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Upcoming dates</CardTitle>
            </CardHeader>
            {upcoming.length === 0 ? (
              <p className="text-sm text-charcoal/40 dark:text-ivory/55">Nothing on the horizon.</p>
            ) : (
              <ul className="space-y-1.5 text-sm">
                {upcoming.slice(0, 6).map((t) => (
                  <li key={t.id} className="flex justify-between">
                    <span className="truncate">{t.title}</span>
                    <span className="shrink-0 text-xs text-charcoal/45 dark:text-ivory/55">{t.deadline}</span>
                  </li>
                ))}
              </ul>
            )}
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Notes</CardTitle>
            </CardHeader>
            <p className="whitespace-pre-wrap text-sm text-charcoal/60 dark:text-ivory/60">{area.notes || "No notes yet."}</p>
          </Card>
        </div>
      </div>

      {editingArea && <AreaModal open={editingArea} onClose={() => setEditingArea(false)} area={area} />}
      {editingTask && <TaskModal open={!!editingTask} onClose={() => setEditingTask(null)} task={editingTask} />}
      {creatingTask && (
        <TaskModal open={creatingTask} onClose={() => setCreatingTask(false)} initial={{ areaIds: [area.id] }} />
      )}
    </div>
  );
}

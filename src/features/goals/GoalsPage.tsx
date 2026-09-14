import { useMemo, useState } from "react";
import { Plus, Target } from "lucide-react";
import { PageHeader } from "@/components/PageHeader";
import { Card, CardHeader, CardTitle } from "@/design-system/Card";
import { Button } from "@/design-system/Button";
import { Badge } from "@/design-system/Badge";
import { ProgressBar } from "@/design-system/ProgressBar";
import { EmptyState } from "@/design-system/EmptyState";
import { areaHooks, goalHooks, monthlyObjectiveHooks, taskHooks, weeklyOutcomeHooks } from "@/hooks/entities";
import { computeGoalProgress } from "@/features/goals/progress";
import { GoalModal } from "@/features/goals/GoalModal";
import { GoalHierarchy } from "@/features/goals/GoalHierarchy";
import { AreaIcon } from "@/design-system/AreaIcon";
import { areaColorClasses } from "@/design-system/tokens";
import { formatFriendlyDate, todayISO } from "@/utils/dates";
import type { Area, Goal } from "@/types/entities";
import { cn } from "@/utils/cn";

type ViewMode = "cards" | "timeline";

export function GoalsPage() {
  const [view, setView] = useState<ViewMode>("cards");
  const [creating, setCreating] = useState(false);
  const [editingGoal, setEditingGoal] = useState<Goal | null>(null);

  const { data: goals = [] } = goalHooks.useList();
  const { data: areas = [] } = areaHooks.useList();
  const { data: objectives = [] } = monthlyObjectiveHooks.useList();
  const { data: outcomes = [] } = weeklyOutcomeHooks.useList();
  const { data: tasks = [] } = taskHooks.useList();

  const sortedGoals = useMemo(
    () =>
      [...goals].sort((a, b) => {
        const priorityOrder = { high: 0, medium: 1, low: 2 };
        return priorityOrder[a.strategicPriority] - priorityOrder[b.strategicPriority];
      }),
    [goals],
  );

  return (
    <div className="mx-auto max-w-5xl px-8 py-8">
      <PageHeader
        icon={<Target size={22} />}
        title="Goals"
        subtitle="Long-term 2026 goals, broken down to monthly objectives, weekly outcomes, and tasks."
        actions={
          <>
            <div className="flex items-center gap-1 rounded-lg bg-cream p-1 dark:bg-white/[0.06]">
              {(["cards", "timeline"] as ViewMode[]).map((v) => (
                <button
                  key={v}
                  onClick={() => setView(v)}
                  className={cn(
                    "rounded-md px-2.5 py-1 text-xs font-medium capitalize",
                    view === v ? "bg-ivory text-charcoal shadow-soft dark:bg-sage dark:text-ivory" : "text-charcoal/50 dark:text-ivory/55",
                  )}
                >
                  {v}
                </button>
              ))}
            </div>
            <Button size="sm" onClick={() => setCreating(true)}>
              <Plus size={14} /> New goal
            </Button>
          </>
        }
      />

      {goals.length === 0 ? (
        <EmptyState title="No goals yet" description="Start with what you want 2026 to add up to." />
      ) : view === "timeline" ? (
        <GoalTimeline goals={sortedGoals} areas={areas} onSelect={setEditingGoal} />
      ) : (
        <div className="space-y-4">
          {sortedGoals.map((goal) => {
            const progress = computeGoalProgress(goal, tasks, objectives, outcomes);
            const goalAreas = areas.filter((a) => goal.areaIds.includes(a.id));
            const primaryArea = goalAreas[0];
            return (
              <Card
                key={goal.id}
                className={cn("border-l-4", primaryArea ? areaColorClasses[primaryArea.color].borderLeft : "border-l-charcoal/20")}
              >
                <CardHeader>
                  <div>
                    <div className="flex items-center gap-2">
                      <CardTitle>{goal.title}</CardTitle>
                      <Badge tone={goal.status === "needs_review" ? "gold" : goal.status === "achieved" ? "sage" : "neutral"}>
                        {goal.status.replace("_", " ")}
                      </Badge>
                      {goal.strategicPriority === "high" && <Badge tone="rose">high priority</Badge>}
                    </div>
                    {goal.why && <p className="mt-1 text-sm italic text-charcoal/55 dark:text-ivory/60">"{goal.why}"</p>}
                    <div className="mt-2 flex flex-wrap gap-1.5">
                      {goalAreas.map((a) => (
                        <span
                          key={a.id}
                          className={cn(
                            "inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-medium",
                            areaColorClasses[a.color].bg,
                            areaColorClasses[a.color].solidText,
                          )}
                        >
                          <AreaIcon name={a.icon} size={10} /> {a.name}
                        </span>
                      ))}
                    </div>
                  </div>
                  <div className="w-32 shrink-0 text-right">
                    <p className="mb-1 font-display text-lg text-charcoal dark:text-ivory">{Math.round(progress * 100)}%</p>
                    <ProgressBar
                      value={progress}
                      barClassName={primaryArea ? areaColorClasses[primaryArea.color].bg : undefined}
                    />
                    {goal.targetDate && <p className="mt-1 text-[11px] text-charcoal/40 dark:text-ivory/45">by {formatFriendlyDate(goal.targetDate)}</p>}
                  </div>
                </CardHeader>

                <GoalHierarchy goal={goal} objectives={objectives} outcomes={outcomes} tasks={tasks} />

                <button onClick={() => setEditingGoal(goal)} className="mt-3 text-xs text-charcoal/40 hover:text-charcoal dark:text-ivory/45 dark:hover:text-ivory">
                  Edit goal details →
                </button>
              </Card>
            );
          })}
        </div>
      )}

      <GoalModal open={creating} onClose={() => setCreating(false)} />
      {editingGoal && <GoalModal open={!!editingGoal} onClose={() => setEditingGoal(null)} goal={editingGoal} />}
    </div>
  );
}

function GoalTimeline({ goals, areas, onSelect }: { goals: Goal[]; areas: Area[]; onSelect: (goal: Goal) => void }) {
  const yearStart = new Date("2026-01-01").getTime();
  const yearEnd = new Date("2026-12-31").getTime();
  const span = yearEnd - yearStart;
  const today = todayISO();
  const todayPct = ((new Date(today).getTime() - yearStart) / span) * 100;

  return (
    <Card>
      <div className="relative">
        <div className="absolute bottom-0 top-0 border-l-2 border-charcoal dark:border-dusty-rose" style={{ left: `${todayPct}%` }} />
        <div className="space-y-3">
          {goals.map((goal) => {
            const start = new Date(goal.startDate).getTime();
            const end = goal.targetDate ? new Date(goal.targetDate).getTime() : yearEnd;
            const left = Math.max(((start - yearStart) / span) * 100, 0);
            const width = Math.max(((end - start) / span) * 100, 1.5);
            const primaryArea = areas.find((a) => goal.areaIds.includes(a.id));
            return (
              <button key={goal.id} onClick={() => onSelect(goal)} className="block w-full text-left">
                <p className="mb-1 text-xs text-charcoal/60 dark:text-ivory/65">{goal.title}</p>
                <div className="relative h-6 rounded-full border-2 border-charcoal/15 bg-cream dark:border-ivory/10 dark:bg-white/[0.06]">
                  <div
                    className={cn(
                      "absolute h-full rounded-full border-2 border-charcoal/30 dark:border-ivory/15",
                      primaryArea ? areaColorClasses[primaryArea.color].bg : "bg-dusty-rose",
                    )}
                    style={{ left: `${left}%`, width: `${width}%` }}
                  />
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </Card>
  );
}

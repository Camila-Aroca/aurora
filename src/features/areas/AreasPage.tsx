import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Compass, Lock, Plus } from "lucide-react";
import { PageHeader } from "@/components/PageHeader";
import { Button } from "@/design-system/Button";
import { ProgressBar } from "@/design-system/ProgressBar";
import { AreaIcon } from "@/design-system/AreaIcon";
import { areaColorClasses, tintedCardContrastClasses } from "@/design-system/tokens";
import { cn } from "@/utils/cn";
import { areaHooks, goalHooks, monthlyObjectiveHooks, taskHooks, weeklyOutcomeHooks } from "@/hooks/entities";
import { computeGoalProgress } from "@/features/goals/progress";
import { AreaModal } from "@/features/areas/AreaModal";
import { todayISO } from "@/utils/dates";

export function AreasPage() {
  const navigate = useNavigate();
  const [creating, setCreating] = useState(false);
  const { data: areas = [] } = areaHooks.useList();
  const { data: goals = [] } = goalHooks.useList();
  const { data: tasks = [] } = taskHooks.useList();
  const { data: objectives = [] } = monthlyObjectiveHooks.useList();
  const { data: outcomes = [] } = weeklyOutcomeHooks.useList();
  const today = todayISO();

  const activeAreas = areas.filter((a) => a.status === "active").sort((a, b) => a.orderIndex - b.orderIndex);

  return (
    <div className="mx-auto max-w-6xl px-8 py-8">
      <PageHeader
        icon={<Compass size={22} />}
        title="Areas"
        subtitle="Every life area, as its own lightweight workspace."
        actions={
          <Button size="sm" onClick={() => setCreating(true)}>
            <Plus size={14} /> New area
          </Button>
        }
      />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {activeAreas.map((area) => {
          const areaGoals = goals.filter((g) => g.areaIds.includes(area.id));
          const areaTasks = tasks.filter((t) => t.areaIds.includes(area.id));
          const pendingTasks = areaTasks.filter((t) => t.status !== "done");
          const weekTasksDone = areaTasks.filter((t) => t.status === "done" && t.date && t.date <= today).length;
          const avgProgress =
            areaGoals.length === 0
              ? 0
              : areaGoals.reduce((sum, g) => sum + computeGoalProgress(g, tasks, objectives, outcomes), 0) / areaGoals.length;

          const colors = areaColorClasses[area.color];
          const contrast = tintedCardContrastClasses[area.color];
          return (
            <button
              key={area.id}
              onClick={() => navigate(`/areas/${area.id}`)}
              className={cn(
                "rounded-2xl border-2 p-5 text-left shadow-card transition-transform duration-base hover:-translate-y-0.5 hover:shadow-lift",
                "border-charcoal/25",
                contrast.cardBorder,
                colors.gradient,
              )}
            >
              <div className="mb-4 flex items-center gap-3">
                <span className={cn("flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border", contrast.chip)}>
                  <AreaIcon name={area.icon} size={20} className={contrast.icon} />
                </span>
                <div className="min-w-0 flex-1">
                  <p className={cn("truncate font-display text-lg", contrast.title)}>{area.name}</p>
                  {area.isPrivate && (
                    <span className={cn("inline-flex items-center gap-1 text-[11px]", contrast.meta)}>
                      <Lock size={10} /> Private
                    </span>
                  )}
                </div>
              </div>
              <p className={cn("mb-4 line-clamp-2 text-xs", contrast.body)}>{area.description}</p>
              <ProgressBar
                value={avgProgress}
                className="mb-2"
                trackClassName={contrast.progressTrack}
                barClassName={contrast.progressBar}
              />
              <div className={cn("flex items-center justify-between text-[11px] font-medium", contrast.meta)}>
                <span>{pendingTasks.length} pending tasks</span>
                <span>{weekTasksDone} done</span>
              </div>
            </button>
          );
        })}
      </div>

      <AreaModal open={creating} onClose={() => setCreating(false)} />
    </div>
  );
}

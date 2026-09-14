import { useMemo, useState } from "react";
import { addDays, format } from "date-fns";
import { BarChart, Bar, XAxis, YAxis, Tooltip as ChartTooltip, ResponsiveContainer, PieChart, Pie, Cell, LineChart, Line, CartesianGrid } from "recharts";
import { LineChart as LineChartIcon } from "lucide-react";
import { PageHeader } from "@/components/PageHeader";
import { Card, CardHeader, CardTitle } from "@/design-system/Card";
import { Button } from "@/design-system/Button";
import { FieldLabel, Textarea } from "@/design-system/Field";
import {
  areaHooks,
  goalHooks,
  habitEntryHooks,
  habitHooks,
  monthlyObjectiveHooks,
  pomodoroHooks,
  reviewHooks,
  studySessionHooks,
  taskHooks,
  weeklyOutcomeHooks,
} from "@/hooks/entities";
import { computeGoalProgress } from "@/features/goals/progress";
import { toISODate, todayISO } from "@/utils/dates";
import { createId, nowISO } from "@/utils/id";
import type { AreaColorToken, Review, ReviewType } from "@/types/entities";
import { AREA_COLOR_HEX, NEUTRAL_CHART_HEX, ROTATING_COLORS, areaColorClasses } from "@/design-system/tokens";
import { cn } from "@/utils/cn";

const PIE_COLORS = Object.values(AREA_COLOR_HEX);

export function ProgressPage() {
  const { data: areas = [] } = areaHooks.useList();
  const { data: goals = [] } = goalHooks.useList();
  const { data: objectives = [] } = monthlyObjectiveHooks.useList();
  const { data: outcomes = [] } = weeklyOutcomeHooks.useList();
  const { data: tasks = [] } = taskHooks.useList();
  const { data: pomodoros = [] } = pomodoroHooks.useList();
  const { data: studySessions = [] } = studySessionHooks.useList();
  const { data: habits = [] } = habitHooks.useList();
  const { data: habitEntries = [] } = habitEntryHooks.useList();

  const today = todayISO();

  const areaProgress = useMemo(
    () =>
      areas
        .map((area) => {
          const areaGoals = goals.filter((g) => g.areaIds.includes(area.id));
          const avg =
            areaGoals.length === 0 ? 0 : areaGoals.reduce((s, g) => s + computeGoalProgress(g, tasks, objectives, outcomes), 0) / areaGoals.length;
          return { name: area.name, value: Math.round(avg * 100), color: area.color };
        })
        .filter((a) => a.value > 0)
        .sort((a, b) => b.value - a.value),
    [areas, goals, tasks, objectives, outcomes],
  );

  const timeDistribution = useMemo(() => {
    const byArea = new Map<string, number>();
    for (const task of tasks) {
      if (task.status !== "done" || !task.actualMinutes) continue;
      for (const areaId of task.areaIds) {
        byArea.set(areaId, (byArea.get(areaId) ?? 0) + task.actualMinutes / task.areaIds.length);
      }
    }
    return [...byArea.entries()]
      .map(([areaId, minutes]) => ({ name: areas.find((a) => a.id === areaId)?.name ?? areaId, value: Math.round(minutes) }))
      .filter((d) => d.value > 0);
  }, [tasks, areas]);

  const last7Days = Array.from({ length: 7 }, (_, i) => toISODate(addDays(new Date(), i - 6)));
  const focusSeries = last7Days.map((date) => {
    const pomodoroMinutes = pomodoros
      .filter((p) => p.status === "completed" && p.startedAt.slice(0, 10) === date)
      .reduce((s, p) => s + p.plannedMinutes, 0);
    const studyMinutes = studySessions.filter((s) => s.date === date).reduce((s, sess) => s + sess.actualMinutes, 0);
    return { date: format(new Date(date), "EEE"), focus: Math.round(pomodoroMinutes / 6) / 10, study: Math.round(studyMinutes / 6) / 10 };
  });

  const tasksCompletedThisWeek = tasks.filter((t) => t.completedAt && t.completedAt.slice(0, 10) >= toISODate(addDays(new Date(), -6))).length;
  const totalFocusHoursWeek = pomodoros
    .filter((p) => p.status === "completed" && p.startedAt.slice(0, 10) >= toISODate(addDays(new Date(), -6)))
    .reduce((s, p) => s + p.plannedMinutes, 0) / 60;
  const totalStudyHoursWeek = studySessions
    .filter((s) => s.date >= toISODate(addDays(new Date(), -6)))
    .reduce((s, sess) => s + sess.actualMinutes, 0) / 60;

  const heatmapWeeks = 4;
  const heatmapDays = Array.from({ length: heatmapWeeks * 7 }, (_, i) => toISODate(addDays(new Date(), i - heatmapWeeks * 7 + 1)));

  return (
    <div className="mx-auto max-w-5xl px-8 py-8">
      <PageHeader icon={<LineChartIcon size={22} />} title="Progress & Reviews" subtitle="A handful of charts that each answer one question." />

      <div className="mb-4 grid grid-cols-2 gap-4 lg:grid-cols-4">
        <StatTile label="Tasks done (7d)" value={String(tasksCompletedThisWeek)} color={ROTATING_COLORS[0]} />
        <StatTile label="Focus hours (7d)" value={totalFocusHoursWeek.toFixed(1)} color={ROTATING_COLORS[1]} />
        <StatTile label="Study hours (7d)" value={totalStudyHoursWeek.toFixed(1)} color={ROTATING_COLORS[2]} />
        <StatTile label="Habits tracked" value={String(habits.length)} color={ROTATING_COLORS[3]} />
      </div>

      <div className="mb-4 grid grid-cols-1 gap-4 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Progress by area</CardTitle>
          </CardHeader>
          {areaProgress.length === 0 ? (
            <p className="text-sm text-charcoal/40">No goal progress yet.</p>
          ) : (
            <div className="h-56">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={areaProgress} layout="vertical" margin={{ left: 24 }}>
                  <XAxis type="number" domain={[0, 100]} tick={{ fontSize: 10 }} />
                  <YAxis type="category" dataKey="name" tick={{ fontSize: 10 }} width={120} />
                  <ChartTooltip />
                  <Bar dataKey="value" radius={[0, 4, 4, 0]}>
                    {areaProgress.map((entry, i) => (
                      <Cell key={i} fill={AREA_COLOR_HEX[entry.color]} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Time distribution (completed tasks)</CardTitle>
          </CardHeader>
          {timeDistribution.length === 0 ? (
            <p className="text-sm text-charcoal/40">Complete tasks with logged time to see this.</p>
          ) : (
            <div className="h-56">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie data={timeDistribution} dataKey="value" nameKey="name" innerRadius={45} outerRadius={75} paddingAngle={2}>
                    {timeDistribution.map((_, i) => (
                      <Cell key={i} fill={PIE_COLORS[i % PIE_COLORS.length]} />
                    ))}
                  </Pie>
                  <ChartTooltip />
                </PieChart>
              </ResponsiveContainer>
            </div>
          )}
        </Card>
      </div>

      <Card className="mb-4">
        <CardHeader>
          <CardTitle>Focus & study hours — last 7 days</CardTitle>
        </CardHeader>
        <div className="h-56">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={focusSeries}>
              <CartesianGrid strokeDasharray="3 3" stroke={NEUTRAL_CHART_HEX} />
              <XAxis dataKey="date" tick={{ fontSize: 10 }} />
              <YAxis tick={{ fontSize: 10 }} />
              <ChartTooltip />
              <Line type="monotone" dataKey="focus" stroke={AREA_COLOR_HEX["dusty-rose"]} strokeWidth={2} dot={false} />
              <Line type="monotone" dataKey="study" stroke={AREA_COLOR_HEX["lavender"]} strokeWidth={2} dot={false} />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </Card>

      <Card className="mb-4">
        <CardHeader>
          <CardTitle>Consistency heatmap (habits, last 4 weeks)</CardTitle>
        </CardHeader>
        {habits.length === 0 ? (
          <p className="text-sm text-charcoal/40">No habits tracked yet.</p>
        ) : (
          <div className="grid grid-cols-7 gap-1">
            {heatmapDays.map((date) => {
              const entries = habitEntries.filter((e) => e.date === date && e.done);
              const ratio = habits.length > 0 ? entries.length / habits.length : 0;
              return (
                <div
                  key={date}
                  title={`${date}: ${entries.length}/${habits.length}`}
                  className="h-5 w-full rounded border-2 border-charcoal/10"
                  style={{ backgroundColor: `rgba(171, 194, 117, ${0.2 + ratio * 0.7})` }}
                />
              );
            })}
          </div>
        )}
      </Card>

      <ReviewsSection today={today} />
    </div>
  );
}

function StatTile({ label, value, color }: { label: string; value: string; color?: AreaColorToken }) {
  return (
    <Card className={cn("border-l-4", color ? areaColorClasses[color].borderLeft : "border-l-charcoal/20")}>
      <p className="text-xs text-charcoal/45">{label}</p>
      <p className="mt-1 font-display text-2xl tabular-nums text-charcoal">{value}</p>
    </Card>
  );
}

function ReviewsSection({ today }: { today: string }) {
  const { data: reviews = [] } = reviewHooks.useList();
  const saveReview = reviewHooks.useSave();
  const [activeType, setActiveType] = useState<ReviewType>("daily");

  const periodKey = activeType === "daily" ? today : activeType === "monthly" ? today.slice(0, 7) : "2026";

  const existing = reviews.find((r) => r.type === activeType && r.periodKey === periodKey);
  const [draft, setDraft] = useState({
    wentWell: existing?.wentWell ?? "",
    notWell: existing?.notWell ?? "",
    blockers: existing?.blockers ?? "",
    adjustments: existing?.adjustments ?? "",
    nextPriorities: existing?.nextPriorities ?? "",
  });

  function switchType(type: ReviewType) {
    setActiveType(type);
    const key = type === "daily" ? today : type === "monthly" ? today.slice(0, 7) : "2026";
    const found = reviews.find((r) => r.type === type && r.periodKey === key);
    setDraft({
      wentWell: found?.wentWell ?? "",
      notWell: found?.notWell ?? "",
      blockers: found?.blockers ?? "",
      adjustments: found?.adjustments ?? "",
      nextPriorities: found?.nextPriorities ?? "",
    });
  }

  function save() {
    const ts = nowISO();
    const review: Review = {
      id: existing?.id ?? createId(),
      type: activeType,
      periodKey,
      createdAt: existing?.createdAt ?? ts,
      updatedAt: ts,
      ...draft,
    };
    saveReview.mutate(review);
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Reviews</CardTitle>
        <div className="flex gap-1 rounded-lg bg-cream p-1">
          {(["daily", "monthly", "annual"] as ReviewType[]).map((type) => (
            <button
              key={type}
              onClick={() => switchType(type)}
              className={cn(
                "rounded-md px-2.5 py-1 text-xs font-medium capitalize",
                activeType === type ? "bg-ivory text-charcoal shadow-soft" : "text-charcoal/50",
              )}
            >
              {type === "annual" ? "2026" : type}
            </button>
          ))}
        </div>
      </CardHeader>
      <div className="space-y-3">
        {(
          [
            ["wentWell", "What went well"],
            ["notWell", "What didn't"],
            ["blockers", "Blockers"],
            ["adjustments", "Adjustments"],
            ["nextPriorities", "Next priorities"],
          ] as const
        ).map(([key, label]) => (
          <div key={key}>
            <FieldLabel>{label}</FieldLabel>
            <Textarea rows={2} value={draft[key]} onChange={(e) => setDraft((d) => ({ ...d, [key]: e.target.value }))} />
          </div>
        ))}
        <Button size="sm" onClick={save}>
          Save {activeType} review
        </Button>
      </div>
    </Card>
  );
}

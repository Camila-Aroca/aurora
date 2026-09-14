import { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { addDays } from "date-fns";
import {
  ArrowRight,
  CalendarDays,
  CheckSquare,
  Flame,
  GraduationCap,
  Inbox,
  ListChecks,
  Plus,
  Target,
  Timer,
} from "lucide-react";
import { Card, CardHeader, CardTitle } from "@/design-system/Card";
import { Button } from "@/design-system/Button";
import { Badge } from "@/design-system/Badge";
import { ProgressBar } from "@/design-system/ProgressBar";
import { EmptyState } from "@/design-system/EmptyState";
import { SegmentedRing } from "@/design-system/SegmentedRing";
import { AreaIcon } from "@/design-system/AreaIcon";
import { Clock } from "@/features/dashboard/Clock";
import { WeatherWidget } from "@/features/dashboard/WeatherWidget";
import {
  areaHooks,
  braindumpHooks,
  externalEventHooks,
  goalHooks,
  monthlyObjectiveHooks,
  reminderHooks,
  taskHooks,
  weeklyOutcomeHooks,
} from "@/hooks/entities";
import { rankTasks } from "@/services/prioritization";
import { computeLoadLevel, DEFAULT_DAILY_CAPACITY_MINUTES, loadLevelCopy } from "@/services/capacity";
import { computeGoalProgress } from "@/features/goals/progress";
import { currentISOWeek, formatShortDate, toISODate, todayISO } from "@/utils/dates";
import { TaskModal } from "@/features/tasks/TaskModal";
import { TaskCompleteToggle } from "@/features/tasks/TaskCompleteToggle";
import { GoalModal } from "@/features/goals/GoalModal";
import { usePomodoroStore } from "@/features/focus/pomodoroStore";
import { useUIStore } from "@/app/store";
import { AREA_COLOR_HEX, areaColorClasses } from "@/design-system/tokens";
import { cn } from "@/utils/cn";

const goalAccentClasses = ["bg-dusty-rose", "bg-dusty-rose/80", "bg-sage", "bg-pale-sage"] as const;

export function DashboardPage() {
  const navigate = useNavigate();
  const today = todayISO();
  const thisWeek = currentISOWeek();

  const { data: tasks = [] } = taskHooks.useList();
  const { data: areas = [] } = areaHooks.useList();
  const { data: goals = [] } = goalHooks.useList();
  const { data: objectives = [] } = monthlyObjectiveHooks.useList();
  const { data: outcomes = [] } = weeklyOutcomeHooks.useList();
  const { data: reminders = [] } = reminderHooks.useList();
  const { data: braindumpItems = [] } = braindumpHooks.useList();
  const { data: externalEvents = [] } = externalEventHooks.useList();

  const startPomodoro = usePomodoroStore((s) => s.start);
  const openQuickCapture = useUIStore((s) => s.openQuickCapture);

  const [creatingTask, setCreatingTask] = useState(false);
  const [creatingGoal, setCreatingGoal] = useState(false);

  const todayTasks = useMemo(() => tasks.filter((t) => t.date === today), [tasks, today]);
  const goalsById = useMemo(() => new Map(goals.map((g) => [g.id, g])), [goals]);
  const ranked = useMemo(() => rankTasks(todayTasks, { allTasks: tasks, goalsById }), [todayTasks, tasks, goalsById]);
  const top3 = ranked.slice(0, 3);

  const totalMinutes = todayTasks.filter((t) => t.status !== "done").reduce((s, t) => s + (t.estimatedMinutes ?? 30), 0);
  const load = computeLoadLevel(totalMinutes, DEFAULT_DAILY_CAPACITY_MINUTES);

  const overdue = tasks.filter((t) => t.deadline && t.deadline < today && t.status !== "done");

  const next7 = Array.from({ length: 7 }, (_, i) => toISODate(addDays(new Date(), i)));
  const upcoming = [
    ...tasks
      .filter((t) => t.deadline && next7.includes(t.deadline) && t.status !== "done")
      .map((t) => ({ id: t.id, label: t.title, date: t.deadline!, kind: "task" })),
    ...externalEvents.filter((e) => next7.includes(e.date)).map((e) => ({ id: e.id, label: e.title, date: e.date, kind: "event" })),
  ].sort((a, b) => (a.date < b.date ? -1 : 1));

  const activeGoals = goals.filter((g) => g.status === "active" || g.status === "not_started");
  const weekTasksDone = tasks.filter((t) => t.completedAt && t.completedAt.slice(0, 10) === today).length;
  const dailyReminders = reminders.filter((r) => r.enabled && (r.frequency === "daily" || r.frequency === "weekdays"));
  const inboxItems = braindumpItems.filter((i) => i.status === "inbox");
  const weeklyFocus = outcomes.find((outcome) => outcome.isoWeek === thisWeek) ?? outcomes[0];

  const areaMinutesToday = new Map<string, number>();
  for (const task of todayTasks) {
    const primaryAreaId = task.areaIds[0];
    if (!primaryAreaId) continue;
    const minutes = task.estimatedMinutes ?? 30;
    areaMinutesToday.set(primaryAreaId, (areaMinutesToday.get(primaryAreaId) ?? 0) + minutes);
  }
  const ringSegments = [...areaMinutesToday.entries()].map(([areaId, minutes]) => {
    const area = areas.find((a) => a.id === areaId);
    return { value: minutes, color: area ? AREA_COLOR_HEX[area.color] : AREA_COLOR_HEX["dusty-rose"], label: area?.name };
  });
  const doneTodayCount = todayTasks.filter((t) => t.status === "done").length;
  const displayDate = new Date().toLocaleDateString("es-CL", { weekday: "long", day: "numeric", month: "long", year: "numeric" });
  const timelineTasks = todayTasks
    .slice()
    .sort((a, b) => (a.startTime ?? "23:59").localeCompare(b.startTime ?? "23:59"))
    .slice(0, 6);

  return (
    <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
      <div className="grid gap-4 xl:grid-cols-[1fr_22rem]">
        <section className="relative min-h-[220px] overflow-hidden rounded-2xl border border-burgundy/10 bg-[linear-gradient(105deg,#fffaf5_0%,#fbf2ef_54%,#f6e5e5_100%)] px-7 py-8 shadow-card dark:border-ivory/10 dark:bg-[linear-gradient(105deg,#151010_0%,#1d1415_54%,#2a1519_100%)] sm:px-10">
          <div className="relative z-10 max-w-xl">
            <h1 className="font-display text-5xl font-medium leading-none text-charcoal dark:text-ivory sm:text-7xl">Hola, Camila</h1>
            <p className="mt-4 text-lg font-medium capitalize text-dusty-rose">{displayDate}</p>
          </div>
          <img
            src="/assets/aurora-lilies.png"
            alt=""
            aria-hidden="true"
            className="pointer-events-none absolute -right-16 bottom-0 hidden w-[62%] max-w-[760px] select-none sm:block"
          />
        </section>

        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-1">
          <WeatherWidget />
          <Card className="flex items-center justify-center p-4">
            <Clock />
          </Card>
        </div>
      </div>

      <div className="mt-4 grid gap-4 lg:grid-cols-[1.05fr_1fr_1.15fr]">
        <Card>
          <CardHeader>
            <CardTitle>Vista general del día</CardTitle>
          </CardHeader>
          {timelineTasks.length === 0 ? (
            <EmptyState title="Nada planificado aún" description="Agrega las prioridades de hoy." action={<Button size="sm" onClick={() => setCreatingTask(true)}>Nueva tarea</Button>} />
          ) : (
            <ol className="relative space-y-4 pl-3">
              <span className="absolute left-[18px] top-2 h-[calc(100%-1rem)] w-px bg-burgundy/15" />
              {timelineTasks.map((task, index) => {
                const taskArea = areas.find((area) => task.areaIds.includes(area.id));
                return (
                  <li key={task.id} className="relative grid grid-cols-[3.25rem_1fr] gap-3 pl-6">
                    <span className={cn("absolute left-0 top-1.5 h-3 w-3 rounded-full ring-4 ring-[var(--aurora-surface)]", taskArea ? areaColorClasses[taskArea.color].dot : goalAccentClasses[index % goalAccentClasses.length])} />
                    <time className="text-xs font-medium tabular-nums text-text-muted dark:text-ivory/55">{task.startTime ?? "--:--"}</time>
                    <div>
                      <div className="flex items-start gap-2">
                        <TaskCompleteToggle task={task} size="sm" />
                        <p className={cn("text-sm font-semibold text-charcoal dark:text-ivory", task.status === "done" && "line-through opacity-50")}>{task.title}</p>
                      </div>
                      <p className="mt-0.5 pl-6 text-xs text-text-muted dark:text-ivory/55">{taskArea?.name ?? `${task.estimatedMinutes ?? 30} min`}</p>
                    </div>
                  </li>
                );
              })}
            </ol>
          )}
          <button onClick={() => navigate("/today")} className="mt-5 inline-flex items-center gap-2 rounded-lg bg-cream px-4 py-2 text-sm font-medium text-burgundy transition-colors hover:bg-pale-lavender dark:bg-white/[0.06] dark:text-soft-rose dark:hover:bg-white/10">
            Ver agenda completa <ArrowRight size={15} />
          </button>
        </Card>

        <Card className="relative overflow-hidden">
          <div className="pointer-events-none absolute -right-8 top-9 hidden h-48 w-48 rounded-full border border-dusty-rose/20 sm:block" />
          <div className="pointer-events-none absolute right-4 top-16 hidden h-32 w-32 rounded-full border border-dusty-rose/15 sm:block" />
          <CardHeader>
            <CardTitle>Enfoque de la semana</CardTitle>
            <button onClick={() => navigate("/week")} className="text-xs font-medium text-dusty-rose hover:text-burgundy dark:hover:text-soft-rose">Ver plan semanal</button>
          </CardHeader>
          <p className="text-xs font-medium uppercase tracking-wide text-text-muted dark:text-ivory/55">Prioridad principal</p>
          <h2 className="mt-3 max-w-[13rem] font-display text-3xl font-medium leading-tight text-dusty-rose">
            {weeklyFocus?.title ?? top3[0]?.task.title ?? "Preparación intencional"}
          </h2>
          <div className="relative z-10 mt-7 space-y-3">
            {top3.slice(0, 3).map(({ task }) => (
              <div key={task.id} className="flex items-center gap-3 text-sm text-charcoal">
                <TaskCompleteToggle task={task} size="sm" />
                <span className={cn("dark:text-ivory", task.status === "done" && "line-through opacity-50")}>{task.title}</span>
              </div>
            ))}
            {top3.length === 0 && <p className="text-sm text-text-muted dark:text-ivory/60">Elige las tareas clave de hoy para llenar este foco.</p>}
          </div>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Metas 2025</CardTitle>
            <button onClick={() => navigate("/goals")} className="text-xs font-medium text-dusty-rose hover:text-burgundy dark:hover:text-soft-rose">Ver todas</button>
          </CardHeader>
          {activeGoals.length === 0 ? (
            <p className="text-sm text-text-muted dark:text-ivory/60">No hay metas activas.</p>
          ) : (
            <div className="space-y-5">
              {activeGoals.slice(0, 4).map((goal, index) => {
                const goalArea = areas.find((area) => goal.areaIds.includes(area.id));
                const progress = computeGoalProgress(goal, tasks, objectives, outcomes);
                return (
                  <div key={goal.id}>
                    <div className="mb-2 flex items-center gap-3">
                      {goalArea ? <AreaIcon name={goalArea.icon} size={16} className={areaColorClasses[goalArea.color].text} /> : <Target size={16} className="text-dusty-rose" />}
                      <p className="min-w-0 flex-1 truncate text-sm font-medium text-charcoal dark:text-ivory">{goal.title}</p>
                      <span className="text-xs tabular-nums text-text-muted dark:text-ivory/55">{Math.round(progress * 100)}%</span>
                    </div>
                    <ProgressBar value={progress} barClassName={goalArea ? areaColorClasses[goalArea.color].bg : goalAccentClasses[index % goalAccentClasses.length]} />
                  </div>
                );
              })}
            </div>
          )}
        </Card>
      </div>

      <div className="mt-4 grid gap-4 lg:grid-cols-[1fr_1fr_1.05fr]">
        <Card>
          <CardHeader>
            <CardTitle>Tareas diarias</CardTitle>
            <Badge tone={load === "overloaded" ? "rose" : load === "heavy" ? "gold" : "sage"}>{loadLevelCopy[load]}</Badge>
          </CardHeader>
          {todayTasks.length === 0 ? (
            <p className="text-sm text-text-muted dark:text-ivory/60">No hay tareas para hoy.</p>
          ) : (
            <div className="space-y-3">
              {todayTasks.slice(0, 8).map((task) => (
                <div key={task.id} className="flex items-center gap-3 text-sm">
                  <TaskCompleteToggle task={task} size="sm" />
                  <span className={cn("min-w-0 flex-1 truncate text-charcoal dark:text-ivory", task.status === "done" && "line-through opacity-50")}>{task.title}</span>
                </div>
              ))}
            </div>
          )}
          {overdue.length > 0 && (
            <p className="mt-4 inline-flex items-center gap-1.5 text-xs font-medium text-dusty-rose">
              <Flame size={13} /> {overdue.length} pendiente{overdue.length === 1 ? "" : "s"} vencida{overdue.length === 1 ? "" : "s"}
            </p>
          )}
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Recordatorios & próximos</CardTitle>
          </CardHeader>
          <div className="space-y-4">
            {dailyReminders.slice(0, 3).map((reminder) => (
              <div key={reminder.id} className="grid grid-cols-[1.5rem_1fr_auto] items-center gap-3 text-sm">
                <span className="flex h-6 w-6 items-center justify-center rounded-full bg-dusty-rose/15 text-dusty-rose"><ListChecks size={13} /></span>
                <span className="truncate text-charcoal dark:text-ivory">{reminder.label}</span>
                <span className="text-xs text-text-muted dark:text-ivory/55">{reminder.time ?? "Hoy"}</span>
              </div>
            ))}
            {upcoming.slice(0, 4).map((item) => (
              <div key={item.id} className="grid grid-cols-[1.5rem_1fr_auto] items-center gap-3 text-sm">
                <span className="flex h-6 w-6 items-center justify-center rounded-full bg-sage/15 text-sage"><CalendarDays size={13} /></span>
                <span className="truncate text-charcoal dark:text-ivory">{item.label}</span>
                <span className="text-xs text-text-muted dark:text-ivory/55">{formatShortDate(item.date)}</span>
              </div>
            ))}
            {dailyReminders.length === 0 && upcoming.length === 0 && <p className="text-sm text-text-muted dark:text-ivory/60">Nada cercano por ahora.</p>}
          </div>
          <button onClick={() => navigate("/calendar")} className="mt-5 inline-flex items-center gap-2 rounded-lg bg-cream px-4 py-2 text-sm font-medium text-burgundy transition-colors hover:bg-pale-lavender dark:bg-white/[0.06] dark:text-soft-rose dark:hover:bg-white/10">
            Ver calendario <ArrowRight size={15} />
          </button>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Accesos rápidos</CardTitle>
          </CardHeader>
          <div className="grid gap-2">
            <Button size="sm" variant="secondary" className="justify-between" onClick={() => setCreatingTask(true)}>
              <span className="inline-flex items-center gap-2"><CheckSquare size={14} /> Nueva tarea</span><ArrowRight size={14} />
            </Button>
            <Button size="sm" variant="secondary" className="justify-between" onClick={() => setCreatingGoal(true)}>
              <span className="inline-flex items-center gap-2"><Target size={14} /> Nuevo objetivo</span><ArrowRight size={14} />
            </Button>
            <Button size="sm" variant="secondary" className="justify-between" onClick={openQuickCapture}>
              <span className="inline-flex items-center gap-2"><Inbox size={14} /> Agregar a braindump</span><ArrowRight size={14} />
            </Button>
            <Button
              size="sm"
              variant="secondary"
              className="justify-between"
              onClick={() => {
                startPomodoro({ minutes: 25 });
                navigate("/focus");
              }}
            >
              <span className="inline-flex items-center gap-2"><Timer size={14} /> Iniciar pomodoro</span><ArrowRight size={14} />
            </Button>
            <Button size="sm" variant="secondary" className="justify-between" onClick={() => navigate("/progress")}>
              <span className="inline-flex items-center gap-2"><GraduationCap size={14} /> Revisión diaria</span><ArrowRight size={14} />
            </Button>
          </div>
        </Card>
      </div>

      <Card className="mt-4 overflow-hidden bg-pale-lavender/70 dark:bg-dusty-rose/10">
        <div className="grid gap-4 lg:grid-cols-[1fr_auto] lg:items-center">
          <div>
            <div className="flex items-center gap-3">
              <CardTitle className="inline-flex items-center gap-2"><Inbox size={18} /> Braindump</CardTitle>
              <Badge tone={inboxItems.length > 0 ? "rose" : "sage"}>{inboxItems.length} inbox</Badge>
            </div>
            {inboxItems.length === 0 ? (
              <p className="mt-3 text-sm text-text-muted dark:text-ivory/60">Inbox zero.</p>
            ) : (
              <ul className="mt-4 grid gap-x-8 gap-y-2 text-sm text-charcoal dark:text-ivory md:grid-cols-2">
                {inboxItems.slice(0, 4).map((item) => (
                  <li key={item.id} className="truncate before:mr-2 before:text-dusty-rose before:content-['•']">{item.text}</li>
                ))}
              </ul>
            )}
          </div>
          <div className="flex flex-wrap gap-2">
            <Button size="sm" variant="secondary" onClick={openQuickCapture}>
              <Plus size={14} /> Nueva idea
            </Button>
            <Button size="sm" onClick={() => navigate("/braindump")}>
              Ir a braindump <ArrowRight size={14} />
            </Button>
          </div>
        </div>
      </Card>

      {ringSegments.length > 0 && (
        <div className="mt-4 flex items-center gap-3 text-xs text-text-muted dark:text-ivory/60">
          <SegmentedRing
            segments={ringSegments}
            size={48}
            strokeWidth={6}
            center={<span className="font-display text-sm text-charcoal dark:text-ivory">{doneTodayCount}/{todayTasks.length}</span>}
          />
          <span>{weekTasksDone} tarea{weekTasksDone === 1 ? "" : "s"} completada{weekTasksDone === 1 ? "" : "s"} hoy.</span>
        </div>
      )}

      {creatingTask && <TaskModal open={creatingTask} onClose={() => setCreatingTask(false)} initial={{ date: today }} />}
      {creatingGoal && <GoalModal open={creatingGoal} onClose={() => setCreatingGoal(false)} />}
    </div>
  );
}

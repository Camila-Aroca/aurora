import { useMemo, useState } from "react";
import { DndContext, type DragEndEvent } from "@dnd-kit/core";
import { AnimatePresence } from "framer-motion";
import { Clock3, Flame, ListChecks, Plus, Sun, Timer } from "lucide-react";
import { PageHeader } from "@/components/PageHeader";
import { Card, CardHeader, CardTitle } from "@/design-system/Card";
import { Button } from "@/design-system/Button";
import { Badge } from "@/design-system/Badge";
import { Checkbox } from "@/design-system/Field";
import { EmptyState } from "@/design-system/EmptyState";
import { addDays } from "date-fns";
import { areaHooks, calendarBlockHooks, goalHooks, reminderHooks, taskHooks } from "@/hooks/entities";
import { formatFriendlyDate, toISODate, todayISO } from "@/utils/dates";
import { greetingForHour } from "@/utils/dates";
import { DateNavBar } from "@/design-system/DateNavBar";
import { rankTasks } from "@/services/prioritization";
import { computeLoadLevel, DEFAULT_DAILY_CAPACITY_MINUTES, loadLevelCopy } from "@/services/capacity";
import { TaskModal } from "@/features/tasks/TaskModal";
import { TaskCompleteToggle } from "@/features/tasks/TaskCompleteToggle";
import { CalendarBlockModal } from "@/features/calendar/CalendarBlockModal";
import { DayTimeline } from "@/features/calendar/DayTimeline";
import type { TaskDragData, SlotDropData } from "@/features/calendar/dndPrimitives";
import { addMinutesToTime, useTaskDndSensors } from "@/features/calendar/dndPrimitives";
import { nowISO } from "@/utils/id";
import { usePomodoroStore } from "@/features/focus/pomodoroStore";
import { useNavigate } from "react-router-dom";
import type { CalendarBlock, Task } from "@/types/entities";
import { cn } from "@/utils/cn";

export function TodayPage() {
  const realToday = todayISO();
  const [viewDate, setViewDate] = useState(() => new Date());
  const viewDateISO = toISODate(viewDate);
  const isViewingToday = viewDateISO === realToday;

  const { data: tasks = [] } = taskHooks.useList();
  const { data: areas = [] } = areaHooks.useList();
  const { data: calendarBlocks = [] } = calendarBlockHooks.useList();
  const { data: goals = [] } = goalHooks.useList();
  const { data: reminders = [] } = reminderHooks.useList();
  const saveTask = taskHooks.useSave();
  const saveReminder = reminderHooks.useSave();
  const startPomodoro = usePomodoroStore((s) => s.start);
  const navigate = useNavigate();

  const [editingTask, setEditingTask] = useState<Task | null>(null);
  const [editingCalendarBlock, setEditingCalendarBlock] = useState<CalendarBlock | null>(null);
  const [creatingTask, setCreatingTask] = useState(false);
  const dndSensors = useTaskDndSensors();

  const todayTasks = useMemo(() => tasks.filter((t) => t.date === viewDateISO), [tasks, viewDateISO]);
  const timedTasks = todayTasks.filter((t) => t.startTime);
  const untimedTasks = todayTasks.filter((t) => !t.startTime);
  const dayCalendarBlocks = useMemo(() => calendarBlocks.filter((block) => block.date === viewDateISO), [calendarBlocks, viewDateISO]);
  const goalsById = useMemo(() => new Map(goals.map((g) => [g.id, g])), [goals]);

  const ranked = useMemo(
    () => rankTasks(todayTasks, { allTasks: tasks, goalsById }),
    [todayTasks, tasks, goalsById],
  );
  const top3 = ranked.slice(0, 3);
  const nextAction = top3[0];

  const totalMinutes = todayTasks
    .filter((t) => t.status !== "done")
    .reduce((sum, t) => sum + (t.estimatedMinutes ?? 30), 0);
  const load = computeLoadLevel(totalMinutes, DEFAULT_DAILY_CAPACITY_MINUTES);

  const overdue = tasks.filter((t) => t.deadline && t.deadline < realToday && t.status !== "done");
  const upcomingDeadlines = tasks
    .filter((t) => t.deadline && t.deadline >= realToday && t.status !== "done")
    .sort((a, b) => (a.deadline! < b.deadline! ? -1 : 1))
    .slice(0, 4);

  const dailyReminders = reminders.filter((r) => r.enabled && (r.frequency === "daily" || r.frequency === "weekdays"));

  function handleDragEnd(event: DragEndEvent) {
    const dragData = event.active.data.current as TaskDragData | undefined;
    const dropData = event.over?.data.current as SlotDropData | undefined;
    if (!dragData || !dropData) return;
    const task = tasks.find((t) => t.id === dragData.taskId);
    if (!task) return;
    const newStart = dropData.startTime;
    saveTask.mutate({
      ...task,
      date: dropData.date,
      startTime: newStart,
      endTime: newStart ? addMinutesToTime(newStart, dragData.durationMinutes) : undefined,
      updatedAt: nowISO(),
    });
  }

  return (
    <div className="mx-auto max-w-5xl px-4 py-6 sm:px-8 sm:py-8">
      <PageHeader
        icon={<Sun size={22} />}
        title={greetingForHour(new Date().getHours())}
        italicTitle
        subtitle={formatFriendlyDate(viewDateISO)}
        actions={
          <>
            <DateNavBar
              label={isViewingToday ? "Today" : formatFriendlyDate(viewDateISO)}
              selected={viewDate}
              onSelectDate={setViewDate}
              onPrev={() => setViewDate((d) => addDays(d, -1))}
              onNext={() => setViewDate((d) => addDays(d, 1))}
              onToday={() => setViewDate(new Date())}
              showToday={!isViewingToday}
            />
            <Button
              variant="secondary"
              size="sm"
              onClick={() => {
                startPomodoro({ taskId: nextAction?.task.id, taskTitle: nextAction?.task.title, minutes: 25 });
                navigate("/focus");
              }}
            >
              <Timer size={14} /> Start Focus Session
            </Button>
            <Button size="sm" onClick={() => setCreatingTask(true)}>
              <Plus size={14} /> New task
            </Button>
          </>
        }
      />

      <div className="mb-6 grid grid-cols-1 gap-4 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle>Today's Focus</CardTitle>
            <Badge tone={load === "overloaded" ? "rose" : load === "heavy" ? "gold" : "sage"}>
              {loadLevelCopy[load]}
            </Badge>
          </CardHeader>
          {top3.length === 0 ? (
            <EmptyState title="Nothing scheduled yet" description="Add a task or drag one from the braindump." />
          ) : (
            <div className="space-y-2">
              {top3.map(({ task, reasons }, i) => (
                <div key={task.id} className="rounded-lg bg-cream/60 px-3 py-2 dark:bg-white/[0.06]">
                  <div className="flex items-center gap-2">
                    <TaskCompleteToggle task={task} size="sm" />
                    <span className="font-display text-sm text-gold">#{i + 1}</span>
                    <button
                      onClick={() => setEditingTask(task)}
                      className={cn("text-left text-sm font-medium text-charcoal dark:text-ivory", task.status === "done" && "line-through opacity-50")}
                    >
                      {task.title}
                    </button>
                  </div>
                  <p className="mt-0.5 pl-9 text-xs text-charcoal/50 dark:text-ivory/55">{reasons.join(" · ")}</p>
                </div>
              ))}
            </div>
          )}
          <div className="mt-3 flex items-center gap-4 border-t border-charcoal/[0.06] pt-3 text-xs text-charcoal/50 dark:border-ivory/10 dark:text-ivory/55">
            <span className="inline-flex items-center gap-1">
              <Clock3 size={12} /> {Math.round(totalMinutes / 60)}h estimated today
            </span>
            {overdue.length > 0 && (
              <span className="inline-flex items-center gap-1 text-dusty-rose">
                <Flame size={12} /> {overdue.length} overdue
              </span>
            )}
          </div>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Upcoming</CardTitle>
          </CardHeader>
          {upcomingDeadlines.length === 0 ? (
            <p className="text-sm text-charcoal/40 dark:text-ivory/55">No deadlines in view.</p>
          ) : (
            <ul className="space-y-2 text-sm">
              {upcomingDeadlines.map((t) => (
                <li key={t.id} className="flex items-center justify-between gap-2">
                  <span className="truncate">{t.title}</span>
                  <span className="shrink-0 text-xs text-charcoal/45 dark:text-ivory/55">{t.deadline}</span>
                </li>
              ))}
            </ul>
          )}
        </Card>
      </div>

      <div className="mb-6 grid grid-cols-1 gap-4 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <Card>
            <CardHeader>
              <CardTitle>Agenda</CardTitle>
            </CardHeader>
            <DndContext sensors={dndSensors} onDragEnd={handleDragEnd}>
              <AnimatePresence>
                <DayTimeline
                  date={viewDateISO}
                  timedTasks={timedTasks}
                  untimedTasks={untimedTasks}
                  calendarBlocks={dayCalendarBlocks}
                  areas={areas}
                  onTaskClick={setEditingTask}
                  onCalendarBlockClick={setEditingCalendarBlock}
                />
              </AnimatePresence>
            </DndContext>
          </Card>
        </div>

        <div className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>
                <span className="inline-flex items-center gap-1.5">
                  <ListChecks size={16} /> Daily reminders
                </span>
              </CardTitle>
            </CardHeader>
            {dailyReminders.length === 0 ? (
              <p className="text-sm text-charcoal/40 dark:text-ivory/55">No reminders configured yet.</p>
            ) : (
              <ul className="space-y-2">
                {dailyReminders.map((r) => {
                  const doneToday = r.lastCompletedAt?.slice(0, 10) === realToday;
                  return (
                    <li key={r.id} className="flex items-center gap-2 text-sm">
                      <Checkbox
                        checked={doneToday}
                        onChange={() =>
                          saveReminder.mutate({
                            ...r,
                            lastCompletedAt: doneToday ? undefined : nowISO(),
                          })
                        }
                      />
                      <span className={cn("dark:text-ivory", doneToday && "text-charcoal/40 line-through dark:text-ivory/40")}>{r.label}</span>
                      {r.time && <span className="ml-auto text-xs text-charcoal/35 dark:text-ivory/45">{r.time}</span>}
                    </li>
                  );
                })}
              </ul>
            )}
          </Card>
        </div>
      </div>

      {editingTask && (
        <TaskModal open={!!editingTask} onClose={() => setEditingTask(null)} task={editingTask} />
      )}
      {editingCalendarBlock && (
        <CalendarBlockModal
          open={!!editingCalendarBlock}
          onClose={() => setEditingCalendarBlock(null)}
          block={editingCalendarBlock}
        />
      )}
      {creatingTask && (
        <TaskModal open={creatingTask} onClose={() => setCreatingTask(false)} initial={{ date: viewDateISO }} />
      )}
    </div>
  );
}

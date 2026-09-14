import { useState } from "react";
import { addWeeks, differenceInCalendarDays, parseISO } from "date-fns";
import { DndContext, type DragEndEvent } from "@dnd-kit/core";
import { AlertTriangle, Plus, Target, Zap } from "lucide-react";
import { PageHeader } from "@/components/PageHeader";
import { Card, CardHeader, CardTitle } from "@/design-system/Card";
import { Badge } from "@/design-system/Badge";
import { EmptyState } from "@/design-system/EmptyState";
import { DateNavBar } from "@/design-system/DateNavBar";
import { areaHooks, calendarBlockHooks, taskHooks, weeklyOutcomeHooks } from "@/hooks/entities";
import { AreaIcon } from "@/design-system/AreaIcon";
import { areaColorClasses, ROTATING_COLORS, tintedCardContrastClasses } from "@/design-system/tokens";
import { Sparkles } from "lucide-react";
import { formatShortDate, isoWeekOf, isoWeekDateRange, toISODate, todayISO, weekDays } from "@/utils/dates";
import { computeLoadLevel, DEFAULT_DAILY_CAPACITY_MINUTES, loadLevelShortCopy } from "@/services/capacity";
import { DraggableTask, DroppableSlot, useTaskDndSensors } from "@/features/calendar/dndPrimitives";
import type { TaskDragData, SlotDropData } from "@/features/calendar/dndPrimitives";
import { TaskModal } from "@/features/tasks/TaskModal";
import { TaskCompleteToggle } from "@/features/tasks/TaskCompleteToggle";
import { CalendarBlockModal } from "@/features/calendar/CalendarBlockModal";
import { nowISO } from "@/utils/id";
import type { Area, CalendarBlock, Task, WeeklyOutcome } from "@/types/entities";
import { cn } from "@/utils/cn";

export function WeekPage() {
  const [weekCursor, setWeekCursor] = useState(() => new Date());
  const isoWeek = isoWeekOf(weekCursor);
  const { start, end } = isoWeekDateRange(isoWeek);
  const days = weekDays(weekCursor);
  const isCurrentWeek = isoWeek === isoWeekOf(new Date());

  const { data: tasks = [] } = taskHooks.useList();
  const { data: areas = [] } = areaHooks.useList();
  const { data: calendarBlocks = [] } = calendarBlockHooks.useList();
  const { data: outcomes = [] } = weeklyOutcomeHooks.useList();
  const saveTask = taskHooks.useSave();
  const saveOutcome = weeklyOutcomeHooks.useSave();

  const [editingTask, setEditingTask] = useState<Task | null>(null);
  const [editingCalendarBlock, setEditingCalendarBlock] = useState<CalendarBlock | null>(null);
  const [creatingTaskDate, setCreatingTaskDate] = useState<string | null>(null);
  const dndSensors = useTaskDndSensors();

  const weekOutcomes = outcomes.filter((o) => o.isoWeek === isoWeek).sort((a, b) => a.orderIndex - b.orderIndex);
  const unassignedTasks = tasks.filter((t) => !t.date && t.status !== "done");
  const weekDeadlines = tasks
    .filter((t) => t.deadline && t.deadline >= start && t.deadline <= end && t.status !== "done")
    .sort((a, b) => a.deadline!.localeCompare(b.deadline!));

  function handleDragEnd(event: DragEndEvent) {
    const dragData = event.active.data.current as TaskDragData | undefined;
    const dropData = event.over?.data.current as SlotDropData | undefined;
    if (!dragData || !dropData) return;
    const task = tasks.find((t) => t.id === dragData.taskId);
    if (!task) return;
    saveTask.mutate({ ...task, date: dropData.date || undefined, updatedAt: nowISO() });
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-6 sm:px-8 sm:py-8">
      <PageHeader
        icon={<Zap size={22} />}
        title="This Week"
        subtitle={`${formatShortDate(start)} – ${formatShortDate(end)} · ${isoWeek}`}
        actions={
          <DateNavBar
            label={isCurrentWeek ? "This week" : `${formatShortDate(start)} – ${formatShortDate(end)}`}
            selected={weekCursor}
            onSelectDate={setWeekCursor}
            onPrev={() => setWeekCursor((d) => addWeeks(d, -1))}
            onNext={() => setWeekCursor((d) => addWeeks(d, 1))}
            onToday={() => setWeekCursor(new Date())}
            showToday={!isCurrentWeek}
          />
        }
      />

      <Card className="mb-6">
        <CardHeader>
          <CardTitle>
            <span className="inline-flex items-center gap-1.5">
              <Target size={16} className="text-gold" /> Weekly Big Three
            </span>
          </CardTitle>
        </CardHeader>
        {weekOutcomes.length === 0 ? (
          <EmptyState title="No outcomes set for this week" description="What three results would make this week a win?" />
        ) : (
          <div className="grid gap-3 sm:grid-cols-3">
            {weekOutcomes.slice(0, 3).map((outcome, i) => (
              <OutcomeCard
                key={outcome.id}
                outcome={outcome}
                index={i}
                areas={areas}
                onToggleDone={() => saveOutcome.mutate({ ...outcome, status: outcome.status === "done" ? "planned" : "done", updatedAt: nowISO() })}
              />
            ))}
          </div>
        )}
      </Card>

      <DndContext sensors={dndSensors} onDragEnd={handleDragEnd}>
        <div className="mb-6 grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-7">
          {days.map((day) => {
            const dateStr = toISODate(day);
            const dayTasks = tasks.filter((t) => t.date === dateStr);
            const dayBlocks = calendarBlocks.filter((block) => block.date === dateStr);
            const totalMinutes = dayTasks.filter((t) => t.status !== "done").reduce((s, t) => s + (t.estimatedMinutes ?? 30), 0);
            const load = computeLoadLevel(totalMinutes, DEFAULT_DAILY_CAPACITY_MINUTES);
            return (
              <DroppableSlot key={dateStr} date={dateStr} className="rounded-xl border-2 border-charcoal/15 bg-ivory p-2 dark:border-ivory/10 dark:bg-white/[0.045]">
                <div className="mb-2 flex items-center justify-between">
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wide text-charcoal/50 dark:text-ivory/55">
                      {day.toLocaleDateString(undefined, { weekday: "short" })}
                    </p>
                    <p className="font-display text-sm text-charcoal dark:text-ivory">{day.getDate()}</p>
                  </div>
                  <button onClick={() => setCreatingTaskDate(dateStr)} className="text-charcoal/30 hover:text-charcoal dark:text-ivory/45 dark:hover:text-ivory">
                    <Plus size={14} />
                  </button>
                </div>
                <Badge tone={load === "overloaded" ? "rose" : load === "heavy" ? "gold" : "sage"} className="mb-2">
                  {loadLevelShortCopy[load]}
                </Badge>
                <div className="space-y-1.5">
                  {dayBlocks.map((block) => (
                    <button
                      key={block.id}
                      type="button"
                      onClick={() => setEditingCalendarBlock(block)}
                      className="w-full truncate rounded-lg bg-sage/20 px-2 py-1.5 text-left text-xs font-medium text-charcoal dark:bg-sage/20 dark:text-ivory"
                    >
                      {block.startTime} {block.title}
                    </button>
                  ))}
                  {dayTasks.map((task) => {
                    const taskArea = areas.find((a) => task.areaIds.includes(a.id));
                    return (
                    <DraggableTask key={task.id} taskId={task.id} durationMinutes={task.estimatedMinutes ?? 30}>
                      <div
                        className={cn(
                          "flex items-center gap-1.5 rounded-lg py-1.5 pl-1.5 pr-2",
                          taskArea ? areaColorClasses[taskArea.color].medium : "bg-cream",
                        )}
                      >
                        <TaskCompleteToggle task={task} size="sm" />
                        <button
                          onClick={() => setEditingTask(task)}
                          className={cn(
                            "min-w-0 flex-1 truncate text-left text-xs font-medium text-charcoal dark:text-ivory",
                            task.status === "done" && "opacity-40 line-through",
                          )}
                        >
                          {task.title}
                        </button>
                      </div>
                    </DraggableTask>
                  );})}
                </div>
              </DroppableSlot>
            );
          })}
        </div>

        {unassignedTasks.length > 0 && (
          <DroppableSlot date="" className="mb-6 rounded-xl border border-dashed border-charcoal/15 p-3 dark:border-ivory/15 dark:bg-white/[0.025]">
            <p className="mb-2 text-xs font-medium uppercase tracking-wide text-charcoal/40 dark:text-ivory/45">Unassigned this week</p>
            <div className="flex flex-wrap gap-2">
              {unassignedTasks.map((task) => (
                <DraggableTask key={task.id} taskId={task.id} durationMinutes={task.estimatedMinutes ?? 30}>
                  <button onClick={() => setEditingTask(task)} className="rounded-lg bg-cream px-2.5 py-1.5 text-xs font-medium dark:bg-white/[0.06] dark:text-ivory dark:hover:bg-white/10">
                    {task.title}
                  </button>
                </DraggableTask>
              ))}
            </div>
          </DroppableSlot>
        )}
      </DndContext>

      <Card>
        <CardHeader>
          <CardTitle>
            <span className="inline-flex items-center gap-1.5">
              <AlertTriangle size={16} className="text-soft-rose" /> Deadlines this week
            </span>
          </CardTitle>
        </CardHeader>
        {weekDeadlines.length === 0 ? (
          <EmptyState title="Nothing due this week" description="Clear runway — enjoy it." />
        ) : (
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {weekDeadlines.map((t) => {
              const taskArea = areas.find((a) => t.areaIds.includes(a.id));
              const daysLeft = differenceInCalendarDays(parseISO(t.deadline!), parseISO(todayISO()));
              const urgent = daysLeft <= 1;
              return (
                <button
                  key={t.id}
                  onClick={() => setEditingTask(t)}
                  className={cn(
                    "rounded-2xl border-2 p-4 text-left shadow-card transition-transform duration-base hover:-translate-y-0.5",
                    taskArea ? areaColorClasses[taskArea.color].gradient : "bg-cream",
                    taskArea && tintedCardContrastClasses[taskArea.color].cardBorder,
                    urgent ? "border-charcoal/70" : "border-charcoal/25",
                  )}
                >
                  <div className="mb-2 flex items-center justify-between">
                    {taskArea && (
                      <span className={cn("inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[11px] font-medium", tintedCardContrastClasses[taskArea.color].chip)}>
                        <AreaIcon name={taskArea.icon} size={10} className={tintedCardContrastClasses[taskArea.color].icon} />
                        {taskArea.name}
                      </span>
                    )}
                    <Badge tone={urgent ? "rose" : "neutral"} className="ml-auto">
                      {daysLeft < 0 ? "overdue" : daysLeft === 0 ? "today" : daysLeft === 1 ? "tomorrow" : `${daysLeft}d left`}
                    </Badge>
                  </div>
                  <p className={cn("font-display text-base", taskArea ? tintedCardContrastClasses[taskArea.color].title : "text-charcoal dark:text-ivory")}>{t.title}</p>
                  <p className={cn("mt-1 text-xs", taskArea ? tintedCardContrastClasses[taskArea.color].meta : "text-charcoal/60 dark:text-ivory/55")}>{t.deadline}</p>
                </button>
              );
            })}
          </div>
        )}
      </Card>

      {editingTask && <TaskModal open={!!editingTask} onClose={() => setEditingTask(null)} task={editingTask} />}
      {editingCalendarBlock && (
        <CalendarBlockModal
          open={!!editingCalendarBlock}
          onClose={() => setEditingCalendarBlock(null)}
          block={editingCalendarBlock}
        />
      )}
      {creatingTaskDate && (
        <TaskModal
          open={!!creatingTaskDate}
          onClose={() => setCreatingTaskDate(null)}
          initial={{ date: creatingTaskDate }}
        />
      )}
    </div>
  );
}

function OutcomeCard({
  outcome,
  index,
  areas,
  onToggleDone,
}: {
  outcome: WeeklyOutcome;
  index: number;
  areas: Area[];
  onToggleDone: () => void;
}) {
  const done = outcome.status === "done";
  const color = ROTATING_COLORS[index % ROTATING_COLORS.length]!;
  const colors = areaColorClasses[color];
  const contrast = tintedCardContrastClasses[color];
  const outcomeArea = areas.find((a) => outcome.areaIds.includes(a.id));

  return (
    <div className={cn("relative overflow-hidden rounded-2xl border-2 border-charcoal/25 p-4 shadow-card", colors.gradient, contrast.cardBorder, done && "opacity-70")}>
      <div className="mb-2 flex items-start justify-between gap-2">
        <span className={cn("font-display text-3xl leading-none", contrast.meta)}>#{index + 1}</span>
        <button
          onClick={onToggleDone}
          aria-label={done ? "Mark outcome as not done" : "Mark outcome as done"}
          className={cn(
            "aurora-square-control flex h-8 w-8 shrink-0 items-center justify-center rounded-full border-2 transition-colors [--aurora-control-size:2rem]",
            done ? contrast.controlDone : contrast.control,
          )}
        >
          {done && <Sparkles size={14} />}
        </button>
      </div>
      <p className={cn("text-sm font-semibold", contrast.title, done && "line-through opacity-60")}>{outcome.title}</p>
      {outcome.description && <p className={cn("mt-1 text-xs", contrast.body)}>{outcome.description}</p>}
      {outcomeArea && (
        <span className={cn("mt-3 inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[11px] font-medium", contrast.chip)}>
          <AreaIcon name={outcomeArea.icon} size={10} className={contrast.icon} />
          {outcomeArea.name}
        </span>
      )}
    </div>
  );
}

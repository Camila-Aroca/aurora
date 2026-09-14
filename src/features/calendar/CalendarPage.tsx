import { useState } from "react";
import { DndContext, type DragEndEvent } from "@dnd-kit/core";
import { addDays, addMonths, endOfMonth, endOfWeek, format, isSameMonth, startOfMonth, startOfWeek } from "date-fns";
import { CalendarDays, Plus } from "lucide-react";
import { PageHeader } from "@/components/PageHeader";
import { Button } from "@/design-system/Button";
import { Card } from "@/design-system/Card";
import { DateNavBar } from "@/design-system/DateNavBar";
import { areaHooks, calendarBlockHooks, externalEventHooks, taskHooks } from "@/hooks/entities";
import { toISODate, todayISO } from "@/utils/dates";
import { useUIStore } from "@/app/store";
import { CalendarBlockModal } from "@/features/calendar/CalendarBlockModal";
import { DayTimeline } from "@/features/calendar/DayTimeline";
import { DroppableSlot, useTaskDndSensors } from "@/features/calendar/dndPrimitives";
import type { SlotDropData, TaskDragData } from "@/features/calendar/dndPrimitives";
import { TaskModal } from "@/features/tasks/TaskModal";
import { nowISO } from "@/utils/id";
import type { Area, CalendarBlock, Task } from "@/types/entities";
import { areaColorClasses } from "@/design-system/tokens";
import { cn } from "@/utils/cn";

type ViewMode = "month" | "week" | "day" | "agenda";

export function CalendarPage() {
  const [view, setView] = useState<ViewMode>("month");
  const [cursor, setCursor] = useState(new Date());
  const selectedDate = useUIStore((s) => s.selectedDate);
  const setSelectedDate = useUIStore((s) => s.setSelectedDate);

  const { data: tasks = [] } = taskHooks.useList();
  const { data: areas = [] } = areaHooks.useList();
  const { data: externalEvents = [] } = externalEventHooks.useList();
  const { data: calendarBlocks = [] } = calendarBlockHooks.useList();
  const saveTask = taskHooks.useSave();

  const [editingTask, setEditingTask] = useState<Task | null>(null);
  const [editingCalendarBlock, setEditingCalendarBlock] = useState<CalendarBlock | null>(null);
  const [creatingDate, setCreatingDate] = useState<string | null>(null);
  const dndSensors = useTaskDndSensors();

  function handleDragEnd(event: DragEndEvent) {
    const dragData = event.active.data.current as TaskDragData | undefined;
    const dropData = event.over?.data.current as SlotDropData | undefined;
    if (!dragData || !dropData) return;
    const task = tasks.find((t) => t.id === dragData.taskId);
    if (!task) return;
    saveTask.mutate({ ...task, date: dropData.date, startTime: dropData.startTime ?? task.startTime, updatedAt: nowISO() });
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-6 sm:px-8 sm:py-8">
      <PageHeader
        icon={<CalendarDays size={22} />}
        title="Calendar"
        subtitle="Tasks, focus blocks, and key dates in one place."
        actions={
          <>
            <div className="flex items-center gap-1 rounded-lg bg-cream p-1 dark:bg-white/[0.06]">
              {(["month", "week", "day", "agenda"] as ViewMode[]).map((v) => (
                <button
                  key={v}
                  onClick={() => setView(v)}
                  className={cn(
                    "rounded-md px-2.5 py-1 text-xs font-medium capitalize transition-colors",
                    view === v ? "bg-ivory text-charcoal shadow-soft dark:bg-sage dark:text-ivory" : "text-charcoal/50 hover:text-charcoal dark:text-ivory/55 dark:hover:text-ivory",
                  )}
                >
                  {v}
                </button>
              ))}
            </div>
            <Button size="sm" onClick={() => setCreatingDate(selectedDate)}>
              <Plus size={14} /> New task
            </Button>
          </>
        }
      />

      <DndContext sensors={dndSensors} onDragEnd={handleDragEnd}>
        {view === "month" && (
          <MonthView
            cursor={cursor}
            setCursor={setCursor}
            tasks={tasks}
            areas={areas}
            externalEvents={externalEvents}
            calendarBlocks={calendarBlocks}
            onCalendarBlockClick={setEditingCalendarBlock}
            onSelectDay={(date) => {
              setSelectedDate(date);
              setView("day");
            }}
          />
        )}
        {view === "day" && (
          <Card>
            <div className="mb-3 flex items-center justify-between">
              <p className="font-display text-lg text-charcoal dark:text-ivory">{format(new Date(selectedDate), "EEEE, MMMM d")}</p>
              <DateNavBar
                label={selectedDate === todayISO() ? "Today" : format(new Date(selectedDate), "MMM d")}
                selected={new Date(selectedDate)}
                onSelectDate={(d) => setSelectedDate(toISODate(d))}
                onPrev={() => setSelectedDate(toISODate(addDays(new Date(selectedDate), -1)))}
                onNext={() => setSelectedDate(toISODate(addDays(new Date(selectedDate), 1)))}
                onToday={() => setSelectedDate(todayISO())}
                showToday={selectedDate !== todayISO()}
              />
            </div>
            <DayTimeline
              date={selectedDate}
              timedTasks={tasks.filter((t) => t.date === selectedDate && t.startTime)}
              untimedTasks={tasks.filter((t) => t.date === selectedDate && !t.startTime)}
              calendarBlocks={calendarBlocks.filter((block) => block.date === selectedDate)}
              externalEvents={externalEvents.filter((e) => e.date === selectedDate)}
              areas={areas}
              onTaskClick={setEditingTask}
              onCalendarBlockClick={setEditingCalendarBlock}
            />
          </Card>
        )}
        {view === "week" && (
          <WeekGridView
            selectedDate={selectedDate}
            tasks={tasks}
            calendarBlocks={calendarBlocks}
            externalEvents={externalEvents}
            onTaskClick={setEditingTask}
            onCalendarBlockClick={setEditingCalendarBlock}
            onSelectDay={(date) => setCreatingDate(date)}
          />
        )}
        {view === "agenda" && (
          <AgendaView
            tasks={tasks}
            calendarBlocks={calendarBlocks}
            externalEvents={externalEvents}
            onTaskClick={setEditingTask}
            onCalendarBlockClick={setEditingCalendarBlock}
          />
        )}
      </DndContext>

      {editingTask && <TaskModal open={!!editingTask} onClose={() => setEditingTask(null)} task={editingTask} />}
      {editingCalendarBlock && (
        <CalendarBlockModal
          open={!!editingCalendarBlock}
          onClose={() => setEditingCalendarBlock(null)}
          block={editingCalendarBlock}
        />
      )}
      {creatingDate && (
        <TaskModal open={!!creatingDate} onClose={() => setCreatingDate(null)} initial={{ date: creatingDate }} />
      )}
    </div>
  );
}

function MonthView({
  cursor,
  setCursor,
  tasks,
  areas,
  externalEvents,
  calendarBlocks,
  onCalendarBlockClick,
  onSelectDay,
}: {
  cursor: Date;
  setCursor: (d: Date) => void;
  tasks: Task[];
  areas: Area[];
  externalEvents: { id: string; date: string; title: string }[];
  calendarBlocks: CalendarBlock[];
  onCalendarBlockClick: (block: CalendarBlock) => void;
  onSelectDay: (date: string) => void;
}) {
  const monthStart = startOfMonth(cursor);
  const gridStart = startOfWeek(monthStart, { weekStartsOn: 1 });
  const gridEnd = endOfWeek(endOfMonth(cursor), { weekStartsOn: 1 });
  const days: Date[] = [];
  for (let d = gridStart; d <= gridEnd; d = addDays(d, 1)) days.push(d);
  const today = todayISO();
  const isCurrentMonth = isSameMonth(cursor, new Date());

  return (
    <Card>
      <div className="mb-3 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <p className="font-display text-lg text-charcoal dark:text-ivory">{format(cursor, "MMMM yyyy")}</p>
        <DateNavBar
          label={isCurrentMonth ? "This month" : format(cursor, "MMM yyyy")}
          selected={cursor}
          onSelectDate={setCursor}
          onPrev={() => setCursor(addMonths(cursor, -1))}
          onNext={() => setCursor(addMonths(cursor, 1))}
          onToday={() => setCursor(new Date())}
          showToday={!isCurrentMonth}
        />
      </div>
      <div className="grid grid-cols-7 gap-1 text-center text-[10px] font-medium text-charcoal/40 dark:text-ivory/45 sm:text-xs">
        {["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].map((d) => (
          <div key={d} className="py-1">
            {d}
          </div>
        ))}
      </div>
      <div className="grid grid-cols-7 gap-1">
        {days.map((day) => {
          const dateStr = toISODate(day);
          const dayTasks = tasks.filter((t) => t.date === dateStr);
          const dayEvents = externalEvents.filter((e) => e.date === dateStr);
          const dayBlocks = calendarBlocks.filter((block) => block.date === dateStr);
          return (
            <DroppableSlot
              key={dateStr}
              date={dateStr}
              className={cn(
                "min-h-[54px] rounded-lg border-2 p-1 text-left transition-colors sm:min-h-[84px] sm:p-1.5",
                isSameMonth(day, cursor) ? "border-charcoal/15 bg-ivory dark:border-ivory/10 dark:bg-white/[0.045]" : "border-transparent bg-cream/30 dark:bg-white/[0.02]",
                dateStr === today && "ring-2 ring-dusty-rose/50",
              )}
            >
              <button onClick={() => onSelectDay(dateStr)} className="min-h-8 w-full text-left sm:min-h-0">
                <span className={cn("text-xs font-medium", dateStr === today ? "text-dusty-rose" : "text-charcoal/50 dark:text-ivory/55")}>
                  {day.getDate()}
                </span>
              </button>
              <div className="mt-0.5 flex items-center gap-0.5 sm:hidden" aria-label={`${dayBlocks.length + dayEvents.length + dayTasks.length} items`}>
                {dayBlocks.length > 0 && <span className="h-1.5 w-1.5 rounded-full bg-plum-grey dark:bg-soft-rose" />}
                {dayEvents.length > 0 && <span className="h-1.5 w-1.5 rounded-full bg-sage" />}
                {dayTasks.length > 0 && <span className="h-1.5 w-1.5 rounded-full bg-dusty-rose" />}
                {dayTasks.length + dayEvents.length + dayBlocks.length > 3 && (
                  <span className="text-[9px] leading-none text-charcoal/35 dark:text-ivory/40">
                    +{dayTasks.length + dayEvents.length + dayBlocks.length - 3}
                  </span>
                )}
              </div>
              <div className="mt-1 hidden space-y-0.5 sm:block">
                {dayBlocks.slice(0, 1).map((block) => (
                  <button
                    key={block.id}
                    type="button"
                    onClick={() => onCalendarBlockClick(block)}
                    className="w-full truncate rounded bg-plum-grey/15 px-1 text-left text-[10px] text-plum-grey dark:bg-dusty-rose/12 dark:text-soft-rose"
                  >
                    {block.title}
                  </button>
                ))}
                {dayEvents.slice(0, Math.max(0, 1 - dayBlocks.length)).map((e) => (
                  <div key={e.id} className="truncate rounded bg-plum-grey/15 px-1 text-[10px] text-plum-grey dark:bg-dusty-rose/12 dark:text-soft-rose">
                    {e.title}
                  </div>
                ))}
                {dayTasks.slice(0, 2).map((t) => {
                  const taskArea = areas.find((a) => t.areaIds.includes(a.id));
                  return (
                    <div
                      key={t.id}
                      className={cn(
                        "truncate rounded px-1 text-[10px] text-charcoal dark:text-ivory",
                        taskArea ? areaColorClasses[taskArea.color].medium : "bg-dusty-rose/25",
                        t.status === "done" && "opacity-40 line-through",
                      )}
                    >
                      {t.title}
                    </div>
                  );
                })}
                {dayTasks.length > 2 && <p className="text-[10px] text-charcoal/35 dark:text-ivory/40">+{dayTasks.length - 2} more</p>}
              </div>
            </DroppableSlot>
          );
        })}
      </div>
    </Card>
  );
}

function WeekGridView({
  selectedDate,
  tasks,
  calendarBlocks,
  externalEvents,
  onTaskClick,
  onCalendarBlockClick,
  onSelectDay,
}: {
  selectedDate: string;
  tasks: Task[];
  calendarBlocks: CalendarBlock[];
  externalEvents: { id: string; date: string; title: string }[];
  onTaskClick: (t: Task) => void;
  onCalendarBlockClick: (block: CalendarBlock) => void;
  onSelectDay: (date: string) => void;
}) {
  const start = startOfWeek(new Date(selectedDate), { weekStartsOn: 1 });
  const days = Array.from({ length: 7 }, (_, i) => addDays(start, i));
  return (
    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-7">
      {days.map((day) => {
        const dateStr = toISODate(day);
        const dayTasks = tasks.filter((t) => t.date === dateStr);
        const dayBlocks = calendarBlocks.filter((block) => block.date === dateStr);
        const dayEvents = externalEvents.filter((e) => e.date === dateStr);
        return (
          <DroppableSlot key={dateStr} date={dateStr} className="rounded-xl border-2 border-charcoal/15 bg-ivory p-2 dark:border-ivory/10 dark:bg-white/[0.045]">
            <div className="mb-2 flex items-center justify-between">
              <p className="text-xs font-semibold text-charcoal/60 dark:text-ivory/60">{format(day, "EEE d")}</p>
              <button onClick={() => onSelectDay(dateStr)} className="text-charcoal/30 hover:text-charcoal dark:text-ivory/45 dark:hover:text-ivory">
                +
              </button>
            </div>
            <div className="space-y-1">
              {dayEvents.map((e) => (
                <div key={e.id} className="truncate rounded bg-plum-grey/15 px-1.5 py-1 text-[11px] text-plum-grey dark:bg-dusty-rose/12 dark:text-soft-rose">
                  {e.title}
                </div>
              ))}
              {dayBlocks.map((block) => (
                <button
                  key={block.id}
                  type="button"
                  onClick={() => onCalendarBlockClick(block)}
                  className="w-full truncate rounded bg-sage/20 px-1.5 py-1 text-left text-[11px] text-charcoal dark:bg-sage/20 dark:text-ivory"
                >
                  {block.startTime} {block.title}
                </button>
              ))}
              {dayTasks.map((t) => (
                <button
                  key={t.id}
                  onClick={() => onTaskClick(t)}
                  className={cn(
                    "w-full truncate rounded bg-cream px-1.5 py-1 text-left text-[11px] dark:bg-white/[0.06] dark:text-ivory dark:hover:bg-white/10",
                    t.status === "done" && "opacity-40 line-through",
                  )}
                >
                  {t.title}
                </button>
              ))}
            </div>
          </DroppableSlot>
        );
      })}
    </div>
  );
}

function AgendaView({
  tasks,
  calendarBlocks,
  externalEvents,
  onTaskClick,
  onCalendarBlockClick,
}: {
  tasks: Task[];
  calendarBlocks: CalendarBlock[];
  externalEvents: { id: string; date: string; title: string }[];
  onTaskClick: (t: Task) => void;
  onCalendarBlockClick: (block: CalendarBlock) => void;
}) {
  const today = todayISO();
  const upcoming = tasks
    .filter((t) => t.date && t.date >= today && t.status !== "done")
    .sort((a, b) => (a.date! < b.date! ? -1 : 1))
    .slice(0, 30);
  const grouped = new Map<string, Task[]>();
  for (const t of upcoming) {
    const list = grouped.get(t.date!) ?? [];
    list.push(t);
    grouped.set(t.date!, list);
  }
  for (const block of calendarBlocks.filter((block) => block.date >= today)) {
    if (!grouped.has(block.date)) grouped.set(block.date, []);
  }
  for (const event of externalEvents.filter((event) => event.date >= today)) {
    if (!grouped.has(event.date)) grouped.set(event.date, []);
  }

  return (
    <Card>
      <div className="space-y-4">
        {[...grouped.entries()].sort(([a], [b]) => a.localeCompare(b)).slice(0, 30).map(([date, dayTasks]) => (
          <div key={date}>
            <p className="mb-1.5 text-xs font-semibold uppercase tracking-wide text-charcoal/45 dark:text-ivory/50">
              {format(new Date(date), "EEEE, MMM d")}
            </p>
            <div className="space-y-1">
              {calendarBlocks
                .filter((block) => block.date === date)
                .map((block) => (
                  <button
                    key={block.id}
                    type="button"
                    onClick={() => onCalendarBlockClick(block)}
                    className="w-full rounded bg-sage/20 px-2 py-1 text-left text-sm text-charcoal dark:bg-sage/20 dark:text-ivory"
                  >
                    {block.startTime}–{block.endTime} · {block.title}
                  </button>
                ))}
              {externalEvents
                .filter((e) => e.date === date)
                .map((e) => (
                  <div key={e.id} className="rounded bg-plum-grey/10 px-2 py-1 text-sm text-plum-grey dark:bg-dusty-rose/12 dark:text-soft-rose">
                    {e.title}
                  </div>
                ))}
              {dayTasks.map((t) => (
                <button
                  key={t.id}
                  onClick={() => onTaskClick(t)}
                  className="w-full rounded bg-cream px-2 py-1 text-left text-sm hover:bg-pale-sage/40 dark:bg-white/[0.06] dark:text-ivory dark:hover:bg-sage/20"
                >
                  {t.title}
                </button>
              ))}
            </div>
          </div>
        ))}
      </div>
    </Card>
  );
}

import type { Area, CalendarBlock, ExternalEvent, Task } from "@/types/entities";
import { DraggableTask, DroppableSlot, timeToMinutes } from "@/features/calendar/dndPrimitives";
import { areaColorClasses } from "@/design-system/tokens";
import { AreaIcon } from "@/design-system/AreaIcon";
import { TaskCompleteToggle } from "@/features/tasks/TaskCompleteToggle";
import { cn } from "@/utils/cn";

const START_HOUR = 6;
const END_HOUR = 23;
const HOUR_HEIGHT = 56;

interface DayTimelineProps {
  date: string;
  timedTasks: Task[];
  untimedTasks: Task[];
  calendarBlocks?: CalendarBlock[];
  externalEvents?: ExternalEvent[];
  areas: Area[];
  onTaskClick?: (task: Task) => void;
  onCalendarBlockClick?: (block: CalendarBlock) => void;
}

export function DayTimeline({ date, timedTasks, untimedTasks, calendarBlocks = [], externalEvents = [], areas, onTaskClick, onCalendarBlockClick }: DayTimelineProps) {
  const hours = Array.from({ length: END_HOUR - START_HOUR + 1 }, (_, i) => START_HOUR + i);

  function areaFor(task: Task) {
    return areas.find((a) => task.areaIds.includes(a.id));
  }

  return (
    <div className="flex gap-4 overflow-x-auto">
      <div className="min-w-[360px] flex-1">
        {untimedTasks.length > 0 && (
          <DroppableSlot date={date} className="mb-3 rounded-xl border border-dashed border-charcoal/15 p-2 dark:border-ivory/15 dark:bg-white/[0.025]">
            <p className="mb-1.5 px-1 text-xs font-medium uppercase tracking-wide text-charcoal/40 dark:text-ivory/45">
              Unscheduled — drag onto a time slot
            </p>
            <div className="flex flex-wrap gap-1.5">
              {untimedTasks.map((task) => {
                const area = areaFor(task);
                return (
                  <DraggableTask key={task.id} taskId={task.id} durationMinutes={task.estimatedMinutes ?? 30}>
                    <div
                      className={cn(
                        "flex items-center gap-1.5 rounded-lg border py-1.5 pl-1.5 pr-2.5 shadow-soft",
                        area ? areaColorClasses[area.color].medium : "bg-ivory",
                        area ? areaColorClasses[area.color].border : "border-charcoal/10",
                      )}
                    >
                      <TaskCompleteToggle task={task} size="sm" />
                      <button
                        onClick={() => onTaskClick?.(task)}
                        className={cn(
                          "text-left text-xs font-medium text-charcoal dark:text-ivory",
                          task.status === "done" && "opacity-40 line-through",
                        )}
                      >
                        {area && <AreaIcon name={area.icon} size={11} className="mr-1 inline" />}
                        {task.title}
                      </button>
                    </div>
                  </DraggableTask>
                );
              })}
            </div>
          </DroppableSlot>
        )}

        <div className="relative rounded-xl border-2 border-charcoal/15 bg-ivory dark:border-ivory/10 dark:bg-white/[0.035]">
          {hours.map((hour) => (
            <DroppableSlot
              key={hour}
              date={date}
              startTime={`${String(hour).padStart(2, "0")}:00`}
              className="flex border-b border-charcoal/[0.05] last:border-b-0 dark:border-ivory/[0.06]"
              style={{ height: HOUR_HEIGHT } as React.CSSProperties}
            >
              <div className="w-14 shrink-0 border-r border-charcoal/[0.05] px-2 py-1 text-right text-[11px] text-charcoal/35 dark:border-ivory/[0.06] dark:text-ivory/35">
                {hour}:00
              </div>
              <div className="flex-1" />
            </DroppableSlot>
          ))}

          <div className="pointer-events-none absolute inset-0 ml-14">
            {timedTasks.map((task) => {
              if (!task.startTime) return null;
              const startMin = timeToMinutes(task.startTime);
              const endMin = task.endTime ? timeToMinutes(task.endTime) : startMin + (task.estimatedMinutes ?? 30);
              const top = ((startMin - START_HOUR * 60) / 60) * HOUR_HEIGHT;
              const height = Math.max(((endMin - startMin) / 60) * HOUR_HEIGHT, 24);
              const area = areaFor(task);
              return (
                <div
                  key={task.id}
                  className="pointer-events-auto absolute left-1 right-1"
                  style={{ top, height }}
                >
                  <DraggableTask taskId={task.id} durationMinutes={endMin - startMin} className="h-full">
                    <div
                      className={cn(
                        "flex h-full w-full items-start gap-1.5 overflow-hidden rounded-lg border-l-4 px-2 py-1 shadow-soft",
                        area ? areaColorClasses[area.color].borderLeft : "border-l-dusty-rose",
                        area ? areaColorClasses[area.color].medium : "bg-dusty-rose/20",
                        task.status === "done" && "opacity-40",
                      )}
                    >
                      <div className="mt-0.5 shrink-0">
                        <TaskCompleteToggle task={task} size="sm" />
                      </div>
                      <button onClick={() => onTaskClick?.(task)} className="min-w-0 flex-1 text-left text-xs">
                        <p className={cn("truncate font-medium text-charcoal dark:text-ivory", task.status === "done" && "line-through")}>
                          {task.title}
                        </p>
                        <p className="text-[10px] text-charcoal/50 dark:text-ivory/55">
                          {task.startTime}–{task.endTime ?? ""}
                        </p>
                      </button>
                    </div>
                  </DraggableTask>
                </div>
              );
            })}

            {externalEvents.map((event) => {
              if (!event.startTime) return null;
              const startMin = timeToMinutes(event.startTime);
              const endMin = event.endTime ? timeToMinutes(event.endTime) : startMin + 30;
              const top = ((startMin - START_HOUR * 60) / 60) * HOUR_HEIGHT;
              const height = Math.max(((endMin - startMin) / 60) * HOUR_HEIGHT, 20);
              return (
                <div
                  key={event.id}
                  className="pointer-events-none absolute left-1 right-1 rounded-lg border-l-4 border-plum-grey bg-plum-grey/10 px-2 py-1 text-xs dark:border-dusty-rose dark:bg-dusty-rose/12"
                  style={{ top, height }}
                >
                  <p className="truncate font-medium text-plum-grey dark:text-soft-rose">{event.title}</p>
                </div>
              );
            })}

            {calendarBlocks.map((block) => {
              const startMin = timeToMinutes(block.startTime);
              const endMin = timeToMinutes(block.endTime);
              const top = ((startMin - START_HOUR * 60) / 60) * HOUR_HEIGHT;
              const height = Math.max(((endMin - startMin) / 60) * HOUR_HEIGHT, 20);
              const area = areas.find((item) => block.areaIds.includes(item.id));
              return (
                <div
                  key={block.id}
                  className={cn(
                    "pointer-events-none absolute left-1 right-1 overflow-hidden rounded-lg border-l-4 px-2 py-1 text-xs shadow-soft",
                    area ? areaColorClasses[area.color].borderLeft : "border-l-plum-grey",
                    area ? areaColorClasses[area.color].medium : "bg-plum-grey/10",
                  )}
                  style={{ top, height }}
                >
                  <button
                    type="button"
                    className="pointer-events-auto max-w-full truncate text-left font-medium text-charcoal underline-offset-2 hover:underline dark:text-ivory"
                    onClick={() => onCalendarBlockClick?.(block)}
                  >
                    {block.title}
                  </button>
                  <p className="text-[10px] text-charcoal/50 dark:text-ivory/55">{block.startTime}–{block.endTime}</p>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}

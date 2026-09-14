import type { ReactNode } from "react";
import { PointerSensor, useDraggable, useDroppable, useSensor, useSensors } from "@dnd-kit/core";
import { cn } from "@/utils/cn";

// Without an activation distance, dnd-kit's PointerSensor treats the tiny
// movement inside an ordinary click as a drag start and swallows the click —
// nested buttons/checkboxes stop working. Requiring 8px of real movement
// before a drag begins lets plain clicks through untouched.
export function useTaskDndSensors() {
  return useSensors(useSensor(PointerSensor, { activationConstraint: { distance: 8 } }));
}

export interface TaskDragData {
  taskId: string;
  durationMinutes: number;
}

export interface SlotDropData {
  date: string;
  startTime?: string;
}

export function DraggableTask({
  taskId,
  durationMinutes,
  children,
  className,
}: {
  taskId: string;
  durationMinutes: number;
  children: ReactNode;
  className?: string;
}) {
  const { attributes, listeners, setNodeRef, isDragging } = useDraggable({
    id: `task-${taskId}`,
    data: { taskId, durationMinutes } satisfies TaskDragData,
  });

  return (
    <div
      ref={setNodeRef}
      {...listeners}
      {...attributes}
      className={cn("touch-none", isDragging && "opacity-40", className)}
    >
      {children}
    </div>
  );
}

export function DroppableSlot({
  date,
  startTime,
  children,
  className,
  style,
}: {
  date: string;
  startTime?: string;
  children?: ReactNode;
  className?: string;
  style?: React.CSSProperties;
}) {
  const { setNodeRef, isOver } = useDroppable({
    id: `slot-${date}-${startTime ?? "unscheduled"}`,
    data: { date, startTime } satisfies SlotDropData,
  });

  return (
    <div ref={setNodeRef} style={style} className={cn(className, isOver && "bg-pale-lavender/30")}>
      {children}
    </div>
  );
}

export function addMinutesToTime(time: string, minutes: number): string {
  const [h, m] = time.split(":").map(Number);
  const total = (h ?? 0) * 60 + (m ?? 0) + minutes;
  const wrapped = ((total % (24 * 60)) + 24 * 60) % (24 * 60);
  const hh = Math.floor(wrapped / 60);
  const mm = wrapped % 60;
  return `${String(hh).padStart(2, "0")}:${String(mm).padStart(2, "0")}`;
}

export function timeToMinutes(time: string): number {
  const [h, m] = time.split(":").map(Number);
  return (h ?? 0) * 60 + (m ?? 0);
}

import { motion } from "framer-motion";
import { Clock } from "lucide-react";
import type { Area, Goal, Task } from "@/types/entities";
import { areaColorClasses, priorityClasses } from "@/design-system/tokens";
import { AreaIcon } from "@/design-system/AreaIcon";
import { TaskCompleteToggle } from "@/features/tasks/TaskCompleteToggle";
import { cn } from "@/utils/cn";

interface TaskItemProps {
  task: Task;
  areas: Area[];
  goal?: Goal;
  onEdit?: (task: Task) => void;
  compact?: boolean;
}

export function TaskItem({ task, areas, goal, onEdit, compact }: TaskItemProps) {
  const done = task.status === "done";
  const taskAreas = areas.filter((a) => task.areaIds.includes(a.id));
  const primaryArea = taskAreas[0];

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 4 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, x: 12 }}
      transition={{ duration: 0.2 }}
      onClick={() => onEdit?.(task)}
      className={cn(
        "group flex items-start gap-3 rounded-xl border-l-4 border-y border-r border-charcoal/[0.06] bg-ivory px-3 py-2.5 transition-colors duration-fast hover:border-r-dusty-rose/40 dark:border-y-ivory/10 dark:border-r-ivory/10 dark:bg-white/[0.045] dark:hover:border-r-dusty-rose/40",
        primaryArea ? areaColorClasses[primaryArea.color].borderLeft : "border-l-charcoal/10",
        onEdit && "cursor-pointer",
        compact && "py-2",
      )}
    >
      <div className="mt-0.5">
        <TaskCompleteToggle task={task} />
      </div>

      <div className="min-w-0 flex-1">
        <p className={cn("truncate text-sm font-medium text-charcoal dark:text-ivory", done && "text-charcoal/40 line-through dark:text-ivory/40")}>
          {task.title}
        </p>
        <div className="mt-1 flex flex-wrap items-center gap-1.5">
          {task.startTime && (
            <span className="inline-flex items-center gap-1 text-xs text-charcoal/50 dark:text-ivory/55">
              <Clock size={11} /> {task.startTime}
              {task.endTime ? `–${task.endTime}` : ""}
            </span>
          )}
          {taskAreas.map((area) => (
            <span
              key={area.id}
              className={cn(
                "inline-flex items-center gap-1 rounded-full px-1.5 py-0.5 text-[11px] font-medium",
                areaColorClasses[area.color].bg,
                areaColorClasses[area.color].solidText,
              )}
            >
              <AreaIcon name={area.icon} size={10} />
              {area.name}
            </span>
          ))}
          {goal && <span className="text-[11px] text-charcoal/40 dark:text-ivory/45">→ {goal.title}</span>}
          <span className={cn("rounded-full border px-1.5 py-0.5 text-[11px] font-medium", priorityClasses[task.priority])}>
            {task.priority}
          </span>
          {task.postponedCount > 0 && (
            <span className="text-[11px] text-charcoal/40 dark:text-ivory/45">postponed {task.postponedCount}×</span>
          )}
        </div>
      </div>
    </motion.div>
  );
}

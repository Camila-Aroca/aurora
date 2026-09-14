import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Check, Sparkles } from "lucide-react";
import type { Task } from "@/types/entities";
import { taskHooks } from "@/hooks/entities";
import { nowISO } from "@/utils/id";
import { cn } from "@/utils/cn";

export function TaskCompleteToggle({ task, size = "md" }: { task: Task; size?: "sm" | "md" }) {
  const saveTask = taskHooks.useSave();
  const [showSparkle, setShowSparkle] = useState(false);
  const done = task.status === "done";
  const dimension = size === "sm" ? "h-4 w-4 [--aurora-control-size:1rem]" : "h-5 w-5 [--aurora-control-size:1.25rem]";

  function toggle(e: React.MouseEvent) {
    e.stopPropagation();
    const nowDone = !done;
    if (nowDone) {
      setShowSparkle(true);
      setTimeout(() => setShowSparkle(false), 650);
    }
    saveTask.mutate({
      ...task,
      status: nowDone ? "done" : "not_started",
      completedAt: nowDone ? nowISO() : undefined,
      updatedAt: nowISO(),
    });
  }

  return (
    <button
      onClick={toggle}
      aria-label={done ? "Mark as not done" : "Mark as done"}
      className={cn(
        "aurora-square-control relative flex shrink-0 items-center justify-center rounded-[5px] border transition-colors duration-fast",
        dimension,
        done
          ? "border-burgundy bg-burgundy text-ivory dark:border-dusty-rose dark:bg-dusty-rose dark:text-burgundy-dark"
          : "border-dusty-rose/70 bg-ivory hover:border-burgundy hover:bg-pale-lavender dark:bg-transparent dark:hover:bg-dusty-rose/10",
      )}
    >
      <AnimatePresence>
        {done && (
          <motion.span initial={{ scale: 0 }} animate={{ scale: 1 }} exit={{ scale: 0 }}>
            <Check size={size === "sm" ? 10 : 12} strokeWidth={3} />
          </motion.span>
        )}
      </AnimatePresence>
      <AnimatePresence>
        {showSparkle && (
          <motion.span
            className="absolute -right-1 -top-1 text-gold"
            initial={{ scale: 0.4, opacity: 0 }}
            animate={{ scale: 1.3, opacity: 1 }}
            exit={{ scale: 1, opacity: 0 }}
            transition={{ duration: 0.5 }}
          >
            <Sparkles size={12} />
          </motion.span>
        )}
      </AnimatePresence>
    </button>
  );
}

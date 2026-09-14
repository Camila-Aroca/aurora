import { useLocation, useNavigate } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import { Pause, Play, Square, Timer } from "lucide-react";
import { usePomodoroStore } from "@/features/focus/pomodoroStore";
import { IconButton } from "@/design-system/IconButton";

function formatClock(seconds: number): string {
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
}

// Standalone bar that survives navigation — the pomodoro logic lives in a
// module-level store rather than the Focus page, so this is the seam a
// future always-on-top mini window (brief §17) would attach to.
export function FocusMiniBar() {
  const location = useLocation();
  const navigate = useNavigate();
  const { status, remainingSeconds, taskTitle, pause, resume, stop } = usePomodoroStore();

  const visible = (status === "running" || status === "paused") && location.pathname !== "/focus";

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 20 }}
          transition={{ duration: 0.2 }}
          className="fixed bottom-5 right-5 z-40 flex items-center gap-3 rounded-full border border-charcoal/[0.06] bg-ivory px-4 py-2.5 shadow-lift dark:border-ivory/10 dark:bg-[var(--aurora-surface-elevated)]"
        >
          <Timer size={15} className="text-dusty-rose" />
          <button onClick={() => navigate("/focus")} className="text-left">
            <p className="font-display text-lg tabular-nums leading-none text-charcoal dark:text-ivory">{formatClock(remainingSeconds)}</p>
            {taskTitle && <p className="max-w-[120px] truncate text-[11px] text-charcoal/45 dark:text-ivory/55">{taskTitle}</p>}
          </button>
          {status === "running" ? (
            <IconButton label="Pause" onClick={pause}>
              <Pause size={15} />
            </IconButton>
          ) : (
            <IconButton label="Resume" onClick={resume}>
              <Play size={15} />
            </IconButton>
          )}
          <IconButton label="Stop" onClick={() => stop(false)}>
            <Square size={13} />
          </IconButton>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

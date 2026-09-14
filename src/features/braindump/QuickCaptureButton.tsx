import { Sparkles } from "lucide-react";
import { useUIStore } from "@/app/store";
import { cn } from "@/utils/cn";

export function QuickCaptureButton({ collapsed }: { collapsed?: boolean }) {
  const openQuickCapture = useUIStore((s) => s.openQuickCapture);

  return (
    <button
      onClick={openQuickCapture}
      className={cn(
        "flex w-full items-center gap-2 rounded-xl border border-soft-rose/20 bg-white/10 px-3 py-2 text-sm font-medium text-pale-lavender shadow-soft transition-colors duration-fast hover:bg-white/[0.16] hover:text-ivory",
        collapsed && "justify-center",
      )}
      title="Quick Capture (press C)"
    >
      <Sparkles size={16} />
      {!collapsed && <span>Quick Capture</span>}
    </button>
  );
}

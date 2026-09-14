import type { ReactNode } from "react";
import { Sparkles } from "lucide-react";
import { cn } from "@/utils/cn";

interface EmptyStateProps {
  title: string;
  description?: string;
  icon?: ReactNode;
  action?: ReactNode;
  className?: string;
}

export function EmptyState({ title, description, icon, action, className }: EmptyStateProps) {
  return (
    <div
      className={cn(
        "flex flex-col items-center justify-center gap-2 rounded-xl border border-dashed border-charcoal/10 px-6 py-10 text-center dark:border-ivory/15 dark:bg-white/[0.03]",
        className,
      )}
    >
      <div className="text-gold">{icon ?? <Sparkles size={22} />}</div>
      <p className="font-display text-base text-charcoal dark:text-ivory">{title}</p>
      {description && <p className="max-w-xs text-sm text-charcoal/60 dark:text-ivory/60">{description}</p>}
      {action && <div className="mt-2">{action}</div>}
    </div>
  );
}

import type { HTMLAttributes } from "react";
import { cn } from "@/utils/cn";

interface BadgeProps extends HTMLAttributes<HTMLSpanElement> {
  tone?: "neutral" | "rose" | "sage" | "gold" | "lavender";
}

const toneClasses: Record<NonNullable<BadgeProps["tone"]>, string> = {
  neutral: "bg-cream text-text-muted border border-burgundy/10 dark:bg-white/[0.06] dark:text-ivory/70 dark:border-ivory/10",
  rose: "bg-pale-lavender text-burgundy border border-dusty-rose/30 dark:bg-dusty-rose/20 dark:text-soft-rose dark:border-dusty-rose/30",
  sage: "bg-pale-sage/45 text-burgundy-dark border border-sage/30 dark:bg-sage/20 dark:text-pale-sage dark:border-sage/30",
  gold: "bg-gold/40 text-burgundy-dark border border-burgundy/10 dark:bg-gold/15 dark:text-cream dark:border-gold/20",
  lavender: "bg-soft-rose/55 text-burgundy-dark border border-dusty-rose/20 dark:bg-soft-rose/15 dark:text-soft-rose dark:border-soft-rose/25",
};

export function Badge({ className, tone = "neutral", ...props }: BadgeProps) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-medium",
        toneClasses[tone],
        className,
      )}
      {...props}
    />
  );
}

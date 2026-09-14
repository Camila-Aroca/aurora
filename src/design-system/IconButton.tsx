import { forwardRef } from "react";
import type { ButtonHTMLAttributes } from "react";
import { cn } from "@/utils/cn";

interface IconButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  label: string;
  active?: boolean;
}

export const IconButton = forwardRef<HTMLButtonElement, IconButtonProps>(
  ({ className, label, active, ...props }, ref) => {
    return (
      <button
        ref={ref}
        aria-label={label}
        title={label}
        className={cn(
          "inline-flex items-center justify-center rounded-lg p-2 transition-colors duration-fast",
          active
            ? "bg-pale-lavender/60 text-plum-grey dark:bg-dusty-rose/20 dark:text-soft-rose"
            : "text-charcoal/70 hover:bg-cream hover:text-charcoal dark:text-ivory/70 dark:hover:bg-white/10 dark:hover:text-ivory",
          className,
        )}
        {...props}
      />
    );
  },
);
IconButton.displayName = "IconButton";

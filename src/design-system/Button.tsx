import { forwardRef } from "react";
import type { ButtonHTMLAttributes } from "react";
import { cn } from "@/utils/cn";

type Variant = "primary" | "secondary" | "ghost" | "danger" | "subtle";
type Size = "sm" | "md" | "lg";

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant;
  size?: Size;
}

const variantClasses: Record<Variant, string> = {
  primary:
    "bg-burgundy text-ivory hover:bg-burgundy-dark shadow-soft dark:bg-dusty-rose dark:text-burgundy-dark dark:hover:bg-soft-rose",
  secondary:
    "bg-cream text-charcoal hover:bg-pale-lavender border border-burgundy/10 dark:border-ivory/10 dark:bg-white/[0.06] dark:text-ivory dark:hover:bg-white/10",
  ghost: "bg-transparent text-charcoal hover:bg-pale-lavender dark:text-ivory dark:hover:bg-white/10",
  danger: "bg-dusty-rose text-ivory hover:bg-burgundy",
  subtle: "bg-transparent text-text-muted hover:text-charcoal hover:bg-cream dark:text-ivory/65 dark:hover:bg-white/10 dark:hover:text-ivory",
};

const sizeClasses: Record<Size, string> = {
  sm: "text-sm px-3 py-1.5 gap-1.5 rounded-lg",
  md: "text-sm px-4 py-2 gap-2 rounded-xl",
  lg: "text-base px-5 py-2.5 gap-2 rounded-xl",
};

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant = "primary", size = "md", ...props }, ref) => {
    return (
      <button
        ref={ref}
        className={cn(
          "inline-flex items-center justify-center font-medium transition-colors duration-fast disabled:opacity-40 disabled:pointer-events-none",
          variantClasses[variant],
          sizeClasses[size],
          className,
        )}
        {...props}
      />
    );
  },
);
Button.displayName = "Button";

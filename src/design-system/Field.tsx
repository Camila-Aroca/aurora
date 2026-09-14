import { forwardRef } from "react";
import type { InputHTMLAttributes, LabelHTMLAttributes, ReactNode, SelectHTMLAttributes, TextareaHTMLAttributes } from "react";
import { cn } from "@/utils/cn";

const fieldBase =
  "w-full rounded-lg border border-charcoal/15 bg-warm-white px-3 py-2 text-sm text-charcoal placeholder:text-charcoal/40 transition-colors duration-fast focus:border-dusty-rose focus:outline-none focus:ring-2 focus:ring-dusty-rose/30 dark:border-ivory/10 dark:bg-white/[0.06] dark:text-ivory dark:placeholder:text-ivory/35";

export const Input = forwardRef<HTMLInputElement, InputHTMLAttributes<HTMLInputElement>>(
  ({ className, ...props }, ref) => (
    <input ref={ref} className={cn(fieldBase, className)} {...props} />
  ),
);
Input.displayName = "Input";

export const Textarea = forwardRef<HTMLTextAreaElement, TextareaHTMLAttributes<HTMLTextAreaElement>>(
  ({ className, ...props }, ref) => (
    <textarea ref={ref} className={cn(fieldBase, "resize-none", className)} {...props} />
  ),
);
Textarea.displayName = "Textarea";

export const Select = forwardRef<HTMLSelectElement, SelectHTMLAttributes<HTMLSelectElement>>(
  ({ className, children, ...props }, ref) => (
    <select ref={ref} className={cn(fieldBase, "cursor-pointer", className)} {...props}>
      {children}
    </select>
  ),
);
Select.displayName = "Select";

export function FieldLabel({ className, children, ...props }: LabelHTMLAttributes<HTMLLabelElement> & { children: ReactNode }) {
  return (
    <label className={cn("mb-1.5 block text-xs font-medium uppercase tracking-wide text-charcoal/50 dark:text-ivory/55", className)} {...props}>
      {children}
    </label>
  );
}

export function Checkbox({ className, ...props }: InputHTMLAttributes<HTMLInputElement>) {
  return (
    <input
      type="checkbox"
      className={cn(
        "aurora-square-control h-4 w-4 rounded border-charcoal/25 text-dusty-rose accent-dusty-rose focus:ring-2 focus:ring-dusty-rose/30 dark:border-ivory/25 [--aurora-control-size:1rem]",
        className,
      )}
      {...props}
    />
  );
}

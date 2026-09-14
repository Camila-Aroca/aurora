import type { ReactNode } from "react";
import { cn } from "@/utils/cn";

interface PageHeaderProps {
  icon?: ReactNode;
  title: string;
  subtitle?: string;
  actions?: ReactNode;
  italicTitle?: boolean;
}

export function PageHeader({ icon, title, subtitle, actions, italicTitle }: PageHeaderProps) {
  return (
    <div className="mb-6 flex flex-col items-stretch justify-between gap-4 sm:flex-row sm:items-start">
      <div className="min-w-0">
        <div className="flex items-center gap-2 text-plum-grey dark:text-dusty-rose">
          {icon}
          <h1 className={cn("min-w-0 font-display text-2xl text-charcoal dark:text-ivory", italicTitle && "italic")}>{title}</h1>
        </div>
        {subtitle && <p className="mt-1 text-sm text-charcoal/55 dark:text-ivory/55">{subtitle}</p>}
      </div>
      {actions && <div className="flex flex-wrap items-center gap-2 sm:justify-end">{actions}</div>}
    </div>
  );
}

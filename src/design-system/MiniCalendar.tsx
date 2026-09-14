import { useState } from "react";
import { addDays, addMonths, endOfMonth, endOfWeek, format, isSameDay, isSameMonth, startOfMonth, startOfWeek } from "date-fns";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { IconButton } from "@/design-system/IconButton";
import { cn } from "@/utils/cn";

interface MiniCalendarProps {
  selected?: Date;
  onSelect: (date: Date) => void;
  initialMonth?: Date;
}

export function MiniCalendar({ selected, onSelect, initialMonth }: MiniCalendarProps) {
  const [cursor, setCursor] = useState(initialMonth ?? selected ?? new Date());
  const today = new Date();

  const monthStart = startOfMonth(cursor);
  const gridStart = startOfWeek(monthStart, { weekStartsOn: 1 });
  const gridEnd = endOfWeek(endOfMonth(cursor), { weekStartsOn: 1 });
  const days: Date[] = [];
  for (let d = gridStart; d <= gridEnd; d = addDays(d, 1)) days.push(d);

  return (
    <div className="w-64 rounded-xl border-2 border-charcoal/15 bg-ivory p-3 shadow-lift dark:border-ivory/10 dark:bg-[var(--aurora-surface-elevated)]">
      <div className="mb-2 flex items-center justify-between">
        <IconButton label="Previous month" onClick={() => setCursor((c) => addMonths(c, -1))}>
          <ChevronLeft size={14} />
        </IconButton>
        <p className="font-display text-sm text-charcoal dark:text-ivory">{format(cursor, "MMMM yyyy")}</p>
        <IconButton label="Next month" onClick={() => setCursor((c) => addMonths(c, 1))}>
          <ChevronRight size={14} />
        </IconButton>
      </div>
      <div className="grid grid-cols-7 gap-0.5 text-center text-[10px] font-medium text-charcoal/40 dark:text-ivory/45">
        {["M", "T", "W", "T", "F", "S", "S"].map((d, i) => (
          <div key={i} className="py-1">
            {d}
          </div>
        ))}
      </div>
      <div className="grid grid-cols-7 gap-0.5">
        {days.map((day) => {
          const isSelected = selected && isSameDay(day, selected);
          const isToday = isSameDay(day, today);
          return (
            <button
              key={day.toISOString()}
              onClick={() => onSelect(day)}
              className={cn(
                "flex h-8 w-8 items-center justify-center rounded-full text-xs font-medium transition-colors duration-fast",
                !isSameMonth(day, cursor) && "text-charcoal/25 dark:text-ivory/25",
                isSameMonth(day, cursor) && !isSelected && "text-charcoal hover:bg-cream dark:text-ivory dark:hover:bg-white/10",
                isToday && !isSelected && "ring-2 ring-dusty-rose/50",
                isSelected && "bg-charcoal text-warm-white dark:bg-dusty-rose dark:text-burgundy-dark",
              )}
            >
              {day.getDate()}
            </button>
          );
        })}
      </div>
    </div>
  );
}

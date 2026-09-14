import { CalendarDays, ChevronLeft, ChevronRight } from "lucide-react";
import { IconButton } from "@/design-system/IconButton";
import { Popover } from "@/design-system/Popover";
import { MiniCalendar } from "@/design-system/MiniCalendar";
import { Button } from "@/design-system/Button";

interface DateNavBarProps {
  label: string;
  selected: Date;
  onSelectDate: (date: Date) => void;
  onPrev: () => void;
  onNext: () => void;
  onToday?: () => void;
  showToday?: boolean;
}

export function DateNavBar({ label, selected, onSelectDate, onPrev, onNext, onToday, showToday }: DateNavBarProps) {
  return (
    <div className="flex min-w-0 flex-wrap items-center gap-1.5">
      <IconButton label="Previous" onClick={onPrev}>
        <ChevronLeft size={16} />
      </IconButton>
      <Popover
        trigger={
          <button className="flex min-w-0 items-center gap-1.5 rounded-lg border-2 border-charcoal/10 bg-ivory px-3 py-1.5 text-sm font-medium text-charcoal transition-colors hover:border-charcoal/25 dark:border-ivory/10 dark:bg-white/[0.06] dark:text-ivory dark:hover:border-dusty-rose/35">
            <CalendarDays size={14} className="shrink-0" />
            <span className="min-w-0 truncate">{label}</span>
          </button>
        }
      >
        {(close) => (
          <MiniCalendar
            selected={selected}
            initialMonth={selected}
            onSelect={(date) => {
              onSelectDate(date);
              close();
            }}
          />
        )}
      </Popover>
      <IconButton label="Next" onClick={onNext}>
        <ChevronRight size={16} />
      </IconButton>
      {showToday && onToday && (
        <Button size="sm" variant="ghost" onClick={onToday}>
          Today
        </Button>
      )}
    </div>
  );
}

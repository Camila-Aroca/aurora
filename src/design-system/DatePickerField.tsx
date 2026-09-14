import { CalendarDays, X } from "lucide-react";
import { Input } from "@/design-system/Field";
import { IconButton } from "@/design-system/IconButton";
import { Popover } from "@/design-system/Popover";
import { MiniCalendar } from "@/design-system/MiniCalendar";
import { parseISODate, toISODate } from "@/utils/dates";

interface DatePickerFieldProps {
  id?: string;
  value?: string; // ISODate
  onChange: (value: string | undefined) => void;
  clearable?: boolean;
}

export function DatePickerField({ id, value, onChange, clearable = false }: DatePickerFieldProps) {
  const dateObj = value ? parseISODate(value) : undefined;

  return (
    <div className="flex items-center gap-1.5">
      <Input id={id} type="date" value={value ?? ""} onChange={(e) => onChange(e.target.value || undefined)} className="flex-1" />
      <Popover
        trigger={
          <IconButton label="Pick a date from calendar">
            <CalendarDays size={16} />
          </IconButton>
        }
      >
        {(close) => (
          <MiniCalendar
            selected={dateObj}
            initialMonth={dateObj}
            onSelect={(date) => {
              onChange(toISODate(date));
              close();
            }}
          />
        )}
      </Popover>
      {clearable && value && (
        <IconButton label="Clear date" onClick={() => onChange(undefined)}>
          <X size={14} />
        </IconButton>
      )}
    </div>
  );
}

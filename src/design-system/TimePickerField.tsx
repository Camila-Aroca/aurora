import { useEffect, useRef } from "react";
import { cn } from "@/utils/cn";

const ITEM_HEIGHT = 32;
const HOURS = Array.from({ length: 24 }, (_, i) => i);
const MINUTES = Array.from({ length: 12 }, (_, i) => i * 5);

function ScrollColumn({
  values,
  selected,
  onChange,
  format,
}: {
  values: number[];
  selected: number;
  onChange: (value: number) => void;
  format: (value: number) => string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const settleTimer = useRef<ReturnType<typeof setTimeout>>();
  const isProgrammatic = useRef(false);

  useEffect(() => {
    const idx = values.indexOf(selected);
    if (ref.current && idx >= 0) {
      isProgrammatic.current = true;
      ref.current.scrollTop = idx * ITEM_HEIGHT;
      setTimeout(() => {
        isProgrammatic.current = false;
      }, 50);
    }
    // Only re-sync on mount / when the external value changes to a different index.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selected]);

  function handleScroll() {
    if (isProgrammatic.current) return;
    if (settleTimer.current) clearTimeout(settleTimer.current);
    settleTimer.current = setTimeout(() => {
      const el = ref.current;
      if (!el) return;
      const idx = Math.round(el.scrollTop / ITEM_HEIGHT);
      const clamped = Math.min(Math.max(idx, 0), values.length - 1);
      el.scrollTo({ top: clamped * ITEM_HEIGHT, behavior: "smooth" });
      const next = values[clamped];
      if (next !== undefined && next !== selected) onChange(next);
    }, 130);
  }

  return (
    <div
      ref={ref}
      onScroll={handleScroll}
      className="scrollbar-thin h-24 w-14 snap-y snap-mandatory overflow-y-scroll"
    >
      <div style={{ height: ITEM_HEIGHT }} />
      {values.map((v) => (
        <div
          key={v}
          className={cn(
            "flex snap-center items-center justify-center text-sm font-medium tabular-nums transition-colors",
            v === selected ? "text-charcoal" : "text-charcoal/35",
          )}
          style={{ height: ITEM_HEIGHT }}
        >
          {format(v)}
        </div>
      ))}
      <div style={{ height: ITEM_HEIGHT }} />
    </div>
  );
}

interface TimePickerFieldProps {
  value?: string; // HH:mm
  onChange: (value: string) => void;
}

export function TimePickerField({ value, onChange }: TimePickerFieldProps) {
  const [hStr, mStr] = (value ?? "09:00").split(":");
  const hour = Number(hStr ?? 9);
  const rawMinute = Number(mStr ?? 0);
  const minute = MINUTES.reduce((closest, m) => (Math.abs(m - rawMinute) < Math.abs(closest - rawMinute) ? m : closest), 0);

  function commit(nextHour: number, nextMinute: number) {
    onChange(`${String(nextHour).padStart(2, "0")}:${String(nextMinute).padStart(2, "0")}`);
  }

  return (
    <div className="relative inline-flex items-center gap-1 rounded-xl border-2 border-charcoal/15 bg-ivory px-2">
      <div
        className="pointer-events-none absolute inset-x-2 rounded-lg border-y-2 border-dusty-rose/60 bg-dusty-rose/10"
        style={{ top: ITEM_HEIGHT, height: ITEM_HEIGHT }}
      />
      <ScrollColumn values={HOURS} selected={hour} onChange={(h) => commit(h, minute)} format={(v) => String(v).padStart(2, "0")} />
      <span className="font-display text-lg text-charcoal/50">:</span>
      <ScrollColumn
        values={MINUTES}
        selected={minute}
        onChange={(m) => commit(hour, m)}
        format={(v) => String(v).padStart(2, "0")}
      />
    </div>
  );
}

import { useEffect, useState } from "react";
function FlipUnit({ value, label }: { value: string; label?: string }) {
  return (
    <div className="relative flex aspect-square h-[clamp(4.75rem,20vw,5.5rem)] w-[clamp(4.75rem,20vw,5.5rem)] shrink-0 flex-col justify-center overflow-hidden rounded-xl border border-soft-rose/25 bg-gradient-to-b from-[#9B4353] to-burgundy text-center text-ivory shadow-soft sm:h-24 sm:w-24">
      <span className="pointer-events-none absolute inset-x-0 top-1/2 h-px bg-soft-rose/35" />
      <span className="font-display text-[clamp(2.75rem,12vw,3.35rem)] font-medium leading-none tabular-nums sm:text-6xl">{value}</span>
      {label && <span className="absolute bottom-1.5 left-2 text-[9px] font-semibold uppercase tracking-wide leading-none text-pale-lavender/80 sm:bottom-2 sm:text-[10px]">{label}</span>}
    </div>
  );
}

export function Clock() {
  const [now, setNow] = useState(new Date());

  useEffect(() => {
    const interval = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(interval);
  }, []);

  const parts = new Intl.DateTimeFormat(undefined, {
    hour: "2-digit",
    minute: "2-digit",
    hour12: true,
  }).formatToParts(now);
  const hour = parts.find((part) => part.type === "hour")?.value ?? "00";
  const minute = parts.find((part) => part.type === "minute")?.value ?? "00";
  const dayPeriod = parts.find((part) => part.type === "dayPeriod")?.value;

  return (
    <div className="flex min-w-0 items-center justify-center gap-2">
      <FlipUnit value={hour} label={dayPeriod} />
      <FlipUnit value={minute} />
    </div>
  );
}

import { useEffect, useState } from "react";
import { Cloud, CloudRain, Sun, Wind } from "lucide-react";
import { weatherProvider, type WeatherSnapshot } from "@/services/WeatherProvider";

const iconFor: Record<WeatherSnapshot["condition"], typeof Sun> = {
  sunny: Sun,
  partly_cloudy: Cloud,
  cloudy: Cloud,
  rainy: CloudRain,
  windy: Wind,
};

export function WeatherWidget() {
  const [weather, setWeather] = useState<WeatherSnapshot | null>(null);

  useEffect(() => {
    let cancelled = false;
    weatherProvider.getToday().then((w) => {
      if (!cancelled) setWeather(w);
    });
    return () => {
      cancelled = true;
    };
  }, []);

  if (!weather) return null;
  const Icon = iconFor[weather.condition];

  return (
    <div className="flex min-h-[116px] items-center gap-4 rounded-2xl border border-burgundy/10 bg-[var(--aurora-surface-elevated)] px-5 py-4 text-charcoal shadow-card dark:border-ivory/10 dark:text-ivory">
      <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-pale-lavender dark:bg-dusty-rose/15">
        <Icon size={25} className="text-dusty-rose" strokeWidth={1.7} />
      </div>
      <div>
        <p className="font-display text-4xl font-medium leading-none tabular-nums">{weather.tempC}°C</p>
        <p className="mt-1 text-sm text-charcoal dark:text-ivory">{weather.summary}</p>
        <p className="text-xs text-text-muted dark:text-ivory/60">{weather.city}</p>
      </div>
    </div>
  );
}

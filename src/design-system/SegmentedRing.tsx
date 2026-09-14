import type { ReactNode } from "react";

export interface RingSegment {
  value: number;
  color: string; // real color value (hex), not a Tailwind class
  label?: string;
}

interface SegmentedRingProps {
  segments: RingSegment[];
  size?: number;
  strokeWidth?: number;
  trackColor?: string;
  center?: ReactNode;
}

// A colorful multi-segment progress ring — each segment is a real proportion
// of the whole (e.g. minutes per life area today), not a decorative gradient.
export function SegmentedRing({ segments, size = 132, strokeWidth = 14, trackColor = "#F7E8CC", center }: SegmentedRingProps) {
  const total = segments.reduce((sum, s) => sum + s.value, 0);
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  let cumulative = 0;

  return (
    <div className="relative" style={{ width: size, height: size }}>
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} className="-rotate-90">
        <circle cx={size / 2} cy={size / 2} r={radius} fill="none" stroke={trackColor} strokeWidth={strokeWidth} />
        {total > 0 &&
          segments
            .filter((s) => s.value > 0)
            .map((segment, i) => {
              const fraction = segment.value / total;
              const dash = Math.max(fraction * circumference - 2, 0);
              const gap = circumference - dash;
              const rotation = (cumulative / total) * 360;
              cumulative += segment.value;
              return (
                <circle
                  key={i}
                  cx={size / 2}
                  cy={size / 2}
                  r={radius}
                  fill="none"
                  stroke={segment.color}
                  strokeWidth={strokeWidth}
                  strokeLinecap="round"
                  strokeDasharray={`${dash} ${gap}`}
                  style={{
                    transform: `rotate(${rotation}deg)`,
                    transformOrigin: "50% 50%",
                    transition: "stroke-dasharray 500ms ease, transform 500ms ease",
                  }}
                />
              );
            })}
      </svg>
      {center && (
        <div className="absolute inset-0 flex flex-col items-center justify-center text-center">{center}</div>
      )}
    </div>
  );
}

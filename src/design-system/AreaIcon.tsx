import * as Icons from "lucide-react";
import type { LucideIcon } from "lucide-react";

interface AreaIconProps {
  name: string;
  className?: string;
  size?: number;
}

const iconMap = Icons as unknown as Record<string, LucideIcon>;

export function AreaIcon({ name, className, size = 18 }: AreaIconProps) {
  const Icon = iconMap[name] ?? Icons.Circle;
  return <Icon className={className} size={size} aria-hidden="true" />;
}

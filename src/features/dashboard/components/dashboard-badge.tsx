import type { BadgeTone } from "@/features/dashboard/data/dashboard-data";
import { cn } from "@/lib/utils";

type DashboardBadgeProps = {
  children: React.ReactNode;
  tone?: BadgeTone;
  className?: string;
};

export function DashboardBadge({ children, tone = "neutral", className }: DashboardBadgeProps) {
  return (
    <span className={cn("pathsense-badge", `pathsense-badge-${tone}`, className)}>{children}</span>
  );
}

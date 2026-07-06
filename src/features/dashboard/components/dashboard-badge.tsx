import type { BadgeTone } from "@/features/dashboard/data/dashboard-data";
import { cn } from "@/lib/utils";

type DashboardBadgeProps = {
  children: React.ReactNode;
  tone?: BadgeTone;
} & React.HTMLAttributes<HTMLSpanElement>;

export function DashboardBadge({
  children,
  tone = "neutral",
  className,
  ...props
}: DashboardBadgeProps) {
  return (
    <span className={cn("pathsense-badge", `pathsense-badge-${tone}`, className)} {...props}>
      {children}
    </span>
  );
}

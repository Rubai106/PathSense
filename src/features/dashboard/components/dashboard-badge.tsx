import { cn } from "@/lib/utils";

export type BadgeTone = "success" | "warning" | "error" | "neutral";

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

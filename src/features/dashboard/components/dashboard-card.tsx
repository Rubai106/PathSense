import { cn } from "@/lib/utils";

type DashboardCardProps = React.HTMLAttributes<HTMLDivElement> & {
  children: React.ReactNode;
};

export function DashboardCard({ children, className, ...props }: DashboardCardProps) {
  return (
    <div className={cn("pathsense-card", className)} {...props}>
      {children}
    </div>
  );
}

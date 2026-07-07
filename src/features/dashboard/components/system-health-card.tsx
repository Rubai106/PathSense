import { DashboardBadge } from "@/features/dashboard/components/dashboard-badge";
import { DashboardCard } from "@/features/dashboard/components/dashboard-card";
import { systemHealth } from "@/features/dashboard/data/dashboard-data";

interface SystemHealthCardProps {
  isLoading?: boolean;
}

export function SystemHealthCard({ isLoading }: SystemHealthCardProps) {
  if (isLoading) {
    return (
      <DashboardCard className="pathsense-col-4">
        <div style={{ height: 100, display: "flex", alignItems: "center", justifyContent: "center" }}>
          <span className="pathsense-text-muted">Loading...</span>
        </div>
      </DashboardCard>
    );
  }

  return (
    <DashboardCard className="pathsense-col-4">
      <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between" }}>
        <h3>System Health</h3>
        <DashboardBadge tone="success">Operational</DashboardBadge>
      </div>
      <div style={{ marginTop: 12 }}>
        {systemHealth.map((metric) => (
          <div className="pathsense-meta-row" key={metric.label}>
            <span className="pathsense-meta-key">{metric.label}</span>
            <span className="pathsense-meta-val">{metric.value}</span>
          </div>
        ))}
      </div>
    </DashboardCard>
  );
}

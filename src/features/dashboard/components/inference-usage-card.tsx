import { DashboardBadge } from "@/features/dashboard/components/dashboard-badge";
import { DashboardCard } from "@/features/dashboard/components/dashboard-card";
import { dashboardMetrics } from "@/features/dashboard/data/dashboard-data";

interface InferenceUsageCardProps {
  isLoading?: boolean;
}

export function InferenceUsageCard({ isLoading }: InferenceUsageCardProps) {
  if (isLoading) {
    return (
      <DashboardCard className="pathsense-col-4">
        <div style={{ height: 100, display: "flex", alignItems: "center", justifyContent: "center" }}>
          <span className="pathsense-text-muted">Loading...</span>
        </div>
      </DashboardCard>
    );
  }

  // Use mock data for now since API doesn't return inference usage
  const metric = dashboardMetrics.inferenceUsage;

  return (
    <DashboardCard className="pathsense-col-4">
      <h3>{metric.label}</h3>
      <div
        style={{
          fontFamily: "var(--font-mono)",
          fontSize: 36,
          fontWeight: 700,
          letterSpacing: -1,
        }}
      >
        {metric.value}
        <span style={{ color: "var(--text-muted)", fontSize: 16 }}>{metric.suffix}</span>
      </div>
      <div style={{ display: "flex", gap: 8, marginTop: 8 }}>
        <DashboardBadge>{metric.badge}</DashboardBadge>
      </div>
    </DashboardCard>
  );
}

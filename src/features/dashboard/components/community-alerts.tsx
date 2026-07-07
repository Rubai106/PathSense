import { DashboardCard } from "@/features/dashboard/components/dashboard-card";
import { communityAlerts } from "@/features/dashboard/data/dashboard-data";

interface CommunityAlertsProps {
  isLoading?: boolean;
}

export function CommunityAlerts({ isLoading }: CommunityAlertsProps) {
  if (isLoading) {
    return (
      <DashboardCard className="pathsense-col-4" style={{ background: "var(--warning)" }}>
        <div style={{ height: 200, display: "flex", alignItems: "center", justifyContent: "center" }}>
          <span className="pathsense-text-muted">Loading...</span>
        </div>
      </DashboardCard>
    );
  }

  return (
    <DashboardCard className="pathsense-col-4" style={{ background: "var(--warning)" }}>
      <h3>Live Community Alerts</h3>
      <div style={{ display: "flex", flexDirection: "column", gap: 12, marginTop: 8 }}>
        {communityAlerts.map((alert) => (
          <div
            key={`${alert.title}-${alert.timeAgo}`}
            style={{
              padding: 12,
              border: "2px solid var(--border-color)",
              borderRadius: 6,
              background: "rgba(255,255,255,0.5)",
            }}
          >
            <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 4 }}>
              <span className="pathsense-font-semibold pathsense-text-sm">{alert.title}</span>
              <span className="pathsense-font-mono pathsense-text-xs">{alert.timeAgo}</span>
            </div>
            <p className="pathsense-text-sm">{alert.description}</p>
          </div>
        ))}
      </div>
    </DashboardCard>
  );
}

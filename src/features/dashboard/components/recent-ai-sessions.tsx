import Link from "next/link";

import { DashboardBadge } from "@/features/dashboard/components/dashboard-badge";
import { DashboardCard } from "@/features/dashboard/components/dashboard-card";
import type { DashboardMetrics } from "@/types/api";

export function formatDateTime(value: string): string {
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? value : date.toLocaleString();
}

export function RecentActivity({
  data,
  isLoading,
}: {
  data?: DashboardMetrics;
  isLoading?: boolean;
}) {
  if (isLoading) {
    return (
      <DashboardCard className="pathsense-col-8">
        <div style={{ height: 200, display: "flex", alignItems: "center", justifyContent: "center" }}>
          <span className="pathsense-text-muted">Loading…</span>
        </div>
      </DashboardCard>
    );
  }
  const activity = data?.recent_activity ?? [];
  return (
    <DashboardCard className="pathsense-col-8">
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 16 }}>
        <h3>Recent activity</h3>
        <Link className="pathsense-btn pathsense-btn-sm" href="/reports">
          View reports
        </Link>
      </div>
      {activity.length === 0 ? (
        <p className="pathsense-text-sm pathsense-text-muted">
          Nothing yet. Activity appears here after reports are filed or routes are planned.
        </p>
      ) : (
        <table className="pathsense-data-table">
          <thead>
            <tr>
              <th>Activity</th>
              <th>Type</th>
              <th>When</th>
            </tr>
          </thead>
          <tbody>
            {activity.map((item) => (
              <tr key={item.id}>
                <td className="pathsense-font-medium">{item.description}</td>
                <td>
                  <DashboardBadge>{item.type.replaceAll("_", " ")}</DashboardBadge>
                </td>
                <td className="pathsense-font-mono pathsense-text-xs">{formatDateTime(item.timestamp)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </DashboardCard>
  );
}

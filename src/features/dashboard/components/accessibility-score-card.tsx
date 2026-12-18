import Link from "next/link";

import { DashboardBadge } from "@/features/dashboard/components/dashboard-badge";
import { DashboardCard } from "@/features/dashboard/components/dashboard-card";
import type { DashboardMetrics } from "@/types/api";

export function AccessibilityScoreCard({
  data,
  isLoading,
}: {
  data?: DashboardMetrics;
  isLoading?: boolean;
}) {
  if (isLoading) {
    return (
      <DashboardCard className="pathsense-col-4">
        <div style={{ height: 100, display: "flex", alignItems: "center", justifyContent: "center" }}>
          <span className="pathsense-text-muted">Loading…</span>
        </div>
      </DashboardCard>
    );
  }
  const hasScore = data !== undefined && data.total_reports > 0;
  return (
    <DashboardCard className="pathsense-col-4">
      <h3>Average accessibility score</h3>
      <div style={{ fontFamily: "var(--font-mono)", fontSize: 36, fontWeight: 700, letterSpacing: -1 }}>
        {hasScore ? Math.round(data.average_accessibility_score) : "—"}
        <span style={{ color: "var(--text-muted)", fontSize: 16 }}>/100</span>
      </div>
      <div style={{ display: "flex", gap: 8, marginTop: 8, alignItems: "center" }}>
        {hasScore ? (
          <DashboardBadge tone="success">From {data.total_reports} community reports</DashboardBadge>
        ) : (
          <>
            <DashboardBadge>No reports yet</DashboardBadge>
            <Link className="pathsense-text-xs" href="/reports#new-report">
              File the first report
            </Link>
          </>
        )}
      </div>
    </DashboardCard>
  );
}

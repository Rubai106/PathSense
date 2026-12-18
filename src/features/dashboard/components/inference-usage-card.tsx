import { DashboardBadge } from "@/features/dashboard/components/dashboard-badge";
import { DashboardCard } from "@/features/dashboard/components/dashboard-card";
import type { DashboardMetrics } from "@/types/api";

/** Real report/route totals from GET /dashboard (replaces the old mock inference card). */
export function ReportsSummaryCard({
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
  return (
    <DashboardCard className="pathsense-col-4">
      <h3>Community reports</h3>
      <div style={{ fontFamily: "var(--font-mono)", fontSize: 36, fontWeight: 700, letterSpacing: -1 }}>
        {data ? data.total_reports : "—"}
      </div>
      <div style={{ display: "flex", flexWrap: "wrap", gap: 8, marginTop: 8 }}>
        <DashboardBadge tone={data && data.pending_reports > 0 ? "warning" : "neutral"}>
          {data ? `${data.pending_reports} pending review` : "No data"}
        </DashboardBadge>
        {data ? <DashboardBadge>{data.total_routes} routes planned</DashboardBadge> : null}
      </div>
    </DashboardCard>
  );
}

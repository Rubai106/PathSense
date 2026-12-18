"use client";

import { AccessibilityScoreCard } from "@/features/dashboard/components/accessibility-score-card";
import { Charts } from "@/features/dashboard/components/charts";
import { HazardDistribution } from "@/features/dashboard/components/community-alerts";
import { ReportsSummaryCard } from "@/features/dashboard/components/inference-usage-card";
import { MissionControlHeader } from "@/features/dashboard/components/mission-control-header";
import { RecentActivity } from "@/features/dashboard/components/recent-ai-sessions";
import { SystemHealthCard } from "@/features/dashboard/components/system-health-card";
import { useDashboard } from "@/hooks/use-api";
import { getApiErrorMessage } from "@/lib/api-error";

export function Dashboard() {
  const { data, isLoading, error, refetch, isFetching } = useDashboard();

  return (
    <section style={{ display: "flex", flexDirection: "column", gap: "var(--sp-3)" }}>
      <MissionControlHeader />
      {error ? (
        <div
          role="alert"
          style={{ padding: "var(--sp-4)", border: "2px solid var(--error)", borderRadius: 8, background: "var(--surface)" }}
        >
          <p className="pathsense-font-semibold" style={{ color: "var(--error)" }}>
            Could not load dashboard data
          </p>
          <p className="pathsense-text-sm pathsense-text-muted" style={{ margin: "6px 0 12px" }}>
            {getApiErrorMessage(error)}
          </p>
          <button className="pathsense-btn pathsense-btn-primary" disabled={isFetching} onClick={() => refetch()} type="button">
            {isFetching ? "Retrying…" : "Retry"}
          </button>
        </div>
      ) : null}
      <div className="pathsense-dashboard-grid">
        <Charts>
          <AccessibilityScoreCard data={data} isLoading={isLoading} />
          <ReportsSummaryCard data={data} isLoading={isLoading} />
          <SystemHealthCard isLoading={isLoading} />
        </Charts>
        <RecentActivity data={data} isLoading={isLoading} />
        <HazardDistribution data={data} isLoading={isLoading} />
      </div>
      {!isLoading && !error && data && data.total_reports === 0 && data.total_routes === 0 ? (
        <p className="pathsense-text-sm pathsense-text-muted">
          This is a fresh workspace: no reports or routes exist yet, so the cards above are empty
          rather than filled with sample numbers.
        </p>
      ) : null}
    </section>
  );
}

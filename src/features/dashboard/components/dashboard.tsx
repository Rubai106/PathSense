"use client";

import { AccessibilityScoreCard } from "@/features/dashboard/components/accessibility-score-card";
import { Charts } from "@/features/dashboard/components/charts";
import { CommunityAlerts } from "@/features/dashboard/components/community-alerts";
import { InferenceUsageCard } from "@/features/dashboard/components/inference-usage-card";
import { MissionControlHeader } from "@/features/dashboard/components/mission-control-header";
import { RecentAISessions } from "@/features/dashboard/components/recent-ai-sessions";
import { SystemHealthCard } from "@/features/dashboard/components/system-health-card";
import { useDashboard } from "@/hooks/use-api";

export function Dashboard() {
  const { data, isLoading, error } = useDashboard();

  if (isLoading) {
    return (
      <section style={{ display: "flex", flexDirection: "column", gap: "var(--sp-3)" }}>
        <MissionControlHeader />
        <div className="pathsense-dashboard-grid">
          <Charts>
            <AccessibilityScoreCard isLoading />
            <InferenceUsageCard isLoading />
            <SystemHealthCard isLoading />
          </Charts>
          <RecentAISessions isLoading />
          <CommunityAlerts isLoading />
        </div>
      </section>
    );
  }

  if (error) {
    return (
      <section style={{ display: "flex", flexDirection: "column", gap: "var(--sp-3)" }}>
        <MissionControlHeader />
        <div style={{ padding: "var(--sp-4)", textAlign: "center", color: "var(--error)" }}>
          Failed to load dashboard data. Please try again.
        </div>
      </section>
    );
  }

  return (
    <section style={{ display: "flex", flexDirection: "column", gap: "var(--sp-3)" }}>
      <MissionControlHeader />
      <div className="pathsense-dashboard-grid">
        <Charts>
          <AccessibilityScoreCard data={data} />
          <InferenceUsageCard />
          <SystemHealthCard />
        </Charts>
        <RecentAISessions />
        <CommunityAlerts />
      </div>
    </section>
  );
}

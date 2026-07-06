import { AccessibilityScoreCard } from "@/features/dashboard/components/accessibility-score-card";
import { Charts } from "@/features/dashboard/components/charts";
import { CommunityAlerts } from "@/features/dashboard/components/community-alerts";
import { InferenceUsageCard } from "@/features/dashboard/components/inference-usage-card";
import { MissionControlHeader } from "@/features/dashboard/components/mission-control-header";
import { RecentAISessions } from "@/features/dashboard/components/recent-ai-sessions";
import { SystemHealthCard } from "@/features/dashboard/components/system-health-card";

export function Dashboard() {
  return (
    <section style={{ display: "flex", flexDirection: "column", gap: "var(--sp-3)" }}>
      <MissionControlHeader />
      <div className="pathsense-dashboard-grid">
        <Charts>
          <AccessibilityScoreCard />
          <InferenceUsageCard />
          <SystemHealthCard />
        </Charts>
        <RecentAISessions />
        <CommunityAlerts />
      </div>
    </section>
  );
}

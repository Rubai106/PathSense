import { TrendingUp } from "lucide-react";

import { DashboardBadge } from "@/features/dashboard/components/dashboard-badge";
import { DashboardCard } from "@/features/dashboard/components/dashboard-card";
import { dashboardMetrics } from "@/features/dashboard/data/dashboard-data";
import type { DashboardMetrics } from "@/types/api";

interface AccessibilityScoreCardProps {
  data?: DashboardMetrics;
  isLoading?: boolean;
}

export function AccessibilityScoreCard({ data, isLoading }: AccessibilityScoreCardProps) {
  if (isLoading) {
    return (
      <DashboardCard className="pathsense-col-4">
        <div style={{ height: 100, display: "flex", alignItems: "center", justifyContent: "center" }}>
          <span className="pathsense-text-muted">Loading...</span>
        </div>
      </DashboardCard>
    );
  }

  // Use API data if available, otherwise fall back to mock data
  const metric = data
    ? {
        label: "Global Access Score",
        value: data.average_accessibility_score.toString(),
        suffix: "/100",
        delta: "1.2%",
        deltaLabel: "vs last week",
      }
    : dashboardMetrics.accessibilityScore;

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
        <DashboardBadge tone="success">
          <TrendingUp size={12} />
          {metric.delta}
        </DashboardBadge>
        <span className="pathsense-text-xs pathsense-text-muted">{metric.deltaLabel}</span>
      </div>
    </DashboardCard>
  );
}

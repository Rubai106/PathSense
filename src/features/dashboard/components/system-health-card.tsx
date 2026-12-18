"use client";

import { DashboardBadge } from "@/features/dashboard/components/dashboard-badge";
import { DashboardCard } from "@/features/dashboard/components/dashboard-card";
import { useHealth } from "@/hooks/use-api";
import { getApiErrorMessage } from "@/lib/api-error";

export function SystemHealthCard({ isLoading }: { isLoading?: boolean }) {
  const health = useHealth();
  if (isLoading || health.isLoading) {
    return (
      <DashboardCard className="pathsense-col-4">
        <div style={{ height: 100, display: "flex", alignItems: "center", justifyContent: "center" }}>
          <span className="pathsense-text-muted">Checking backend…</span>
        </div>
      </DashboardCard>
    );
  }
  return (
    <DashboardCard className="pathsense-col-4">
      <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between" }}>
        <h3>Backend health</h3>
        <DashboardBadge tone={health.data ? "success" : "error"}>
          {health.data ? health.data.status : "Unreachable"}
        </DashboardBadge>
      </div>
      {health.data ? (
        <div style={{ marginTop: 12 }}>
          <div className="pathsense-meta-row">
            <span className="pathsense-meta-key">Service</span>
            <span className="pathsense-meta-val">{health.data.service}</span>
          </div>
          <div className="pathsense-meta-row">
            <span className="pathsense-meta-key">Version</span>
            <span className="pathsense-meta-val">{health.data.version}</span>
          </div>
          <div className="pathsense-meta-row">
            <span className="pathsense-meta-key">Environment</span>
            <span className="pathsense-meta-val">{health.data.environment}</span>
          </div>
        </div>
      ) : (
        <p className="pathsense-text-sm pathsense-text-muted" style={{ marginTop: 12 }}>
          {getApiErrorMessage(health.error, "The backend did not answer GET /health.")}
        </p>
      )}
    </DashboardCard>
  );
}

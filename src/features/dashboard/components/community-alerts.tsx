import { DashboardCard } from "@/features/dashboard/components/dashboard-card";
import type { DashboardMetrics } from "@/types/api";

export function HazardDistribution({
  data,
  isLoading,
}: {
  data?: DashboardMetrics;
  isLoading?: boolean;
}) {
  if (isLoading) {
    return (
      <DashboardCard className="pathsense-col-4" style={{ background: "var(--warning)" }}>
        <div style={{ height: 200, display: "flex", alignItems: "center", justifyContent: "center" }}>
          <span className="pathsense-text-muted">Loading…</span>
        </div>
      </DashboardCard>
    );
  }
  const entries = Object.entries(data?.hazard_distribution ?? {}).sort((a, b) => b[1] - a[1]);
  const max = entries[0]?.[1] ?? 0;
  return (
    <DashboardCard className="pathsense-col-4" style={{ background: "var(--warning)" }}>
      <h3>Reported hazards by type</h3>
      {entries.length === 0 ? (
        <p className="pathsense-text-sm" style={{ marginTop: 8 }}>
          No hazards reported yet. When community reports come in, their types are counted here.
        </p>
      ) : (
        <div style={{ display: "flex", flexDirection: "column", gap: 12, marginTop: 8 }}>
          {entries.map(([type, count]) => (
            <div
              key={type}
              style={{ padding: 12, border: "2px solid var(--border-color)", borderRadius: 6, background: "rgba(255,255,255,0.5)" }}
            >
              <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 6 }}>
                <span className="pathsense-font-semibold pathsense-text-sm">{type.replaceAll("_", " ")}</span>
                <span className="pathsense-font-mono pathsense-text-xs">{count}</span>
              </div>
              <div className="pathsense-progress-bar">
                <div
                  className="pathsense-progress-fill"
                  style={{ width: max ? `${(count / max) * 100}%` : "0%", background: "var(--pathsense-primary)" }}
                />
              </div>
            </div>
          ))}
        </div>
      )}
    </DashboardCard>
  );
}

import { Image as ImageIcon } from "lucide-react";

import { DashboardBadge } from "@/features/dashboard/components/dashboard-badge";
import { DashboardCard } from "@/features/dashboard/components/dashboard-card";
import { contextSource } from "@/features/ai-workspace/data/ai-workspace-data";

export function ContextSourcePanel() {
  return (
    <DashboardCard style={{ display: "flex", flex: 1, flexDirection: "column", padding: 12 }}>
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          marginBottom: 12,
          padding: "0 4px",
        }}
      >
        <h3 style={{ margin: 0 }}>Context Source</h3>
        <DashboardBadge>{contextSource.label}</DashboardBadge>
      </div>
      <div
        style={{
          position: "relative",
          display: "flex",
          flex: 1,
          alignItems: "center",
          justifyContent: "center",
          border: "2px dashed var(--border-color)",
          borderRadius: 4,
          background: "#E5E7EB",
        }}
      >
        <ImageIcon size={48} style={{ color: "var(--text-muted)" }} />
      </div>
    </DashboardCard>
  );
}

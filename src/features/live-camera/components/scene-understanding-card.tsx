import { CheckCircle } from "lucide-react";

import { DashboardBadge } from "@/features/dashboard/components/dashboard-badge";
import { DashboardCard } from "@/features/dashboard/components/dashboard-card";
import { sceneUnderstanding } from "@/features/live-camera/data/live-camera-data";
import { cn } from "@/lib/utils";

export function SceneUnderstandingCard() {
  return (
    <DashboardCard style={{ flex: 1, padding: 16 }}>
      <h3>Scene Understanding</h3>
      <div className="pathsense-timeline">
        {sceneUnderstanding.map((step) => (
          <div
            className={cn(
              "pathsense-timeline-item",
              step.state === "done" && "pathsense-timeline-item-done",
              step.state === "active" && "pathsense-timeline-item-active",
            )}
            key={step.title}
          >
            <p className="pathsense-font-semibold pathsense-text-sm">{step.title}</p>
            {step.detail ? (
              <p
                className={cn(
                  "pathsense-text-xs",
                  step.title === "Geometry Extraction"
                    ? "pathsense-font-mono"
                    : "pathsense-text-muted",
                )}
              >
                {step.detail}
              </p>
            ) : null}
            {step.badge ? (
              <DashboardBadge tone="warning" style={{ marginTop: 4 }}>
                {step.badge}
              </DashboardBadge>
            ) : null}
          </div>
        ))}
      </div>

      <div style={{ marginTop: "auto", paddingTop: 16, borderTop: "2px solid var(--bg-app)" }}>
        <div
          style={{
            padding: 12,
            border: "2px solid var(--border-color)",
            borderRadius: 6,
            background: "var(--success)",
          }}
        >
          <p
            className="pathsense-font-semibold pathsense-text-sm"
            style={{ display: "flex", alignItems: "center", gap: 4 }}
          >
            <CheckCircle size={14} />
            Route Accessible
          </p>
          <p className="pathsense-text-xs" style={{ marginTop: 4 }}>
            Proceed with caution near right edge.
          </p>
        </div>
      </div>
    </DashboardCard>
  );
}

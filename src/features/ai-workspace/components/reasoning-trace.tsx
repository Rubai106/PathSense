import { Cpu } from "lucide-react";

import { DashboardCard } from "@/features/dashboard/components/dashboard-card";
import { ReasoningStep } from "@/features/ai-workspace/components/reasoning-step";
import { reasoningTrace } from "@/features/ai-workspace/data/ai-workspace-data";

export function ReasoningTrace() {
  return (
    <DashboardCard
      style={{
        display: "flex",
        width: 450,
        flexDirection: "column",
        overflow: "hidden",
        padding: 0,
      }}
    >
      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: 8,
          padding: 16,
          borderBottom: "2px solid var(--border-color)",
          background: "var(--bg-app)",
        }}
      >
        <Cpu size={20} style={{ color: "var(--pathsense-primary)" }} />
        <h2 style={{ margin: 0 }}>Reasoning Trace</h2>
      </div>
      <div style={{ flex: 1, overflowY: "auto", padding: 24 }}>
        <div className="pathsense-timeline">
          {reasoningTrace.map((step) => (
            <ReasoningStep key={step.title} step={step} />
          ))}
        </div>
      </div>
    </DashboardCard>
  );
}

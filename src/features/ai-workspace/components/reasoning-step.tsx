import { XCircle } from "lucide-react";

import { DashboardBadge } from "@/features/dashboard/components/dashboard-badge";
import { DashboardCard } from "@/features/dashboard/components/dashboard-card";
import type { ReasoningTraceStep } from "@/features/ai-workspace/data/ai-workspace-data";
import { cn } from "@/lib/utils";

type ReasoningStepProps = {
  step: ReasoningTraceStep;
};

export function ReasoningStep({ step }: ReasoningStepProps) {
  return (
    <div
      className={cn(
        "pathsense-timeline-item",
        step.state === "done" && "pathsense-timeline-item-done",
        step.state === "active" && "pathsense-timeline-item-active",
      )}
    >
      <p className="pathsense-font-semibold pathsense-text-sm">{step.title}</p>
      {step.detail ? (
        <p className="pathsense-text-xs pathsense-text-muted" style={{ marginTop: 4 }}>
          {step.detail}
        </p>
      ) : null}
      {step.tags ? (
        <div style={{ display: "flex", gap: 4, marginTop: 6 }}>
          {step.tags.map((tag) => (
            <DashboardBadge key={tag}>{tag}</DashboardBadge>
          ))}
        </div>
      ) : null}
      {step.code ? (
        <p
          className="pathsense-font-mono pathsense-text-xs"
          style={{
            marginTop: 4,
            padding: 4,
            border: "1px solid var(--border-color)",
            borderRadius: 4,
            background: "var(--bg-app)",
          }}
        >
          {step.code.map((line, index) => (
            <span key={line}>
              {line}
              {index < step.code!.length - 1 ? <br /> : null}
            </span>
          ))}
        </p>
      ) : null}
      {step.decision ? (
        <DashboardCard style={{ marginTop: 8, padding: 12, background: "var(--surface)" }}>
          <p
            className="pathsense-font-semibold pathsense-text-sm"
            style={{ display: "flex", alignItems: "center", gap: 4, color: "var(--error)" }}
          >
            <XCircle size={14} />
            {step.decision.title}
          </p>
          <p className="pathsense-text-xs pathsense-text-muted" style={{ marginTop: 4 }}>
            {step.decision.description}
          </p>
        </DashboardCard>
      ) : null}
    </div>
  );
}

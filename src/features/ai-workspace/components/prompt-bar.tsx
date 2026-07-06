import { CornerDownLeft, Paperclip } from "lucide-react";

import { DashboardCard } from "@/features/dashboard/components/dashboard-card";
import { contextSource } from "@/features/ai-workspace/data/ai-workspace-data";

export function PromptBar() {
  return (
    <DashboardCard
      style={{
        display: "flex",
        flexDirection: "row",
        alignItems: "center",
        gap: 12,
        padding: 12,
      }}
    >
      <Paperclip size={20} style={{ color: "var(--text-muted)", cursor: "pointer" }} />
      <input
        placeholder={contextSource.promptPlaceholder}
        style={{
          flex: 1,
          border: "none",
          outline: "none",
          fontFamily: "var(--font-sans)",
          fontSize: 14,
        }}
        type="text"
      />
      <button className="pathsense-btn pathsense-btn-primary pathsense-btn-sm" type="button">
        <CornerDownLeft size={16} />
        Run
      </button>
    </DashboardCard>
  );
}

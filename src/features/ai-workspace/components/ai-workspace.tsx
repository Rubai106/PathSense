import { AiWorkspaceHeader } from "@/features/ai-workspace/components/ai-workspace-header";
import { ReasoningTrace } from "@/features/ai-workspace/components/reasoning-trace";
import { WorkspaceContext } from "@/features/ai-workspace/components/workspace-context";

export function AiWorkspace() {
  return (
    <section style={{ display: "flex", flexDirection: "column", gap: "var(--sp-3)" }}>
      <AiWorkspaceHeader />
      <div style={{ display: "flex", gap: "var(--sp-3)", height: "calc(100vh - 160px)" }}>
        <WorkspaceContext />
        <ReasoningTrace />
      </div>
    </section>
  );
}

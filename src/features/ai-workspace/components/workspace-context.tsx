import { ContextSourcePanel } from "@/features/ai-workspace/components/context-source-panel";
import { PromptBar } from "@/features/ai-workspace/components/prompt-bar";

export function WorkspaceContext() {
  return (
    <div style={{ display: "flex", flex: 1, flexDirection: "column", gap: "var(--sp-2)" }}>
      <ContextSourcePanel />
      <PromptBar />
    </div>
  );
}

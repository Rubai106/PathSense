import { Copy, Download } from "lucide-react";

export function AiWorkspaceHeader() {
  return (
    <div style={{ display: "flex", alignItems: "flex-end", justifyContent: "space-between" }}>
      <div>
        <h1>AI Workspace</h1>
        <p className="pathsense-text-muted">
          Deep reasoning extraction, prompt injection, and evidence generation.
        </p>
      </div>
      <div style={{ display: "flex", gap: 8 }}>
        <button className="pathsense-btn" type="button">
          <Download size={16} />
          Export JSON
        </button>
        <button className="pathsense-btn" type="button">
          <Copy size={16} />
          Copy Trace
        </button>
      </div>
    </div>
  );
}

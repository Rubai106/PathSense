"use client";

import { ImageAnalysisPanel } from "@/features/analysis/components/image-analysis-panel";

export function AskPathSense() {
  return (
    <section style={{ display: "flex", flexDirection: "column", gap: "var(--sp-3)" }}>
      <div>
        <h1>Ask PathSense</h1>
        <p className="pathsense-text-muted">
          “Can I get through here?” — upload a photo of an entrance, ramp, pavement, or crossing,
          add what you want checked, and the backend AI assesses it for your mobility profile.
          PathSense answers from a photo; it does not chat from text alone.
        </p>
      </div>
      <ImageAnalysisPanel
        promptLabel="What should PathSense check?"
        promptPlaceholder="Optional: e.g. Is the ramp wide enough? Are there steps?"
      />
    </section>
  );
}

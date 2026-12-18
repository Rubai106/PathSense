"use client";

import { DashboardBadge } from "@/features/dashboard/components/dashboard-badge";
import { getApiErrorMessage, isAiNotConfigured } from "@/lib/api-error";
import type { VisionAnalysisResponse } from "@/types/api";

export function formatConfidence(value: number): string {
  const pct = value <= 1 ? value * 100 : value;
  return `${Math.round(pct)}%`;
}

export function AnalysisError({ error }: { error: unknown }) {
  const message =
    error instanceof Error && "response" in error
      ? getApiErrorMessage(error)
      : error instanceof Error
        ? error.message
        : getApiErrorMessage(error);
  const notConfigured = isAiNotConfigured(message);
  return (
    <div
      role="alert"
      style={{
        padding: "var(--sp-3)",
        border: "2px solid var(--error)",
        borderRadius: 8,
        background: "var(--surface)",
      }}
    >
      <p className="pathsense-font-semibold pathsense-text-sm" style={{ color: "var(--error)" }}>
        {notConfigured ? "AI analysis is not configured on the backend" : "Analysis failed"}
      </p>
      <p className="pathsense-text-sm pathsense-text-muted" style={{ marginTop: 4 }}>
        {message}
      </p>
      {notConfigured ? (
        <p className="pathsense-text-sm pathsense-text-muted" style={{ marginTop: 4 }}>
          No result was generated. Set the AI provider key in the backend environment and restart
          it, then try again. PathSense does not invent detections when AI is unavailable.
        </p>
      ) : null}
    </div>
  );
}

export function AnalysisResultView({ data }: { data: VisionAnalysisResponse }) {
  if (!data.success || !data.result) {
    return <AnalysisError error={new Error(data.error ?? "The backend returned no analysis result.")} />;
  }
  const result = data.result;
  return (
    <div
      style={{
        padding: "var(--sp-3)",
        border: "2px solid var(--border-color)",
        borderRadius: 8,
        background: "var(--surface)",
      }}
    >
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
        <h3 style={{ margin: 0 }}>Analysis result</h3>
        {typeof data.processing_time_ms === "number" ? (
          <DashboardBadge>{Math.round(data.processing_time_ms)} ms</DashboardBadge>
        ) : null}
      </div>
      <div
        style={{
          marginTop: 16,
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(160px, 1fr))",
          gap: 16,
        }}
      >
        <div>
          <p className="pathsense-text-xs pathsense-text-muted">Accessibility score</p>
          <p style={{ fontFamily: "var(--font-mono)", fontSize: 24, fontWeight: 700 }}>
            {Math.round(result.accessibility_score)}/100
          </p>
        </div>
        <div>
          <p className="pathsense-text-xs pathsense-text-muted">Confidence</p>
          <p style={{ fontFamily: "var(--font-mono)", fontSize: 24, fontWeight: 700 }}>
            {formatConfidence(result.confidence)}
          </p>
        </div>
        <div>
          <p className="pathsense-text-xs pathsense-text-muted">Estimated difficulty</p>
          <p style={{ fontFamily: "var(--font-mono)", fontSize: 24, fontWeight: 700 }}>
            {result.estimated_difficulty}
          </p>
        </div>
      </div>
      <div style={{ marginTop: 16 }}>
        <p className="pathsense-text-xs pathsense-text-muted">Scene summary</p>
        <p className="pathsense-text-sm">{result.scene_summary}</p>
      </div>
      <div style={{ marginTop: 16 }}>
        <p className="pathsense-text-xs pathsense-text-muted">Recommendation</p>
        <p className="pathsense-text-sm">{result.recommendation}</p>
      </div>
      {result.alternative_route ? (
        <div style={{ marginTop: 16 }}>
          <p className="pathsense-text-xs pathsense-text-muted">Alternative route</p>
          <p className="pathsense-text-sm">{result.alternative_route}</p>
        </div>
      ) : null}
      {result.hazards.length > 0 ? (
        <div style={{ marginTop: 16 }}>
          <p className="pathsense-text-xs pathsense-text-muted">Detected hazards</p>
          <ul className="pathsense-text-sm" style={{ marginTop: 6, paddingLeft: 18 }}>
            {result.hazards.map((hazard, idx) => (
              <li key={`${hazard.type}-${idx}`}>
                {hazard.type} — {hazard.severity} severity ({formatConfidence(hazard.confidence)}{" "}
                confidence)
                {hazard.description ? `: ${hazard.description}` : ""}
              </li>
            ))}
          </ul>
        </div>
      ) : (
        <p className="pathsense-text-sm pathsense-text-muted" style={{ marginTop: 16 }}>
          No hazards were detected in this image.
        </p>
      )}
      {result.positive_features.length > 0 ? (
        <div style={{ marginTop: 16 }}>
          <p className="pathsense-text-xs pathsense-text-muted">Positive features</p>
          <ul className="pathsense-text-sm" style={{ marginTop: 6, paddingLeft: 18 }}>
            {result.positive_features.map((feature, idx) => (
              <li key={`${feature.type}-${idx}`}>
                {feature.type} ({formatConfidence(feature.confidence)} confidence)
                {feature.description ? `: ${feature.description}` : ""}
              </li>
            ))}
          </ul>
        </div>
      ) : null}
      {result.detected_objects.length > 0 ? (
        <div style={{ marginTop: 16 }}>
          <p className="pathsense-text-xs pathsense-text-muted">Detected objects</p>
          <div style={{ display: "flex", flexWrap: "wrap", gap: 6, marginTop: 6 }}>
            {result.detected_objects.map((object, idx) => (
              <DashboardBadge key={`${object.type}-${idx}`}>
                {object.type} · {formatConfidence(object.confidence)}
              </DashboardBadge>
            ))}
          </div>
        </div>
      ) : null}
      {result.reasoning.length > 0 ? (
        <div style={{ marginTop: 16 }}>
          <p className="pathsense-text-xs pathsense-text-muted">Reasoning returned by the model</p>
          <ol className="pathsense-text-sm" style={{ marginTop: 6, paddingLeft: 18 }}>
            {result.reasoning.map((step, idx) => (
              <li key={idx}>{step}</li>
            ))}
          </ol>
        </div>
      ) : null}
    </div>
  );
}

"use client";

import { Copy, CornerDownLeft, Cpu, Download, Image as ImageIcon, ImageUp } from "lucide-react";
import { useState } from "react";

import {
  AnalysisError,
  AnalysisResultView,
} from "@/features/analysis/components/analysis-result";
import { DashboardBadge } from "@/features/dashboard/components/dashboard-badge";
import { DashboardCard } from "@/features/dashboard/components/dashboard-card";
import { useAnalyzeImage } from "@/hooks/use-api";

export function AiWorkspace() {
  const analyze = useAnalyzeImage();
  const [image, setImage] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [focus, setFocus] = useState("");
  const [mobility, setMobility] = useState("wheelchair");
  const [formError, setFormError] = useState<string | null>(null);
  const [copyMessage, setCopyMessage] = useState<string | null>(null);

  const result = analyze.data?.success ? analyze.data.result : undefined;

  function onFile(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file) return;
    setImage(file);
    setFormError(null);
    const reader = new FileReader();
    reader.onload = () => setPreview(reader.result as string);
    reader.readAsDataURL(file);
  }

  function run() {
    if (!image) {
      setFormError("Upload an image first — the workspace analyzes a photo, not a text prompt alone.");
      return;
    }
    setFormError(null);
    analyze.mutate({
      image,
      mobility_type: mobility,
      focus_areas: focus.trim() || undefined,
    });
  }

  function exportJson() {
    if (!analyze.data) return;
    const blob = new Blob([JSON.stringify(analyze.data, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = "pathsense-analysis.json";
    anchor.click();
    URL.revokeObjectURL(url);
  }

  async function copyTrace() {
    if (!result) return;
    const text = [
      `Accessibility score: ${Math.round(result.accessibility_score)}/100`,
      `Scene: ${result.scene_summary}`,
      `Recommendation: ${result.recommendation}`,
      ...result.reasoning.map((step, i) => `Reasoning ${i + 1}: ${step}`),
    ].join("\n");
    try {
      await navigator.clipboard.writeText(text);
      setCopyMessage("Trace copied to clipboard.");
    } catch {
      setCopyMessage("Copy failed — your browser blocked clipboard access.");
    }
  }

  return (
    <section style={{ display: "flex", flexDirection: "column", gap: "var(--sp-3)" }}>
      <div
        style={{
          display: "flex",
          alignItems: "flex-end",
          justifyContent: "space-between",
          flexWrap: "wrap",
          gap: 12,
        }}
      >
        <div>
          <h1>AI Workspace</h1>
          <p className="pathsense-text-muted">
            Upload a photo, optionally tell the model what to focus on, and inspect the full
            result and reasoning it returns.
          </p>
        </div>
        <div style={{ display: "flex", gap: 8 }}>
          <button
            className="pathsense-btn"
            disabled={!analyze.data}
            onClick={exportJson}
            type="button"
          >
            <Download size={16} /> Export JSON
          </button>
          <button className="pathsense-btn" disabled={!result} onClick={copyTrace} type="button">
            <Copy size={16} /> Copy trace
          </button>
        </div>
      </div>
      {copyMessage ? (
        <p className="pathsense-text-sm pathsense-text-muted" role="status">
          {copyMessage}
        </p>
      ) : null}

      <div style={{ display: "flex", gap: "var(--sp-3)", alignItems: "stretch", flexWrap: "wrap" }}>
        <div style={{ display: "flex", flex: 1, minWidth: 320, flexDirection: "column", gap: "var(--sp-2)" }}>
          <DashboardCard style={{ display: "flex", flex: 1, flexDirection: "column", padding: 12 }}>
            <div
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                marginBottom: 12,
                padding: "0 4px",
                flexWrap: "wrap",
                gap: 8,
              }}
            >
              <h3 style={{ margin: 0 }}>Context source</h3>
              {image ? <DashboardBadge>{image.name}</DashboardBadge> : <DashboardBadge>No image</DashboardBadge>}
            </div>
            {preview ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                alt="Image selected for analysis"
                src={preview}
                style={{
                  width: "100%",
                  maxHeight: 420,
                  objectFit: "contain",
                  border: "2px solid var(--border-color)",
                  borderRadius: 4,
                  background: "#E5E7EB",
                }}
              />
            ) : (
              <div
                style={{
                  position: "relative",
                  display: "flex",
                  flex: 1,
                  minHeight: 260,
                  flexDirection: "column",
                  gap: 10,
                  alignItems: "center",
                  justifyContent: "center",
                  border: "2px dashed var(--border-color)",
                  borderRadius: 4,
                  background: "#E5E7EB",
                  padding: 20,
                  textAlign: "center",
                }}
              >
                <ImageIcon size={48} style={{ color: "var(--text-muted)" }} />
                <p className="pathsense-text-sm pathsense-text-muted">
                  No image yet. Upload a photo of the place you want assessed.
                </p>
              </div>
            )}
            <div style={{ display: "flex", gap: 8, marginTop: 12, flexWrap: "wrap", alignItems: "center" }}>
              <label className="pathsense-btn pathsense-btn-primary" style={{ cursor: "pointer" }}>
                <ImageUp size={16} /> {image ? "Choose a different image" : "Upload image"}
                <input accept="image/jpeg,image/png,image/webp,image/gif" hidden onChange={onFile} type="file" />
              </label>
              <label className="pathsense-text-sm">
                Mobility{" "}
                <select
                  className="pathsense-select"
                  onChange={(e) => setMobility(e.target.value)}
                  style={{ minWidth: 150, padding: 8 }}
                  value={mobility}
                >
                  <option value="wheelchair">Wheelchair</option>
                  <option value="power_chair">Power chair</option>
                  <option value="cane">Cane</option>
                  <option value="walker">Walker</option>
                  <option value="low_vision">Low vision</option>
                  <option value="walking">Walking</option>
                </select>
              </label>
            </div>
          </DashboardCard>

          <DashboardCard
            style={{
              display: "flex",
              flexDirection: "row",
              alignItems: "center",
              gap: 12,
              padding: 12,
            }}
          >
            <input
              aria-label="Focus areas for the analysis"
              onChange={(e) => setFocus(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") run();
              }}
              placeholder="Optional: ask the model to focus on clearance, surfaces, lighting…"
              style={{
                flex: 1,
                border: "none",
                outline: "none",
                fontFamily: "var(--font-sans)",
                fontSize: 14,
                minWidth: 200,
              }}
              type="text"
              value={focus}
            />
            <button
              className="pathsense-btn pathsense-btn-primary pathsense-btn-sm"
              disabled={analyze.isPending}
              onClick={run}
              type="button"
            >
              <CornerDownLeft size={16} />
              {analyze.isPending ? "Running…" : "Run"}
            </button>
          </DashboardCard>
          {formError ? (
            <p className="pathsense-text-sm" role="alert" style={{ color: "var(--error)" }}>
              {formError}
            </p>
          ) : null}
        </div>

        <DashboardCard
          style={{
            display: "flex",
            width: 450,
            maxWidth: "100%",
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
            <h2 style={{ margin: 0 }}>Reasoning trace</h2>
          </div>
          <div style={{ flex: 1, overflowY: "auto", padding: 24 }}>
            {analyze.isPending ? (
              <p className="pathsense-text-sm pathsense-text-muted">
                Waiting for the backend model…
              </p>
            ) : result && result.reasoning.length > 0 ? (
              <div className="pathsense-timeline">
                {result.reasoning.map((step, index) => (
                  <div className="pathsense-timeline-item pathsense-timeline-item-done" key={index}>
                    <p className="pathsense-font-semibold pathsense-text-sm">Step {index + 1}</p>
                    <p className="pathsense-text-xs pathsense-text-muted" style={{ marginTop: 4 }}>
                      {step}
                    </p>
                  </div>
                ))}
                <div className="pathsense-timeline-item pathsense-timeline-item-active">
                  <p className="pathsense-font-semibold pathsense-text-sm">Recommendation</p>
                  <p className="pathsense-text-xs pathsense-text-muted" style={{ marginTop: 4 }}>
                    {result.recommendation}
                  </p>
                </div>
              </div>
            ) : result ? (
              <p className="pathsense-text-sm pathsense-text-muted">
                The model returned a result without reasoning steps. The full result is below.
              </p>
            ) : (
              <p className="pathsense-text-sm pathsense-text-muted">
                No trace yet. Run an analysis and the reasoning returned by the model will appear
                here — PathSense does not fabricate a trace before a real run.
              </p>
            )}
          </div>
        </DashboardCard>
      </div>

      {analyze.isError ? <AnalysisError error={analyze.error} /> : null}
      {analyze.data ? <AnalysisResultView data={analyze.data} /> : null}
    </section>
  );
}

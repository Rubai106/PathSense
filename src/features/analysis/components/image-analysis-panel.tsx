"use client";

import { CornerDownLeft, ImageUp } from "lucide-react";
import { useState } from "react";

import {
  AnalysisError,
  AnalysisResultView,
} from "@/features/analysis/components/analysis-result";
import { DashboardBadge } from "@/features/dashboard/components/dashboard-badge";
import { DashboardCard } from "@/features/dashboard/components/dashboard-card";
import { useAnalyzeImage } from "@/hooks/use-api";

/**
 * Shared upload → POST /analyze panel. Used by Ask PathSense; AI Workspace
 * builds its own layout around the same mutation.
 */
export function ImageAnalysisPanel({
  promptLabel,
  promptPlaceholder,
}: {
  promptLabel: string;
  promptPlaceholder: string;
}) {
  const analyze = useAnalyzeImage();
  const [image, setImage] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [focus, setFocus] = useState("");
  const [mobility, setMobility] = useState("wheelchair");
  const [formError, setFormError] = useState<string | null>(null);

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
      setFormError("Choose an image first — PathSense assesses a photo, it cannot answer from text alone.");
      return;
    }
    setFormError(null);
    analyze.mutate({
      image,
      mobility_type: mobility,
      focus_areas: focus.trim() || undefined,
    });
  }

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "var(--sp-3)" }}>
      <DashboardCard>
        <div style={{ display: "flex", flexWrap: "wrap", gap: 12, alignItems: "center" }}>
          <label className="pathsense-btn pathsense-btn-primary" style={{ cursor: "pointer" }}>
            <ImageUp size={16} /> {image ? "Choose a different image" : "Upload image"}
            <input accept="image/jpeg,image/png,image/webp,image/gif" hidden onChange={onFile} type="file" />
          </label>
          {image ? <DashboardBadge>{image.name}</DashboardBadge> : null}
          <label className="pathsense-text-sm" style={{ marginLeft: "auto" }}>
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
        {preview ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            alt="Image selected for analysis"
            src={preview}
            style={{
              maxWidth: "100%",
              maxHeight: 340,
              marginTop: 16,
              borderRadius: 8,
              border: "2px solid var(--border-color)",
            }}
          />
        ) : (
          <p className="pathsense-text-sm pathsense-text-muted" style={{ marginTop: 12 }}>
            No image selected yet. Upload a photo of an entrance, ramp, pavement, or crossing.
          </p>
        )}
        <div style={{ display: "flex", gap: 12, marginTop: 16, alignItems: "center", flexWrap: "wrap" }}>
          <input
            aria-label={promptLabel}
            className="pathsense-input"
            onChange={(e) => setFocus(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") run();
            }}
            placeholder={promptPlaceholder}
            style={{ flex: 1, minWidth: 240 }}
            type="text"
            value={focus}
          />
          <button
            className="pathsense-btn pathsense-btn-primary"
            disabled={analyze.isPending}
            onClick={run}
            type="button"
          >
            <CornerDownLeft size={16} />
            {analyze.isPending ? "Analyzing…" : "Analyze"}
          </button>
        </div>
        {formError ? (
          <p className="pathsense-text-sm" role="alert" style={{ color: "var(--error)", marginTop: 10 }}>
            {formError}
          </p>
        ) : null}
      </DashboardCard>

      {analyze.isPending ? (
        <DashboardCard>
          <p className="pathsense-text-sm pathsense-text-muted">
            Sending the image to the backend AI for analysis…
          </p>
        </DashboardCard>
      ) : null}
      {analyze.isError ? <AnalysisError error={analyze.error} /> : null}
      {analyze.data ? <AnalysisResultView data={analyze.data} /> : null}
    </div>
  );
}

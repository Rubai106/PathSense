"use client";

import { useState } from "react";
import { LiveCameraFeed } from "@/features/live-camera/components/live-camera-feed";
import { LiveCameraHeader } from "@/features/live-camera/components/live-camera-header";
import { SceneUnderstandingCard } from "@/features/live-camera/components/scene-understanding-card";
import { TelemetryCard } from "@/features/live-camera/components/telemetry-card";
import { useAnalyzeImage } from "@/hooks/use-api";
import { Button } from "@/components/ui/button";

export function LiveCamera() {
  const [selectedImage, setSelectedImage] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const analyzeImageMutation = useAnalyzeImage();

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      setSelectedImage(file);
      const reader = new FileReader();
      reader.onload = (e) => {
        setImagePreview(e.target?.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleAnalyze = () => {
    if (selectedImage) {
      analyzeImageMutation.mutate({ image: selectedImage });
    }
  };

  return (
    <section style={{ display: "flex", flexDirection: "column", gap: "var(--sp-3)" }}>
      <LiveCameraHeader />
      <div style={{ display: "flex", gap: "var(--sp-3)", flexWrap: "wrap", alignItems: "center" }}>
        <input
          type="file"
          accept="image/*"
          onChange={handleImageChange}
          style={{ display: "none" }}
          id="image-upload"
        />
        <label htmlFor="image-upload">
          <Button asChild>
            <span>Upload Image</span>
          </Button>
        </label>
        {selectedImage && (
          <Button
            onClick={handleAnalyze}
            disabled={analyzeImageMutation.isPending}
          >
            {analyzeImageMutation.isPending ? "Analyzing..." : "Analyze Image"}
          </Button>
        )}
      </div>
      {imagePreview && (
        <div style={{ marginBottom: "var(--sp-3)" }}>
          <img
            src={imagePreview}
            alt="Selected for analysis"
            style={{ maxWidth: "100%", maxHeight: 300, borderRadius: 8, border: "2px solid var(--border-color)" }}
          />
        </div>
      )}
      {analyzeImageMutation.isError && (
        <div style={{ color: "var(--error)", padding: "var(--sp-3)", border: "2px solid var(--error)", borderRadius: 8 }}>
          Error: {analyzeImageMutation.error.message}
        </div>
      )}
      {analyzeImageMutation.data?.success && analyzeImageMutation.data.result && (
        <div style={{ padding: "var(--sp-3)", border: "2px solid var(--border-color)", borderRadius: 8, background: "var(--surface)" }}>
          <h3>Analysis Results</h3>
          <div style={{ marginTop: 16, display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))", gap: 16 }}>
            <div>
              <p className="pathsense-text-xs pathsense-text-muted">Accessibility Score</p>
              <p style={{ fontFamily: "var(--font-mono)", fontSize: 24, fontWeight: 700 }}>
                {analyzeImageMutation.data.result.accessibility_score}/100
              </p>
            </div>
            <div>
              <p className="pathsense-text-xs pathsense-text-muted">Confidence</p>
              <p style={{ fontFamily: "var(--font-mono)", fontSize: 24, fontWeight: 700 }}>
                {analyzeImageMutation.data.result.confidence}%
              </p>
            </div>
            <div>
              <p className="pathsense-text-xs pathsense-text-muted">Estimated Difficulty</p>
              <p style={{ fontFamily: "var(--font-mono)", fontSize: 24, fontWeight: 700 }}>
                {analyzeImageMutation.data.result.estimated_difficulty}
              </p>
            </div>
          </div>
          <div style={{ marginTop: 16 }}>
            <p className="pathsense-text-xs pathsense-text-muted">Scene Summary</p>
            <p>{analyzeImageMutation.data.result.scene_summary}</p>
          </div>
          <div style={{ marginTop: 16 }}>
            <p className="pathsense-text-xs pathsense-text-muted">Recommendation</p>
            <p>{analyzeImageMutation.data.result.recommendation}</p>
          </div>
          {analyzeImageMutation.data.result.alternative_route && (
            <div style={{ marginTop: 16 }}>
              <p className="pathsense-text-xs pathsense-text-muted">Alternative Route</p>
              <p>{analyzeImageMutation.data.result.alternative_route}</p>
            </div>
          )}
          {analyzeImageMutation.data.result.hazards.length > 0 && (
            <div style={{ marginTop: 16 }}>
              <p className="pathsense-text-xs pathsense-text-muted">Detected Hazards</p>
              <ul>
                {analyzeImageMutation.data.result.hazards.map((hazard, idx) => (
                  <li key={idx}>
                    {hazard.type} - {hazard.severity} ({hazard.confidence}% confidence)
                  </li>
                ))}
              </ul>
            </div>
          )}
          {analyzeImageMutation.data.result.positive_features.length > 0 && (
            <div style={{ marginTop: 16 }}>
              <p className="pathsense-text-xs pathsense-text-muted">Positive Features</p>
              <ul>
                {analyzeImageMutation.data.result.positive_features.map((feature, idx) => (
                  <li key={idx}>
                    {feature.type} ({feature.confidence}% confidence)
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      )}
      <div className="pathsense-hud-container">
        <LiveCameraFeed />
        <div className="pathsense-hud-sidebar">
          <TelemetryCard />
          <SceneUnderstandingCard />
        </div>
      </div>
    </section>
  );
}

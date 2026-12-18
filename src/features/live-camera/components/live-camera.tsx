"use client";

import { Camera, ImageUp, Square, Video } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";

import {
  AnalysisError,
  AnalysisResultView,
  formatConfidence,
} from "@/features/analysis/components/analysis-result";
import { DashboardBadge } from "@/features/dashboard/components/dashboard-badge";
import { DashboardCard } from "@/features/dashboard/components/dashboard-card";
import { TelemetryList } from "@/features/live-camera/components/telemetry-list";
import { useAnalyzeImage } from "@/hooks/use-api";

type CameraState = "off" | "starting" | "on" | "error";

export function LiveCamera() {
  const videoRef = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const [cameraState, setCameraState] = useState<CameraState>("off");
  const [cameraError, setCameraError] = useState<string | null>(null);
  const [resolution, setResolution] = useState<string | null>(null);
  const [capturedPreview, setCapturedPreview] = useState<string | null>(null);
  const [mobility, setMobility] = useState("wheelchair");
  const analyze = useAnalyzeImage();

  const stopCamera = useCallback(() => {
    streamRef.current?.getTracks().forEach((track) => track.stop());
    streamRef.current = null;
    if (videoRef.current) videoRef.current.srcObject = null;
    setCameraState("off");
    setResolution(null);
  }, []);

  useEffect(() => stopCamera, [stopCamera]);

  async function startCamera() {
    setCameraError(null);
    if (!navigator.mediaDevices?.getUserMedia) {
      setCameraState("error");
      setCameraError(
        "This browser does not support camera access (getUserMedia). Upload an image instead.",
      );
      return;
    }
    setCameraState("starting");
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: "environment" },
        audio: false,
      });
      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        await videoRef.current.play();
      }
      const settings = stream.getVideoTracks()[0]?.getSettings();
      setResolution(
        settings?.width && settings?.height ? `${settings.width}×${settings.height}` : null,
      );
      setCameraState("on");
    } catch (error) {
      setCameraState("error");
      const name = error instanceof DOMException ? error.name : "";
      setCameraError(
        name === "NotAllowedError"
          ? "Camera permission was denied. Allow camera access in your browser, or upload an image instead."
          : name === "NotFoundError"
            ? "No camera was found on this device. Upload an image instead."
            : `Could not start the camera${error instanceof Error ? `: ${error.message}` : ""}. Upload an image instead.`,
      );
    }
  }

  function captureAndAnalyze() {
    const video = videoRef.current;
    if (!video || cameraState !== "on" || video.videoWidth === 0) return;
    const canvas = document.createElement("canvas");
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    const context = canvas.getContext("2d");
    if (!context) return;
    context.drawImage(video, 0, 0);
    setCapturedPreview(canvas.toDataURL("image/jpeg", 0.85));
    canvas.toBlob(
      (blob) => {
        if (!blob) return;
        const file = new File([blob], `pathsense-frame-${Date.now()}.jpg`, {
          type: "image/jpeg",
        });
        analyze.mutate({ image: file, mobility_type: mobility });
      },
      "image/jpeg",
      0.85,
    );
  }

  function onUpload(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => setCapturedPreview(reader.result as string);
    reader.readAsDataURL(file);
    analyze.mutate({ image: file, mobility_type: mobility });
    event.target.value = "";
  }

  const result = analyze.data?.success ? analyze.data.result : undefined;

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
          <h1>Live Camera</h1>
          <p className="pathsense-text-muted">
            Point your camera at an entrance, ramp, or path, capture a frame, and the backend AI
            assesses it. Analysis runs per captured frame — there is no continuous detection.
          </p>
        </div>
        <div style={{ display: "flex", gap: 8, flexWrap: "wrap", alignItems: "center" }}>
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
          {cameraState === "on" ? (
            <>
              <button
                className="pathsense-btn pathsense-btn-primary"
                disabled={analyze.isPending}
                onClick={captureAndAnalyze}
                type="button"
              >
                <Camera size={16} />
                {analyze.isPending ? "Analyzing…" : "Capture & analyze"}
              </button>
              <button className="pathsense-btn" onClick={stopCamera} type="button">
                <Square size={16} /> Stop camera
              </button>
            </>
          ) : (
            <button
              className="pathsense-btn pathsense-btn-primary"
              disabled={cameraState === "starting"}
              onClick={startCamera}
              type="button"
            >
              <Video size={16} />
              {cameraState === "starting" ? "Starting camera…" : "Start camera"}
            </button>
          )}
          <label className="pathsense-btn" style={{ cursor: "pointer" }}>
            <ImageUp size={16} /> Upload image
            <input accept="image/jpeg,image/png,image/webp,image/gif" hidden onChange={onUpload} type="file" />
          </label>
        </div>
      </div>

      {cameraError ? (
        <div
          role="alert"
          style={{
            padding: "var(--sp-3)",
            border: "2px solid var(--error)",
            borderRadius: 8,
            background: "var(--surface)",
          }}
        >
          <p className="pathsense-text-sm">{cameraError}</p>
        </div>
      ) : null}

      <div className="pathsense-hud-container">
        <div className="pathsense-hud-main">
          <div style={{ position: "absolute", top: 16, left: 16, zIndex: 2, display: "flex", gap: 8 }}>
            <DashboardBadge tone={cameraState === "on" ? "success" : "neutral"}>
              {cameraState === "on" ? "CAMERA ON" : cameraState === "starting" ? "STARTING" : "CAMERA OFF"}
            </DashboardBadge>
            {resolution ? (
              <DashboardBadge className="pathsense-font-mono">{resolution}</DashboardBadge>
            ) : null}
          </div>
          <video
            autoPlay
            muted
            playsInline
            ref={videoRef}
            style={{
              width: "100%",
              height: "100%",
              objectFit: "cover",
              display: cameraState === "on" ? "block" : "none",
            }}
          />
          {cameraState !== "on" ? (
            <div style={{ textAlign: "center", padding: "var(--sp-4)", maxWidth: 420 }}>
              <p className="pathsense-font-semibold">Camera is off</p>
              <p className="pathsense-text-sm pathsense-text-muted" style={{ marginTop: 6 }}>
                Start the camera to preview it here, or upload a photo of the place you want
                assessed. Nothing is detected or recorded until you capture a frame.
              </p>
            </div>
          ) : null}
        </div>

        <div className="pathsense-hud-sidebar">
          <DashboardCard style={{ padding: 16 }}>
            <h3>Session</h3>
            <TelemetryList
              items={[
                { label: "Camera", value: cameraState === "on" ? "On" : "Off" },
                { label: "Resolution", value: resolution ?? "—" },
                { label: "Mobility profile", value: mobility.replaceAll("_", " ") },
                {
                  label: "Last analysis",
                  value: analyze.isPending
                    ? "Running…"
                    : result
                      ? `${Math.round(result.accessibility_score)}/100`
                      : analyze.isError || (analyze.data && !analyze.data.success)
                        ? "Failed"
                        : "None yet",
                },
                ...(analyze.data?.processing_time_ms
                  ? [
                      {
                        label: "Processing time",
                        value: `${Math.round(analyze.data.processing_time_ms)} ms`,
                      },
                    ]
                  : []),
              ]}
            />
          </DashboardCard>

          <DashboardCard style={{ flex: 1, padding: 16 }}>
            <h3>Scene understanding</h3>
            {analyze.isPending ? (
              <p className="pathsense-text-sm pathsense-text-muted">
                Sending the frame to the backend for analysis…
              </p>
            ) : result ? (
              <>
                <p className="pathsense-text-sm">{result.scene_summary}</p>
                <div style={{ marginTop: 12 }}>
                  <DashboardBadge tone={result.accessibility_score >= 70 ? "success" : result.accessibility_score >= 40 ? "warning" : "error"}>
                    {result.estimated_difficulty} difficulty · {formatConfidence(result.confidence)} confidence
                  </DashboardBadge>
                </div>
                {result.hazards.length > 0 ? (
                  <ul className="pathsense-text-sm" style={{ marginTop: 12, paddingLeft: 18 }}>
                    {result.hazards.map((hazard, idx) => (
                      <li key={`${hazard.type}-${idx}`}>
                        {hazard.type} ({hazard.severity})
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="pathsense-text-sm pathsense-text-muted" style={{ marginTop: 12 }}>
                    No hazards detected in the captured frame.
                  </p>
                )}
                <p className="pathsense-text-sm" style={{ marginTop: 12 }}>
                  {result.recommendation}
                </p>
              </>
            ) : (
              <p className="pathsense-text-sm pathsense-text-muted">
                No analysis yet. Capture a frame or upload an image and the model&apos;s findings
                will appear here — nothing is shown before a real analysis runs.
              </p>
            )}
            {capturedPreview ? (
              <div style={{ marginTop: 16 }}>
                <p className="pathsense-text-xs pathsense-text-muted">Frame sent for analysis</p>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  alt="Frame sent for analysis"
                  src={capturedPreview}
                  style={{
                    width: "100%",
                    marginTop: 6,
                    borderRadius: 6,
                    border: "2px solid var(--border-color)",
                  }}
                />
              </div>
            ) : null}
          </DashboardCard>
        </div>
      </div>

      {analyze.isError ? <AnalysisError error={analyze.error} /> : null}
      {analyze.data ? <AnalysisResultView data={analyze.data} /> : null}
    </section>
  );
}

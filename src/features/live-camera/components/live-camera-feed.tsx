import { DashboardBadge } from "@/features/dashboard/components/dashboard-badge";
import { DetectionOverlay } from "@/features/live-camera/components/detection-overlay";
import { TelemetryList } from "@/features/live-camera/components/telemetry-list";
import {
  liveCameraDetections,
  locationTelemetry,
} from "@/features/live-camera/data/live-camera-data";

export function LiveCameraFeed() {
  return (
    <div className="pathsense-hud-main">
      <div style={{ position: "absolute", top: 16, left: 16, zIndex: 2, display: "flex", gap: 8 }}>
        <DashboardBadge tone="success">REC</DashboardBadge>
        <DashboardBadge className="pathsense-font-mono">CAM_FRONT_LENS</DashboardBadge>
      </div>
      <div
        style={{
          position: "absolute",
          right: 16,
          bottom: 16,
          zIndex: 2,
          padding: "8px 12px",
          border: "2px solid var(--border-color)",
          borderRadius: 6,
          background: "var(--surface)",
        }}
      >
        <TelemetryList items={locationTelemetry} />
      </div>
      {liveCameraDetections.map((detection) => (
        <DetectionOverlay detection={detection} key={detection.label} />
      ))}
    </div>
  );
}

import { LiveCameraFeed } from "@/features/live-camera/components/live-camera-feed";
import { LiveCameraHeader } from "@/features/live-camera/components/live-camera-header";
import { SceneUnderstandingCard } from "@/features/live-camera/components/scene-understanding-card";
import { TelemetryCard } from "@/features/live-camera/components/telemetry-card";

export function LiveCamera() {
  return (
    <section style={{ display: "flex", flexDirection: "column", gap: "var(--sp-3)" }}>
      <LiveCameraHeader />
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

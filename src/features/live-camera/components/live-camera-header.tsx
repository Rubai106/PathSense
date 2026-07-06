import { Mic, Video } from "lucide-react";

export function LiveCameraHeader() {
  return (
    <div style={{ display: "flex", alignItems: "flex-end", justifyContent: "space-between" }}>
      <div>
        <h1>Live Vision Pro</h1>
        <p className="pathsense-text-muted">
          Real-time spatial inference, geospatial tagging, and geometry extraction.
        </p>
      </div>
      <div style={{ display: "flex", gap: 8 }}>
        <button className="pathsense-btn" type="button">
          <Mic size={16} />
          Voice Guidance: Off
        </button>
        <button className="pathsense-btn pathsense-btn-primary" type="button">
          <Video size={16} />
          Start Recording
        </button>
      </div>
    </div>
  );
}

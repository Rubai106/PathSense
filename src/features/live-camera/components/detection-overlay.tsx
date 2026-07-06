import type { DetectionBox } from "@/features/live-camera/data/live-camera-data";

type DetectionOverlayProps = {
  detection: DetectionBox;
};

export function DetectionOverlay({ detection }: DetectionOverlayProps) {
  return (
    <div className="pathsense-bounding-box" style={detection.style}>
      <div className="pathsense-bounding-label" style={detection.labelStyle}>
        {detection.label}
      </div>
    </div>
  );
}

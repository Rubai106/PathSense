export type DetectionBox = {
  label: string;
  style: React.CSSProperties;
  labelStyle?: React.CSSProperties;
};

export type TelemetryItem = {
  label: string;
  value: string;
};

export type SceneStep = {
  title: string;
  detail?: string;
  badge?: string;
  state: "done" | "active";
};

export const liveCameraDetections: DetectionBox[] = [
  {
    label: "ADA_RAMP_COMPLIANT [99.2%]",
    style: {
      width: 300,
      height: 180,
      top: "30%",
      left: "20%",
    },
  },
  {
    label: "UNEVEN_SURFACE [87.4%]",
    style: {
      width: 120,
      height: 250,
      top: "20%",
      right: "15%",
      borderColor: "var(--warning)",
      background: "rgba(240, 201, 135, 0.1)",
    },
    labelStyle: {
      background: "var(--warning)",
    },
  },
];

export const locationTelemetry: TelemetryItem[] = [
  {
    label: "GPS",
    value: "40.7128\u00b0 N, 74.0060\u00b0 W",
  },
  {
    label: "Heading",
    value: "NW 315\u00b0",
  },
  {
    label: "Elevation",
    value: "12m",
  },
];

export const modelTelemetry: TelemetryItem[] = [
  {
    label: "Model",
    value: "PS-Vision-v2",
  },
  {
    label: "FPS",
    value: "59.8",
  },
  {
    label: "Latency",
    value: "16ms",
  },
  {
    label: "Resolution",
    value: "1080p",
  },
];

export const sceneUnderstanding: SceneStep[] = [
  {
    title: "Segmentation Complete",
    detail: "Pathways isolated.",
    state: "done",
  },
  {
    title: "Geometry Extraction",
    detail: 'Slope: 4.1\u00b0 | Width: 38"',
    state: "done",
  },
  {
    title: "Hazard Evaluation",
    badge: "Caution: Surface",
    state: "active",
  },
];

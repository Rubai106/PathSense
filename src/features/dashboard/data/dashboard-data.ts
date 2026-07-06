export type BadgeTone = "success" | "warning" | "error" | "neutral";

export type AiSession = {
  location: string;
  model: string;
  status: string;
  statusTone: BadgeTone;
  confidence: string;
};

export type CommunityAlert = {
  title: string;
  timeAgo: string;
  description: string;
};

export type SystemHealthMetric = {
  label: string;
  value: string;
};

export const dashboardMetrics = {
  accessibilityScore: {
    label: "Global Access Score",
    value: "94",
    suffix: "/100",
    delta: "1.2%",
    deltaLabel: "vs last week",
  },
  inferenceUsage: {
    label: "Inference Usage",
    value: "14.2",
    suffix: "M",
    badge: "Tokens processed",
  },
};

export const systemHealth: SystemHealthMetric[] = [
  {
    label: "Vision API Latency",
    value: "42ms",
  },
  {
    label: "Reasoning Engine",
    value: "84ms",
  },
  {
    label: "Active Nodes",
    value: "1,204",
  },
];

export const recentAiSessions: AiSession[] = [
  {
    location: "Transit Hub Entry C",
    model: "PS-Vision-v2",
    status: "Accessible",
    statusTone: "success",
    confidence: "99.1%",
  },
  {
    location: "Library West Ramp",
    model: "PS-Vision-v2",
    status: "Caution",
    statusTone: "warning",
    confidence: "88.4%",
  },
  {
    location: "5th Ave Crosswalk",
    model: "PS-Reasoning-v1",
    status: "Hazard",
    statusTone: "error",
    confidence: "96.7%",
  },
];

export const communityAlerts: CommunityAlert[] = [
  {
    title: "Elevator Offline",
    timeAgo: "2m ago",
    description: "Main St. Station. Maintenance crew on site.",
  },
  {
    title: "Construction Block",
    timeAgo: "14m ago",
    description: "Temporary scaffolding blocking sidewalk at 4th & Elm.",
  },
];

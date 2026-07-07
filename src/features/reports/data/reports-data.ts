export interface ReportMetric {
  label: string;
  value: string;
}

export interface ReportEvidence {
  title: string;
  confidence: string;
  tone: "success" | "warning" | "neutral";
}

export interface ReportTimelineItem {
  title: string;
  detail: string;
}

export const report = {
  title: "City Library - North Entrance",
  metadata: "Analyzed Jul 6, 2026, 3:42 PM / 6 Kemal Ataturk Ave, Dhaka",
  score: "92",
  confidence: "96% model confidence",
  summary:
    "The north entrance provides a level-access ramp with handrails on both sides and a working elevator to all floors. Surface conditions are even and well-lit. One minor hazard was identified: a temporary sign partially blocks the ramp's left rail during peak hours.",
  tags: ["Wheelchair Friendly", "Step-free", "Well-lit"],
  recommendations: [
    "North entrance. Avoid the East entrance, which has 3 unramped steps.",
    "From Gulshan Ave via the pedestrian crossing at Road 11: fully step-free, 6 min walk.",
  ],
};

export const reportEvidence: ReportEvidence[] = [
  { title: "Ramp with handrails", confidence: "96%", tone: "success" },
  { title: "Elevator, all floors", confidence: "94%", tone: "success" },
  { title: "Sign partially blocking rail", confidence: "71%", tone: "warning" },
];

export const reportTimeline: ReportTimelineItem[] = [
  { title: "Image ingestion", detail: "North entrance frame set processed." },
  {
    title: "Object detection",
    detail: "Ramp, handrails, elevator, and temporary sign identified.",
  },
  {
    title: "Accessibility decision",
    detail: "Route classified accessible with low obstruction risk.",
  },
];

export const reportStats: ReportMetric[] = [
  { label: "Surface condition", value: "Even" },
  { label: "Slope risk", value: "Low" },
  { label: "Lighting", value: "Good" },
  { label: "Evidence frames", value: "12" },
];

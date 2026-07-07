import { BrainCircuit, Check, GitPullRequest, Map, Scan, TriangleAlert } from "lucide-react";

export const navLinks = ["Platform", "Accessibility", "Developers", "Pricing"];

export const landingStats = [
  {
    label: "Accessibility Score",
    value: "86",
    detail: "↑ 4 pts this week",
    icon: Check,
    color: "#15803D",
    bg: "#DCFCE7",
  },
  {
    label: "Nearby Alerts",
    value: "3",
    detail: "Within 500m",
    icon: TriangleAlert,
    color: "#B45309",
    bg: "#FEF3C7",
  },
  {
    label: "Routes Analyzed",
    value: "128",
    detail: "Last 30 days",
    icon: Map,
    color: "#2563EB",
    bg: "#EFF4FF",
  },
  {
    label: "Community Reports",
    value: "1,204",
    detail: "Verified this month",
    icon: GitPullRequest,
    color: "#6D28D9",
    bg: "#EDE9FE",
  },
];

export const landingFeatures = [
  {
    title: "Computer vision detection",
    description:
      "Identifies ramps, stairs, curb cuts, elevators, and construction in real time from a phone camera or fixed sensor.",
    icon: Scan,
  },
  {
    title: "Multimodal reasoning",
    description:
      "Combines image evidence with map data and prior reports to produce a confident accessibility judgment, not a guess.",
    icon: BrainCircuit,
  },
  {
    title: "Route-aware recommendations",
    description:
      "Turns detections into practical route decisions, including alternatives when an entrance or path is not usable.",
    icon: Map,
  },
];

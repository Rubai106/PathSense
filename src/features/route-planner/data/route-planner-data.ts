export interface RouteLayer {
  label: string;
  enabled: boolean;
}

export interface RouteProfile {
  label: string;
  selected: boolean;
}

export interface RouteStep {
  title: string;
  detail: string;
  done?: boolean;
}

export interface RouteStat {
  label: string;
  value: string;
}

export interface RouteComparison {
  title: string;
  detail: string;
  score: string;
}

export const routeLayers: RouteLayer[] = [
  { label: "Accessibility Scoring", enabled: true },
  { label: "Hazard Detection", enabled: true },
  { label: "Community Reports", enabled: true },
  { label: "Live Construction", enabled: false },
];

export const routeProfiles: RouteProfile[] = [
  { label: "Manual Wheelchair", selected: true },
  { label: "Power Chair", selected: false },
  { label: "Low Vision", selected: false },
];

export const routeStats: RouteStat[] = [
  { label: "Route Score", value: "89" },
  { label: "Duration", value: "18 min" },
  { label: "Distance", value: "1.4 km" },
  { label: "Hazards Avoided", value: "2" },
];

export const routeSteps: RouteStep[] = [
  { title: "Head north on Banani Rd 11", detail: "Step-free sidewalk, 4 min", done: true },
  { title: "Cross at signaled junction", detail: "Audible signal available" },
  { title: "Continue on Gulshan Ave", detail: "Avoids construction zone" },
  { title: "Arrive at North entrance", detail: "Ramp + elevator on-site" },
];

export const routeComparisons: RouteComparison[] = [
  { title: "Recommended", detail: "Via Road 11 crossing", score: "89" },
  { title: "Shortest", detail: "Uses Kemal Ataturk Ave", score: "71" },
  { title: "Lowest friction", detail: "Adds 6 min, avoids steep curb", score: "84" },
];

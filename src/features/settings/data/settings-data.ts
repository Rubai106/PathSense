export interface SettingsNavItem {
  label: string;
  active?: boolean;
}

export interface SettingsField {
  label: string;
  description: string;
  control: "input" | "select" | "switch" | "tabs";
  value?: string;
  options?: string[];
  enabled?: boolean;
}

export interface SettingsSection {
  title: string;
  fields: SettingsField[];
}

export const settingsNavItems: SettingsNavItem[] = [
  { label: "Profile", active: true },
  { label: "Accessibility" },
  { label: "Navigation" },
  { label: "Notifications" },
  { label: "AI Models" },
  { label: "API Keys" },
  { label: "Integrations" },
  { label: "Security" },
  { label: "Theme" },
  { label: "Keyboard Shortcuts" },
  { label: "Connected Devices" },
];

export const settingsSections: SettingsSection[] = [
  {
    title: "Profile",
    fields: [
      { label: "Name", description: "Displayed on your reports", control: "input", value: "Rubai" },
      {
        label: "Email",
        description: "Used for report delivery",
        control: "input",
        value: "rubai@bracu.ac.bd",
      },
      {
        label: "Home location",
        description: "Used to prioritize nearby alerts",
        control: "input",
        value: "Dhaka, Bangladesh",
      },
    ],
  },
  {
    title: "Accessibility Preferences",
    fields: [
      {
        label: "Mobility device",
        description: "Tunes detection thresholds for you",
        control: "select",
        options: ["Wheelchair", "Cane", "Walker", "None"],
      },
      {
        label: "Avoid stairs",
        description: "Route planner will exclude stair-only paths",
        control: "switch",
        enabled: true,
      },
      {
        label: "Prioritize well-lit routes",
        description: "Adds a small detour to stay on lit paths after dark",
        control: "switch",
        enabled: true,
      },
    ],
  },
  {
    title: "Navigation Preferences",
    fields: [
      {
        label: "Voice guidance",
        description: "Spoken turn-by-turn during live analysis",
        control: "switch",
        enabled: true,
      },
      {
        label: "Units",
        description: "Distance and measurements",
        control: "select",
        options: ["Metric", "Imperial"],
      },
    ],
  },
  {
    title: "Notifications",
    fields: [
      {
        label: "Nearby hazard alerts",
        description: "Push notification within 500m of saved locations",
        control: "switch",
        enabled: true,
      },
      {
        label: "Weekly summary email",
        description: "Sent every Monday morning",
        control: "switch",
        enabled: false,
      },
    ],
  },
  {
    title: "AI Models",
    fields: [
      {
        label: "Vision model",
        description: "Default model for visual inference",
        control: "select",
        options: [
          "PathSense Vision v2 (Default)",
          "PathSense Vision v1 (Legacy)",
          "GPT-4o (External)",
        ],
      },
      {
        label: "Confidence threshold",
        description: "Minimum confidence for automated decisions",
        control: "input",
        value: "85%",
      },
    ],
  },
  {
    title: "API Keys",
    fields: [
      {
        label: "Production key",
        description: "Used by trusted server-side services",
        control: "input",
        value: "••••••••••••PS_live",
      },
      {
        label: "Rotate monthly",
        description: "Remind admins to rotate active keys",
        control: "switch",
        enabled: true,
      },
    ],
  },
  {
    title: "Integrations",
    fields: [
      {
        label: "Community sync",
        description: "Synchronize verified reports",
        control: "switch",
        enabled: true,
      },
      {
        label: "Maps provider",
        description: "Prepared for future Mapbox integration",
        control: "select",
        options: ["Mock provider", "Mapbox"],
      },
    ],
  },
  {
    title: "Security",
    fields: [
      {
        label: "Two-factor authentication",
        description: "Require 2FA for workspace admins",
        control: "switch",
        enabled: true,
      },
      {
        label: "Session timeout",
        description: "Idle logout window",
        control: "select",
        options: ["30 minutes", "1 hour", "4 hours"],
      },
    ],
  },
  {
    title: "Theme",
    fields: [
      {
        label: "Appearance",
        description: "Match system, or set manually",
        control: "tabs",
        options: ["Light", "Dark", "System"],
      },
    ],
  },
  {
    title: "Keyboard Shortcuts",
    fields: [
      {
        label: "Command palette",
        description: "Open global search and navigation",
        control: "input",
        value: "Ctrl K",
      },
      {
        label: "Quick scan",
        description: "Start a new scan from anywhere",
        control: "input",
        value: "Ctrl Shift S",
      },
    ],
  },
  {
    title: "Connected Devices",
    fields: [
      {
        label: "Front lens",
        description: "Primary live-analysis camera",
        control: "switch",
        enabled: true,
      },
      {
        label: "Depth sensor",
        description: "Used for geometry extraction",
        control: "switch",
        enabled: true,
      },
    ],
  },
];

export const apiStatus = [
  { label: "Vision model", value: "142ms avg response" },
  { label: "Maps & routing", value: "98ms avg response" },
  { label: "Community sync", value: "Last synced 2 min ago" },
];

import type { LucideIcon } from "lucide-react";
import {
  Bell,
  BrainCircuit,
  Cpu,
  ExternalLink,
  FileText,
  GitPullRequest,
  HelpCircle,
  Hexagon,
  LayoutDashboard,
  Map,
  Plus,
  Scan,
  Settings,
  User,
} from "lucide-react";

export type ShellNavItem = {
  title: string;
  href: string;
  icon: LucideIcon;
  badge?: string;
  external?: boolean;
};

export type ShellNavGroup = {
  title?: string;
  items: ShellNavItem[];
  alignBottom?: boolean;
};

export const shellNavGroups: ShellNavGroup[] = [
  {
    title: "Platform",
    items: [
      {
        title: "Dashboard",
        href: "/dashboard",
        icon: LayoutDashboard,
      },
      {
        title: "Live Camera",
        href: "/live-camera",
        icon: Scan,
        badge: "LIVE",
      },
      {
        title: "AI Workspace",
        href: "/ai-workspace",
        icon: Cpu,
      },
      {
        title: "Ask PathSense",
        href: "/ask-pathsense",
        icon: BrainCircuit,
      },
      {
        title: "Route Planner",
        href: "/route-planner",
        icon: Map,
      },
    ],
  },
  {
    title: "Analysis",
    items: [
      {
        title: "Reports",
        href: "/reports",
        icon: FileText,
      },
      {
        title: "Community",
        href: "/community",
        icon: GitPullRequest,
        badge: "14",
      },
    ],
  },
  {
    alignBottom: true,
    items: [
      {
        title: "Settings",
        href: "/settings",
        icon: Settings,
      },
      {
        title: "Documentation",
        href: "/documentation",
        icon: HelpCircle,
        external: true,
      },
    ],
  },
];

export const commandPaletteItems = [
  {
    title: "Jump to Live Camera",
    href: "/live-camera",
    icon: Scan,
  },
  {
    title: "Ask PathSense",
    href: "/ask-pathsense",
    icon: BrainCircuit,
  },
  {
    title: "Plan Route: Downtown",
    href: "/route-planner",
    icon: Map,
  },
  {
    title: "Export Latest Compliance Report",
    href: "/reports",
    icon: FileText,
  },
  {
    title: "Manage API Keys",
    href: "/settings",
    icon: Settings,
  },
] satisfies ShellNavItem[];

export const shellIcons = {
  Bell,
  ExternalLink,
  Hexagon,
  Plus,
  User,
};

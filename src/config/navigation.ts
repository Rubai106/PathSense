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
      },
    ],
  },
];

export const commandPaletteItems = [
  { title: "Go to Dashboard", href: "/dashboard", icon: LayoutDashboard },
  { title: "Start Live Camera", href: "/live-camera", icon: Scan },
  { title: "Open AI Workspace", href: "/ai-workspace", icon: Cpu },
  { title: "Ask PathSense", href: "/ask-pathsense", icon: BrainCircuit },
  { title: "Plan a Route", href: "/route-planner", icon: Map },
  { title: "View Reports", href: "/reports", icon: FileText },
  { title: "Report a Hazard", href: "/reports#new-report", icon: Plus },
  { title: "Community Reports", href: "/community", icon: GitPullRequest },
  { title: "Open Settings", href: "/settings", icon: Settings },
  { title: "Read Documentation", href: "/documentation", icon: HelpCircle },
] satisfies ShellNavItem[];

export const shellIcons = {
  Bell,
  ExternalLink,
  Hexagon,
  Plus,
  User,
};

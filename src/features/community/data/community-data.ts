export interface CommunityReport {
  id: string;
  title: string;
  author: string;
  initials: string;
  location: string;
  timeAgo: string;
  severity: "success" | "warning" | "error" | "neutral";
  severityLabel: string;
  description: string;
  confirmations: string;
  aiSummary: string;
  votes: number;
  comments: number;
  attachment?: string;
}

export const communityReports: CommunityReport[] = [
  {
    id: "#4902",
    title: "Broken elevator",
    author: "Maruf H.",
    initials: "MH",
    location: "Gulshan Metro Station",
    timeAgo: "2h ago",
    severity: "error",
    severityLabel: "High severity",
    description:
      "The station elevator has been out of service since this morning. Only stair access to the platform right now.",
    confirmations: "3 confirmations",
    aiSummary: "AI summary: matches 2 prior reports this week",
    votes: 24,
    comments: 6,
    attachment: "1 image",
  },
  {
    id: "#4898",
    title: "New ramp installed",
    author: "Shreya A.",
    initials: "SA",
    location: "City Library",
    timeAgo: "6h ago",
    severity: "success",
    severityLabel: "Verified",
    description:
      "The side entrance now has a proper ramp with handrails. Much easier than the old steps.",
    confirmations: "5 confirmations",
    aiSummary: "AI summary: score updated +12 pts",
    votes: 18,
    comments: 3,
  },
  {
    id: "#4871",
    title: "Uneven pavement",
    author: "Tanvir R.",
    initials: "TR",
    location: "Dhanmondi Lake Path",
    timeAgo: "1d ago",
    severity: "warning",
    severityLabel: "Pending review",
    description: "Cracked tiles along the east path near the second bridge, tricky for wheels.",
    confirmations: "1 confirmation",
    aiSummary: "AI summary: awaiting second verification",
    votes: 12,
    comments: 2,
  },
];

export const verificationStats = [
  { label: "Verified", value: "68%", tone: "var(--success)" },
  { label: "Pending", value: "24%", tone: "var(--warning)" },
  { label: "Disputed", value: "8%", tone: "var(--error)" },
];

export const categories = ["All", "Verified", "Pending", "High severity"];

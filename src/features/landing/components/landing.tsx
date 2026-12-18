import Link from "next/link";
import {
  ArrowRight,
  BrainCircuit,
  Camera,
  FileText,
  GitPullRequest,
  Hexagon,
  Map,
  Scan,
} from "lucide-react";

const navLinks = [
  { label: "Dashboard", href: "/dashboard" },
  { label: "Route Planner", href: "/route-planner" },
  { label: "Community", href: "/community" },
  { label: "Documentation", href: "/documentation" },
];

const entryCards = [
  {
    label: "Analyze a place",
    detail: "Photo → accessibility score",
    href: "/ask-pathsense",
    icon: Scan,
    color: "#15803D",
    bg: "#DCFCE7",
  },
  {
    label: "Live camera",
    detail: "Capture a frame, get an assessment",
    href: "/live-camera",
    icon: Camera,
    color: "#B45309",
    bg: "#FEF3C7",
  },
  {
    label: "Plan a route",
    detail: "Real routes, hazards from reports",
    href: "/route-planner",
    icon: Map,
    color: "#2563EB",
    bg: "#EFF4FF",
  },
  {
    label: "Report a hazard",
    detail: "Help the next person through",
    href: "/reports#new-report",
    icon: GitPullRequest,
    color: "#6D28D9",
    bg: "#EDE9FE",
  },
];

const features = [
  {
    title: "Photo-based accessibility analysis",
    description:
      "Upload or capture a photo of an entrance, ramp, or crossing. The backend AI returns a score, hazards, positive features, and a recommendation for your mobility profile — or an honest error when AI is not configured.",
    icon: Scan,
  },
  {
    title: "Routes scored against real reports",
    description:
      "Route planning uses a real routing engine and matches community-reported hazards near each route, so a broken elevator or blocked pavement shows up before you travel.",
    icon: Map,
  },
  {
    title: "Community hazard reporting",
    description:
      "File, upvote, and verify hazard reports with coordinates. Reports feed the dashboard, community view, and route scoring — nothing is filled in with sample data.",
    icon: FileText,
  },
  {
    title: "Inspectable AI reasoning",
    description:
      "The AI workspace shows the reasoning the model actually returned alongside detected objects and hazards, and exports the full result as JSON.",
    icon: BrainCircuit,
  },
];

export function Landing() {
  return (
    <main className="landing-page">
      <nav className="landing-nav">
        <div style={{ display: "flex", alignItems: "center", gap: 9 }}>
          <div
            style={{
              display: "flex",
              width: 26,
              height: 26,
              alignItems: "center",
              justifyContent: "center",
              borderRadius: 7,
              background: "#2563EB",
            }}
          >
            <Hexagon size={15} color="white" strokeWidth={2.4} />
          </div>
          <span style={{ fontSize: 15, fontWeight: 700, letterSpacing: "-0.01em" }}>PathSense</span>
        </div>
        <div className="landing-links">
          {navLinks.map((link) => (
            <Link href={link.href} key={link.href}>
              {link.label}
            </Link>
          ))}
        </div>
        <div style={{ display: "flex", gap: 10 }}>
          <Link className="landing-btn landing-btn-ghost" href="/documentation">
            How it works
          </Link>
          <Link className="landing-btn landing-btn-primary" href="/dashboard">
            Open app
          </Link>
        </div>
      </nav>

      <section className="landing-hero">
        <span className="landing-eyebrow">
          <Scan size={12} />
          Accessibility routing and community hazard reporting
        </span>
        <h1>
          Understand spaces.
          <br />
          <span>Navigate confidently.</span>
        </h1>
        <p>
          PathSense assesses entrances, ramps, and paths from a photo, plans routes scored against
          community-reported hazards, and lets people report barriers so the next person knows
          before they go.
        </p>
        <div className="landing-hero-actions">
          <Link className="landing-btn landing-btn-primary" href="/dashboard" style={{ gap: 8 }}>
            Open dashboard
            <ArrowRight size={16} />
          </Link>
          <Link className="landing-btn landing-btn-secondary" href="/live-camera">
            Try live camera
          </Link>
        </div>
      </section>

      <div className="landing-browser-frame">
        <div className="landing-browser-top">
          <span className="landing-browser-dot" />
          <span className="landing-browser-dot" />
          <span className="landing-browser-dot" />
        </div>
        <div style={{ padding: 22, background: "#F8FAFC" }}>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 16 }}>
            {entryCards.map((card) => {
              const Icon = card.icon;
              return (
                <Link
                  className="landing-feature-card"
                  href={card.href}
                  key={card.label}
                  style={{ padding: "16px 18px", textDecoration: "none", color: "inherit" }}
                >
                  <div
                    style={{
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "space-between",
                      marginBottom: 10,
                    }}
                  >
                    <span style={{ color: "#6B7280", fontSize: 12, fontWeight: 600 }}>
                      {card.label}
                    </span>
                    <div
                      className="landing-feature-icon"
                      style={{ marginBottom: 0, background: card.bg }}
                    >
                      <Icon size={16} color={card.color} />
                    </div>
                  </div>
                  <div style={{ color: "#6B7280", fontSize: 11.5, fontWeight: 600 }}>
                    {card.detail}
                  </div>
                </Link>
              );
            })}
          </div>
        </div>
      </div>

      <section className="landing-section">
        <div className="landing-section-head">
          <div className="landing-kicker">How it works</div>
          <h2>From a photo and a report to a route you can take</h2>
          <p>
            Capture or upload a place, get an honest assessment, and plan around hazards the
            community has actually reported.
          </p>
        </div>
        <div className="landing-grid-3">
          {features.map((feature) => {
            const Icon = feature.icon;
            return (
              <div className="landing-feature-card" key={feature.title}>
                <div className="landing-feature-icon">
                  <Icon size={18} />
                </div>
                <h4>{feature.title}</h4>
                <p>{feature.description}</p>
              </div>
            );
          })}
        </div>
      </section>
    </main>
  );
}

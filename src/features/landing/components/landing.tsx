import Link from "next/link";
import { ArrowRight, Hexagon, Zap } from "lucide-react";

import { landingFeatures, landingStats, navLinks } from "@/features/landing/data/landing-data";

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
            <span key={link}>{link}</span>
          ))}
        </div>
        <div style={{ display: "flex", gap: 10 }}>
          <Link className="landing-btn landing-btn-ghost" href="/dashboard">
            Sign in
          </Link>
          <Link className="landing-btn landing-btn-primary" href="/dashboard">
            Get started
          </Link>
        </div>
      </nav>

      <section className="landing-hero">
        <span className="landing-eyebrow">
          <Zap size={12} />
          Now analyzing 40,000+ locations
        </span>
        <h1>
          Understand spaces.
          <br />
          <span>Navigate confidently.</span>
        </h1>
        <p>
          PathSense uses computer vision and multimodal AI to read the physical world - ramps,
          stairs, obstacles, hazards - so every route is one you can actually take.
        </p>
        <div className="landing-hero-actions">
          <Link className="landing-btn landing-btn-primary" href="/dashboard" style={{ gap: 8 }}>
            Open dashboard
            <ArrowRight size={16} />
          </Link>
          <Link className="landing-btn landing-btn-secondary" href="/live-camera">
            See live analysis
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
            {landingStats.map((stat) => {
              const Icon = stat.icon;
              return (
                <div
                  className="landing-feature-card"
                  key={stat.label}
                  style={{ padding: "16px 18px" }}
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
                      {stat.label}
                    </span>
                    <div
                      className="landing-feature-icon"
                      style={{ marginBottom: 0, background: stat.bg }}
                    >
                      <Icon size={16} color={stat.color} />
                    </div>
                  </div>
                  <div style={{ fontSize: 24, fontWeight: 800, letterSpacing: "-0.02em" }}>
                    {stat.value}
                  </div>
                  <div
                    style={{
                      color: stat.detail.startsWith("↑") ? "#22C55E" : "#6B7280",
                      fontSize: 11.5,
                      fontWeight: 600,
                      marginTop: 8,
                    }}
                  >
                    {stat.detail}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      <section className="landing-section">
        <div className="landing-section-head">
          <div className="landing-kicker">How it works</div>
          <h2>Spatial intelligence, from camera to decision</h2>
          <p>
            Every analysis moves through the same pipeline - capture, detect, reason, and recommend
            - regardless of the building, city, or use case.
          </p>
        </div>
        <div className="landing-grid-3">
          {landingFeatures.map((feature) => {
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

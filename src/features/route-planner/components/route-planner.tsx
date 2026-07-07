import { ArrowRight, Check } from "lucide-react";

import { DashboardCard } from "@/features/dashboard/components/dashboard-card";
import {
  routeComparisons,
  routeLayers,
  routeProfiles,
  routeStats,
  routeSteps,
} from "@/features/route-planner/data/route-planner-data";

function RoutePlannerHeader() {
  return (
    <div style={{ display: "flex", alignItems: "flex-end", justifyContent: "space-between" }}>
      <div>
        <h1>Route Planner GIS</h1>
        <p className="pathsense-text-muted">
          Multi-layer geospatial mapping, accessibility routing, and environmental profiling.
        </p>
      </div>
      <div className="pathsense-toolbar-actions">
        <input
          className="pathsense-input"
          placeholder="Start: Current Location"
          style={{ width: 200 }}
        />
        <ArrowRight size={16} />
        <input className="pathsense-input" placeholder="End: City Library" style={{ width: 200 }} />
        <button className="pathsense-btn pathsense-btn-primary" type="button">
          Generate Route
        </button>
      </div>
    </div>
  );
}

function LayerPanel() {
  return (
    <DashboardCard style={{ width: 260, overflowY: "auto", padding: 16 }}>
      <h3>Map Layers</h3>
      <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
        {routeLayers.map((layer) => (
          <label
            key={layer.label}
            style={{
              display: "flex",
              alignItems: "center",
              gap: 8,
              cursor: "pointer",
              fontSize: 13,
              fontWeight: 500,
            }}
          >
            <input
              checked={layer.enabled}
              readOnly
              style={{ width: 16, height: 16 }}
              type="checkbox"
            />
            {layer.label}
          </label>
        ))}
        <div style={{ height: 1, margin: "8px 0", background: "var(--border-color)" }} />
        <h3>Profiles</h3>
        {routeProfiles.map((profile) => (
          <label
            key={profile.label}
            style={{
              display: "flex",
              alignItems: "center",
              gap: 8,
              cursor: "pointer",
              fontSize: 13,
              fontWeight: 500,
            }}
          >
            <input
              checked={profile.selected}
              name="profile"
              readOnly
              style={{ width: 16, height: 16 }}
              type="radio"
            />
            {profile.label}
          </label>
        ))}
        <div style={{ height: 1, margin: "8px 0", background: "var(--border-color)" }} />
        <h3>Route Score</h3>
        <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
          <div className="pathsense-score-ring" style={{ width: 72, height: 72 }}>
            <svg height="72" viewBox="0 0 72 72" width="72">
              <circle cx="36" cy="36" fill="none" r="29" stroke="#E5E7EB" strokeWidth="8" />
              <circle
                cx="36"
                cy="36"
                fill="none"
                r="29"
                stroke="var(--success)"
                strokeDasharray="182"
                strokeDashoffset="20"
                strokeLinecap="round"
                strokeWidth="8"
              />
            </svg>
            <div className="pathsense-score-ring-value">
              <span style={{ fontSize: 18 }}>89</span>
            </div>
          </div>
          <div>
            <p className="pathsense-font-semibold pathsense-text-sm">Via Road 11 crossing</p>
            <p className="pathsense-text-xs pathsense-text-muted">18 min, fully step-free</p>
          </div>
        </div>
      </div>
    </DashboardCard>
  );
}

function MapContainer() {
  return (
    <div style={{ display: "flex", flex: 1, flexDirection: "column", gap: "var(--sp-2)" }}>
      <DashboardCard
        style={{
          position: "relative",
          flex: 1,
          overflow: "hidden",
          padding: 0,
          background: "#e0e7ff",
          backgroundImage:
            "repeating-linear-gradient(45deg, #cbd5e1 25%, transparent 25%, transparent 75%, #cbd5e1 75%, #cbd5e1), repeating-linear-gradient(45deg, #cbd5e1 25%, transparent 25%, transparent 75%, #cbd5e1 75%, #cbd5e1)",
          backgroundPosition: "0 0, 10px 10px",
          backgroundSize: "20px 20px",
        }}
      >
        <svg
          preserveAspectRatio="none"
          style={{ position: "absolute", inset: "8% 10%", zIndex: 1, width: "80%", height: "72%" }}
          viewBox="0 0 300 220"
        >
          <path
            d="M20 190 Q 90 190 120 130 T 240 30"
            fill="none"
            stroke="var(--pathsense-primary)"
            strokeDasharray="1 16"
            strokeLinecap="round"
            strokeWidth="8"
          />
          <path
            d="M20 190 Q 78 174 110 130 T 218 42"
            fill="none"
            stroke="var(--success)"
            strokeLinecap="round"
            strokeWidth="4"
          />
        </svg>
        <div
          className="pathsense-map-pin pathsense-map-pin-start"
          style={{ left: "10%", bottom: "12%" }}
        />
        <div
          className="pathsense-map-pin pathsense-map-pin-end"
          style={{ right: "18%", top: "16%" }}
        />
        <div className="pathsense-map-hazard" style={{ left: "43%", top: "47%" }} />
        <div className="pathsense-map-hazard" style={{ right: "28%", top: "32%" }} />
        <div
          style={{
            position: "absolute",
            top: 16,
            left: 16,
            zIndex: 4,
            width: 230,
            padding: 12,
            border: "2px solid var(--border-color)",
            borderRadius: 6,
            background: "var(--surface)",
            boxShadow: "var(--shadow)",
          }}
        >
          <h3 style={{ marginBottom: 8 }}>AI Route Recommendation</h3>
          <p className="pathsense-text-sm">
            Avoids construction and both reported hazards. Adds 4 minutes over shortest path.
          </p>
          <button
            className="pathsense-btn pathsense-btn-primary pathsense-btn-sm"
            style={{ marginTop: 12, width: "100%" }}
            type="button"
          >
            Start Navigation
          </button>
        </div>
      </DashboardCard>
      <DashboardCard style={{ height: 120, padding: 12 }}>
        <h3 style={{ marginBottom: 8 }}>Elevation &amp; Friction Profile</h3>
        <div
          style={{
            position: "relative",
            width: "100%",
            height: 60,
            border: "1px dashed var(--border-color)",
            background: "var(--bg-app)",
          }}
        >
          <svg height="100%" preserveAspectRatio="none" width="100%">
            <polyline
              fill="none"
              points="0,50 100,40 200,45 300,10 400,15 500,50 600,50"
              stroke="var(--pathsense-primary)"
              strokeWidth="2"
            />
          </svg>
        </div>
      </DashboardCard>
    </div>
  );
}

function RouteInfoPanel() {
  return (
    <DashboardCard style={{ width: 310, overflowY: "auto", padding: 16 }}>
      <h3>Turn-by-turn</h3>
      {routeSteps.map((step, index) => (
        <div className="pathsense-route-step" key={step.title}>
          <div className={`pathsense-step-marker ${step.done ? "pathsense-step-marker-done" : ""}`}>
            {step.done ? <Check size={11} /> : index + 1}
          </div>
          <div>
            <p className="pathsense-font-semibold pathsense-text-sm">{step.title}</p>
            <p className="pathsense-text-xs pathsense-text-muted">{step.detail}</p>
          </div>
        </div>
      ))}
      <div style={{ marginTop: 18 }}>
        <h3>Route Statistics</h3>
        {routeStats.map((stat) => (
          <div className="pathsense-meta-row" key={stat.label}>
            <span className="pathsense-meta-key">{stat.label}</span>
            <span className="pathsense-meta-val">{stat.value}</span>
          </div>
        ))}
      </div>
      <div style={{ display: "flex", flexDirection: "column", gap: 8, marginTop: 16 }}>
        {routeComparisons.map((route) => (
          <div
            key={route.title}
            style={{
              padding: 10,
              border: "2px solid var(--border-color)",
              borderRadius: 6,
              background: "var(--bg-app)",
            }}
          >
            <div style={{ display: "flex", justifyContent: "space-between" }}>
              <p className="pathsense-font-semibold pathsense-text-sm">{route.title}</p>
              <span className="pathsense-font-mono pathsense-text-xs">{route.score}</span>
            </div>
            <p className="pathsense-text-xs pathsense-text-muted">{route.detail}</p>
          </div>
        ))}
      </div>
    </DashboardCard>
  );
}

export function RoutePlanner() {
  return (
    <section style={{ display: "flex", flexDirection: "column", gap: "var(--sp-3)" }}>
      <RoutePlannerHeader />
      <div style={{ display: "flex", gap: "var(--sp-3)", height: "calc(100vh - 160px)" }}>
        <LayerPanel />
        <MapContainer />
        <RouteInfoPanel />
      </div>
    </section>
  );
}

import Link from "next/link";

import { DashboardCard } from "@/features/dashboard/components/dashboard-card";
import { env } from "@/lib/env";

const FEATURES: Array<{ title: string; href: string; body: string }> = [
  {
    title: "Dashboard",
    href: "/dashboard",
    body: "Live counts from GET /dashboard (reports, pending review, routes planned, average accessibility score, hazard types, recent activity) plus backend health from GET /health. A fresh workspace shows empty states, not sample numbers.",
  },
  {
    title: "Live Camera",
    href: "/live-camera",
    body: "Real camera preview via getUserMedia. Capture a frame (or upload a photo) and it is sent to POST /analyze. Analysis is per captured frame — there is no continuous detection, and no detections are shown before a real analysis runs.",
  },
  {
    title: "AI Workspace",
    href: "/ai-workspace",
    body: "Upload a photo, optionally give focus areas, and inspect the score, hazards, positive features, detected objects, and the reasoning the model actually returned. Export the result as JSON or copy the trace.",
  },
  {
    title: "Ask PathSense",
    href: "/ask-pathsense",
    body: "The same image analysis with a question/focus field. It answers from a photo for your mobility profile; it is not a text-only chatbot.",
  },
  {
    title: "Route Planner",
    href: "/route-planner",
    body: "Enter origin/destination coordinates (or use your location for the origin). The backend plans routes with OSRM and matches community-reported hazards near each route. Without a Mapbox token the page falls back to a labelled list-only view with the same real routes, steps, and hazards. Address search is not available yet.",
  },
  {
    title: "Reports",
    href: "/reports",
    body: "File a hazard report (type, severity, description, coordinates or your location), browse and filter reports by status, upvote, update status, and export the list as JSON.",
  },
  {
    title: "Community",
    href: "/community",
    body: "Aggregates from GET /community (members, active/verified reports, top contributors, recent activity) plus the real report feed with search, category filters, and upvotes. Verification percentages are computed from the actual reports.",
  },
  {
    title: "Settings",
    href: "/settings",
    body: "Mobility, routing, notification, and appearance preferences loaded from GET /settings and saved with PUT /settings. If the backend is unreachable, settings fall back to this device's localStorage and are labelled as device-only.",
  },
];

const ENDPOINTS: Array<[string, string, string]> = [
  ["GET", "/health", "Backend status, service, version, environment"],
  ["GET", "/version", "Backend name, version, environment"],
  ["GET", "/dashboard", "Report/route totals, average score, hazard distribution, recent activity"],
  ["POST", "/analyze", "Multipart image + mobility_type + optional focus_areas → accessibility analysis. Returns an honest error when no AI key is configured."],
  ["POST", "/route/plan", "{ origin: [lng, lat], destination: [lng, lat], mobility_type, avoid_hazards } → OSRM routes with steps and hazards from reports"],
  ["GET", "/reports", "List community reports"],
  ["POST", "/report", "Create a report { location: {lat, lng}, hazard_type, description, severity, images }"],
  ["POST", "/reports/{id}/upvote", "Upvote a report"],
  ["PATCH", "/reports/{id}/status", "Update a report's status { status }"],
  ["GET", "/community", "Member/report aggregates, top contributors, recent activity"],
  ["GET", "/settings", "Current user settings"],
  ["PUT", "/settings", "Update settings (mobility, radius, hazards, notifications, language, theme, custom preferences)"],
  ["GET", "/history", "Activity history"],
];

export function Documentation() {
  return (
    <section style={{ display: "flex", flexDirection: "column", gap: "var(--sp-3)" }}>
      <div>
        <h1>Documentation</h1>
        <p className="pathsense-text-muted">
          What each PathSense feature does, the backend API it talks to, and how to run the stack.
          The frontend is configured to call{" "}
          <code className="pathsense-font-mono">{env.NEXT_PUBLIC_API_URL}</code>.
        </p>
      </div>

      <DashboardCard>
        <h2>Features</h2>
        <div style={{ display: "flex", flexDirection: "column", gap: 16, marginTop: 8 }}>
          {FEATURES.map((feature) => (
            <div key={feature.href}>
              <h3 style={{ marginBottom: 4 }}>
                <Link href={feature.href}>{feature.title}</Link>
              </h3>
              <p className="pathsense-text-sm pathsense-text-muted">{feature.body}</p>
            </div>
          ))}
        </div>
      </DashboardCard>

      <DashboardCard>
        <h2>Backend API</h2>
        <p className="pathsense-text-sm pathsense-text-muted" style={{ marginBottom: 12 }}>
          FastAPI backend; interactive OpenAPI docs are served by the backend at{" "}
          <code className="pathsense-font-mono">/api/docs</code> on the API origin. Coordinates in
          route planning are <code className="pathsense-font-mono">[lng, lat]</code>; report
          locations are <code className="pathsense-font-mono">{"{ lat, lng }"}</code>.
        </p>
        <table className="pathsense-data-table">
          <thead>
            <tr>
              <th>Method</th>
              <th>Path</th>
              <th>What it does</th>
            </tr>
          </thead>
          <tbody>
            {ENDPOINTS.map(([method, path, body]) => (
              <tr key={`${method}-${path}`}>
                <td className="pathsense-font-mono pathsense-text-xs">{method}</td>
                <td className="pathsense-font-mono pathsense-text-xs">{path}</td>
                <td className="pathsense-text-sm">{body}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </DashboardCard>

      <DashboardCard>
        <h2>Run locally</h2>
        <div className="pathsense-text-sm" style={{ display: "flex", flexDirection: "column", gap: 10 }}>
          <p>
            <strong>Frontend:</strong> <code className="pathsense-font-mono">npm install</code>,
            copy <code className="pathsense-font-mono">.env.example</code> to{" "}
            <code className="pathsense-font-mono">.env.local</code>, then{" "}
            <code className="pathsense-font-mono">npm run dev</code> and open{" "}
            <code className="pathsense-font-mono">http://localhost:3000</code>.
          </p>
          <p>
            <strong>Backend:</strong> in <code className="pathsense-font-mono">backend/</code>,
            create a virtualenv,{" "}
            <code className="pathsense-font-mono">pip install -r requirements.txt</code>, then{" "}
            <code className="pathsense-font-mono">
              uvicorn app.main:app --reload --port 8000
            </code>
            . A Dockerfile is included for container deploys.
          </p>
          <p>
            <strong>Environment:</strong>{" "}
            <code className="pathsense-font-mono">NEXT_PUBLIC_API_URL</code> (backend origin, e.g.{" "}
            <code className="pathsense-font-mono">http://localhost:8000</code>),{" "}
            <code className="pathsense-font-mono">NEXT_PUBLIC_APP_URL</code>, and optionally{" "}
            <code className="pathsense-font-mono">NEXT_PUBLIC_MAPBOX_ACCESS_TOKEN</code> (public
            Mapbox token; without it the route planner uses its list-only fallback).
          </p>
          <p>
            <strong>Checks:</strong>{" "}
            <code className="pathsense-font-mono">npm run typecheck</code>,{" "}
            <code className="pathsense-font-mono">npm run lint</code>,{" "}
            <code className="pathsense-font-mono">npm run build</code>.
          </p>
        </div>
      </DashboardCard>

      <DashboardCard>
        <h2>Honest limitations</h2>
        <ul className="pathsense-text-sm" style={{ paddingLeft: 18, display: "flex", flexDirection: "column", gap: 8 }}>
          <li>
            Image analysis needs an AI provider key configured on the backend. Without one,{" "}
            <code className="pathsense-font-mono">POST /analyze</code> returns an error and the UI
            says so — it never invents detections, scores, or reasoning.
          </li>
          <li>
            Route hazards come only from community reports near the route. No reports nearby means
            “unknown”, not “confirmed accessible”. Do not rely on PathSense for safety-critical
            navigation decisions.
          </li>
          <li>
            The route planner takes coordinates, not addresses; there is no geocoding or live
            traffic/construction layer.
          </li>
          <li>
            The map needs a Mapbox public token. Without one, routes still work in list form.
          </li>
          <li>
            There are no user accounts in the UI yet; settings and reports use the backend&apos;s
            default user, and device-only settings are labelled when the backend is unreachable.
          </li>
        </ul>
      </DashboardCard>
    </section>
  );
}

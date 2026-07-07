"use client";

import { Check, Download, Share2 } from "lucide-react";

import { DashboardBadge } from "@/features/dashboard/components/dashboard-badge";
import { DashboardCard } from "@/features/dashboard/components/dashboard-card";
import {
  report,
  reportEvidence,
  reportStats,
  reportTimeline,
} from "@/features/reports/data/reports-data";
import { useReports } from "@/hooks/use-api";

function ScoreRing() {
  return (
    <div style={{ display: "flex", flexDirection: "column", alignItems: "center" }}>
      <div className="pathsense-score-ring">
        <svg height="120" viewBox="0 0 120 120" width="120">
          <circle cx="60" cy="60" fill="none" r="52" stroke="#E5E7EB" strokeWidth="10" />
          <circle
            cx="60"
            cy="60"
            fill="none"
            r="52"
            stroke="var(--success)"
            strokeDasharray="327"
            strokeDashoffset="26"
            strokeLinecap="round"
            strokeWidth="10"
          />
        </svg>
        <div className="pathsense-score-ring-value">
          <span>{report.score}</span>
          <span>Score</span>
        </div>
      </div>
      <p className="pathsense-text-xs pathsense-text-muted" style={{ marginTop: 8 }}>
        {report.confidence}
      </p>
    </div>
  );
}

export function Reports() {
  const { data, isLoading, error } = useReports();

  if (isLoading) {
    return (
      <section style={{ display: "flex", flexDirection: "column", gap: "var(--sp-3)" }}>
        <div style={{ display: "flex", alignItems: "flex-end", justifyContent: "space-between" }}>
          <div>
            <h1>Enterprise Reports</h1>
            <p className="pathsense-text-muted">
              Generate compliance documentation, risk analysis, and route recommendations.
            </p>
          </div>
          <div style={{ display: "flex", gap: 8 }}>
            <button className="pathsense-btn pathsense-btn-primary" type="button">
              <Download size={16} />
              Download PDF
            </button>
            <button className="pathsense-btn" type="button">
              <Share2 size={16} />
              Share Report
            </button>
          </div>
        </div>
        <DashboardCard>
          <div style={{ padding: "var(--sp-4)", textAlign: "center" }}>
            Loading reports...
          </div>
        </DashboardCard>
      </section>
    );
  }

  if (error) {
    return (
      <section style={{ display: "flex", flexDirection: "column", gap: "var(--sp-3)" }}>
        <div style={{ display: "flex", alignItems: "flex-end", justifyContent: "space-between" }}>
          <div>
            <h1>Enterprise Reports</h1>
            <p className="pathsense-text-muted">
              Generate compliance documentation, risk analysis, and route recommendations.
            </p>
          </div>
          <div style={{ display: "flex", gap: 8 }}>
            <button className="pathsense-btn pathsense-btn-primary" type="button">
              <Download size={16} />
              Download PDF
            </button>
            <button className="pathsense-btn" type="button">
              <Share2 size={16} />
              Share Report
            </button>
          </div>
        </div>
        <DashboardCard>
          <div style={{ padding: "var(--sp-4)", textAlign: "center", color: "var(--error)" }}>
            Error loading reports: {error.message}
          </div>
        </DashboardCard>
      </section>
    );
  }

  return (
    <section style={{ display: "flex", flexDirection: "column", gap: "var(--sp-3)" }}>
      <div style={{ display: "flex", alignItems: "flex-end", justifyContent: "space-between" }}>
        <div>
          <h1>Enterprise Reports</h1>
          <p className="pathsense-text-muted">
            Generate compliance documentation, risk analysis, and route recommendations.
          </p>
        </div>
        <div style={{ display: "flex", gap: 8 }}>
          <button className="pathsense-btn pathsense-btn-primary" type="button">
            <Download size={16} />
            Download PDF
          </button>
          <button className="pathsense-btn" type="button">
            <Share2 size={16} />
            Share Report
          </button>
        </div>
      </div>

      {data?.reports.map((reportItem) => (
        <DashboardCard key={reportItem.id}>
          <div
            style={{
              display: "flex",
              alignItems: "flex-start",
              justifyContent: "space-between",
              marginBottom: 20,
              paddingBottom: 18,
              borderBottom: "2px solid var(--border-color)",
            }}
          >
            <div>
              <h2 style={{ fontSize: 20 }}>{reportItem.hazard_type}</h2>
              <p className="pathsense-text-sm pathsense-text-muted">
                {reportItem.created_at}
              </p>
            </div>
            <DashboardBadge
              tone={
                reportItem.severity === "high"
                  ? "error"
                  : reportItem.severity === "medium"
                  ? "warning"
                  : "success"
              }
            >
              {reportItem.status}
            </DashboardBadge>
          </div>
          <p className="pathsense-text-sm">{reportItem.description}</p>
          <div style={{ marginTop: 12, display: "flex", gap: 8 }}>
            <DashboardBadge>Upvotes: {reportItem.upvotes}</DashboardBadge>
            {reportItem.verified && (
              <DashboardBadge tone="success">
                <Check size={14} />
                Verified
              </DashboardBadge>
            )}
          </div>
        </DashboardCard>
      ))}

      <DashboardCard>
        <div
          style={{
            display: "flex",
            alignItems: "flex-start",
            justifyContent: "space-between",
            marginBottom: 20,
            paddingBottom: 18,
            borderBottom: "2px solid var(--border-color)",
          }}
        >
          <div>
            <h2 style={{ fontSize: 20 }}>{report.title}</h2>
            <p className="pathsense-text-sm pathsense-text-muted">{report.metadata}</p>
          </div>
          <DashboardBadge tone="success">
            <Check size={14} />
            Accessible
          </DashboardBadge>
        </div>

        <div
          style={{
            display: "grid",
            gridTemplateColumns: "220px 1fr",
            gap: "var(--sp-4)",
            alignItems: "center",
          }}
        >
          <ScoreRing />
          <div>
            <h3>AI Summary</h3>
            <p className="pathsense-text-sm">{report.summary}</p>
            <div style={{ display: "flex", flexWrap: "wrap", gap: 8, marginTop: 12 }}>
              {report.tags.map((tag) => (
                <DashboardBadge key={tag}>{tag}</DashboardBadge>
              ))}
            </div>
          </div>
        </div>

        <div style={{ height: 2, margin: "24px 0", background: "var(--bg-app)" }} />

        <div className="pathsense-dashboard-grid">
          <div className="pathsense-col-4">
            <h3>Evidence</h3>
            {reportEvidence.map((item) => (
              <div className="pathsense-meta-row" key={item.title}>
                <span className="pathsense-meta-key">{item.title}</span>
                <span className="pathsense-meta-val">{item.confidence}</span>
              </div>
            ))}
          </div>
          <div className="pathsense-col-4">
            <h3>Timeline</h3>
            <div className="pathsense-timeline">
              {reportTimeline.map((item) => (
                <div
                  className="pathsense-timeline-item pathsense-timeline-item-done"
                  key={item.title}
                >
                  <p className="pathsense-font-semibold pathsense-text-sm">{item.title}</p>
                  <p className="pathsense-text-xs pathsense-text-muted">{item.detail}</p>
                </div>
              ))}
            </div>
          </div>
          <div className="pathsense-col-4">
            <h3>Charts</h3>
            {reportStats.map((stat) => (
              <div className="pathsense-meta-row" key={stat.label}>
                <span className="pathsense-meta-key">{stat.label}</span>
                <span className="pathsense-meta-val">{stat.value}</span>
              </div>
            ))}
          </div>
          {report.recommendations.map((recommendation) => (
            <DashboardCard
              className="pathsense-col-4"
              key={recommendation}
              style={{ background: "var(--bg-app)", boxShadow: "none" }}
            >
              <h3>Recommendation</h3>
              <p className="pathsense-text-sm pathsense-text-muted">{recommendation}</p>
            </DashboardCard>
          ))}
          <DashboardCard
            className="pathsense-col-4"
            style={{ background: "#E5E7EB", boxShadow: "none" }}
          >
            <h3>Images</h3>
            <div
              style={{
                display: "flex",
                minHeight: 90,
                alignItems: "center",
                justifyContent: "center",
                border: "2px dashed var(--border-color)",
                borderRadius: 4,
              }}
            >
              <span className="pathsense-text-xs pathsense-text-muted">Evidence frame set</span>
            </div>
          </DashboardCard>
        </div>
      </DashboardCard>
    </section>
  );
}

"use client";

import {
  ArrowUp,
  Check,
  CircleDot,
  Clock,
  Image as ImageIcon,
  MessageCircle,
  Plus,
  Search,
} from "lucide-react";

import { DashboardBadge } from "@/features/dashboard/components/dashboard-badge";
import { DashboardCard } from "@/features/dashboard/components/dashboard-card";
import {
  categories,
  communityReports,
  verificationStats,
} from "@/features/community/data/community-data";
import { useCommunity } from "@/hooks/use-api";

function CommunityHeader() {
  return (
    <div style={{ display: "flex", alignItems: "flex-end", justifyContent: "space-between" }}>
      <div>
        <h1>Community Intelligence</h1>
        <p className="pathsense-text-muted">
          Crowdsourced geospatial hazard reporting, AI summaries, and verification status.
        </p>
      </div>
      <button className="pathsense-btn pathsense-btn-primary" type="button">
        <Plus size={16} />
        New Report
      </button>
    </div>
  );
}

function CommunityToolbar() {
  return (
    <div
      style={{
        display: "flex",
        alignItems: "center",
        gap: 12,
        padding: 16,
        borderBottom: "2px solid var(--border-color)",
        background: "var(--bg-app)",
      }}
    >
      <div
        style={{
          display: "flex",
          flex: 1,
          alignItems: "center",
          gap: 8,
          padding: "8px 10px",
          border: "2px solid var(--border-color)",
          borderRadius: 4,
          background: "var(--surface)",
        }}
      >
        <Search size={16} style={{ color: "var(--text-muted)" }} />
        <input
          placeholder="Search reports..."
          style={{ flex: 1, border: "none", outline: "none", fontSize: 13 }}
          type="text"
        />
      </div>
      <div className="pathsense-tabs">
        {categories.map((category, index) => (
          <span
            className={`pathsense-tab-item ${index === 0 ? "pathsense-tab-item-active" : ""}`}
            key={category}
          >
            {category}
          </span>
        ))}
      </div>
    </div>
  );
}

function CommunityReportCard({ report }: { report: (typeof communityReports)[number] }) {
  return (
    <div className="pathsense-report-post">
      <div
        style={{
          display: "flex",
          alignItems: "flex-start",
          justifyContent: "space-between",
          gap: 16,
        }}
      >
        <div style={{ display: "flex", gap: 10 }}>
          <div className="pathsense-avatar">{report.initials}</div>
          <div>
            <p className="pathsense-font-semibold pathsense-text-sm">{report.title}</p>
            <p className="pathsense-text-xs pathsense-text-muted">
              {report.id} opened by {report.author} / {report.location} / {report.timeAgo}
            </p>
          </div>
        </div>
        <DashboardBadge tone={report.severity}>{report.severityLabel}</DashboardBadge>
      </div>
      <p className="pathsense-text-sm pathsense-text-muted" style={{ marginTop: 10 }}>
        {report.description}
      </p>
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          marginTop: 10,
        }}
      >
        <div style={{ display: "flex", gap: 8 }}>
          <DashboardBadge tone="warning">{report.confirmations}</DashboardBadge>
          {report.attachment ? (
            <DashboardBadge>
              <ImageIcon size={12} />
              {report.attachment}
            </DashboardBadge>
          ) : null}
        </div>
        <span className="pathsense-text-xs pathsense-text-muted">{report.aiSummary}</span>
      </div>
      <div style={{ display: "flex", gap: 8, marginTop: 10 }}>
        <button className="pathsense-btn pathsense-btn-sm" type="button">
          <ArrowUp size={14} />
          {report.votes}
        </button>
        <button className="pathsense-btn pathsense-btn-sm" type="button">
          <MessageCircle size={14} />
          {report.comments}
        </button>
      </div>
    </div>
  );
}

function VerificationPanel() {
  return (
    <DashboardCard className="pathsense-col-4">
      <h3>Verification Status</h3>
      {verificationStats.map((stat) => (
        <div key={stat.label} style={{ marginBottom: 14 }}>
          <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 6 }}>
            <span className="pathsense-text-sm">{stat.label}</span>
            <span className="pathsense-font-mono pathsense-text-sm pathsense-font-semibold">
              {stat.value}
            </span>
          </div>
          <div className="pathsense-progress-bar">
            <div
              className="pathsense-progress-fill"
              style={{ width: stat.value, background: stat.tone }}
            />
          </div>
        </div>
      ))}
      <div style={{ marginTop: 20, paddingTop: 16, borderTop: "2px solid var(--bg-app)" }}>
        <h3>Report Detail Drawer</h3>
        <p className="pathsense-text-sm pathsense-text-muted">
          Broken elevator report selected. Includes image attachment, six comments, and AI
          verification summary.
        </p>
      </div>
    </DashboardCard>
  );
}

export function Community() {
  const { data, isLoading, error } = useCommunity();

  if (isLoading) {
    return (
      <section style={{ display: "flex", flexDirection: "column", gap: "var(--sp-3)" }}>
        <CommunityHeader />
        <div className="pathsense-dashboard-grid">
          <DashboardCard className="pathsense-col-8" style={{ padding: 0 }}>
            <CommunityToolbar />
            <div style={{ padding: "var(--sp-4)", textAlign: "center" }}>
              Loading community data...
            </div>
          </DashboardCard>
          <VerificationPanel />
        </div>
      </section>
    );
  }

  if (error) {
    return (
      <section style={{ display: "flex", flexDirection: "column", gap: "var(--sp-3)" }}>
        <CommunityHeader />
        <div className="pathsense-dashboard-grid">
          <DashboardCard className="pathsense-col-8" style={{ padding: 0 }}>
            <CommunityToolbar />
            <div
              style={{
                padding: "var(--sp-4)",
                textAlign: "center",
                color: "var(--error)",
              }}
            >
              Error loading community data: {error.message}
            </div>
          </DashboardCard>
          <VerificationPanel />
        </div>
      </section>
    );
  }

  return (
    <section style={{ display: "flex", flexDirection: "column", gap: "var(--sp-3)" }}>
      <CommunityHeader />
      {data && (
        <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 16 }}>
          <DashboardCard>
            <p className="pathsense-text-xs pathsense-text-muted">Total Members</p>
            <p style={{ fontFamily: "var(--font-mono)", fontSize: 24, fontWeight: 700 }}>
              {data.total_members}
            </p>
          </DashboardCard>
          <DashboardCard>
            <p className="pathsense-text-xs pathsense-text-muted">Active Reports</p>
            <p style={{ fontFamily: "var(--font-mono)", fontSize: 24, fontWeight: 700 }}>
              {data.active_reports}
            </p>
          </DashboardCard>
          <DashboardCard>
            <p className="pathsense-text-xs pathsense-text-muted">Verified Reports</p>
            <p style={{ fontFamily: "var(--font-mono)", fontSize: 24, fontWeight: 700 }}>
              {data.verified_reports}
            </p>
          </DashboardCard>
        </div>
      )}
      <div className="pathsense-dashboard-grid">
        <DashboardCard className="pathsense-col-8" style={{ padding: 0 }}>
          <CommunityToolbar />
          <div
            style={{
              display: "flex",
              gap: 16,
              padding: 16,
              borderBottom: "2px solid var(--bg-app)",
            }}
          >
            <button
              className="pathsense-btn pathsense-btn-sm"
              style={{ background: "transparent", border: "none", boxShadow: "none" }}
              type="button"
            >
              <CircleDot size={14} />
              14 Open
            </button>
            <button
              className="pathsense-btn pathsense-btn-sm"
              style={{
                background: "transparent",
                border: "none",
                boxShadow: "none",
                color: "var(--text-muted)",
              }}
              type="button"
            >
              <Check size={14} />
              1,402 Verified
            </button>
            <button
              className="pathsense-btn pathsense-btn-sm"
              style={{
                background: "transparent",
                border: "none",
                boxShadow: "none",
                color: "var(--text-muted)",
              }}
              type="button"
            >
              <Clock size={14} />3 Pending
            </button>
          </div>
          {communityReports.map((report) => (
            <CommunityReportCard key={report.id} report={report} />
          ))}
        </DashboardCard>
        <VerificationPanel />
      </div>
    </section>
  );
}

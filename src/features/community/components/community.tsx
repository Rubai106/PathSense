"use client";

import { ArrowUp, Check, CircleDot, Clock, Plus, Search } from "lucide-react";
import Link from "next/link";
import { useMemo, useState } from "react";

import { DashboardBadge } from "@/features/dashboard/components/dashboard-badge";
import { DashboardCard } from "@/features/dashboard/components/dashboard-card";
import { formatDateTime } from "@/features/dashboard/components/recent-ai-sessions";
import { severityTone } from "@/features/reports/components/reports";
import { useCommunity, useReports, useUpvoteReport } from "@/hooks/use-api";
import { getApiErrorMessage } from "@/lib/api-error";
import type { CommunityReport } from "@/types/api";

const CATEGORIES = ["All", "Verified", "Pending", "High severity"] as const;

function CommunityHeader() {
  return (
    <div
      style={{
        display: "flex",
        alignItems: "flex-end",
        justifyContent: "space-between",
        flexWrap: "wrap",
        gap: 12,
      }}
    >
      <div>
        <h1>Community Intelligence</h1>
        <p className="pathsense-text-muted">
          Crowdsourced hazard reports and verification status, straight from the backend.
        </p>
      </div>
      <Link className="pathsense-btn pathsense-btn-primary" href="/reports#new-report">
        <Plus size={16} /> New Report
      </Link>
    </div>
  );
}

function CommunityReportCard({ report }: { report: CommunityReport }) {
  const upvote = useUpvoteReport();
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
        <div>
          <p className="pathsense-font-semibold pathsense-text-sm">
            {report.hazard_type.replaceAll("_", " ")}
          </p>
          <p className="pathsense-text-xs pathsense-text-muted">
            {report.location.lat.toFixed(5)}, {report.location.lng.toFixed(5)} ·{" "}
            {formatDateTime(report.created_at)} · status: {report.status}
          </p>
        </div>
        <DashboardBadge tone={severityTone(report.severity)}>
          {report.severity} severity
        </DashboardBadge>
      </div>
      <p className="pathsense-text-sm pathsense-text-muted" style={{ marginTop: 10 }}>
        {report.description}
      </p>
      <div style={{ display: "flex", gap: 8, marginTop: 10, alignItems: "center" }}>
        <button
          className="pathsense-btn pathsense-btn-sm"
          disabled={upvote.isPending}
          onClick={() => upvote.mutate(report.id)}
          type="button"
        >
          <ArrowUp size={14} /> {report.upvotes}
        </button>
        {report.verified ? (
          <DashboardBadge tone="success">
            <Check size={12} /> Verified
          </DashboardBadge>
        ) : (
          <DashboardBadge tone="warning">Awaiting verification</DashboardBadge>
        )}
        {report.images.length > 0 ? (
          <DashboardBadge>
            {report.images.length} image{report.images.length === 1 ? "" : "s"} attached
          </DashboardBadge>
        ) : null}
      </div>
      {upvote.isError ? (
        <p className="pathsense-text-xs" role="alert" style={{ color: "var(--error)", marginTop: 8 }}>
          Upvote failed: {getApiErrorMessage(upvote.error)}
        </p>
      ) : null}
    </div>
  );
}

export function Community() {
  const community = useCommunity();
  const reportsQuery = useReports();
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState<(typeof CATEGORIES)[number]>("All");

  const allReports = useMemo(() => reportsQuery.data?.reports ?? [], [reportsQuery.data]);
  const filtered = useMemo(() => {
    const term = search.trim().toLowerCase();
    return allReports.filter((report) => {
      if (category === "Verified" && !report.verified) return false;
      if (category === "Pending" && report.status !== "pending") return false;
      if (category === "High severity" && report.severity !== "high") return false;
      if (
        term &&
        !`${report.hazard_type} ${report.description} ${report.status}`
          .toLowerCase()
          .includes(term)
      )
        return false;
      return true;
    });
  }, [allReports, category, search]);

  const verifiedCount = allReports.filter((r) => r.verified).length;
  const pendingCount = allReports.filter((r) => r.status === "pending").length;
  const otherCount = Math.max(allReports.length - verifiedCount - pendingCount, 0);
  const pct = (n: number) => (allReports.length ? Math.round((n / allReports.length) * 100) : 0);
  const verificationStats = [
    { label: "Verified", value: pct(verifiedCount), count: verifiedCount, tone: "var(--success)" },
    { label: "Pending", value: pct(pendingCount), count: pendingCount, tone: "var(--warning)" },
    { label: "Other status", value: pct(otherCount), count: otherCount, tone: "var(--error)" },
  ];

  const isLoading = community.isLoading || reportsQuery.isLoading;
  const error = community.error ?? reportsQuery.error;

  return (
    <section style={{ display: "flex", flexDirection: "column", gap: "var(--sp-3)" }}>
      <CommunityHeader />
      {community.data ? (
        <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 16 }}>
          {[
            ["Total members", community.data.total_members],
            ["Active reports", community.data.active_reports],
            ["Verified reports", community.data.verified_reports],
          ].map(([label, value]) => (
            <DashboardCard key={label as string}>
              <p className="pathsense-text-xs pathsense-text-muted">{label}</p>
              <p style={{ fontFamily: "var(--font-mono)", fontSize: 24, fontWeight: 700 }}>
                {value}
              </p>
            </DashboardCard>
          ))}
        </div>
      ) : null}

      <div className="pathsense-dashboard-grid">
        <DashboardCard className="pathsense-col-8" style={{ padding: 0 }}>
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: 12,
              padding: 16,
              borderBottom: "2px solid var(--border-color)",
              background: "var(--bg-app)",
              flexWrap: "wrap",
            }}
          >
            <div
              style={{
                display: "flex",
                flex: 1,
                minWidth: 200,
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
                aria-label="Search reports"
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search reports..."
                style={{ flex: 1, border: "none", outline: "none", fontSize: 13 }}
                type="text"
                value={search}
              />
            </div>
            <div className="pathsense-tabs">
              {CATEGORIES.map((item) => (
                <button
                  className={`pathsense-tab-item ${category === item ? "pathsense-tab-item-active" : ""}`}
                  key={item}
                  onClick={() => setCategory(item)}
                  style={{ background: "none", border: "none", cursor: "pointer", font: "inherit" }}
                  type="button"
                >
                  {item}
                </button>
              ))}
            </div>
          </div>
          <div
            style={{
              display: "flex",
              gap: 16,
              padding: 16,
              borderBottom: "2px solid var(--bg-app)",
              flexWrap: "wrap",
            }}
          >
            <span className="pathsense-text-sm" style={{ display: "flex", gap: 6, alignItems: "center" }}>
              <CircleDot size={14} /> {allReports.length} total
            </span>
            <span className="pathsense-text-sm" style={{ display: "flex", gap: 6, alignItems: "center" }}>
              <Check size={14} /> {verifiedCount} verified
            </span>
            <span className="pathsense-text-sm" style={{ display: "flex", gap: 6, alignItems: "center" }}>
              <Clock size={14} /> {pendingCount} pending
            </span>
          </div>
          {isLoading ? (
            <div style={{ padding: "var(--sp-4)", textAlign: "center" }}>
              Loading community data…
            </div>
          ) : error ? (
            <div style={{ padding: "var(--sp-4)", textAlign: "center" }}>
              <p style={{ color: "var(--error)" }}>
                Could not load community data: {getApiErrorMessage(error)}
              </p>
              <button
                className="pathsense-btn"
                onClick={() => {
                  community.refetch();
                  reportsQuery.refetch();
                }}
                style={{ marginTop: 12 }}
                type="button"
              >
                Retry
              </button>
            </div>
          ) : filtered.length === 0 ? (
            <div style={{ padding: "var(--sp-4)", textAlign: "center" }}>
              <p className="pathsense-font-semibold">
                {allReports.length === 0
                  ? "No community reports yet."
                  : "No reports match this search or filter."}
              </p>
              <p className="pathsense-text-sm pathsense-text-muted" style={{ margin: "6px 0 12px" }}>
                {allReports.length === 0
                  ? "Be the first to report an accessibility hazard."
                  : "Try a different search term or category."}
              </p>
              {allReports.length === 0 ? (
                <Link className="pathsense-btn pathsense-btn-primary" href="/reports#new-report">
                  <Plus size={16} /> File a report
                </Link>
              ) : null}
            </div>
          ) : (
            filtered.map((report) => <CommunityReportCard key={report.id} report={report} />)
          )}
        </DashboardCard>

        <DashboardCard className="pathsense-col-4">
          <h3>Verification status</h3>
          {allReports.length === 0 ? (
            <p className="pathsense-text-sm pathsense-text-muted">
              No reports to verify yet. Percentages are computed from real reports once they exist.
            </p>
          ) : (
            verificationStats.map((stat) => (
              <div key={stat.label} style={{ marginBottom: 14 }}>
                <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 6 }}>
                  <span className="pathsense-text-sm">
                    {stat.label} ({stat.count})
                  </span>
                  <span className="pathsense-font-mono pathsense-text-sm pathsense-font-semibold">
                    {stat.value}%
                  </span>
                </div>
                <div className="pathsense-progress-bar">
                  <div
                    className="pathsense-progress-fill"
                    style={{ width: `${stat.value}%`, background: stat.tone }}
                  />
                </div>
              </div>
            ))
          )}
          <div style={{ marginTop: 20, paddingTop: 16, borderTop: "2px solid var(--bg-app)" }}>
            <h3>Top contributors</h3>
            {community.data && community.data.top_contributors.length > 0 ? (
              community.data.top_contributors.map((contributor) => (
                <div className="pathsense-meta-row" key={contributor.user_id}>
                  <span className="pathsense-meta-key">{contributor.username}</span>
                  <span className="pathsense-meta-val">
                    {contributor.reports_count} reports
                  </span>
                </div>
              ))
            ) : (
              <p className="pathsense-text-sm pathsense-text-muted">
                No contributors yet — rankings appear after people file reports.
              </p>
            )}
          </div>
          <div style={{ marginTop: 20, paddingTop: 16, borderTop: "2px solid var(--bg-app)" }}>
            <h3>Recent activity</h3>
            {community.data && community.data.recent_activity.length > 0 ? (
              community.data.recent_activity.map((item, idx) => (
                <div className="pathsense-meta-row" key={`${item.timestamp}-${idx}`}>
                  <span className="pathsense-meta-key">{item.description}</span>
                  <span className="pathsense-meta-val">{formatDateTime(item.timestamp)}</span>
                </div>
              ))
            ) : (
              <p className="pathsense-text-sm pathsense-text-muted">No community activity yet.</p>
            )}
          </div>
        </DashboardCard>
      </div>
    </section>
  );
}

"use client";

import { ArrowUp, Check, Download, LocateFixed, Plus, Share2 } from "lucide-react";
import { useMemo, useState } from "react";

import { DashboardBadge } from "@/features/dashboard/components/dashboard-badge";
import { DashboardCard } from "@/features/dashboard/components/dashboard-card";
import { formatDateTime } from "@/features/dashboard/components/recent-ai-sessions";
import {
  useCreateReport,
  useReports,
  useUpdateReportStatus,
  useUpvoteReport,
} from "@/hooks/use-api";
import { getApiErrorMessage } from "@/lib/api-error";
import type { CommunityReport } from "@/types/api";

export const HAZARD_TYPES = [
  "broken_elevator",
  "missing_ramp",
  "sidewalk_damage",
  "uneven_surface",
  "poor_lighting",
  "blocked_path",
  "steep_slope",
  "missing_tactile_paving",
  "construction",
  "other",
] as const;

export const REPORT_STATUSES = ["pending", "verified", "resolved", "rejected"] as const;

export function severityTone(severity: string): "error" | "warning" | "success" | "neutral" {
  if (severity === "high") return "error";
  if (severity === "medium") return "warning";
  if (severity === "low") return "success";
  return "neutral";
}

function ReportCard({ report }: { report: CommunityReport }) {
  const upvote = useUpvoteReport();
  const setStatus = useUpdateReportStatus();
  return (
    <DashboardCard>
      <div
        style={{
          display: "flex",
          alignItems: "flex-start",
          justifyContent: "space-between",
          marginBottom: 12,
          paddingBottom: 12,
          borderBottom: "2px solid var(--border-color)",
        }}
      >
        <div>
          <h2 style={{ fontSize: 20 }}>{report.hazard_type.replaceAll("_", " ")}</h2>
          <p className="pathsense-text-sm pathsense-text-muted">
            {formatDateTime(report.created_at)} · {report.location.lat.toFixed(5)},{" "}
            {report.location.lng.toFixed(5)}
          </p>
        </div>
        <DashboardBadge tone={severityTone(report.severity)}>
          {report.severity} severity
        </DashboardBadge>
      </div>
      <p className="pathsense-text-sm">{report.description}</p>
      <div style={{ marginTop: 14, display: "flex", flexWrap: "wrap", gap: 8, alignItems: "center" }}>
        <button
          className="pathsense-btn pathsense-btn-sm"
          disabled={upvote.isPending}
          onClick={() => upvote.mutate(report.id)}
          type="button"
        >
          <ArrowUp size={14} />
          {report.upvotes} upvotes
        </button>
        {report.verified ? (
          <DashboardBadge tone="success">
            <Check size={14} /> Verified
          </DashboardBadge>
        ) : null}
        <label className="pathsense-text-xs pathsense-text-muted" style={{ marginLeft: "auto" }}>
          Status{" "}
          <select
            className="pathsense-select"
            disabled={setStatus.isPending}
            onChange={(event) => setStatus.mutate({ id: report.id, status: event.target.value })}
            style={{ minWidth: 140, padding: 6 }}
            value={report.status}
          >
            {REPORT_STATUSES.map((status) => (
              <option key={status} value={status}>
                {status}
              </option>
            ))}
            {!REPORT_STATUSES.includes(report.status as (typeof REPORT_STATUSES)[number]) ? (
              <option value={report.status}>{report.status}</option>
            ) : null}
          </select>
        </label>
      </div>
      {upvote.isError ? (
        <p className="pathsense-text-xs" role="alert" style={{ color: "var(--error)", marginTop: 8 }}>
          Upvote failed: {getApiErrorMessage(upvote.error)}
        </p>
      ) : null}
      {setStatus.isError ? (
        <p className="pathsense-text-xs" role="alert" style={{ color: "var(--error)", marginTop: 8 }}>
          Status update failed: {getApiErrorMessage(setStatus.error)}
        </p>
      ) : null}
    </DashboardCard>
  );
}

function NewReportForm() {
  const create = useCreateReport();
  const [hazardType, setHazardType] = useState<string>(HAZARD_TYPES[0]);
  const [severity, setSeverity] = useState("medium");
  const [description, setDescription] = useState("");
  const [lat, setLat] = useState("");
  const [lng, setLng] = useState("");
  const [formError, setFormError] = useState<string | null>(null);
  const [geoError, setGeoError] = useState<string | null>(null);

  function useMyLocation() {
    setGeoError(null);
    if (!navigator.geolocation) {
      setGeoError("Geolocation is not supported in this browser. Enter coordinates manually.");
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (position) => {
        setLat(position.coords.latitude.toFixed(6));
        setLng(position.coords.longitude.toFixed(6));
      },
      (err) =>
        setGeoError(`Could not get your location: ${err.message}. Enter coordinates manually.`),
      { timeout: 10000 },
    );
  }

  function submit(event: React.FormEvent) {
    event.preventDefault();
    const latitude = Number(lat);
    const longitude = Number(lng);
    if (description.trim().length < 10) {
      setFormError("Description must be at least 10 characters.");
      return;
    }
    if (
      !lat ||
      !lng ||
      Number.isNaN(latitude) ||
      Number.isNaN(longitude) ||
      Math.abs(latitude) > 90 ||
      Math.abs(longitude) > 180
    ) {
      setFormError(
        "Enter a valid latitude (-90 to 90) and longitude (-180 to 180), or use your location.",
      );
      return;
    }
    setFormError(null);
    create.mutate(
      {
        hazard_type: hazardType,
        severity,
        description: description.trim(),
        location: { lat: latitude, lng: longitude },
        images: [],
      },
      { onSuccess: () => setDescription("") },
    );
  }

  return (
    <DashboardCard>
      <h2 id="new-report">Report a hazard</h2>
      <p className="pathsense-text-sm pathsense-text-muted" style={{ marginBottom: 12 }}>
        Reports are stored by the backend and shown to the community. Coordinates are required so
        the hazard can appear in route planning.
      </p>
      <form onSubmit={submit} style={{ display: "flex", flexDirection: "column", gap: 12 }}>
        <div style={{ display: "flex", flexWrap: "wrap", gap: 12 }}>
          <label className="pathsense-text-sm">
            Hazard type
            <select
              className="pathsense-select"
              onChange={(e) => setHazardType(e.target.value)}
              style={{ display: "block", marginTop: 4 }}
              value={hazardType}
            >
              {HAZARD_TYPES.map((type) => (
                <option key={type} value={type}>
                  {type.replaceAll("_", " ")}
                </option>
              ))}
            </select>
          </label>
          <label className="pathsense-text-sm">
            Severity
            <select
              className="pathsense-select"
              onChange={(e) => setSeverity(e.target.value)}
              style={{ display: "block", marginTop: 4 }}
              value={severity}
            >
              <option value="low">low</option>
              <option value="medium">medium</option>
              <option value="high">high</option>
            </select>
          </label>
        </div>
        <label className="pathsense-text-sm">
          Description
          <textarea
            className="pathsense-input"
            onChange={(e) => setDescription(e.target.value)}
            placeholder="What is the barrier, and who does it affect? (at least 10 characters)"
            rows={3}
            style={{ display: "block", marginTop: 4, width: "100%", minWidth: 0 }}
            value={description}
          />
        </label>
        <div style={{ display: "flex", flexWrap: "wrap", gap: 12, alignItems: "flex-end" }}>
          <label className="pathsense-text-sm">
            Latitude
            <input
              className="pathsense-input"
              inputMode="decimal"
              onChange={(e) => setLat(e.target.value)}
              placeholder="23.8103"
              style={{ display: "block", marginTop: 4, minWidth: 160 }}
              value={lat}
            />
          </label>
          <label className="pathsense-text-sm">
            Longitude
            <input
              className="pathsense-input"
              inputMode="decimal"
              onChange={(e) => setLng(e.target.value)}
              placeholder="90.4125"
              style={{ display: "block", marginTop: 4, minWidth: 160 }}
              value={lng}
            />
          </label>
          <button className="pathsense-btn" onClick={useMyLocation} type="button">
            <LocateFixed size={16} /> Use my location
          </button>
        </div>
        {geoError ? (
          <p className="pathsense-text-sm" role="alert" style={{ color: "var(--error)" }}>
            {geoError}
          </p>
        ) : null}
        {formError ? (
          <p className="pathsense-text-sm" role="alert" style={{ color: "var(--error)" }}>
            {formError}
          </p>
        ) : null}
        {create.isError ? (
          <p className="pathsense-text-sm" role="alert" style={{ color: "var(--error)" }}>
            Could not save the report: {getApiErrorMessage(create.error)}
          </p>
        ) : null}
        {create.isSuccess ? (
          <p className="pathsense-text-sm" role="status" style={{ color: "var(--success)" }}>
            Report saved. It now appears in the list below and in Community.
          </p>
        ) : null}
        <div>
          <button
            className="pathsense-btn pathsense-btn-primary"
            disabled={create.isPending}
            type="submit"
          >
            <Plus size={16} />
            {create.isPending ? "Saving…" : "Submit report"}
          </button>
        </div>
      </form>
    </DashboardCard>
  );
}

export function Reports() {
  const { data, isLoading, error, refetch } = useReports();
  const [statusFilter, setStatusFilter] = useState("all");
  const [shareMessage, setShareMessage] = useState<string | null>(null);

  const reports = useMemo(() => {
    const all = data?.reports ?? [];
    return statusFilter === "all" ? all : all.filter((r) => r.status === statusFilter);
  }, [data, statusFilter]);

  function exportJson() {
    const blob = new Blob([JSON.stringify(data?.reports ?? [], null, 2)], {
      type: "application/json",
    });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = "pathsense-reports.json";
    anchor.click();
    URL.revokeObjectURL(url);
  }

  async function share() {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setShareMessage("Link copied to clipboard.");
    } catch {
      setShareMessage("Copy failed — copy the address from your browser bar instead.");
    }
  }

  return (
    <section style={{ display: "flex", flexDirection: "column", gap: "var(--sp-3)" }}>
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
          <h1>Community Reports</h1>
          <p className="pathsense-text-muted">
            Accessibility hazards reported by the community, stored in the backend.
          </p>
        </div>
        <div style={{ display: "flex", gap: 8 }}>
          <button
            className="pathsense-btn pathsense-btn-primary"
            disabled={!data || data.reports.length === 0}
            onClick={exportJson}
            type="button"
          >
            <Download size={16} /> Export JSON
          </button>
          <button className="pathsense-btn" onClick={share} type="button">
            <Share2 size={16} /> Copy link
          </button>
        </div>
      </div>
      {shareMessage ? (
        <p className="pathsense-text-sm pathsense-text-muted" role="status">
          {shareMessage}
        </p>
      ) : null}

      <NewReportForm />

      <div aria-label="Filter reports by status" className="pathsense-tabs" role="tablist">
        {["all", ...REPORT_STATUSES].map((status) => (
          <button
            aria-selected={statusFilter === status}
            className={`pathsense-tab-item ${statusFilter === status ? "pathsense-tab-item-active" : ""}`}
            key={status}
            onClick={() => setStatusFilter(status)}
            role="tab"
            style={{ background: "none", border: "none", cursor: "pointer", font: "inherit" }}
            type="button"
          >
            {status}
          </button>
        ))}
      </div>

      {isLoading ? (
        <DashboardCard>
          <div style={{ padding: "var(--sp-4)", textAlign: "center" }}>Loading reports…</div>
        </DashboardCard>
      ) : error ? (
        <DashboardCard>
          <div style={{ padding: "var(--sp-4)", textAlign: "center" }}>
            <p style={{ color: "var(--error)" }}>
              Could not load reports: {getApiErrorMessage(error)}
            </p>
            <button
              className="pathsense-btn"
              onClick={() => refetch()}
              style={{ marginTop: 12 }}
              type="button"
            >
              Retry
            </button>
          </div>
        </DashboardCard>
      ) : reports.length === 0 ? (
        <DashboardCard>
          <div style={{ padding: "var(--sp-4)", textAlign: "center" }}>
            <p className="pathsense-font-semibold">
              {data && data.reports.length > 0
                ? `No reports with status “${statusFilter}”.`
                : "No reports yet."}
            </p>
            <p className="pathsense-text-sm pathsense-text-muted" style={{ marginTop: 6 }}>
              File the first hazard report with the form above — it will appear here and in
              Community.
            </p>
          </div>
        </DashboardCard>
      ) : (
        reports.map((report) => <ReportCard key={report.id} report={report} />)
      )}
    </section>
  );
}

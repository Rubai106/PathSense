"use client";

import { CheckCircle } from "lucide-react";

import { DashboardBadge } from "@/features/dashboard/components/dashboard-badge";
import { DashboardCard } from "@/features/dashboard/components/dashboard-card";
import {
  apiStatus,
  settingsNavItems,
  settingsSections,
  type SettingsField,
} from "@/features/settings/data/settings-data";
import { useSettings } from "@/hooks/use-api";

function SettingsControl({ field }: { field: SettingsField }) {
  if (field.control === "switch") {
    return <div className={`pathsense-switch ${field.enabled ? "" : "pathsense-switch-off"}`} />;
  }

  if (field.control === "select") {
    return (
      <select className="pathsense-select" defaultValue={field.options?.[0]}>
        {field.options?.map((option) => (
          <option key={option}>{option}</option>
        ))}
      </select>
    );
  }

  if (field.control === "tabs") {
    return (
      <div className="pathsense-tabs">
        {field.options?.map((option, index) => (
          <span
            className={`pathsense-tab-item ${index === 0 ? "pathsense-tab-item-active" : ""}`}
            key={option}
          >
            {option}
          </span>
        ))}
      </div>
    );
  }

  return <input className="pathsense-input" defaultValue={field.value} />;
}

function SettingsSectionCard({ section }: { section: (typeof settingsSections)[number] }) {
  return (
    <DashboardCard>
      <h2>{section.title}</h2>
      {section.fields.map((field) => (
        <div className="pathsense-field-row" key={`${section.title}-${field.label}`}>
          <div>
            <p className="pathsense-font-semibold pathsense-text-sm">{field.label}</p>
            <p className="pathsense-text-xs pathsense-text-muted">{field.description}</p>
          </div>
          <SettingsControl field={field} />
        </div>
      ))}
    </DashboardCard>
  );
}

export function Settings() {
  const { data, isLoading, error } = useSettings();

  if (isLoading) {
    return (
      <section style={{ display: "flex", flexDirection: "column", gap: "var(--sp-3)" }}>
        <div>
          <h1>Workspace Settings</h1>
          <p className="pathsense-text-muted">
            Manage your profile, preferences, models, and platform status.
          </p>
        </div>
        <div style={{ display: "flex", gap: "var(--sp-4)" }}>
          <div style={{ display: "flex", width: 200, flexDirection: "column", gap: 4 }}>
            {settingsNavItems.map((item) => (
              <div className={`settings-nav-item ${item.active ? "active" : ""}`} key={item.label}>
                {item.label}
              </div>
            ))}
          </div>
          <div style={{ display: "flex", flex: 1, flexDirection: "column", gap: "var(--sp-3)" }}>
            <DashboardCard>
              <div style={{ padding: "var(--sp-4)", textAlign: "center" }}>
                Loading settings...
              </div>
            </DashboardCard>
          </div>
        </div>
      </section>
    );
  }

  if (error) {
    return (
      <section style={{ display: "flex", flexDirection: "column", gap: "var(--sp-3)" }}>
        <div>
          <h1>Workspace Settings</h1>
          <p className="pathsense-text-muted">
            Manage your profile, preferences, models, and platform status.
          </p>
        </div>
        <div style={{ display: "flex", gap: "var(--sp-4)" }}>
          <div style={{ display: "flex", width: 200, flexDirection: "column", gap: 4 }}>
            {settingsNavItems.map((item) => (
              <div className={`settings-nav-item ${item.active ? "active" : ""}`} key={item.label}>
                {item.label}
              </div>
            ))}
          </div>
          <div style={{ display: "flex", flex: 1, flexDirection: "column", gap: "var(--sp-3)" }}>
            <DashboardCard>
              <div
                style={{
                  padding: "var(--sp-4)",
                  textAlign: "center",
                  color: "var(--error)",
                }}
              >
                Error loading settings: {error.message}
              </div>
            </DashboardCard>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section style={{ display: "flex", flexDirection: "column", gap: "var(--sp-3)" }}>
      <div>
        <h1>Workspace Settings</h1>
        <p className="pathsense-text-muted">
          Manage your profile, preferences, models, and platform status.
        </p>
      </div>
      {data && (
        <DashboardCard>
          <h2>User Settings</h2>
          <div className="pathsense-field-row">
            <div>
              <p className="pathsense-font-semibold pathsense-text-sm">Mobility Type</p>
              <p className="pathsense-text-xs pathsense-text-muted">User mobility device</p>
            </div>
            <span style={{ fontFamily: "var(--font-mono)" }}>{data.mobility_type}</span>
          </div>
          <div className="pathsense-field-row">
            <div>
              <p className="pathsense-font-semibold pathsense-text-sm">Preferred Radius</p>
              <p className="pathsense-text-xs pathsense-text-muted">Search radius in meters</p>
            </div>
            <span style={{ fontFamily: "var(--font-mono)" }}>{data.preferred_radius}m</span>
          </div>
          <div className="pathsense-field-row">
            <div>
              <p className="pathsense-font-semibold pathsense-text-sm">Avoid Hazards</p>
              <p className="pathsense-text-xs pathsense-text-muted">
                Route planner will avoid hazards
              </p>
            </div>
            <span style={{ fontFamily: "var(--font-mono)" }}>
              {data.avoid_hazards ? "Enabled" : "Disabled"}
            </span>
          </div>
          <div className="pathsense-field-row">
            <div>
              <p className="pathsense-font-semibold pathsense-text-sm">Theme</p>
              <p className="pathsense-text-xs pathsense-text-muted">UI appearance</p>
            </div>
            <span style={{ fontFamily: "var(--font-mono)" }}>{data.theme}</span>
          </div>
        </DashboardCard>
      )}
      <div style={{ display: "flex", gap: "var(--sp-4)" }}>
        <div style={{ display: "flex", width: 200, flexDirection: "column", gap: 4 }}>
          {settingsNavItems.map((item) => (
            <div className={`settings-nav-item ${item.active ? "active" : ""}`} key={item.label}>
              {item.label}
            </div>
          ))}
        </div>
        <div style={{ display: "flex", flex: 1, flexDirection: "column", gap: "var(--sp-3)" }}>
          {settingsSections.map((section) => (
            <SettingsSectionCard key={section.title} section={section} />
          ))}
          <DashboardCard>
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
              <h2 style={{ margin: 0 }}>API Status</h2>
              <DashboardBadge tone="success">
                <CheckCircle size={14} />
                All Systems Operational
              </DashboardBadge>
            </div>
            <div style={{ marginTop: 12 }}>
              {apiStatus.map((item) => (
                <div className="pathsense-meta-row" key={item.label}>
                  <span className="pathsense-meta-key">{item.label}</span>
                  <span className="pathsense-meta-val">{item.value}</span>
                </div>
              ))}
            </div>
          </DashboardCard>
        </div>
      </div>
    </section>
  );
}

"use client";

import { CheckCircle, TriangleAlert } from "lucide-react";
import { useEffect, useRef, useState } from "react";

import { DashboardBadge } from "@/features/dashboard/components/dashboard-badge";
import { DashboardCard } from "@/features/dashboard/components/dashboard-card";
import { useHealth, useSettings, useUpdateSettings } from "@/hooks/use-api";
import { getApiErrorMessage } from "@/lib/api-error";
import type { SettingsUpdateRequest, UserSettings } from "@/types/api";

const LOCAL_KEY = "pathsense-settings-local";

type FormState = {
  mobility_type: string;
  preferred_radius: number;
  avoid_hazards: boolean;
  notification_enabled: boolean;
  language: string;
  theme: string;
  avoid_stairs: boolean;
  prefer_elevators: boolean;
  voice_guidance: boolean;
  units: string;
};

const DEFAULTS: FormState = {
  mobility_type: "wheelchair",
  preferred_radius: 1000,
  avoid_hazards: true,
  notification_enabled: true,
  language: "en",
  theme: "light",
  avoid_stairs: true,
  prefer_elevators: true,
  voice_guidance: false,
  units: "metric",
};

function fromSettings(settings: UserSettings): FormState {
  const custom = settings.custom_preferences ?? {};
  return {
    mobility_type: settings.mobility_type || DEFAULTS.mobility_type,
    preferred_radius: settings.preferred_radius || DEFAULTS.preferred_radius,
    avoid_hazards: settings.avoid_hazards,
    notification_enabled: settings.notification_enabled,
    language: settings.language || "en",
    theme: settings.theme || "light",
    avoid_stairs: custom.avoid_stairs !== false,
    prefer_elevators: custom.prefer_elevators !== false,
    voice_guidance: custom.voice_guidance === true,
    units: typeof custom.units === "string" ? custom.units : "metric",
  };
}

function Switch({
  checked,
  label,
  onChange,
}: {
  checked: boolean;
  label: string;
  onChange: (value: boolean) => void;
}) {
  return (
    <button
      aria-checked={checked}
      aria-label={label}
      className={`pathsense-switch ${checked ? "" : "pathsense-switch-off"}`}
      onClick={() => onChange(!checked)}
      role="switch"
      style={{ border: "2px solid var(--border-color)", cursor: "pointer", padding: 0 }}
      type="button"
    />
  );
}

function FieldRow({
  label,
  description,
  children,
}: {
  label: string;
  description: string;
  children: React.ReactNode;
}) {
  return (
    <div className="pathsense-field-row">
      <div>
        <p className="pathsense-font-semibold pathsense-text-sm">{label}</p>
        <p className="pathsense-text-xs pathsense-text-muted">{description}</p>
      </div>
      {children}
    </div>
  );
}

const SECTIONS = [
  { id: "settings-accessibility", label: "Accessibility" },
  { id: "settings-navigation", label: "Navigation" },
  { id: "settings-notifications", label: "Notifications" },
  { id: "settings-appearance", label: "Appearance" },
  { id: "settings-api", label: "API Status" },
] as const;

export function Settings() {
  const settingsQuery = useSettings();
  const update = useUpdateSettings();
  const health = useHealth();
  const [form, setForm] = useState<FormState>(DEFAULTS);
  const [source, setSource] = useState<"api" | "local" | "defaults">("defaults");
  const [saveMessage, setSaveMessage] = useState<string | null>(null);
  const [activeSection, setActiveSection] = useState<string>(SECTIONS[0].id);
  const hydrated = useRef(false);

  // Load from the API; if it is unreachable, fall back to this device's copy (labelled).
  useEffect(() => {
    if (hydrated.current) return;
    if (settingsQuery.data) {
      setForm(fromSettings(settingsQuery.data));
      setSource("api");
      hydrated.current = true;
    } else if (settingsQuery.isError) {
      try {
        const raw = window.localStorage.getItem(LOCAL_KEY);
        if (raw) {
          setForm({ ...DEFAULTS, ...(JSON.parse(raw) as Partial<FormState>) });
          setSource("local");
        }
      } catch {
        // Corrupt local copy: keep defaults.
      }
      hydrated.current = true;
    }
  }, [settingsQuery.data, settingsQuery.isError]);

  function patch(partial: Partial<FormState>) {
    setForm((current) => ({ ...current, ...partial }));
    setSaveMessage(null);
  }

  function save() {
    const radius = Math.min(10000, Math.max(100, Math.round(form.preferred_radius) || 1000));
    const payload: SettingsUpdateRequest = {
      mobility_type: form.mobility_type,
      preferred_radius: radius,
      avoid_hazards: form.avoid_hazards,
      notification_enabled: form.notification_enabled,
      language: form.language,
      theme: form.theme,
      custom_preferences: {
        ...(settingsQuery.data?.custom_preferences ?? {}),
        avoid_stairs: form.avoid_stairs,
        prefer_elevators: form.prefer_elevators,
        voice_guidance: form.voice_guidance,
        units: form.units,
      },
    };
    update.mutate(payload, {
      onSuccess: () => {
        setSource("api");
        setSaveMessage("Saved to the backend (PUT /settings).");
        try {
          window.localStorage.removeItem(LOCAL_KEY);
        } catch {
          // Storage unavailable; backend copy is authoritative.
        }
      },
      onError: (error) => {
        try {
          window.localStorage.setItem(LOCAL_KEY, JSON.stringify(form));
          setSource("local");
          setSaveMessage(
            `Backend save failed (${getApiErrorMessage(error)}). Saved on this device only (localStorage) — it will not sync until the backend is reachable.`,
          );
        } catch {
          setSaveMessage(
            `Save failed: ${getApiErrorMessage(error)} Local storage is also unavailable, so nothing was saved.`,
          );
        }
      },
    });
  }

  function jumpTo(id: string) {
    setActiveSection(id);
    document.getElementById(id)?.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  return (
    <section style={{ display: "flex", flexDirection: "column", gap: "var(--sp-3)" }}>
      <div>
        <h1>Workspace Settings</h1>
        <p className="pathsense-text-muted">
          Mobility, routing, notification, and appearance preferences.
        </p>
      </div>

      {settingsQuery.isLoading ? (
        <DashboardCard>
          <div style={{ padding: "var(--sp-4)", textAlign: "center" }}>Loading settings…</div>
        </DashboardCard>
      ) : (
        <>
          <div
            role="status"
            style={{
              display: "flex",
              gap: 8,
              alignItems: "center",
              flexWrap: "wrap",
            }}
          >
            {source === "api" ? (
              <DashboardBadge tone="success">Loaded from backend (GET /settings)</DashboardBadge>
            ) : source === "local" ? (
              <DashboardBadge tone="warning">
                <TriangleAlert size={12} /> Backend unreachable — showing settings saved on this
                device only
              </DashboardBadge>
            ) : (
              <DashboardBadge tone="warning">
                <TriangleAlert size={12} /> Backend unreachable and no local copy — showing
                defaults, not saved values
              </DashboardBadge>
            )}
            {settingsQuery.isError ? (
              <button
                className="pathsense-btn pathsense-btn-sm"
                onClick={() => {
                  hydrated.current = false;
                  settingsQuery.refetch();
                }}
                type="button"
              >
                Retry backend
              </button>
            ) : null}
          </div>

          <div style={{ display: "flex", gap: "var(--sp-4)", alignItems: "flex-start" }}>
            <div style={{ display: "flex", width: 200, flexDirection: "column", gap: 4 }}>
              {SECTIONS.map((section) => (
                <button
                  className={`settings-nav-item ${activeSection === section.id ? "active" : ""}`}
                  key={section.id}
                  onClick={() => jumpTo(section.id)}
                  style={{ background: "none", border: "none", cursor: "pointer", textAlign: "left", font: "inherit" }}
                  type="button"
                >
                  {section.label}
                </button>
              ))}
            </div>

            <div style={{ display: "flex", flex: 1, flexDirection: "column", gap: "var(--sp-3)" }}>
              <DashboardCard>
                <h2 id="settings-accessibility">Accessibility Preferences</h2>
                <FieldRow label="Mobility device" description="Tunes analysis and route planning for you">
                  <select
                    className="pathsense-select"
                    onChange={(e) => patch({ mobility_type: e.target.value })}
                    value={form.mobility_type}
                  >
                    <option value="wheelchair">Wheelchair</option>
                    <option value="power_chair">Power chair</option>
                    <option value="cane">Cane</option>
                    <option value="walker">Walker</option>
                    <option value="low_vision">Low vision</option>
                    <option value="walking">Walking / none</option>
                  </select>
                </FieldRow>
                <FieldRow label="Avoid hazards" description="Route planner flags reported hazards on your route">
                  <Switch
                    checked={form.avoid_hazards}
                    label="Avoid hazards"
                    onChange={(v) => patch({ avoid_hazards: v })}
                  />
                </FieldRow>
                <FieldRow label="Avoid stairs" description="Prefer step-free paths where the data allows">
                  <Switch
                    checked={form.avoid_stairs}
                    label="Avoid stairs"
                    onChange={(v) => patch({ avoid_stairs: v })}
                  />
                </FieldRow>
                <FieldRow label="Prefer elevators" description="Favour routes and entrances with elevator access">
                  <Switch
                    checked={form.prefer_elevators}
                    label="Prefer elevators"
                    onChange={(v) => patch({ prefer_elevators: v })}
                  />
                </FieldRow>
              </DashboardCard>

              <DashboardCard>
                <h2 id="settings-navigation">Navigation Preferences</h2>
                <FieldRow label="Preferred radius" description="Search radius for nearby reports, in metres (100–10000)">
                  <input
                    className="pathsense-input"
                    max={10000}
                    min={100}
                    onChange={(e) => patch({ preferred_radius: Number(e.target.value) })}
                    step={100}
                    style={{ minWidth: 140 }}
                    type="number"
                    value={form.preferred_radius}
                  />
                </FieldRow>
                <FieldRow label="Units" description="Distance and measurements">
                  <select
                    className="pathsense-select"
                    onChange={(e) => patch({ units: e.target.value })}
                    value={form.units}
                  >
                    <option value="metric">Metric</option>
                    <option value="imperial">Imperial</option>
                  </select>
                </FieldRow>
                <FieldRow label="Voice guidance" description="Spoken recommendations after an analysis (where supported)">
                  <Switch
                    checked={form.voice_guidance}
                    label="Voice guidance"
                    onChange={(v) => patch({ voice_guidance: v })}
                  />
                </FieldRow>
              </DashboardCard>

              <DashboardCard>
                <h2 id="settings-notifications">Notifications</h2>
                <FieldRow label="Notifications enabled" description="Allow PathSense to notify you about nearby hazards">
                  <Switch
                    checked={form.notification_enabled}
                    label="Notifications enabled"
                    onChange={(v) => patch({ notification_enabled: v })}
                  />
                </FieldRow>
              </DashboardCard>

              <DashboardCard>
                <h2 id="settings-appearance">Appearance &amp; Language</h2>
                <FieldRow label="Theme" description="Saved preference; the current UI ships one theme">
                  <div className="pathsense-tabs">
                    {["light", "dark", "system"].map((theme) => (
                      <button
                        className={`pathsense-tab-item ${form.theme === theme ? "pathsense-tab-item-active" : ""}`}
                        key={theme}
                        onClick={() => patch({ theme })}
                        style={{ background: "none", border: "none", cursor: "pointer", font: "inherit", textTransform: "capitalize" }}
                        type="button"
                      >
                        {theme}
                      </button>
                    ))}
                  </div>
                </FieldRow>
                <FieldRow label="Language" description="Preferred interface language">
                  <select
                    className="pathsense-select"
                    onChange={(e) => patch({ language: e.target.value })}
                    value={form.language}
                  >
                    <option value="en">English</option>
                    <option value="bn">Bangla</option>
                  </select>
                </FieldRow>
              </DashboardCard>

              <div style={{ display: "flex", gap: 12, alignItems: "center", flexWrap: "wrap" }}>
                <button
                  className="pathsense-btn pathsense-btn-primary"
                  disabled={update.isPending}
                  onClick={save}
                  type="button"
                >
                  {update.isPending ? "Saving…" : "Save settings"}
                </button>
                {saveMessage ? (
                  <p className="pathsense-text-sm pathsense-text-muted" role="status">
                    {saveMessage}
                  </p>
                ) : null}
              </div>

              <DashboardCard>
                <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                  <h2 id="settings-api" style={{ margin: 0 }}>
                    API Status
                  </h2>
                  <DashboardBadge tone={health.data ? "success" : "error"}>
                    {health.data ? (
                      <>
                        <CheckCircle size={14} /> {health.data.status}
                      </>
                    ) : health.isLoading ? (
                      "Checking…"
                    ) : (
                      "Unreachable"
                    )}
                  </DashboardBadge>
                </div>
                <div style={{ marginTop: 12 }}>
                  {health.data ? (
                    <>
                      <div className="pathsense-meta-row">
                        <span className="pathsense-meta-key">Service</span>
                        <span className="pathsense-meta-val">{health.data.service}</span>
                      </div>
                      <div className="pathsense-meta-row">
                        <span className="pathsense-meta-key">Version</span>
                        <span className="pathsense-meta-val">{health.data.version}</span>
                      </div>
                      <div className="pathsense-meta-row">
                        <span className="pathsense-meta-key">Environment</span>
                        <span className="pathsense-meta-val">{health.data.environment}</span>
                      </div>
                    </>
                  ) : (
                    <p className="pathsense-text-sm pathsense-text-muted">
                      {health.isLoading
                        ? "Checking GET /health…"
                        : getApiErrorMessage(health.error, "The backend did not answer GET /health.")}
                    </p>
                  )}
                </div>
              </DashboardCard>
            </div>
          </div>
        </>
      )}
    </section>
  );
}

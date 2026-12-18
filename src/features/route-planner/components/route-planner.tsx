"use client";

import { ArrowRight, ArrowUpDown, Check, ExternalLink, LocateFixed } from "lucide-react";
import mapboxgl from "mapbox-gl";
import "mapbox-gl/dist/mapbox-gl.css";
import { useEffect, useRef, useState } from "react";

import { DashboardBadge } from "@/features/dashboard/components/dashboard-badge";
import { DashboardCard } from "@/features/dashboard/components/dashboard-card";
import { severityTone } from "@/features/reports/components/reports";
import { usePlanRoute } from "@/hooks/use-api";
import { getApiErrorMessage } from "@/lib/api-error";
import { env } from "@/lib/env";
import type { PlannedRoute } from "@/types/api";

const MAPBOX_TOKEN = env.NEXT_PUBLIC_MAPBOX_ACCESS_TOKEN;
if (MAPBOX_TOKEN) {
  mapboxgl.accessToken = MAPBOX_TOKEN;
}

type Coord = { lat: string; lng: string };

function parseCoord(coord: Coord): [number, number] | null {
  const lat = Number(coord.lat);
  const lng = Number(coord.lng);
  if (!coord.lat || !coord.lng || Number.isNaN(lat) || Number.isNaN(lng)) return null;
  if (Math.abs(lat) > 90 || Math.abs(lng) > 180) return null;
  return [lng, lat]; // API order: [lng, lat]
}

function CoordInputs({
  label,
  value,
  onChange,
}: {
  label: string;
  value: Coord;
  onChange: (coord: Coord) => void;
}) {
  return (
    <fieldset style={{ border: "none", margin: 0, padding: 0 }}>
      <legend className="pathsense-text-xs pathsense-text-muted" style={{ marginBottom: 4 }}>
        {label}
      </legend>
      <div style={{ display: "flex", gap: 6 }}>
        <input
          aria-label={`${label} latitude`}
          className="pathsense-input"
          inputMode="decimal"
          onChange={(e) => onChange({ ...value, lat: e.target.value })}
          placeholder="Lat e.g. 23.8103"
          style={{ width: 150, minWidth: 0 }}
          value={value.lat}
        />
        <input
          aria-label={`${label} longitude`}
          className="pathsense-input"
          inputMode="decimal"
          onChange={(e) => onChange({ ...value, lng: e.target.value })}
          placeholder="Lng e.g. 90.4125"
          style={{ width: 150, minWidth: 0 }}
          value={value.lng}
        />
      </div>
    </fieldset>
  );
}

function MapView({
  origin,
  destination,
  route,
  showHazards,
}: {
  origin: [number, number] | null;
  destination: [number, number] | null;
  route?: PlannedRoute;
  showHazards: boolean;
}) {
  const containerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<mapboxgl.Map | null>(null);
  const markersRef = useRef<mapboxgl.Marker[]>([]);
  const [mapError, setMapError] = useState<string | null>(null);

  useEffect(() => {
    if (!containerRef.current || mapRef.current) return;
    try {
      const map = new mapboxgl.Map({
        container: containerRef.current,
        style: "mapbox://styles/mapbox/streets-v12",
        center: origin ?? [90.4125, 23.8103],
        zoom: 13,
      });
      map.on("error", () => setMapError("The map failed to load (check the Mapbox token). Route details below are still available."));
      mapRef.current = map;
    } catch {
      setMapError("The map could not start in this browser. Route details below are still available.");
    }
    return () => {
      markersRef.current.forEach((marker) => marker.remove());
      markersRef.current = [];
      mapRef.current?.remove();
      mapRef.current = null;
    };
    // Map is created once; origin only seeds the initial centre.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;

    const update = () => {
      markersRef.current.forEach((marker) => marker.remove());
      markersRef.current = [];

      if (origin) {
        markersRef.current.push(
          new mapboxgl.Marker({ color: "#10b981" }).setLngLat(origin).addTo(map),
        );
      }
      if (destination) {
        markersRef.current.push(
          new mapboxgl.Marker({ color: "#3b82f6" }).setLngLat(destination).addTo(map),
        );
      }

      if (route && route.geometry.length > 1) {
        const geojson = {
          type: "Feature" as const,
          properties: {},
          geometry: { type: "LineString" as const, coordinates: route.geometry },
        };
        const source = map.getSource("route") as mapboxgl.GeoJSONSource | undefined;
        if (source) {
          source.setData(geojson);
        } else {
          map.addSource("route", { type: "geojson", data: geojson });
          map.addLayer({
            id: "route",
            type: "line",
            source: "route",
            layout: { "line-join": "round", "line-cap": "round" },
            paint: { "line-color": "#10b981", "line-width": 5 },
          });
        }
        const bounds = route.geometry.reduce(
          (acc, point) => acc.extend(point as [number, number]),
          new mapboxgl.LngLatBounds(route.geometry[0] as [number, number], route.geometry[0] as [number, number]),
        );
        map.fitBounds(bounds, { padding: 48 });
      } else if (origin) {
        map.flyTo({ center: origin, zoom: 14 });
      }

      if (route && showHazards) {
        route.hazards.forEach((hazard) => {
          const popupContent = document.createElement("div");
          const title = document.createElement("strong");
          title.textContent = hazard.type.replaceAll("_", " ");
          const body = document.createElement("div");
          body.textContent = hazard.description;
          popupContent.append(title, body);
          markersRef.current.push(
            new mapboxgl.Marker({ color: hazard.severity === "high" ? "#ef4444" : "#f59e0b" })
              .setLngLat(hazard.location)
              .setPopup(new mapboxgl.Popup().setDOMContent(popupContent))
              .addTo(map),
          );
        });
      }
    };

    if (map.loaded()) update();
    else map.once("load", update);
  }, [origin, destination, route, showHazards]);

  return (
    <DashboardCard style={{ position: "relative", flex: 1, overflow: "hidden", padding: 0, minHeight: 320 }}>
      <div ref={containerRef} style={{ width: "100%", height: "100%", minHeight: 320 }} />
      {mapError ? (
        <div
          role="alert"
          style={{
            position: "absolute",
            top: 16,
            left: 16,
            right: 16,
            zIndex: 4,
            padding: 12,
            border: "2px solid var(--error)",
            borderRadius: 6,
            background: "var(--surface)",
          }}
        >
          <p className="pathsense-text-sm">{mapError}</p>
        </div>
      ) : null}
      {route ? (
        <div
          style={{
            position: "absolute",
            bottom: 16,
            left: 16,
            zIndex: 4,
            width: 250,
            padding: 12,
            border: "2px solid var(--border-color)",
            borderRadius: 6,
            background: "var(--surface)",
            boxShadow: "var(--shadow)",
          }}
        >
          <h3 style={{ marginBottom: 8 }}>{route.name}</h3>
          <p className="pathsense-text-sm">
            {(route.distance / 1000).toFixed(1)} km · {Math.round(route.duration / 60)} min ·
            accessibility score {Math.round(route.accessibility_score)}/100 ·{" "}
            {route.hazards.length} reported hazard{route.hazards.length === 1 ? "" : "s"} near
            this route.
          </p>
        </div>
      ) : null}
    </DashboardCard>
  );
}

function RouteDetails({
  routes,
  selected,
  onSelect,
  hasPlanned,
}: {
  routes: PlannedRoute[];
  selected?: PlannedRoute;
  onSelect: (route: PlannedRoute) => void;
  hasPlanned: boolean;
}) {
  return (
    <DashboardCard style={{ width: 330, overflowY: "auto", padding: 16 }}>
      <h3>Routes</h3>
      {!hasPlanned ? (
        <p className="pathsense-text-sm pathsense-text-muted">
          Enter origin and destination coordinates, then generate a route. Routes come from the
          backend (OSRM) with hazards matched from community reports.
        </p>
      ) : routes.length === 0 ? (
        <p className="pathsense-text-sm pathsense-text-muted">
          The backend returned no route between these coordinates. Check that both points are on
          reachable roads and try again.
        </p>
      ) : (
        <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
          {routes.map((route) => (
            <button
              key={route.id}
              onClick={() => onSelect(route)}
              style={{
                padding: 10,
                border: `2px solid ${selected?.id === route.id ? "var(--pathsense-primary)" : "var(--border-color)"}`,
                borderRadius: 6,
                background: selected?.id === route.id ? "var(--bg-app)" : "var(--surface)",
                cursor: "pointer",
                textAlign: "left",
                font: "inherit",
              }}
              type="button"
            >
              <span style={{ display: "flex", justifyContent: "space-between" }}>
                <span className="pathsense-font-semibold pathsense-text-sm">{route.name}</span>
                <span className="pathsense-font-mono pathsense-text-xs">
                  {Math.round(route.accessibility_score)}/100
                </span>
              </span>
              <span className="pathsense-text-xs pathsense-text-muted">
                {(route.distance / 1000).toFixed(1)} km · {Math.round(route.duration / 60)} min ·{" "}
                {route.hazards.length} hazards
              </span>
            </button>
          ))}
        </div>
      )}

      {selected ? (
        <>
          <div style={{ marginTop: 18 }}>
            <h3>Route statistics</h3>
            <div className="pathsense-meta-row">
              <span className="pathsense-meta-key">Accessibility score</span>
              <span className="pathsense-meta-val">{Math.round(selected.accessibility_score)}/100</span>
            </div>
            <div className="pathsense-meta-row">
              <span className="pathsense-meta-key">Duration</span>
              <span className="pathsense-meta-val">{Math.round(selected.duration / 60)} min</span>
            </div>
            <div className="pathsense-meta-row">
              <span className="pathsense-meta-key">Distance</span>
              <span className="pathsense-meta-val">{(selected.distance / 1000).toFixed(2)} km</span>
            </div>
            <div className="pathsense-meta-row">
              <span className="pathsense-meta-key">Reported hazards near route</span>
              <span className="pathsense-meta-val">{selected.hazards.length}</span>
            </div>
          </div>

          <div style={{ marginTop: 18 }}>
            <h3>Hazards on this route</h3>
            {selected.hazards.length === 0 ? (
              <p className="pathsense-text-sm pathsense-text-muted">
                No community-reported hazards were matched to this route. That means none are
                recorded nearby — not a guarantee the path is clear.
              </p>
            ) : (
              selected.hazards.map((hazard) => (
                <div key={hazard.id} style={{ marginBottom: 10 }}>
                  <DashboardBadge tone={severityTone(hazard.severity)}>
                    {hazard.type.replaceAll("_", " ")} · {hazard.severity}
                  </DashboardBadge>
                  <p className="pathsense-text-sm" style={{ marginTop: 4 }}>
                    {hazard.description}
                  </p>
                </div>
              ))
            )}
          </div>

          {selected.positive_features.length > 0 ? (
            <div style={{ marginTop: 18 }}>
              <h3>Positive features</h3>
              {selected.positive_features.map((feature) => (
                <p className="pathsense-text-sm" key={feature.id} style={{ marginBottom: 6 }}>
                  <Check size={14} /> {feature.type.replaceAll("_", " ")} — {feature.description}
                </p>
              ))}
            </div>
          ) : null}

          <div style={{ marginTop: 18 }}>
            <h3>Turn-by-turn</h3>
            {selected.steps.length === 0 ? (
              <p className="pathsense-text-sm pathsense-text-muted">
                The routing engine returned no step instructions for this route.
              </p>
            ) : (
              selected.steps.map((step, index) => (
                <div className="pathsense-route-step" key={`${step.instruction}-${index}`}>
                  <div className="pathsense-step-marker">{index + 1}</div>
                  <div>
                    <p className="pathsense-font-semibold pathsense-text-sm">{step.instruction}</p>
                    <p className="pathsense-text-xs pathsense-text-muted">
                      {step.distance >= 1000
                        ? `${(step.distance / 1000).toFixed(1)} km`
                        : `${Math.round(step.distance)} m`}
                      {step.duration > 0 ? `, ${Math.max(1, Math.round(step.duration / 60))} min` : ""}
                    </p>
                  </div>
                </div>
              ))
            )}
          </div>
        </>
      ) : null}
    </DashboardCard>
  );
}

export function RoutePlanner() {
  const plan = usePlanRoute();
  const [origin, setOrigin] = useState<Coord>({ lat: "", lng: "" });
  const [destination, setDestination] = useState<Coord>({ lat: "", lng: "" });
  const [mobility, setMobility] = useState("wheelchair");
  const [avoidHazards, setAvoidHazards] = useState(true);
  const [showHazards, setShowHazards] = useState(true);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [formError, setFormError] = useState<string | null>(null);
  const [geoError, setGeoError] = useState<string | null>(null);

  const routes = plan.data?.routes ?? [];
  const selected = routes.find((r) => r.id === selectedId) ?? routes[0];
  const originPoint = parseCoord(origin);
  const destinationPoint = parseCoord(destination);

  function useMyLocation() {
    setGeoError(null);
    if (!navigator.geolocation) {
      setGeoError("Geolocation is not supported in this browser. Enter coordinates manually.");
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (position) =>
        setOrigin({
          lat: position.coords.latitude.toFixed(6),
          lng: position.coords.longitude.toFixed(6),
        }),
      (err) => setGeoError(`Could not get your location: ${err.message}. Enter coordinates manually.`),
      { timeout: 10000 },
    );
  }

  function generate() {
    if (!originPoint || !destinationPoint) {
      setFormError(
        "Enter valid origin and destination coordinates (latitude -90 to 90, longitude -180 to 180), or use your location for the origin.",
      );
      return;
    }
    setFormError(null);
    setSelectedId(null);
    plan.mutate({
      origin: originPoint,
      destination: destinationPoint,
      mobility_type: mobility,
      avoid_hazards: avoidHazards,
    });
  }

  const googleMapsUrl =
    originPoint && destinationPoint
      ? `https://www.google.com/maps/dir/?api=1&origin=${originPoint[1]},${originPoint[0]}&destination=${destinationPoint[1]},${destinationPoint[0]}&travelmode=walking`
      : null;

  return (
    <section style={{ display: "flex", flexDirection: "column", gap: "var(--sp-3)" }}>
      <div>
        <h1>Route Planner</h1>
        <p className="pathsense-text-muted">
          Real routes from the backend routing engine, scored against community-reported hazards.
          Enter coordinates — address search is not available yet.
        </p>
      </div>

      <DashboardCard>
        <div style={{ display: "flex", flexWrap: "wrap", gap: 12, alignItems: "flex-end" }}>
          <CoordInputs label="Origin" onChange={setOrigin} value={origin} />
          <button
            aria-label="Swap origin and destination"
            className="pathsense-btn pathsense-btn-icon"
            onClick={() => {
              setOrigin(destination);
              setDestination(origin);
            }}
            type="button"
          >
            <ArrowUpDown size={16} />
          </button>
          <ArrowRight size={16} style={{ marginBottom: 10 }} />
          <CoordInputs label="Destination" onChange={setDestination} value={destination} />
          <button className="pathsense-btn" onClick={useMyLocation} type="button">
            <LocateFixed size={16} /> My location
          </button>
          <label className="pathsense-text-sm">
            Mobility profile
            <select
              className="pathsense-select"
              onChange={(e) => setMobility(e.target.value)}
              style={{ display: "block", marginTop: 4, minWidth: 170 }}
              value={mobility}
            >
              <option value="wheelchair">Manual wheelchair</option>
              <option value="power_chair">Power chair</option>
              <option value="low_vision">Low vision</option>
              <option value="walking">Walking</option>
            </select>
          </label>
          <label
            className="pathsense-text-sm"
            style={{ display: "flex", gap: 8, alignItems: "center", paddingBottom: 10 }}
          >
            <input
              checked={avoidHazards}
              onChange={(e) => setAvoidHazards(e.target.checked)}
              style={{ width: 16, height: 16 }}
              type="checkbox"
            />
            Prefer hazard-free routes
          </label>
          <button
            className="pathsense-btn pathsense-btn-primary"
            disabled={plan.isPending}
            onClick={generate}
            type="button"
          >
            {plan.isPending ? "Planning…" : "Generate route"}
          </button>
          {selected && googleMapsUrl ? (
            <a className="pathsense-btn" href={googleMapsUrl} rel="noreferrer" target="_blank">
              <ExternalLink size={16} /> Open in Google Maps
            </a>
          ) : null}
        </div>
        {formError ? (
          <p className="pathsense-text-sm" role="alert" style={{ color: "var(--error)", marginTop: 10 }}>
            {formError}
          </p>
        ) : null}
        {geoError ? (
          <p className="pathsense-text-sm" role="alert" style={{ color: "var(--error)", marginTop: 10 }}>
            {geoError}
          </p>
        ) : null}
        {plan.isError ? (
          <p className="pathsense-text-sm" role="alert" style={{ color: "var(--error)", marginTop: 10 }}>
            Route planning failed: {getApiErrorMessage(plan.error)}
          </p>
        ) : null}
      </DashboardCard>

      <div style={{ display: "flex", gap: "var(--sp-3)", minHeight: "calc(100vh - 320px)", flexWrap: "wrap" }}>
        <DashboardCard style={{ width: 230, padding: 16 }}>
          <h3>Map layers</h3>
          <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
            <label style={{ display: "flex", alignItems: "center", gap: 8, cursor: "pointer", fontSize: 13, fontWeight: 500 }}>
              <input
                checked={showHazards}
                onChange={(e) => setShowHazards(e.target.checked)}
                style={{ width: 16, height: 16 }}
                type="checkbox"
              />
              Hazard markers from reports
            </label>
            <p className="pathsense-text-xs pathsense-text-muted">
              Hazards come from community reports matched to the route by the backend. There is no
              live construction or traffic layer.
            </p>
            <div style={{ height: 1, margin: "8px 0", background: "var(--border-color)" }} />
            <h3>How scoring works</h3>
            <p className="pathsense-text-xs pathsense-text-muted">
              The backend scores each route using reported hazards near it for your mobility
              profile. A high score means few recorded hazards — areas with no reports are
              unknown, not confirmed accessible.
            </p>
          </div>
        </DashboardCard>

        {MAPBOX_TOKEN ? (
          <MapView
            destination={destinationPoint}
            origin={originPoint}
            route={selected}
            showHazards={showHazards}
          />
        ) : (
          <DashboardCard
            style={{
              flex: 1,
              minWidth: 300,
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              justifyContent: "center",
              textAlign: "center",
              padding: "var(--sp-4)",
            }}
          >
            <h3>Map unavailable — list view</h3>
            <p className="pathsense-text-sm pathsense-text-muted" style={{ maxWidth: 440, marginTop: 8 }}>
              No Mapbox token is configured (<code>NEXT_PUBLIC_MAPBOX_ACCESS_TOKEN</code> is
              empty), so the map cannot render. This is a list-only fallback: routes, steps, and
              hazards on the right are still real backend results. Add a Mapbox public token to
              enable the map.
            </p>
            {selected ? (
              <p className="pathsense-text-sm" style={{ marginTop: 12 }}>
                Selected: {selected.name} — {(selected.distance / 1000).toFixed(1)} km,{" "}
                {Math.round(selected.duration / 60)} min, score{" "}
                {Math.round(selected.accessibility_score)}/100.
              </p>
            ) : null}
          </DashboardCard>
        )}

        <RouteDetails
          hasPlanned={plan.isSuccess}
          onSelect={(route) => setSelectedId(route.id)}
          routes={routes}
          selected={selected}
        />
      </div>
    </section>
  );
}

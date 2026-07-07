"use client";

import { useState, useEffect, useRef } from "react";
import { ArrowRight, Check } from "lucide-react";
import mapboxgl from "mapbox-gl";
import "mapbox-gl/dist/mapbox-gl.css";

import { DashboardCard } from "@/features/dashboard/components/dashboard-card";
import { usePlanRoute } from "@/hooks/use-api";
import { env } from "@/lib/env";
import type { PlannedRoute } from "@/types/api";

// Configure Mapbox
mapboxgl.accessToken = env.NEXT_PUBLIC_MAPBOX_ACCESS_TOKEN;

function RoutePlannerHeader() {
  const [startAddress, setStartAddress] = useState("Current Location");
  const [endAddress, setEndAddress] = useState("City Library");
  const planRouteMutation = usePlanRoute();

  const handleGenerateRoute = () => {
    // Mock coordinates (New York City area)
    planRouteMutation.mutate({
      origin: [-73.98513, 40.758092],
      destination: [-73.980096, 40.752726],
      mobility_type: "wheelchair",
      avoid_hazards: true,
    });
  };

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
          value={startAddress}
          onChange={(e) => setStartAddress(e.target.value)}
        />
        <ArrowRight size={16} />
        <input
          className="pathsense-input"
          placeholder="End: City Library"
          style={{ width: 200 }}
          value={endAddress}
          onChange={(e) => setEndAddress(e.target.value)}
        />
        <button
          className="pathsense-btn pathsense-btn-primary"
          type="button"
          onClick={handleGenerateRoute}
          disabled={planRouteMutation.isPending}
        >
          {planRouteMutation.isPending ? "Generating..." : "Generate Route"}
        </button>
      </div>
    </div>
  );
}

function LayerPanel() {
  const routeLayers = [
    { label: "Accessibility Scoring", enabled: true },
    { label: "Hazard Detection", enabled: true },
    { label: "Community Reports", enabled: true },
    { label: "Live Construction", enabled: false },
  ];
  const routeProfiles = [
    { label: "Manual Wheelchair", selected: true },
    { label: "Power Chair", selected: false },
    { label: "Low Vision", selected: false },
  ];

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
      </div>
    </DashboardCard>
  );
}

function MapContainer({ selectedRoute }: { selectedRoute?: PlannedRoute }) {
  const mapContainerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<mapboxgl.Map | null>(null);
  const markersRef = useRef<mapboxgl.Marker[]>([]);

  useEffect(() => {
    if (!mapContainerRef.current) return;

    const map = new mapboxgl.Map({
      container: mapContainerRef.current,
      style: "mapbox://styles/mapbox/streets-v12",
      center: [-73.98513, 40.758092], // NYC
      zoom: 14,
    });

    mapRef.current = map;

    return () => {
      markersRef.current.forEach((marker) => marker.remove());
      markersRef.current = [];
      map.remove();
    };
  }, []);

  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;

    const updateMap = () => {
      // Remove existing markers
      markersRef.current.forEach((marker) => marker.remove());
      markersRef.current = [];

      // Add start and end markers
      const startMarker = new mapboxgl.Marker({ color: "#10b981" })
        .setLngLat([-73.98513, 40.758092])
        .addTo(map);
      markersRef.current.push(startMarker);

      const endMarker = new mapboxgl.Marker({ color: "#3b82f6" })
        .setLngLat([-73.980096, 40.752726])
        .addTo(map);
      markersRef.current.push(endMarker);

      if (selectedRoute) {
        // Add route line
        const geojson = {
          type: "Feature" as const,
          properties: {},
          geometry: {
            type: "LineString" as const,
            coordinates: selectedRoute.geometry,
          },
        };

        if (map.getSource("route")) {
          (map.getSource("route") as mapboxgl.GeoJSONSource).setData(geojson);
        } else {
          map.addSource("route", {
            type: "geojson",
            data: geojson,
          });

          map.addLayer({
            id: "route",
            type: "line",
            source: "route",
            layout: {
              "line-join": "round",
              "line-cap": "round",
            },
            paint: {
              "line-color": "#10b981",
              "line-width": 5,
            },
          });
        }

        // Add hazard markers
        selectedRoute.hazards.forEach((hazard) => {
          const hazardMarker = new mapboxgl.Marker({
            color: hazard.severity === "high" ? "#ef4444" : "#f59e0b",
          })
            .setLngLat(hazard.location)
            .setPopup(
              new mapboxgl.Popup().setHTML(`
                <strong>${hazard.type}</strong><br/>
                ${hazard.description}
              `)
            )
            .addTo(map);
          markersRef.current.push(hazardMarker);
        });
      }
    };

    if (map.loaded()) {
      updateMap();
    } else {
      map.on("load", updateMap);
    }
  }, [selectedRoute]);

  return (
    <div style={{ display: "flex", flex: 1, flexDirection: "column", gap: "var(--sp-2)" }}>
      <DashboardCard
        style={{
          position: "relative",
          flex: 1,
          overflow: "hidden",
          padding: 0,
        }}
      >
        <div
          ref={mapContainerRef}
          style={{
            width: "100%",
            height: "100%",
          }}
        />
        {selectedRoute && (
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
        )}
      </DashboardCard>
      <DashboardCard style={{ height: 120, padding: 12 }}>
        <h3 style={{ marginBottom: 8 }}>Elevation & Friction Profile</h3>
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

function RouteInfoPanel({
  routes,
  selectedRoute,
  onSelectRoute,
}: {
  routes?: PlannedRoute[];
  selectedRoute?: PlannedRoute;
  onSelectRoute?: (route: PlannedRoute) => void;
}) {
  return (
    <DashboardCard style={{ width: 310, overflowY: "auto", padding: 16 }}>
      <h3>Turn-by-turn</h3>
      {selectedRoute &&
        selectedRoute.steps.map((step, index) => (
          <div className="pathsense-route-step" key={index}>
            <div
              className={`pathsense-step-marker ${index === 0 ? "pathsense-step-marker-done" : ""}`}
            >
              {index === 0 ? <Check size={11} /> : index + 1}
            </div>
            <div>
              <p className="pathsense-font-semibold pathsense-text-sm">{step.instruction}</p>
              <p className="pathsense-text-xs pathsense-text-muted">
                {(step.distance / 1000).toFixed(1)} km, {Math.round(step.duration / 60)} min
              </p>
            </div>
          </div>
        ))}
      {selectedRoute && (
        <div style={{ marginTop: 18 }}>
          <h3>Route Statistics</h3>
          <div className="pathsense-meta-row">
            <span className="pathsense-meta-key">Route Score</span>
            <span className="pathsense-meta-val">{selectedRoute.accessibility_score}</span>
          </div>
          <div className="pathsense-meta-row">
            <span className="pathsense-meta-key">Duration</span>
            <span className="pathsense-meta-val">{Math.round(selectedRoute.duration / 60)} min</span>
          </div>
          <div className="pathsense-meta-row">
            <span className="pathsense-meta-key">Distance</span>
            <span className="pathsense-meta-val">{(selectedRoute.distance / 1000).toFixed(1)} km</span>
          </div>
          <div className="pathsense-meta-row">
            <span className="pathsense-meta-key">Hazards Avoided</span>
            <span className="pathsense-meta-val">{selectedRoute.hazards.length}</span>
          </div>
        </div>
      )}
      {routes && routes.length > 0 && (
        <div style={{ display: "flex", flexDirection: "column", gap: 8, marginTop: 16 }}>
          {routes.map((route) => (
            <div
              key={route.id}
              onClick={() => onSelectRoute?.(route)}
              style={{
                padding: 10,
                border: `2px solid ${selectedRoute?.id === route.id ? "var(--pathsense-primary)" : "var(--border-color)"}`,
                borderRadius: 6,
                background: selectedRoute?.id === route.id ? "var(--bg-app)" : "var(--surface)",
                cursor: "pointer",
              }}
            >
              <div style={{ display: "flex", justifyContent: "space-between" }}>
                <p className="pathsense-font-semibold pathsense-text-sm">{route.name}</p>
                <span className="pathsense-font-mono pathsense-text-xs">{route.accessibility_score}</span>
              </div>
              <p className="pathsense-text-xs pathsense-text-muted">
                {(route.distance / 1000).toFixed(1)} km · {Math.round(route.duration / 60)} min
              </p>
            </div>
          ))}
        </div>
      )}
    </DashboardCard>
  );
}

export function RoutePlanner() {
  const planRouteMutation = usePlanRoute();
  const [selectedRoute, setSelectedRoute] = useState<PlannedRoute | undefined>();

  const routes = planRouteMutation.data?.routes;

  useEffect(() => {
    if (routes && routes.length > 0 && !selectedRoute) {
      setSelectedRoute(routes[0]);
    }
  }, [routes, selectedRoute]);

  return (
    <section style={{ display: "flex", flexDirection: "column", gap: "var(--sp-3)" }}>
      <RoutePlannerHeader />
      {planRouteMutation.isError && (
        <DashboardCard style={{ color: "var(--error)", padding: "var(--sp-3)" }}>
          Error: {planRouteMutation.error.message}
        </DashboardCard>
      )}
      <div style={{ display: "flex", gap: "var(--sp-3)", height: "calc(100vh - 160px)" }}>
        <LayerPanel />
        <MapContainer selectedRoute={selectedRoute} />
        <RouteInfoPanel
          routes={routes}
          selectedRoute={selectedRoute}
          onSelectRoute={setSelectedRoute}
        />
      </div>
    </section>
  );
}

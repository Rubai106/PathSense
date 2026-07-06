import { DashboardCard } from "@/features/dashboard/components/dashboard-card";
import { TelemetryList } from "@/features/live-camera/components/telemetry-list";
import { modelTelemetry } from "@/features/live-camera/data/live-camera-data";

export function TelemetryCard() {
  return (
    <DashboardCard style={{ padding: 16 }}>
      <h3>Telemetry</h3>
      <TelemetryList items={modelTelemetry} />
    </DashboardCard>
  );
}

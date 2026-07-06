import { DashboardBadge } from "@/features/dashboard/components/dashboard-badge";
import { DashboardCard } from "@/features/dashboard/components/dashboard-card";
import { QuickActions } from "@/features/dashboard/components/quick-actions";
import { recentAiSessions } from "@/features/dashboard/data/dashboard-data";

export function RecentAISessions() {
  return (
    <DashboardCard className="pathsense-col-8">
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          marginBottom: 16,
        }}
      >
        <h3>Recent AI Sessions</h3>
        <QuickActions label="View All" />
      </div>
      <table className="pathsense-data-table">
        <thead>
          <tr>
            <th>Location / Node</th>
            <th>Model Used</th>
            <th>Status</th>
            <th>Confidence</th>
          </tr>
        </thead>
        <tbody>
          {recentAiSessions.map((session) => (
            <tr key={`${session.location}-${session.model}`}>
              <td className="pathsense-font-medium">{session.location}</td>
              <td>
                <span className="pathsense-font-mono pathsense-text-xs">{session.model}</span>
              </td>
              <td>
                <DashboardBadge tone={session.statusTone}>{session.status}</DashboardBadge>
              </td>
              <td className="pathsense-font-mono pathsense-text-xs">{session.confidence}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </DashboardCard>
  );
}

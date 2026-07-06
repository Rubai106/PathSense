import { CommandPalette } from "@/components/layout/command-palette";
import { Sidebar } from "@/components/layout/sidebar";
import { TopNavigation } from "@/components/layout/top-navigation";

type AppShellProps = {
  children: React.ReactNode;
};

export function AppShell({ children }: AppShellProps) {
  return (
    <div className="pathsense-app-container">
      <Sidebar />
      <main className="pathsense-main">
        <TopNavigation />
        <div className="pathsense-content-scroll">{children}</div>
      </main>
      <CommandPalette />
    </div>
  );
}

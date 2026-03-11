import { PanelLeft } from "lucide-react";
import { useUIStore } from "@/store/uiStore";
import { useTheme } from "@/hooks/useTheme";
import { Sidebar } from "./Sidebar";
import { cn } from "@/lib/utils";

interface AppShellProps {
  children: React.ReactNode;
}

export function AppShell({ children }: AppShellProps) {
  const toggleSidebar = useUIStore((s) => s.toggleSidebar);
  const sidebarOpen = useUIStore((s) => s.sidebarOpen);
  useTheme(); // applies dark/light class to <html>

  return (
    <div className="flex h-screen overflow-hidden bg-surface dark:bg-surface-dark">
      <Sidebar />
      <div className="flex flex-col flex-1 min-w-0">
        {/* Topbar */}
        <header className="flex items-center gap-2 px-4 h-14 border-b border-surface-subtle dark:border-surface-dark-subtle shrink-0">
          <button
            onClick={toggleSidebar}
            className="p-1.5 rounded-md text-gray-500 hover:bg-surface-subtle dark:hover:bg-surface-dark-subtle transition-colors"
            aria-label={sidebarOpen ? "Collapse sidebar" : "Expand sidebar"}
          >
            <PanelLeft size={18} />
          </button>
        </header>

        {/* Main content */}
        <main className={cn("flex-1 overflow-auto p-6")}>{children}</main>
      </div>
    </div>
  );
}

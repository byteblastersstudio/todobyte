import { useState } from "react";
import { NavLink, useNavigate } from "react-router-dom";
import {
  LayoutDashboard,
  LayoutGrid,
  CalendarDays,
  Settings,
  Plus,
  FolderOpen,
  Trash2,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { useUIStore } from "@/store/uiStore";
import { useProjects, useDeleteProject } from "@/hooks/useProjects";
import { ProjectModal } from "@/components/project/ProjectModal";

const navItems = [
  { to: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { to: "/board", label: "Board", icon: LayoutGrid },
  { to: "/timeline", label: "Timeline", icon: CalendarDays },
] as const;

export function Sidebar() {
  const sidebarOpen = useUIStore((s) => s.sidebarOpen);
  const selectedProjectId = useUIStore((s) => s.selectedProjectId);
  const setSelectedProjectId = useUIStore((s) => s.setSelectedProjectId);
  const [showProjectModal, setShowProjectModal] = useState(false);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const { data: projects = [] } = useProjects();
  const deleteProject = useDeleteProject();
  const navigate = useNavigate();

  function handleSelectProject(id: string | null) {
    setSelectedProjectId(id);
    navigate("/board");
  }

  return (
    <>
      <aside
        className={cn(
          "flex flex-col h-full bg-surface-muted dark:bg-surface-dark-muted border-r border-surface-subtle dark:border-surface-dark-subtle transition-all duration-200",
          sidebarOpen ? "w-52" : "w-14",
        )}
      >
        {/* Logo */}
        <div className="flex items-center gap-2.5 px-4 h-14 border-b border-surface-subtle dark:border-surface-dark-subtle">
          <div className="w-7 h-7 rounded-lg bg-brand-500 flex items-center justify-center text-white font-bold text-sm shrink-0">
            T
          </div>
          {sidebarOpen && (
            <span className="font-semibold text-sm text-gray-900 dark:text-gray-100 truncate">
              TodoByte
            </span>
          )}
        </div>

        {/* Nav */}
        <nav className="flex flex-col gap-0.5 p-2 pt-3">
          {navItems.map(({ to, label, icon: Icon }) => (
            <NavLink
              key={to}
              to={to}
              className={({ isActive }) =>
                cn(
                  "flex items-center gap-2.5 rounded-lg px-2.5 py-2 text-sm transition-colors",
                  isActive
                    ? "bg-brand-100 text-brand-700 dark:bg-brand-900/40 dark:text-brand-300 font-medium"
                    : "text-gray-600 dark:text-gray-400 hover:bg-surface-subtle dark:hover:bg-surface-dark-subtle hover:text-gray-900 dark:hover:text-gray-100",
                )
              }
            >
              <Icon size={16} className="shrink-0" />
              {sidebarOpen && <span className="truncate">{label}</span>}
            </NavLink>
          ))}
        </nav>

        {/* Projects section */}
        <div className="flex-1 flex flex-col overflow-hidden px-2 pt-3 pb-2">
          {sidebarOpen && (
            <div className="flex items-center justify-between mb-1.5 px-0.5">
              <span className="text-xs font-medium text-gray-400 uppercase tracking-wider">
                Projects
              </span>
              <button
                onClick={() => setShowProjectModal(true)}
                className="p-0.5 rounded text-gray-400 hover:text-brand-500 hover:bg-surface-subtle dark:hover:bg-surface-dark-subtle transition-colors"
                title="New project"
              >
                <Plus size={13} />
              </button>
            </div>
          )}

          <div className="flex flex-col gap-0.5 overflow-y-auto flex-1">
            {/* All Tasks (no project filter) */}
            <button
              onClick={() => handleSelectProject(null)}
              className={cn(
                "flex items-center gap-2.5 rounded-lg px-2.5 py-2 text-sm transition-colors w-full text-left",
                selectedProjectId === null
                  ? "bg-brand-100 text-brand-700 dark:bg-brand-900/40 dark:text-brand-300 font-medium"
                  : "text-gray-600 dark:text-gray-400 hover:bg-surface-subtle dark:hover:bg-surface-dark-subtle hover:text-gray-900 dark:hover:text-gray-100",
              )}
            >
              <FolderOpen size={14} className="shrink-0" />
              {sidebarOpen && <span className="truncate">All Tasks</span>}
            </button>

            {/* Individual projects */}
            {projects.map((project) => (
              <div key={project.id} className="group relative">
                <button
                  onClick={() => handleSelectProject(project.id)}
                  className={cn(
                    "flex items-center gap-2.5 rounded-lg px-2.5 py-2 text-sm transition-colors w-full text-left",
                    selectedProjectId === project.id
                      ? "bg-brand-100 text-brand-700 dark:bg-brand-900/40 dark:text-brand-300 font-medium"
                      : "text-gray-600 dark:text-gray-400 hover:bg-surface-subtle dark:hover:bg-surface-dark-subtle hover:text-gray-900 dark:hover:text-gray-100",
                  )}
                >
                  <span className="shrink-0 text-sm leading-none">
                    {project.icon}
                  </span>
                  {sidebarOpen && (
                    <>
                      <span className="truncate flex-1 pr-4">
                        {project.name}
                      </span>
                      <span
                        className="w-2 h-2 rounded-full shrink-0 opacity-60 group-hover:opacity-0 transition-opacity"
                        style={{ background: project.color }}
                      />
                    </>
                  )}
                </button>
                {sidebarOpen && (
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      setConfirmDeleteId(project.id);
                    }}
                    className="absolute right-1.5 top-1/2 -translate-y-1/2 p-1 rounded opacity-0 group-hover:opacity-100 text-gray-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 transition-all"
                    title="Delete project"
                  >
                    <Trash2 size={11} />
                  </button>
                )}
              </div>
            ))}

            {/* Add project shortcut when collapsed */}
            {!sidebarOpen && (
              <button
                onClick={() => setShowProjectModal(true)}
                className="flex items-center justify-center rounded-lg p-2 text-gray-400 hover:bg-surface-subtle dark:hover:bg-surface-dark-subtle hover:text-brand-500 transition-colors w-full"
                title="New project"
              >
                <Plus size={14} />
              </button>
            )}
          </div>
        </div>

        {/* Footer — Settings nav */}
        <div className="p-2 border-t border-surface-subtle dark:border-surface-dark-subtle">
          <NavLink
            to="/settings"
            className={({ isActive }) =>
              cn(
                "flex items-center gap-2.5 rounded-lg px-2.5 py-2 text-sm transition-colors w-full",
                isActive
                  ? "bg-brand-100 text-brand-700 dark:bg-brand-900/40 dark:text-brand-300 font-medium"
                  : "text-gray-500 hover:bg-surface-subtle dark:hover:bg-surface-dark-subtle hover:text-gray-900 dark:hover:text-gray-100",
              )
            }
          >
            <Settings size={16} className="shrink-0" />
            {sidebarOpen && <span>Settings</span>}
          </NavLink>
        </div>
      </aside>

      {showProjectModal && (
        <ProjectModal onClose={() => setShowProjectModal(false)} />
      )}

      {/* Delete project confirmation */}
      {confirmDeleteId &&
        (() => {
          const project = projects.find((p) => p.id === confirmDeleteId);
          if (!project) return null;
          return (
            <div
              className="fixed inset-0 z-50 flex items-center justify-center bg-black/30 backdrop-blur-sm"
              onClick={() => setConfirmDeleteId(null)}
            >
              <div
                className="bg-white dark:bg-surface-dark-muted rounded-xl shadow-xl w-80 mx-4 p-5"
                onClick={(e) => e.stopPropagation()}
              >
                <div className="flex items-center gap-2.5 mb-2">
                  <span className="text-xl">{project.icon}</span>
                  <h3 className="text-sm font-semibold text-gray-900 dark:text-gray-100">
                    Delete "{project.name}"?
                  </h3>
                </div>
                <p className="text-xs text-gray-500 dark:text-gray-400 mb-5">
                  The project will be removed. Tasks will remain and become
                  unassigned.
                </p>
                <div className="flex gap-2 justify-end">
                  <button
                    onClick={() => setConfirmDeleteId(null)}
                    className="px-3 py-1.5 text-xs rounded-lg text-gray-600 dark:text-gray-400 hover:bg-surface-subtle dark:hover:bg-surface-dark-subtle transition-colors"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={async () => {
                      await deleteProject.mutateAsync(confirmDeleteId);
                      if (selectedProjectId === confirmDeleteId)
                        setSelectedProjectId(null);
                      setConfirmDeleteId(null);
                    }}
                    disabled={deleteProject.isPending}
                    className="px-3 py-1.5 text-xs font-medium rounded-lg bg-red-500 text-white hover:bg-red-600 disabled:opacity-50 transition-colors"
                  >
                    {deleteProject.isPending ? "Deleting…" : "Delete"}
                  </button>
                </div>
              </div>
            </div>
          );
        })()}
    </>
  );
}

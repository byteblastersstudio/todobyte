import { useState, useEffect } from "react";
import { X } from "lucide-react";
import { cn } from "@/lib/utils";
import { useCreateProject, useUpdateProject } from "@/hooks/useProjects";
import type { Project } from "@todobyte/types";

const PRESET_COLORS = [
  "#3b6eff",
  "#10b981",
  "#f59e0b",
  "#ef4444",
  "#8b5cf6",
  "#ec4899",
  "#06b6d4",
  "#64748b",
];

const PRESET_ICONS = [
  "📁",
  "🚀",
  "💼",
  "🎯",
  "🛠️",
  "📚",
  "🌐",
  "🎨",
  "💡",
  "🏠",
  "🔬",
  "📱",
  "🎵",
  "🏋️",
  "🌱",
  "⭐",
];

interface ProjectModalProps {
  project?: Project; // if present → edit mode
  onClose: () => void;
}

export function ProjectModal({ project, onClose }: ProjectModalProps) {
  const [name, setName] = useState(project?.name ?? "");
  const [description, setDescription] = useState(project?.description ?? "");
  const [color, setColor] = useState(project?.color ?? "#3b6eff");
  const [icon, setIcon] = useState(project?.icon ?? "📁");

  const createProject = useCreateProject();
  const updateProject = useUpdateProject();
  const isPending = createProject.isPending || updateProject.isPending;

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") onClose();
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!name.trim()) return;

    if (project) {
      await updateProject.mutateAsync({
        id: project.id,
        input: {
          name: name.trim(),
          description: description.trim() || null,
          color,
          icon,
        },
      });
    } else {
      await createProject.mutateAsync({
        name: name.trim(),
        description: description.trim() || null,
        color,
        icon,
      });
    }
    onClose();
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/30 backdrop-blur-sm"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="bg-white dark:bg-surface-dark-muted rounded-xl shadow-xl w-full max-w-sm mx-4 p-6">
        {/* Header */}
        <div className="flex items-center justify-between mb-5">
          <h2 className="text-base font-semibold text-gray-900 dark:text-gray-100">
            {project ? "Edit Project" : "New Project"}
          </h2>
          <button
            onClick={onClose}
            className="p-1.5 rounded-md text-gray-400 hover:bg-surface-subtle dark:hover:bg-surface-dark-subtle transition-colors"
          >
            <X size={16} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          {/* Icon picker */}
          <div>
            <label className="block text-xs font-medium text-gray-700 dark:text-gray-300 mb-2">
              Icon
            </label>
            <div className="flex flex-wrap gap-1.5">
              {PRESET_ICONS.map((e) => (
                <button
                  key={e}
                  type="button"
                  onClick={() => setIcon(e)}
                  className={cn(
                    "w-8 h-8 flex items-center justify-center rounded-lg text-base transition-colors",
                    icon === e
                      ? "ring-2 ring-offset-1 ring-brand-500 bg-brand-50 dark:bg-brand-900/30"
                      : "hover:bg-surface-subtle dark:hover:bg-surface-dark-subtle",
                  )}
                >
                  {e}
                </button>
              ))}
            </div>
          </div>

          {/* Color picker */}
          <div>
            <label className="block text-xs font-medium text-gray-700 dark:text-gray-300 mb-2">
              Color
            </label>
            <div className="flex gap-2 flex-wrap">
              {PRESET_COLORS.map((c) => (
                <button
                  key={c}
                  type="button"
                  onClick={() => setColor(c)}
                  className={cn(
                    "w-6 h-6 rounded-full transition-transform",
                    color === c &&
                      "ring-2 ring-offset-2 ring-gray-400 scale-110",
                  )}
                  style={{ background: c }}
                />
              ))}
            </div>
          </div>

          {/* Name */}
          <div>
            <label className="block text-xs font-medium text-gray-700 dark:text-gray-300 mb-1.5">
              Name <span className="text-red-500">*</span>
            </label>
            <input
              autoFocus
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Work, Personal, Fitness…"
              className="w-full px-3 py-2 text-sm rounded-lg border border-surface-subtle dark:border-surface-dark-subtle bg-white dark:bg-surface-dark focus:outline-none focus:ring-2 focus:ring-brand-400 dark:text-gray-100 placeholder:text-gray-400"
            />
          </div>

          {/* Description */}
          <div>
            <label className="block text-xs font-medium text-gray-700 dark:text-gray-300 mb-1.5">
              Description
            </label>
            <input
              type="text"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Short description (optional)"
              className="w-full px-3 py-2 text-sm rounded-lg border border-surface-subtle dark:border-surface-dark-subtle bg-white dark:bg-surface-dark focus:outline-none focus:ring-2 focus:ring-brand-400 dark:text-gray-100 placeholder:text-gray-400"
            />
          </div>

          {/* Preview */}
          <div className="flex items-center gap-2 p-2.5 rounded-lg bg-surface-muted dark:bg-surface-dark-subtle">
            <span className="text-xl">{icon}</span>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-gray-900 dark:text-gray-100 truncate">
                {name || "Project name"}
              </p>
              {description && (
                <p className="text-xs text-gray-400 truncate">{description}</p>
              )}
            </div>
            <div
              className="w-3 h-3 rounded-full shrink-0"
              style={{ background: color }}
            />
          </div>

          {/* Actions */}
          <div className="flex items-center justify-end gap-2 pt-1">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-sm rounded-lg text-gray-600 dark:text-gray-400 hover:bg-surface-subtle dark:hover:bg-surface-dark-subtle transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={!name.trim() || isPending}
              className={cn(
                "px-4 py-2 text-sm font-medium rounded-lg bg-brand-500 text-white hover:bg-brand-600 transition-colors",
                (!name.trim() || isPending) && "opacity-50 cursor-not-allowed",
              )}
            >
              {isPending
                ? "Saving…"
                : project
                  ? "Save Changes"
                  : "Create Project"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

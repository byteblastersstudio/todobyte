import { useState } from "react";
import { X } from "lucide-react";
import { cn } from "@/lib/utils";
import { useCreateTask } from "@/hooks/useTasks";
import { useProjects } from "@/hooks/useProjects";
import { useUIStore } from "@/store/uiStore";
import type { TaskStatus, TaskPriority } from "@todobyte/types";

interface AddTaskModalProps {
  defaultStatus?: TaskStatus;
  onClose: () => void;
}

export function AddTaskModal({
  defaultStatus = "todo",
  onClose,
}: AddTaskModalProps) {
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [status, setStatus] = useState<TaskStatus>(defaultStatus);
  const [priority, setPriority] = useState<TaskPriority>("medium");
  const [dueDate, setDueDate] = useState("");
  const selectedProjectId = useUIStore((s) => s.selectedProjectId);
  const [projectId, setProjectId] = useState<string | null>(selectedProjectId);

  const { data: projects = [] } = useProjects();
  const createTask = useCreateTask();

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!title.trim()) return;

    await createTask.mutateAsync({
      title: title.trim(),
      description: description.trim() || null,
      status,
      priority,
      dueDate: dueDate || null,
      projectId: projectId,
    });

    onClose();
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/30 backdrop-blur-sm"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="bg-white dark:bg-surface-dark-muted rounded-xl shadow-xl w-full max-w-md mx-4 p-6">
        {/* Header */}
        <div className="flex items-center justify-between mb-5">
          <h2 className="text-base font-semibold text-gray-900 dark:text-gray-100">
            New Task
          </h2>
          <button
            onClick={onClose}
            className="p-1.5 rounded-md text-gray-400 hover:bg-surface-subtle dark:hover:bg-surface-dark-subtle transition-colors"
          >
            <X size={16} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          {/* Title */}
          <div>
            <label className="block text-xs font-medium text-gray-700 dark:text-gray-300 mb-1.5">
              Title <span className="text-red-500">*</span>
            </label>
            <input
              autoFocus
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="What needs to be done?"
              className="w-full px-3 py-2 text-sm rounded-lg border border-surface-subtle dark:border-surface-dark-subtle bg-white dark:bg-surface-dark focus:outline-none focus:ring-2 focus:ring-brand-400 dark:text-gray-100 placeholder:text-gray-400"
            />
          </div>

          {/* Description */}
          <div>
            <label className="block text-xs font-medium text-gray-700 dark:text-gray-300 mb-1.5">
              Description
            </label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Add more details..."
              rows={2}
              className="w-full px-3 py-2 text-sm rounded-lg border border-surface-subtle dark:border-surface-dark-subtle bg-white dark:bg-surface-dark focus:outline-none focus:ring-2 focus:ring-brand-400 dark:text-gray-100 placeholder:text-gray-400 resize-none"
            />
          </div>

          {/* Status + Priority row */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-gray-700 dark:text-gray-300 mb-1.5">
                Status
              </label>
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value as TaskStatus)}
                className="w-full px-3 py-2 text-sm rounded-lg border border-surface-subtle dark:border-surface-dark-subtle bg-white dark:bg-surface-dark focus:outline-none focus:ring-2 focus:ring-brand-400 dark:text-gray-100"
              >
                <option value="todo">To Do</option>
                <option value="in_progress">In Progress</option>
                <option value="done">Done</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-medium text-gray-700 dark:text-gray-300 mb-1.5">
                Priority
              </label>
              <select
                value={priority}
                onChange={(e) => setPriority(e.target.value as TaskPriority)}
                className="w-full px-3 py-2 text-sm rounded-lg border border-surface-subtle dark:border-surface-dark-subtle bg-white dark:bg-surface-dark focus:outline-none focus:ring-2 focus:ring-brand-400 dark:text-gray-100"
              >
                <option value="low">Low</option>
                <option value="medium">Medium</option>
                <option value="high">High</option>
              </select>
            </div>
          </div>

          {/* Due date */}
          <div>
            <label className="block text-xs font-medium text-gray-700 dark:text-gray-300 mb-1.5">
              Due Date
            </label>
            <input
              type="date"
              value={dueDate}
              onChange={(e) => setDueDate(e.target.value)}
              className="w-full px-3 py-2 text-sm rounded-lg border border-surface-subtle dark:border-surface-dark-subtle bg-white dark:bg-surface-dark focus:outline-none focus:ring-2 focus:ring-brand-400 dark:text-gray-100"
            />
          </div>

          {/* Project */}
          {projects.length > 0 && (
            <div>
              <label className="block text-xs font-medium text-gray-700 dark:text-gray-300 mb-1.5">
                Project
              </label>
              <select
                value={projectId ?? ""}
                onChange={(e) => setProjectId(e.target.value || null)}
                className="w-full px-3 py-2 text-sm rounded-lg border border-surface-subtle dark:border-surface-dark-subtle bg-white dark:bg-surface-dark focus:outline-none focus:ring-2 focus:ring-brand-400 dark:text-gray-100"
              >
                <option value="">No project</option>
                {projects.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.icon} {p.name}
                  </option>
                ))}
              </select>
            </div>
          )}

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
              disabled={!title.trim() || createTask.isPending}
              className={cn(
                "px-4 py-2 text-sm font-medium rounded-lg bg-brand-500 text-white hover:bg-brand-600 transition-colors",
                (!title.trim() || createTask.isPending) &&
                  "opacity-50 cursor-not-allowed",
              )}
            >
              {createTask.isPending ? "Adding..." : "Add Task"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

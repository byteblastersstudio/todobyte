import { useState, useMemo, useRef, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Search, ArrowRight } from "lucide-react";
import { cn } from "@/lib/utils";
import { useUIStore } from "@/store/uiStore";
import type { Task, Project } from "@todobyte/types";

interface GlobalSearchProps {
  tasks: Task[];
  projects: Project[];
}

const statusLabel: Record<Task["status"], string> = {
  todo: "To Do",
  in_progress: "In Progress",
  done: "Done",
};

const statusStyles: Record<Task["status"], string> = {
  done: "bg-green-100 text-green-700 dark:bg-green-900/40 dark:text-green-400",
  in_progress:
    "bg-brand-100 text-brand-700 dark:bg-brand-900/40 dark:text-brand-300",
  todo: "bg-gray-100 text-gray-600 dark:bg-gray-700 dark:text-gray-300",
};

export function GlobalSearch({ tasks, projects }: GlobalSearchProps) {
  const [query, setQuery] = useState("");
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const navigate = useNavigate();
  const setSelectedProjectId = useUIStore((s) => s.setSelectedProjectId);

  const projectMap = useMemo(
    () => new Map(projects.map((p) => [p.id, p])),
    [projects],
  );

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return [];
    return tasks
      .filter(
        (t) =>
          t.title.toLowerCase().includes(q) ||
          (t.description?.toLowerCase().includes(q) ?? false),
      )
      .slice(0, 8); // cap at 8 for overlay
  }, [query, tasks]);

  // Close dropdown when clicking outside
  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (
        containerRef.current &&
        !containerRef.current.contains(e.target as Node)
      ) {
        setOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  function handleResultClick(task: Task) {
    // Set project filter to match the task's project
    setSelectedProjectId(task.projectId ?? null);
    // Navigate to board, passing the task id so it auto-opens
    navigate("/board", { state: { openTaskId: task.id } });
    setQuery("");
    setOpen(false);
  }

  function handleKeyDown(e: React.KeyboardEvent) {
    if (e.key === "Escape") {
      setQuery("");
      setOpen(false);
      inputRef.current?.blur();
    }
  }

  return (
    <>
      {/* Blur backdrop — rendered behind dropdown, covers the page */}
      {open && query.trim() && (
        <div
          className="fixed inset-0 z-40 bg-black/20 backdrop-blur-sm"
          onMouseDown={() => {
            setOpen(false);
            setQuery("");
          }}
        />
      )}

      <div
        ref={containerRef}
        className="relative w-full max-w-2xl mx-auto z-50"
      >
        {/* Search input */}
        <div
          className={cn(
            "flex items-center gap-3 px-4 py-3 rounded-xl border bg-white dark:bg-surface-dark transition-all",
            open && query
              ? "border-brand-400 ring-2 ring-brand-400/20 shadow-lg"
              : "border-surface-subtle dark:border-surface-dark-subtle shadow-sm hover:border-gray-300 dark:hover:border-gray-600",
          )}
        >
          <Search
            size={18}
            className={cn(
              "shrink-0 transition-colors",
              open && query ? "text-brand-500" : "text-gray-400",
            )}
          />
          <input
            ref={inputRef}
            type="text"
            placeholder="Search tasks by title or description…"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setOpen(true);
            }}
            onFocus={() => setOpen(true)}
            onKeyDown={handleKeyDown}
            className="flex-1 bg-transparent text-sm text-gray-900 dark:text-gray-100 placeholder:text-gray-400 focus:outline-none"
          />
          {query && (
            <button
              onClick={() => {
                setQuery("");
                setOpen(false);
                inputRef.current?.focus();
              }}
              className="shrink-0 text-xs text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 transition-colors"
            >
              Clear
            </button>
          )}
        </div>

        {/* Dropdown overlay */}
        {open && query.trim() && (
          <div className="absolute top-full left-0 right-0 mt-2 z-50 bg-white dark:bg-surface-dark-muted rounded-xl border border-surface-subtle dark:border-surface-dark-subtle shadow-2xl overflow-hidden">
            {results.length === 0 ? (
              <div className="py-8 text-center text-sm text-gray-400">
                No tasks match "
                <span className="text-gray-600 dark:text-gray-300 font-medium">
                  {query}
                </span>
                "
              </div>
            ) : (
              <>
                <div className="px-4 py-2.5 border-b border-surface-subtle dark:border-surface-dark-subtle flex items-center justify-between">
                  <span className="text-xs font-medium text-gray-500 dark:text-gray-400">
                    {results.length} result{results.length !== 1 ? "s" : ""}
                  </span>
                  <span className="text-xs text-gray-400">
                    Click to open task
                  </span>
                </div>
                <ul className="max-h-80 overflow-y-auto divide-y divide-surface-subtle dark:divide-surface-dark-subtle">
                  {results.map((task) => {
                    const project = task.projectId
                      ? projectMap.get(task.projectId)
                      : null;
                    return (
                      <li key={task.id}>
                        <button
                          onClick={() => handleResultClick(task)}
                          className="w-full flex items-center gap-3 px-4 py-3 text-left hover:bg-surface-muted dark:hover:bg-surface-dark-subtle transition-colors group"
                        >
                          {/* Status dot */}
                          <span
                            className={cn(
                              "w-2 h-2 rounded-full shrink-0",
                              task.status === "done"
                                ? "bg-green-500"
                                : task.status === "in_progress"
                                  ? "bg-brand-500"
                                  : "bg-gray-400",
                            )}
                          />

                          {/* Text content */}
                          <div className="flex-1 min-w-0">
                            <p
                              className={cn(
                                "text-sm font-medium text-gray-900 dark:text-gray-100 truncate",
                                task.status === "done" &&
                                  "line-through text-gray-400",
                              )}
                            >
                              {task.title}
                            </p>
                            {task.description && (
                              <p className="text-xs text-gray-400 truncate mt-0.5">
                                {task.description}
                              </p>
                            )}
                          </div>

                          {/* Project pill */}
                          {project && (
                            <span
                              className="inline-flex items-center gap-1 text-xs px-2 py-0.5 rounded-full font-medium shrink-0"
                              style={{
                                background: project.color + "20",
                                color: project.color,
                              }}
                            >
                              {project.icon} {project.name}
                            </span>
                          )}

                          {/* Status badge */}
                          <span
                            className={cn(
                              "text-xs px-1.5 py-0.5 rounded font-medium shrink-0",
                              statusStyles[task.status],
                            )}
                          >
                            {statusLabel[task.status]}
                          </span>

                          {/* Arrow hint */}
                          <ArrowRight
                            size={14}
                            className="text-gray-300 dark:text-gray-600 group-hover:text-brand-400 transition-colors shrink-0"
                          />
                        </button>
                      </li>
                    );
                  })}
                </ul>
              </>
            )}
          </div>
        )}
      </div>
    </>
  );
}

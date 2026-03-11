import { useNavigate } from "react-router-dom";
import type { Task, Project } from "@todobyte/types";
import { cn, formatDate, isOverdue } from "@/lib/utils";
import { useUIStore } from "@/store/uiStore";

interface TodayTasksProps {
  tasks: Task[];
  projects: Project[];
}

const statusColors: Record<Task["status"], string> = {
  todo: "bg-gray-400",
  in_progress: "bg-brand-500",
  done: "bg-green-500",
};

const statusLabel: Record<Task["status"], string> = {
  todo: "To Do",
  in_progress: "In Progress",
  done: "Done",
};

export function TodayTasks({ tasks, projects }: TodayTasksProps) {
  const projectMap = new Map(projects.map((p) => [p.id, p]));
  const navigate = useNavigate();
  const setSelectedProjectId = useUIStore((s) => s.setSelectedProjectId);

  function handleTaskClick(task: Task) {
    setSelectedProjectId(task.projectId ?? null);
    navigate("/board", { state: { openTaskId: task.id } });
  }

  return (
    <div className="bg-white dark:bg-surface-dark-muted rounded-card shadow-card border border-surface-subtle dark:border-surface-dark-subtle p-4">
      <div className="flex items-center justify-between mb-3">
        <h3 className="text-sm font-semibold text-gray-900 dark:text-gray-100">
          Today's Tasks
        </h3>
        <span className="text-xs text-gray-400 bg-surface-muted dark:bg-surface-dark-subtle px-2 py-0.5 rounded-full">
          {tasks.length}
        </span>
      </div>

      {tasks.length === 0 ? (
        <p className="text-xs text-gray-400 py-4 text-center">
          No tasks due or created today 🎉
        </p>
      ) : (
        <div className="flex flex-col gap-2 max-h-72 overflow-y-auto pr-1">
          {tasks.map((task) => {
            const overdue = isOverdue(task.dueDate, task.completedAt);
            const project = task.projectId
              ? projectMap.get(task.projectId)
              : null;
            return (
              <button
                key={task.id}
                onClick={() => handleTaskClick(task)}
                className={cn(
                  "flex items-start gap-2.5 p-2.5 rounded-lg w-full text-left group transition-all hover:ring-1 hover:ring-brand-300 dark:hover:ring-brand-700",
                  task.status === "done"
                    ? "bg-green-50 dark:bg-green-900/10"
                    : overdue
                      ? "bg-red-50 dark:bg-red-900/10"
                      : "bg-surface-muted dark:bg-surface-dark-subtle",
                )}
              >
                <span
                  className={cn(
                    "mt-1.5 w-2 h-2 rounded-full shrink-0",
                    statusColors[task.status],
                  )}
                />
                <div className="flex-1 min-w-0">
                  <p
                    className={cn(
                      "text-xs font-medium text-gray-800 dark:text-gray-200 leading-snug",
                      task.status === "done" && "line-through text-gray-400",
                    )}
                  >
                    {task.title}
                  </p>
                  <div className="flex items-center gap-2 mt-0.5 flex-wrap">
                    {project && (
                      <span
                        className="inline-flex items-center gap-0.5 text-xs px-1.5 py-px rounded-full font-medium"
                        style={{
                          background: project.color + "20",
                          color: project.color,
                        }}
                      >
                        <span>{project.icon}</span>
                        <span>{project.name}</span>
                      </span>
                    )}
                    {task.dueDate && (
                      <p
                        className={cn(
                          "text-xs",
                          overdue ? "text-red-500" : "text-gray-400",
                        )}
                      >
                        {overdue ? "⚠ Overdue · " : "Due "}
                        {formatDate(task.dueDate)}
                      </p>
                    )}
                  </div>
                </div>
                <span
                  className={cn(
                    "shrink-0 text-xs px-1.5 py-0.5 rounded font-medium",
                    task.status === "done"
                      ? "bg-green-100 text-green-700 dark:bg-green-900/40 dark:text-green-400"
                      : task.status === "in_progress"
                        ? "bg-brand-100 text-brand-700 dark:bg-brand-900/40 dark:text-brand-300"
                        : "bg-gray-100 text-gray-600 dark:bg-gray-700 dark:text-gray-300",
                  )}
                >
                  {statusLabel[task.status]}
                </span>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}

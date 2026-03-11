import { useState, useMemo } from "react";
import {
  CheckCircle2,
  Circle,
  Loader2,
  Calendar,
  Clock,
  AlertCircle,
  ChevronDown,
  ChevronRight,
} from "lucide-react";
import { useTasks } from "@/hooks/useTasks";
import { useProjects } from "@/hooks/useProjects";
import { useUIStore } from "@/store/uiStore";
import { useNavigate } from "react-router-dom";
import { cn, formatDate, isOverdue } from "@/lib/utils";
import type { Task, TaskStatus } from "@todobyte/types";

// ── Constants ────────────────────────────────────────────────────────────────

const LANES: {
  status: TaskStatus;
  label: string;
  icon: React.ReactNode;
  accent: string;
  bg: string;
  border: string;
}[] = [
  {
    status: "in_progress",
    label: "In Progress",
    icon: <Loader2 size={14} className="text-brand-500 animate-spin" />,
    accent: "text-brand-600 dark:text-brand-400",
    bg: "bg-brand-50 dark:bg-brand-900/10",
    border: "border-brand-200 dark:border-brand-800",
  },
  {
    status: "todo",
    label: "To Do",
    icon: <Circle size={14} className="text-gray-400" />,
    accent: "text-gray-600 dark:text-gray-400",
    bg: "bg-gray-50 dark:bg-gray-900/10",
    border: "border-gray-200 dark:border-gray-700",
  },
  {
    status: "done",
    label: "Done",
    icon: <CheckCircle2 size={14} className="text-green-500" />,
    accent: "text-green-600 dark:text-green-400",
    bg: "bg-green-50 dark:bg-green-900/10",
    border: "border-green-200 dark:border-green-800",
  },
];

const priorityDot: Record<Task["priority"], string> = {
  low: "bg-gray-300 dark:bg-gray-600",
  medium: "bg-amber-400",
  high: "bg-red-500",
};

const priorityLabel: Record<Task["priority"], string> = {
  low: "Low",
  medium: "Med",
  high: "High",
};

// ── Helpers ──────────────────────────────────────────────────────────────────

function daysBetween(a: string, b: string): number {
  return Math.round(
    Math.abs(new Date(b).getTime() - new Date(a).getTime()) / 86_400_000,
  );
}

function relativeTime(iso: string): string {
  const diff = Math.floor((Date.now() - new Date(iso).getTime()) / 1000);
  if (diff < 60) return "just now";
  if (diff < 3600) return `${Math.floor(diff / 60)}m ago`;
  if (diff < 86400) return `${Math.floor(diff / 3600)}h ago`;
  if (diff < 86400 * 7) return `${Math.floor(diff / 86400)}d ago`;
  return formatDate(iso);
}

// ── Sub-components ────────────────────────────────────────────────────────────

interface TaskTimelineCardProps {
  task: Task;
  projectName?: string;
  projectColor?: string;
  projectIcon?: string;
  onClick: () => void;
}

function TaskTimelineCard({
  task,
  projectName,
  projectColor,
  projectIcon,
  onClick,
}: TaskTimelineCardProps) {
  const overdue = isOverdue(task.dueDate, task.completedAt);
  const duration = task.completedAt
    ? daysBetween(task.createdAt, task.completedAt)
    : daysBetween(task.createdAt, new Date().toISOString());

  return (
    <button
      onClick={onClick}
      className="group w-full text-left flex gap-3 py-3 px-1 border-b border-surface-subtle dark:border-surface-dark-subtle last:border-0 hover:bg-surface-muted dark:hover:bg-surface-dark-subtle transition-colors rounded-sm"
    >
      {/* Priority dot + vertical connector */}
      <div className="flex flex-col items-center pt-1.5 shrink-0">
        <span
          className={cn(
            "w-2.5 h-2.5 rounded-full shrink-0",
            priorityDot[task.priority],
          )}
        />
        <div className="w-px flex-1 mt-1 bg-surface-subtle dark:bg-surface-dark-subtle" />
      </div>

      {/* Content */}
      <div className="flex-1 min-w-0 pb-1">
        {/* Title row */}
        <div className="flex items-start justify-between gap-2">
          <p
            className={cn(
              "text-sm font-medium text-gray-900 dark:text-gray-100 leading-snug group-hover:text-brand-600 dark:group-hover:text-brand-400 transition-colors",
              task.status === "done" &&
                "line-through text-gray-400 dark:text-gray-500 group-hover:text-gray-400",
            )}
          >
            {task.title}
          </p>
          <span
            className={cn(
              "shrink-0 text-xs font-medium px-1.5 py-0.5 rounded",
              priorityDot[task.priority] === "bg-red-500"
                ? "bg-red-100 text-red-600 dark:bg-red-900/30 dark:text-red-400"
                : task.priority === "medium"
                  ? "bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400"
                  : "bg-gray-100 text-gray-500 dark:bg-gray-700 dark:text-gray-400",
            )}
          >
            {priorityLabel[task.priority]}
          </span>
        </div>

        {/* Description */}
        {task.description && (
          <p className="text-xs text-gray-400 dark:text-gray-500 mt-0.5 line-clamp-1">
            {task.description}
          </p>
        )}

        {/* Meta row */}
        <div className="flex items-center gap-3 mt-1.5 flex-wrap">
          {/* Project pill */}
          {projectName && (
            <span
              className="inline-flex items-center gap-1 text-xs px-1.5 py-px rounded-full font-medium"
              style={{
                background: (projectColor ?? "#3b6eff") + "20",
                color: projectColor ?? "#3b6eff",
              }}
            >
              {projectIcon} {projectName}
            </span>
          )}

          {/* Created */}
          <span className="flex items-center gap-1 text-xs text-gray-400">
            <Clock size={10} />
            {relativeTime(task.createdAt)}
          </span>

          {/* Due / completed */}
          {task.completedAt ? (
            <span className="flex items-center gap-1 text-xs text-green-500">
              <CheckCircle2 size={10} />
              Done in {duration}d
            </span>
          ) : task.dueDate ? (
            <span
              className={cn(
                "flex items-center gap-1 text-xs",
                overdue ? "text-red-500" : "text-gray-400",
              )}
            >
              {overdue ? <AlertCircle size={10} /> : <Calendar size={10} />}
              {overdue ? "Overdue · " : "Due "}
              {formatDate(task.dueDate)}
            </span>
          ) : (
            <span className="text-xs text-gray-300 dark:text-gray-600">
              {duration}d open
            </span>
          )}
        </div>
      </div>
    </button>
  );
}

// ── Page ─────────────────────────────────────────────────────────────────────

export default function TimelinePage() {
  const { data: tasks = [], isLoading } = useTasks();
  const { data: projects = [] } = useProjects();
  const setSelectedProjectId = useUIStore((s) => s.setSelectedProjectId);
  const navigate = useNavigate();

  // Which lanes are collapsed
  const [collapsed, setCollapsed] = useState<
    Partial<Record<TaskStatus, boolean>>
  >({});

  const projectMap = useMemo(
    () => new Map(projects.map((p) => [p.id, p])),
    [projects],
  );

  // Sort newest-first within each lane
  const byStatus = useMemo(() => {
    const sorted = [...tasks].sort(
      (a, b) =>
        new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
    );
    return {
      todo: sorted.filter((t) => t.status === "todo"),
      in_progress: sorted.filter((t) => t.status === "in_progress"),
      done: sorted.filter((t) => t.status === "done"),
    } as Record<TaskStatus, Task[]>;
  }, [tasks]);

  function openTask(task: Task) {
    setSelectedProjectId(task.projectId ?? null);
    navigate("/board", { state: { openTaskId: task.id } });
  }

  function toggleLane(status: TaskStatus) {
    setCollapsed((prev) => ({ ...prev, [status]: !prev[status] }));
  }

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-full text-gray-400 text-sm">
        Loading timeline...
      </div>
    );
  }

  if (tasks.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center h-full gap-2 text-gray-400">
        <p className="text-sm">No tasks yet.</p>
        <p className="text-xs">Create your first task from the Board view.</p>
      </div>
    );
  }

  const totalDone = byStatus.done.length;
  const totalAll = tasks.length;
  const completionPct =
    totalAll > 0 ? Math.round((totalDone / totalAll) * 100) : 0;

  return (
    <div className="max-w-3xl mx-auto pb-10">
      {/* ── Header ── */}
      <div className="mb-6">
        <h1 className="text-lg font-semibold text-gray-900 dark:text-gray-100">
          Timeline
        </h1>
        <p className="text-sm text-gray-500 dark:text-gray-400 mt-0.5">
          Tasks grouped by their kanban status — click any task to open it
        </p>
      </div>

      {/* ── Summary bar ── */}
      <div className="flex items-center gap-4 mb-6 p-4 rounded-xl bg-white dark:bg-surface-dark-muted border border-surface-subtle dark:border-surface-dark-subtle shadow-card">
        <div className="flex-1">
          <div className="flex items-center justify-between text-xs mb-1.5">
            <span className="text-gray-500 dark:text-gray-400 font-medium">
              Overall progress
            </span>
            <span className="font-semibold text-gray-700 dark:text-gray-300">
              {completionPct}%
            </span>
          </div>
          <div className="w-full h-2 bg-surface-subtle dark:bg-surface-dark-subtle rounded-full overflow-hidden">
            <div
              className="h-full bg-green-400 rounded-full transition-all duration-700"
              style={{ width: `${completionPct}%` }}
            />
          </div>
        </div>
        <div className="flex gap-5 shrink-0 text-xs">
          {LANES.map((l) => (
            <div key={l.status} className="flex flex-col items-center gap-0.5">
              <span className="text-lg font-bold text-gray-900 dark:text-gray-100">
                {byStatus[l.status].length}
              </span>
              <span className="text-gray-400">{l.label}</span>
            </div>
          ))}
        </div>
      </div>

      {/* ── Swimlanes ── */}
      <div className="flex flex-col gap-4">
        {LANES.map((lane) => {
          const laneTasks = byStatus[lane.status];
          const isCollapsed = !!collapsed[lane.status];
          return (
            <div
              key={lane.status}
              className={cn(
                "rounded-xl border overflow-hidden bg-white dark:bg-surface-dark-muted shadow-card",
                lane.border,
              )}
            >
              {/* Lane header — clickable to collapse */}
              <button
                onClick={() => toggleLane(lane.status)}
                className={cn(
                  "w-full flex items-center gap-3 px-4 py-3 text-left transition-colors",
                  lane.bg,
                  "hover:brightness-95 dark:hover:brightness-110",
                )}
              >
                {lane.icon}
                <span
                  className={cn("text-sm font-semibold flex-1", lane.accent)}
                >
                  {lane.label}
                </span>
                <span
                  className={cn(
                    "text-xs font-medium px-2 py-0.5 rounded-full",
                    lane.bg,
                    lane.accent,
                    "border",
                    lane.border,
                  )}
                >
                  {laneTasks.length}
                </span>
                {isCollapsed ? (
                  <ChevronRight size={14} className="text-gray-400 shrink-0" />
                ) : (
                  <ChevronDown size={14} className="text-gray-400 shrink-0" />
                )}
              </button>

              {/* Lane body */}
              {!isCollapsed && (
                <div className="px-4 divide-y-0">
                  {laneTasks.length === 0 ? (
                    <p className="py-6 text-center text-xs text-gray-400">
                      No tasks here yet
                    </p>
                  ) : (
                    laneTasks.map((task) => {
                      const project = task.projectId
                        ? projectMap.get(task.projectId)
                        : undefined;
                      return (
                        <TaskTimelineCard
                          key={task.id}
                          task={task}
                          projectName={project?.name}
                          projectColor={project?.color}
                          projectIcon={project?.icon}
                          onClick={() => openTask(task)}
                        />
                      );
                    })
                  )}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}

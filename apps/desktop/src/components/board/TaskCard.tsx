import { useState } from "react";
import { GripVertical, Calendar, AlertCircle, Pencil } from "lucide-react";
import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import type { Task } from "@todobyte/types";
import { cn, formatDate, isOverdue } from "@/lib/utils";
import { useUpdateTask, useDeleteTask } from "@/hooks/useTasks";
import { EditTaskModal } from "./EditTaskModal";

interface TaskCardProps {
  task: Task;
}

const priorityStyles: Record<Task["priority"], string> = {
  low: "bg-gray-100 text-gray-600 dark:bg-gray-700 dark:text-gray-400",
  medium:
    "bg-amber-100 text-amber-700 dark:bg-amber-900/40 dark:text-amber-400",
  high: "bg-red-100 text-red-700 dark:bg-red-900/40 dark:text-red-400",
};

export function TaskCard({ task }: TaskCardProps) {
  const updateTask = useUpdateTask();
  const deleteTask = useDeleteTask();
  const [isEditing, setIsEditing] = useState(false);

  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: task.id, data: { task } });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  };

  function toggleComplete() {
    if (task.status === "done") {
      updateTask.mutate({
        id: task.id,
        input: { status: "in_progress", completedAt: null },
      });
    } else {
      updateTask.mutate({
        id: task.id,
        input: { status: "done", completedAt: new Date().toISOString() },
      });
    }
  }

  const overdue = isOverdue(task.dueDate, task.completedAt);

  return (
    <>
      <div
        ref={setNodeRef}
        style={style}
        className={cn(
          "group relative bg-white dark:bg-surface-dark-muted rounded-card shadow-card hover:shadow-card-hover transition-all border border-transparent hover:border-brand-100 dark:hover:border-brand-800 p-3.5",
          task.status === "done" && "opacity-60",
          isDragging && "opacity-40 shadow-xl scale-105 z-50",
        )}
      >
        <div className="flex items-start gap-2.5">
          {/* Drag handle */}
          <div
            {...attributes}
            {...listeners}
            className="mt-0.5 text-gray-300 dark:text-gray-600 shrink-0 opacity-0 group-hover:opacity-100 transition-opacity cursor-grab active:cursor-grabbing touch-none"
          >
            <GripVertical size={14} />
          </div>

          {/* Checkbox */}
          <button
            onClick={toggleComplete}
            className={cn(
              "mt-0.5 w-4 h-4 rounded border-2 shrink-0 transition-colors flex items-center justify-center",
              task.status === "done"
                ? "bg-brand-500 border-brand-500"
                : "border-gray-300 dark:border-gray-600 hover:border-brand-400",
            )}
          >
            {task.status === "done" && (
              <svg width="10" height="8" viewBox="0 0 10 8" fill="none">
                <path
                  d="M1 4L3.5 6.5L9 1"
                  stroke="white"
                  strokeWidth="1.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            )}
          </button>

          {/* Content */}
          <div className="flex-1 min-w-0">
            <p
              className={cn(
                "text-sm font-medium text-gray-900 dark:text-gray-100 leading-snug",
                task.status === "done" &&
                  "line-through text-gray-400 dark:text-gray-500",
              )}
            >
              {task.title}
            </p>

            {task.description && (
              <p className="mt-1 text-xs text-gray-500 dark:text-gray-400 line-clamp-2">
                {task.description}
              </p>
            )}

            {/* Meta row */}
            <div className="flex items-center gap-1.5 mt-2 flex-wrap">
              <span
                className={cn(
                  "inline-flex items-center px-1.5 py-0.5 rounded text-xs font-medium",
                  priorityStyles[task.priority],
                )}
              >
                {task.priority}
              </span>

              {task.dueDate && (
                <span
                  className={cn(
                    "inline-flex items-center gap-1 text-xs",
                    overdue
                      ? "text-red-500"
                      : "text-gray-400 dark:text-gray-500",
                  )}
                >
                  {overdue ? <AlertCircle size={11} /> : <Calendar size={11} />}
                  {formatDate(task.dueDate)}
                </span>
              )}
            </div>
          </div>

          {/* Action buttons */}
          <div className="flex items-center gap-0.5 opacity-0 group-hover:opacity-100 transition-opacity shrink-0">
            <button
              onClick={() => setIsEditing(true)}
              className="p-1 rounded text-gray-400 hover:text-brand-500 hover:bg-brand-50 dark:hover:bg-brand-900/20 transition-colors"
              aria-label="Edit task"
            >
              <Pencil size={12} />
            </button>
            <button
              onClick={() => deleteTask.mutate(task.id)}
              className="p-1 rounded text-gray-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors"
              aria-label="Delete task"
            >
              <svg width="12" height="12" viewBox="0 0 12 12" fill="none">
                <path
                  d="M2 2L10 10M10 2L2 10"
                  stroke="currentColor"
                  strokeWidth="1.5"
                  strokeLinecap="round"
                />
              </svg>
            </button>
          </div>
        </div>
      </div>
      {isEditing && (
        <EditTaskModal task={task} onClose={() => setIsEditing(false)} />
      )}
    </>
  );
}

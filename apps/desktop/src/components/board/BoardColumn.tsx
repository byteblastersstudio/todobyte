import { Plus } from "lucide-react";
import { useDroppable } from "@dnd-kit/core";
import {
  SortableContext,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import type { Task, TaskStatus } from "@todobyte/types";
import { cn } from "@/lib/utils";
import { TaskCard } from "./TaskCard";

interface BoardColumnProps {
  status: TaskStatus;
  label: string;
  tasks: Task[];
  onAddTask: () => void;
}

const columnStyles: Record<TaskStatus, { dot: string; header: string }> = {
  todo: {
    dot: "bg-gray-400",
    header: "text-gray-600 dark:text-gray-400",
  },
  in_progress: {
    dot: "bg-brand-500",
    header: "text-brand-600 dark:text-brand-400",
  },
  done: {
    dot: "bg-green-500",
    header: "text-green-600 dark:text-green-400",
  },
};

export function BoardColumn({
  status,
  label,
  tasks,
  onAddTask,
}: BoardColumnProps) {
  const styles = columnStyles[status];
  const { setNodeRef, isOver } = useDroppable({ id: status });

  return (
    <div className="flex flex-col w-72 shrink-0">
      {/* Column header */}
      <div className="flex items-center justify-between mb-3 px-0.5">
        <div className="flex items-center gap-2">
          <span className={cn("w-2 h-2 rounded-full", styles.dot)} />
          <span className={cn("text-sm font-semibold", styles.header)}>
            {label}
          </span>
          <span className="text-xs text-gray-400 dark:text-gray-500 bg-surface-muted dark:bg-surface-dark-muted px-1.5 py-0.5 rounded-full">
            {tasks.length}
          </span>
        </div>

        <button
          onClick={onAddTask}
          className="p-1 rounded-md text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 hover:bg-surface-subtle dark:hover:bg-surface-dark-subtle transition-colors"
          aria-label={`Add task to ${label}`}
        >
          <Plus size={15} />
        </button>
      </div>

      {/* Task list — droppable + sortable */}
      <SortableContext
        items={tasks.map((t) => t.id)}
        strategy={verticalListSortingStrategy}
      >
        <div
          ref={setNodeRef}
          className={cn(
            "flex flex-col gap-2 min-h-16 rounded-card transition-colors p-1 -m-1",
            isOver &&
              "bg-brand-50 dark:bg-brand-900/10 ring-2 ring-brand-200 dark:ring-brand-700",
          )}
        >
          {tasks.map((task) => (
            <TaskCard key={task.id} task={task} />
          ))}

          {tasks.length === 0 && (
            <div
              className={cn(
                "flex items-center justify-center h-16 rounded-card border-2 border-dashed text-xs text-gray-400 transition-colors",
                isOver
                  ? "border-brand-300 dark:border-brand-600 text-brand-400"
                  : "border-surface-subtle dark:border-surface-dark-subtle",
              )}
            >
              Drop here
            </div>
          )}
        </div>
      </SortableContext>
    </div>
  );
}

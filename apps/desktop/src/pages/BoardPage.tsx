import { useState, useEffect } from "react";
import { Plus } from "lucide-react";
import { useLocation } from "react-router-dom";
import {
  DndContext,
  DragOverlay,
  PointerSensor,
  useSensor,
  useSensors,
  type DragStartEvent,
  type DragOverEvent,
  type DragEndEvent,
} from "@dnd-kit/core";
import { arrayMove } from "@dnd-kit/sortable";
import { useTasks, useUpdateTask } from "@/hooks/useTasks";
import { useProjects } from "@/hooks/useProjects";
import { useUIStore } from "@/store/uiStore";
import { BoardColumn } from "@/components/board/BoardColumn";
import { AddTaskModal } from "@/components/board/AddTaskModal";
import { EditTaskModal } from "@/components/board/EditTaskModal";
import { TaskCard } from "@/components/board/TaskCard";
import type { Task, TaskStatus } from "@todobyte/types";

const COLUMNS: { status: TaskStatus; label: string }[] = [
  { status: "todo", label: "To Do" },
  { status: "in_progress", label: "In Progress" },
  { status: "done", label: "Done" },
];

export default function BoardPage() {
  const { data: tasks = [], isLoading, isError } = useTasks();
  const { data: projects = [] } = useProjects();
  const updateTask = useUpdateTask();
  const selectedProjectId = useUIStore((s) => s.selectedProjectId);
  const location = useLocation();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [defaultStatus, setDefaultStatus] = useState<TaskStatus>("todo");
  const [activeTask, setActiveTask] = useState<Task | null>(null);
  const [editingTask, setEditingTask] = useState<Task | null>(null);
  // local order per column for optimistic sortable reordering
  const [localTasks, setLocalTasks] = useState<Task[]>([]);

  // Open a task from external navigation (e.g. search result click)
  useEffect(() => {
    const openTaskId = (location.state as { openTaskId?: string } | null)
      ?.openTaskId;
    if (!openTaskId || tasks.length === 0) return;
    const target = tasks.find((t) => t.id === openTaskId);
    if (target) {
      setEditingTask(target);
      // Clear the state so navigating back doesn't re-open
      window.history.replaceState({}, "");
    }
  }, [location.state, tasks]);

  // Filter tasks by selected project (null = all tasks)
  const filteredTasks = (localTasks.length ? localTasks : tasks).filter(
    (t) => selectedProjectId === null || t.projectId === selectedProjectId,
  );
  const displayTasks = filteredTasks;

  const activeProject = selectedProjectId
    ? projects.find((p) => p.id === selectedProjectId)
    : null;

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 5 } }),
  );

  function openAdd(status: TaskStatus) {
    setDefaultStatus(status);
    setIsModalOpen(true);
  }

  function onDragStart({ active }: DragStartEvent) {
    const task = displayTasks.find((t) => t.id === active.id);
    if (task) setActiveTask(task);
    setLocalTasks([...(localTasks.length ? localTasks : tasks)]);
  }

  function onDragOver({ active, over }: DragOverEvent) {
    if (!over) return;
    const activeId = active.id as string;
    const overId = over.id as string;
    const current = localTasks.length ? localTasks : tasks;

    const activeTaskItem = current.find((t) => t.id === activeId);
    if (!activeTaskItem) return;

    // Dragging over a column droppable (status id)
    const isColumnTarget = ["todo", "in_progress", "done"].includes(overId);
    if (isColumnTarget && activeTaskItem.status !== overId) {
      setLocalTasks(
        current.map((t) =>
          t.id === activeId ? { ...t, status: overId as TaskStatus } : t,
        ),
      );
      return;
    }

    // Dragging over another card
    const overTask = current.find((t) => t.id === overId);
    if (!overTask) return;

    if (activeTaskItem.status !== overTask.status) {
      const updated = current.map((t) =>
        t.id === activeId ? { ...t, status: overTask.status } : t,
      );
      const fromIdx = updated.findIndex((t) => t.id === activeId);
      const toIdx = updated.findIndex((t) => t.id === overId);
      setLocalTasks(arrayMove(updated, fromIdx, toIdx));
    } else {
      const fromIdx = current.findIndex((t) => t.id === activeId);
      const toIdx = current.findIndex((t) => t.id === overId);
      setLocalTasks(arrayMove(current, fromIdx, toIdx));
    }
  }

  function onDragEnd({ active, over }: DragEndEvent) {
    setActiveTask(null);
    if (!over) {
      setLocalTasks([]);
      return;
    }

    const activeId = active.id as string;
    const current = localTasks.length ? localTasks : tasks;
    const movedTask = current.find((t) => t.id === activeId);
    const originalTask = tasks.find((t) => t.id === activeId);

    if (movedTask && originalTask && movedTask.status !== originalTask.status) {
      const completedAt =
        movedTask.status === "done" ? new Date().toISOString() : null;
      updateTask.mutate({
        id: activeId,
        input: { status: movedTask.status, completedAt },
      });
    }

    setLocalTasks([]);
  }

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-full text-gray-400 text-sm">
        Loading tasks...
      </div>
    );
  }

  if (isError) {
    return (
      <div className="flex items-center justify-center h-full text-red-500 text-sm">
        Failed to load tasks.
      </div>
    );
  }

  return (
    <div className="flex flex-col h-full">
      {/* Page header */}
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-2.5">
          {activeProject && (
            <span
              className="w-8 h-8 flex items-center justify-center rounded-lg text-lg shrink-0"
              style={{ background: activeProject.color + "20" }}
            >
              {activeProject.icon}
            </span>
          )}
          <div>
            <h1 className="text-lg font-semibold text-gray-900 dark:text-gray-100">
              {activeProject ? activeProject.name : "All Tasks"}
            </h1>
            <p className="text-sm text-gray-500 dark:text-gray-400 mt-0.5">
              {displayTasks.length} task{displayTasks.length !== 1 ? "s" : ""}
              {activeProject?.description && (
                <span className="ml-1.5 text-gray-400">
                  · {activeProject.description}
                </span>
              )}
            </p>
          </div>
        </div>

        <button
          onClick={() => openAdd("todo")}
          className="flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-brand-500 hover:bg-brand-600 text-white text-sm font-medium transition-colors"
        >
          <Plus size={15} />
          Add Task
        </button>
      </div>

      {/* Columns */}
      <DndContext
        sensors={sensors}
        onDragStart={onDragStart}
        onDragOver={onDragOver}
        onDragEnd={onDragEnd}
      >
        <div className="flex gap-5 overflow-x-auto pb-4">
          {COLUMNS.map(({ status, label }) => (
            <BoardColumn
              key={status}
              status={status}
              label={label}
              tasks={displayTasks.filter((t) => t.status === status)}
              onAddTask={() => openAdd(status)}
            />
          ))}
        </div>
        <DragOverlay>
          {activeTask ? (
            <div className="rotate-2 scale-105">
              <TaskCard task={activeTask} />
            </div>
          ) : null}
        </DragOverlay>
      </DndContext>

      {isModalOpen && (
        <AddTaskModal
          defaultStatus={defaultStatus}
          onClose={() => setIsModalOpen(false)}
        />
      )}

      {editingTask && (
        <EditTaskModal
          task={editingTask}
          onClose={() => setEditingTask(null)}
        />
      )}
    </div>
  );
}

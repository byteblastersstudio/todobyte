import { v4 as uuid } from "uuid";
import { getDb } from "../client";
import type { Task, CreateTaskInput, UpdateTaskInput } from "@todobyte/types";

function toTask(row: Record<string, unknown>): Task {
  return {
    id: row.id as string,
    title: row.title as string,
    description: (row.description as string | null) ?? null,
    status: row.status as Task["status"],
    priority: row.priority as Task["priority"],
    dueDate: (row.due_date as string | null) ?? null,
    completedAt: (row.completed_at as string | null) ?? null,
    projectId: (row.project_id as string | null) ?? null,
    createdAt: row.created_at as string,
    updatedAt: row.updated_at as string,
    deletedAt: (row.deleted_at as string | null) ?? null,
  };
}

export async function getAllTasks(): Promise<Task[]> {
  const db = await getDb();
  const rows = await db.select<Record<string, unknown>[]>(
    `SELECT * FROM tasks WHERE deleted_at IS NULL ORDER BY created_at DESC`,
  );
  return rows.map(toTask);
}

export async function getTaskById(id: string): Promise<Task | null> {
  const db = await getDb();
  const rows = await db.select<Record<string, unknown>[]>(
    `SELECT * FROM tasks WHERE id = $1 AND deleted_at IS NULL LIMIT 1`,
    [id],
  );
  if (rows.length === 0) return null;
  return toTask(rows[0]);
}

export async function createTask(input: CreateTaskInput): Promise<Task> {
  const db = await getDb();
  const now = new Date().toISOString();
  const id = uuid();

  await db.execute(
    `INSERT INTO tasks (id, title, description, status, priority, due_date, project_id, created_at, updated_at)
     VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)`,
    [
      id,
      input.title,
      input.description ?? null,
      input.status ?? "todo",
      input.priority ?? "medium",
      input.dueDate ?? null,
      input.projectId ?? null,
      now,
      now,
    ],
  );

  return (await getTaskById(id))!;
}

export async function updateTask(
  id: string,
  input: UpdateTaskInput,
): Promise<Task> {
  const db = await getDb();
  const now = new Date().toISOString();
  const fields: string[] = [];
  const values: unknown[] = [];
  let idx = 1;

  if (input.title !== undefined) {
    fields.push(`title = $${idx++}`);
    values.push(input.title);
  }
  if (input.description !== undefined) {
    fields.push(`description = $${idx++}`);
    values.push(input.description);
  }
  if (input.status !== undefined) {
    fields.push(`status = $${idx++}`);
    values.push(input.status);
  }
  if (input.priority !== undefined) {
    fields.push(`priority = $${idx++}`);
    values.push(input.priority);
  }
  if (input.dueDate !== undefined) {
    fields.push(`due_date = $${idx++}`);
    values.push(input.dueDate);
  }
  if (input.completedAt !== undefined) {
    fields.push(`completed_at = $${idx++}`);
    values.push(input.completedAt);
  }
  if (input.projectId !== undefined) {
    fields.push(`project_id = $${idx++}`);
    values.push(input.projectId);
  }

  fields.push(`updated_at = $${idx++}`);
  values.push(now);
  values.push(id);

  await db.execute(
    `UPDATE tasks SET ${fields.join(", ")} WHERE id = $${idx}`,
    values,
  );

  return (await getTaskById(id))!;
}

export async function deleteTask(id: string): Promise<void> {
  const db = await getDb();
  const now = new Date().toISOString();
  await db.execute(
    `UPDATE tasks SET deleted_at = $1, updated_at = $1 WHERE id = $2`,
    [now, id],
  );
}

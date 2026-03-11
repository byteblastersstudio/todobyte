import { v4 as uuid } from "uuid";
import { getDb } from "../client";
import type {
  Project,
  CreateProjectInput,
  UpdateProjectInput,
} from "@todobyte/types";

function toProject(row: Record<string, unknown>): Project {
  return {
    id: row.id as string,
    name: row.name as string,
    description: (row.description as string | null) ?? null,
    color: row.color as string,
    icon: (row.icon as string | null) ?? "📁",
    createdAt: row.created_at as string,
    updatedAt: row.updated_at as string,
    deletedAt: (row.deleted_at as string | null) ?? null,
  };
}

export async function getAllProjects(): Promise<Project[]> {
  const db = await getDb();
  const rows = await db.select<Record<string, unknown>[]>(
    `SELECT * FROM projects WHERE deleted_at IS NULL ORDER BY name ASC`,
  );
  return rows.map(toProject);
}

export async function getProjectById(id: string): Promise<Project | null> {
  const db = await getDb();
  const rows = await db.select<Record<string, unknown>[]>(
    `SELECT * FROM projects WHERE id = $1 AND deleted_at IS NULL LIMIT 1`,
    [id],
  );
  if (rows.length === 0) return null;
  return toProject(rows[0]);
}

export async function createProject(
  input: CreateProjectInput,
): Promise<Project> {
  const db = await getDb();
  const now = new Date().toISOString();
  const id = uuid();

  await db.execute(
    `INSERT INTO projects (id, name, description, color, icon, created_at, updated_at)
     VALUES ($1, $2, $3, $4, $5, $6, $7)`,
    [
      id,
      input.name,
      input.description ?? null,
      input.color,
      input.icon ?? "📁",
      now,
      now,
    ],
  );

  return (await getProjectById(id))!;
}

export async function updateProject(
  id: string,
  input: UpdateProjectInput,
): Promise<Project> {
  const db = await getDb();
  const now = new Date().toISOString();
  const fields: string[] = [];
  const values: unknown[] = [];
  let idx = 1;

  if (input.name !== undefined) {
    fields.push(`name = $${idx++}`);
    values.push(input.name);
  }
  if (input.description !== undefined) {
    fields.push(`description = $${idx++}`);
    values.push(input.description);
  }
  if (input.color !== undefined) {
    fields.push(`color = $${idx++}`);
    values.push(input.color);
  }
  if (input.icon !== undefined) {
    fields.push(`icon = $${idx++}`);
    values.push(input.icon);
  }

  fields.push(`updated_at = $${idx++}`);
  values.push(now);
  values.push(id);

  await db.execute(
    `UPDATE projects SET ${fields.join(", ")} WHERE id = $${idx}`,
    values,
  );

  return (await getProjectById(id))!;
}

export async function deleteProject(id: string): Promise<void> {
  const db = await getDb();
  const now = new Date().toISOString();
  await db.execute(
    `UPDATE projects SET deleted_at = $1, updated_at = $1 WHERE id = $2`,
    [now, id],
  );
}

import Database from "@tauri-apps/plugin-sql";

let db: Database | null = null;

export async function getDb(): Promise<Database> {
  if (db) return db;
  db = await Database.load("sqlite:todobyte.db");
  await runMigrations(db);
  return db;
}

async function runMigrations(db: Database): Promise<void> {
  await db.execute(`PRAGMA journal_mode=WAL;`);
  await db.execute(`PRAGMA foreign_keys=ON;`);

  await db.execute(`
    CREATE TABLE IF NOT EXISTS projects (
      id          TEXT PRIMARY KEY,
      name        TEXT NOT NULL,
      description TEXT,
      color       TEXT NOT NULL DEFAULT '#3b6eff',
      icon        TEXT NOT NULL DEFAULT '📁',
      created_at  TEXT NOT NULL,
      updated_at  TEXT NOT NULL,
      deleted_at  TEXT
    );
  `);

  // Migrate: add icon column if it doesn't exist yet
  try {
    await db.execute(
      `ALTER TABLE projects ADD COLUMN icon TEXT NOT NULL DEFAULT '📁';`,
    );
  } catch {
    // column already exists — ignore
  }

  await db.execute(`
    CREATE TABLE IF NOT EXISTS tasks (
      id           TEXT PRIMARY KEY,
      title        TEXT NOT NULL,
      description  TEXT,
      status       TEXT NOT NULL DEFAULT 'todo' CHECK(status IN ('todo','in_progress','done')),
      priority     TEXT NOT NULL DEFAULT 'medium' CHECK(priority IN ('low','medium','high')),
      due_date     TEXT,
      completed_at TEXT,
      project_id   TEXT REFERENCES projects(id),
      created_at   TEXT NOT NULL,
      updated_at   TEXT NOT NULL,
      deleted_at   TEXT
    );
  `);
}

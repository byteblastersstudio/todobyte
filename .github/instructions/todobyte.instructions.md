---
applyTo: "**"
---

# TodoByte — Project Instructions

## Project Identity

- **Name:** TodoByte
- **Type:** Windows Desktop App (Phase 1), future Mac + Mobile (Phase 2)
- **Purpose:** Local-first todo list with board view and timeline visualization

## Tech Stack (to be confirmed — see README.md questions)

- **Desktop Shell:** Tauri v2
- **Frontend:** React 19 + TypeScript
- **Styling:** Tailwind CSS (custom components — no Shadcn/UI)
- **State:** Zustand (local UI state) + TanStack Query (data/server state)
- **Database:** SQLite via `@tauri-apps/plugin-sql` + Rust migrations (Phase 1), Supabase (Phase 2)
- **Build:** Vite + pnpm
- **Testing:** Vitest + Playwright

## Architecture Principles

- **Local-first:** All data lives in SQLite on the user's machine in Phase 1. Never assume network availability.
- **Sync-ready schema:** Design data models with `id`, `created_at`, `updated_at`, `deleted_at` (soft deletes) from day one to support eventual cloud sync.
- **Separation of concerns:** Keep DB access in `src/db/`, state in `src/store/`, UI in `src/components/`.
- **TypeScript everywhere:** No `any` types. Define strict interfaces/types for all data models.

## Code Conventions

- Use **functional React components** with hooks only. No class components.
- Use **named exports** for components, not default exports (except page-level routes).
- Place reusable types/interfaces in `src/types/`.
- All DB queries go through a repository pattern in `src/db/repositories/`.
- Use **TanStack Query** for any async data fetching (even from local SQLite via IPC).
- **Tailwind** for all styling. No inline `style={{}}` props unless absolutely necessary.
- Build custom components with Tailwind CSS — no Shadcn/UI. Keep components in `src/components/` grouped by feature.

## Data Model Guidelines

- Every entity must have: `id` (UUID), `createdAt`, `updatedAt`, `deletedAt` (nullable)
- Tasks have: `title`, `description`, `status`, `dueDate`, `completedAt`, `priority`, `projectId`
- Use `completedAt` timestamp (not just a boolean) to enable timeline tracking
- Design for eventual multi-user: avoid user-specific hardcoded logic at the model layer

## File Organization

```
src/
  components/      # UI components grouped by feature
  db/              # SQLite connection, schema, repositories
  store/           # Zustand stores
  hooks/           # Custom React hooks
  types/           # TypeScript interfaces/types
  pages/           # Top-level page components
  lib/             # Pure utility functions
```

## What NOT to Do

- Do not use `localStorage` or `sessionStorage` — use SQLite via Tauri/Electron IPC
- Do not hardcode Windows-specific paths — use Tauri's `path` API or Electron's `app.getPath()`
- Do not add backend HTTP calls in Phase 1 — all data access goes through the local DB layer
- Do not use default exports for components — use named exports (except page-level routes)
- Do not skip TypeScript types — no implicit `any`
- Do not use Shadcn/UI — build custom Tailwind components
- Do not use Expo — React Native directly for Phase 2 mobile

## Phase 2 Readiness

When adding backend sync later:

- All data mutations should already use TanStack Query mutations so the network layer can be swapped in
- SQLite schema should already have sync-friendly fields (`updatedAt`, `deletedAt`)
- Auth state placeholder should exist in Zustand store even if unused in Phase 1

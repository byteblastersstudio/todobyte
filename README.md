# TodoByte — Project Planning & Tech Discovery

> **Status:** Pre-development | Platform: Windows Desktop (Phase 1)
> Last updated: March 11, 2026

---

## Project Summary

A personal productivity desktop application for Windows (Phase 1) with:

- Board-style task management (Kanban/tile view)
- Timeline visualization for tasks
- Completion tracking & history
- Local-first data storage
- Future sync backend for Mac & Mobile (Phase 2+)

---

## Architecture Overview

```
┌─────────────────────────────────────────────────────────┐
│                    PHASE 1 (NOW)                        │
│                  Windows Desktop App                    │
│                                                         │
│   ┌─────────────────────────────────────────────────┐  │
│   │  Desktop Shell (Electron / Tauri)               │  │
│   │  ┌───────────────────────────────────────────┐  │  │
│   │  │  Frontend UI (React / Vue)               │  │  │
│   │  │  - Board View   - Timeline View          │  │  │
│   │  │  - Task Cards   - Completion Tracker     │  │  │
│   │  └───────────────────────────────────────────┘  │  │
│   │  ┌───────────────────────────────────────────┐  │  │
│   │  │  Local Data Layer                        │  │  │
│   │  │  SQLite (via file) / JSON file store     │  │  │
│   │  └───────────────────────────────────────────┘  │  │
│   └─────────────────────────────────────────────────┘  │
└─────────────────────────┬───────────────────────────────┘
                          │  (Phase 2 — future)
                          ▼
┌─────────────────────────────────────────────────────────┐
│              PHASE 2 — Backend Sync Layer               │
│                                                         │
│   Cloud API  →  Database  →  Auth  →  Mac & Mobile App  │
└─────────────────────────────────────────────────────────┘
```

---

## Technology Options — My Recommendations

As a fullstack engineer + AI solution architect, here are the **curated options** per layer. Each comes with trade-offs so you can make an informed decision.

---

### Desktop Shell (Wraps the UI for Windows)

| Option       | Pros                                                                        | Cons                                                  | Verdict                                    |
| ------------ | --------------------------------------------------------------------------- | ----------------------------------------------------- | ------------------------------------------ |
| **Electron** | Battle-tested, huge ecosystem, VS Code uses it, easiest cross-platform path | Heavy (~150MB app size), high RAM usage               | ✅ Safest & most mature                    |
| **Tauri**    | Tiny (~10MB), fast, Rust backend, more secure                               | Smaller ecosystem, Rust learning curve if customizing | ⭐ Best if you care about performance/size |
| **NW.js**    | Similar to Electron                                                         | Less popular, slower updates                          | ❌ Not recommended                         |

> **My recommendation:** **Tauri** if you want a lean, modern stack. **Electron** if you want maximum community support and the quickest path forward.

---

### Frontend UI Framework

| Option                 | Pros                                                         | Cons                                    | Verdict                          |
| ---------------------- | ------------------------------------------------------------ | --------------------------------------- | -------------------------------- |
| **React + TypeScript** | Huge ecosystem, great component libraries, industry standard | Verbose, needs state management library | ✅ Best long-term                |
| **Vue 3 + TypeScript** | Simpler learning curve, clean syntax, Composition API        | Smaller ecosystem than React            | ✅ Great alternative             |
| **Svelte / SvelteKit** | Minimal boilerplate, fastest runtime                         | Smallest ecosystem of the three         | ⚠️ Great but risky for long-term |

> **My recommendation:** **React + TypeScript** for ecosystem longevity and component library support.

---

### UI Component Library

| Option                       | Pros                                                  | Cons                        |
| ---------------------------- | ----------------------------------------------------- | --------------------------- |
| **Shadcn/UI + Tailwind CSS** | Fully customizable, copy-paste components, no lock-in | Manual setup                |
| **Ant Design**               | Feature-rich, data-heavy UI components                | Opinionated design, heavy   |
| **MUI (Material UI)**        | Popular, well-documented                              | Google Material design feel |
| **Mantine**                  | Modern, great DX, full-featured                       | Slightly opinionated        |

> **My recommendation:** **Shadcn/UI + Tailwind CSS** — gives you full control over the board/timeline design without fighting a design system.

---

### State Management

| Option                           | Best For                                              |
| -------------------------------- | ----------------------------------------------------- |
| **Zustand**                      | Simple, minimal boilerplate, great for mid-sized apps |
| **Redux Toolkit**                | Complex state, time-travel debugging                  |
| **Jotai / Valtio**               | Atomic state, very lightweight                        |
| **React Query / TanStack Query** | Server state, caching, sync (essential for Phase 2)   |

> **My recommendation:** **Zustand** for local state + **TanStack Query** for future API sync.

---

### Local Database / Storage

| Option                                          | Pros                                                   | Cons                         |
| ----------------------------------------------- | ------------------------------------------------------ | ---------------------------- |
| **SQLite** (via `better-sqlite3` or Prisma)     | Relational, powerful queries, easy to migrate to cloud | Setup overhead               |
| **PouchDB**                                     | CouchDB-compatible, built-in sync protocol             | Overkill if not syncing soon |
| **IndexedDB** (via Dexie.js)                    | Browser-native, good for web-first apps                | Limited query power          |
| **JSON flat file** (via lowdb / electron-store) | Dead simple, zero setup                                | Not scalable                 |

> **My recommendation:** **SQLite via better-sqlite3** for Phase 1 — easy to add a migration path to a cloud database later, and queries are powerful enough for a full timeline/task model.

---

### Phase 2 — Backend Sync (Future)

| Layer        | Option                                 | Notes                                                                |
| ------------ | -------------------------------------- | -------------------------------------------------------------------- |
| **Runtime**  | Node.js (Express / Fastify)            | Shares JS/TS ecosystem with frontend                                 |
| **Runtime**  | Python (FastAPI)                       | Better for AI features if you add smart task suggestions             |
| **Database** | PostgreSQL                             | Best production relational DB                                        |
| **Database** | Supabase                               | PostgreSQL + Auth + Storage + Realtime in one — ideal for small team |
| **Auth**     | Supabase Auth / Auth0 / Clerk          | Clerk has best DX                                                    |
| **Sync**     | Supabase Realtime / CRDTs              | Real-time multi-device sync                                          |
| **Cloud**    | Supabase (simplest), AWS / Azure / GCP | Supabase removes need for separate API server                        |

> **My recommendation for Phase 2:** **Supabase** — it gives you PostgreSQL, real-time, auth, storage, and REST + GraphQL APIs out of the box. Easiest bridge from local SQLite to cloud sync.

---

### Build & Tooling

| Tool                  | Purpose                              |
| --------------------- | ------------------------------------ |
| **Vite**              | Fastest dev server & build tool      |
| **pnpm**              | Fast, disk-efficient package manager |
| **TypeScript**        | Type safety across the whole stack   |
| **ESLint + Prettier** | Code quality & formatting            |
| **Vitest**            | Unit testing (Vite-native)           |
| **Playwright**        | E2E testing                          |

---

## Confirmed Tech Stack

```
Desktop:      Tauri v2
UI:           React 19 + TypeScript
Styling:      Tailwind CSS (custom components — no Shadcn/UI)
State:        Zustand + TanStack Query
Database:     SQLite via @tauri-apps/plugin-sql
Build:        Vite + pnpm (monorepo with Turborepo)
─────────────────────────────────────────────────────
Phase 2:      Supabase (PostgreSQL + Auth + Realtime)
Mobile:       React Native (no Expo)
```

## Monorepo Structure

```
todobyte/
├── apps/
│   ├── desktop/            # Tauri + React app (Phase 1)
│   │   ├── src/
│   │   │   ├── components/ # Board, Timeline, Layout, Task cards
│   │   │   ├── db/         # SQLite client + repositories
│   │   │   ├── hooks/      # TanStack Query hooks (useTasks, useProjects)
│   │   │   ├── pages/      # BoardPage, TimelinePage
│   │   │   ├── store/      # Zustand stores (UI, Auth placeholder)
│   │   │   └── lib/        # Utility functions
│   │   └── src-tauri/      # Rust backend + Tauri config
│   └── mobile/             # Phase 2+ React Native placeholder
└── packages/
    └── types/              # Shared TypeScript types (Task, Project)
```

## Development

```bash
# Install dependencies
pnpm install

# Start the desktop app (Tauri dev mode)
pnpm dev

# Type-check
pnpm type-check
```

---

## Original Planning Questions

_For historical reference — stack is now confirmed above._

Please answer the following so I can configure the project structure, set up the instructions file, and start scaffolding:

---

### Q1 — Desktop Shell

> 1a. Do you prefer **Tauri** (lightweight, ~10MB) or **Electron** (heavier but battle-tested)?
> 1b. Have you used either before?

---

### Q2 — UI Framework

> 2a. Are you comfortable with **React + TypeScript**, or do you prefer Vue or something else?
> 2b. Do you have a preference for a UI component library, or are you happy with Shadcn/UI + Tailwind?

---

### Q3 — Local Storage

> 3a. Do you want a real database (SQLite) right from the start, or is a simple JSON-based store enough for Phase 1?
> 3b. How much data do you expect? (e.g., dozens of tasks vs hundreds with tags, projects, subtasks)

---

### Q4 — Features Scope for Phase 1

> 4a. Beyond the core features listed, do you want any of these in Phase 1?
>
> - [ ] Tags / Labels on tasks
> - [ ] Sub-tasks / checklists
> - [ ] Due dates and reminders (Windows notifications)
> - [ ] Priority levels
> - [ ] Search and filter
> - [ ] Dark mode / themes
> - [ ] Drag and drop on board
> - [ ] Export to CSV / PDF

---

### Q5 — AI Features (Optional)

> As an AI architect, I can suggest adding an AI layer. Would you want any of these now or in a future phase?
>
> - [ ] Smart task suggestions based on your history
> - [ ] Natural language input to create tasks ("add meeting tomorrow 3pm")
> - [ ] Auto-categorization
> - [ ] Completion prediction / productivity insights
>
> If yes — local AI (Ollama) or cloud AI (OpenAI / Azure OpenAI / Gemini)?

---

### Q6 — Backend Sync (Phase 2 planning)

> 6a. For the future sync — are you thinking about just personal use (1 user, multiple devices) or team use?
> 6b. Are you open to **Supabase** as an all-in-one backend, or do you want a custom Node.js/Python API?
> 6c. Do you prefer to host yourself (self-hosted Supabase / VPS) or use a managed cloud (Supabase Cloud, AWS, Azure)?

---

### Q7 — Mobile (Phase 2+ planning)

> 7a. iOS, Android, or both?
> 7b. Would you prefer **React Native / Expo** (shares code with React frontend) or a different mobile framework?

---

### Q8 — Your Experience Level

> 8a. What's your primary programming language background?
> 8b. Are you comfortable with TypeScript?
> 8c. Have you built desktop apps before?

---

## Next Steps (Once Stack is Confirmed)

```
[ ] 1. Finalize tech stack answers
[ ] 2. Scaffold project structure
[ ] 3. Set up Tauri/Electron + React + Vite
[ ] 4. Design data models (Task, Project, Timeline)
[ ] 5. Build core UI components (Board, Timeline, Task Card)
[ ] 6. Implement local SQLite data layer
[ ] 7. Add task CRUD + completion tracking
[ ] 8. Polish UI + add animations
[ ] 9. Package & test on Windows
[ ] 10. Plan Phase 2 backend sync architecture
```

---

## Project Structure (Proposed)

```
todobyte/
├── src-tauri/               # Tauri backend (Rust)
│   ├── src/
│   │   └── main.rs
│   └── tauri.conf.json
├── src/                     # React frontend
│   ├── components/
│   │   ├── Board/           # Kanban board
│   │   ├── Timeline/        # Timeline visualization
│   │   ├── TaskCard/        # Individual task cards
│   │   └── UI/              # Shared UI primitives
│   ├── store/               # Zustand state
│   ├── db/                  # SQLite data layer
│   ├── hooks/               # Custom React hooks
│   ├── pages/               # App views
│   └── App.tsx
├── tests/
├── public/
├── package.json
├── vite.config.ts
├── tailwind.config.ts
└── README.md
```

---

> Reply to this README with your answers to the questions above and I'll scaffold the full project, configure the dev environment, and set up the codebase structure.

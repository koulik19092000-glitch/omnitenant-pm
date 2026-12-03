# 02 — Publicly Accessible GitHub Repository & Source Code

## 1. Repository URLs
- **GitHub Repository:** https://github.com/koulik19092000-glitch/omniflow-backend-database
- **Cloud Database JSON Endpoint:** https://github.com/koulik19092000-glitch/omniflow-backend-database/blob/main/data/db.json
- **GitHub Pages Deployment:** https://koulik19092000-glitch.github.io/omniflow-backend-database/
- **1-Click Browser Launcher:** Open `Open_GitHub_Repo.html` in this folder to view the repository directly on GitHub.

---

## 2. Clone & Inspection Instructions
```bash
git clone https://github.com/koulik19092000-glitch/omniflow-backend-database.git
cd omniflow-backend-database
```

---

## 3. Source Code Architecture Summary
The complete source code in this workspace is organized into a modular monorepo:

- **`frontend/`** — React 19 + TypeScript + Vite + Tailwind CSS + Dexie.js (IndexedDB)
  - `src/context/TenantContext.tsx` — Multi-tenant state isolation, CRUD operations, and GitHub auto-sync engine
  - `src/context/AuthContext.tsx` — 5-tier RBAC permission enforcement
  - `src/db/dexieDb.ts` — Client-side IndexedDB schema and factory seeding
  - `src/db/githubBackend.ts` — GitHub Contents REST API client (`GET` / `PUT` with SHA concurrency control)
  - `src/db/schema.sql` — PostgreSQL Row-Level Security (RLS) relational schema
  - `src/components/views/KanbanView.tsx` — Drag-and-drop Kanban board with column/card file upload & attachment viewer
  - `src/components/modals/InviteMemberModal.tsx` — Gmail-integrated team invitation workflow
- **`backend/`** — Node.js + Express REST API & WebSocket server
  - `src/server.js` — Express entrypoint & WebSocket real-time broadcast hub
  - `src/middleware/` — Tenant isolation (`x-tenant-id`) and RBAC verification middleware
  - `src/routes/` — REST endpoints for auth, projects, tasks, analytics, AI helpers, and DB export

See `SOURCE_MANIFEST.md` for a full listing of source files.

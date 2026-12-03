# 01 — Functional Working Product / Prototype

## 1. Live Deployment & Access
The **OmniTenant PM** platform is fully built, deployed, and operational across both desktop and mobile browsers:

- **Live Frontend URL (Netlify):** https://dashing-melomakarona-61d812.netlify.app
- **Cloud Backend Data Store (GitHub):** https://github.com/koulik19092000-glitch/omniflow-backend-database/blob/main/data/db.json
- **GitHub Pages Mirror:** https://koulik19092000-glitch.github.io/omniflow-backend-database/
- **1-Click Browser Launcher:** Open `Open_Live_Prototype.html` in this folder to launch the live application immediately.

---

## 2. Local Execution Instructions
To run the full-stack prototype locally on Windows:
1. Double-click `run.bat` in the root project directory, **or**
2. Run via terminal from the project root:
   ```bash
   npm run dev          # Starts the React 19 + TypeScript + Vite frontend
   npm run dev:backend  # Starts the Node.js + Express REST API server (Port 5000)
   npm run build        # Generates optimized production bundle in frontend/dist/
   ```

---

## 3. Implemented & Verified Functional Modules

| Module | Description | Status |
|---|---|---|
| **Multi-Tenant Isolation** | Instant workspace switching with client-side row-level filtering (`TenantContext`) and PostgreSQL RLS schema support | Working |
| **5-Tier RBAC Authentication** | Role-based permissions (`SUPER_ADMIN`, `ORG_ADMIN`, `PROJECT_MANAGER`, `MEMBER`, `VIEWER`) | Working |
| **Interactive Kanban Board** | 5 workflow lanes (`Backlog`, `To Do`, `In Progress`, `In Review`, `Done`), drag-and-drop cards, inline quick-add, and **per-column / per-card file upload** (code & documents up to 5 MB) with attachment viewer modal | Working |
| **Projects & Portfolio View** | Create/edit/delete projects, track progress, budgets, priority badges, and key identifiers | Working |
| **Gantt / Timeline View** | Visual schedule timeline of project tasks and sprint deadlines | Working |
| **Financials & Budget Tracker** | Project budget allocation vs. spent tracking and cost breakdown | Working |
| **Team & Gmail Invite Workflow** | Member directory, role management, and email-based member invitation modal | Working |
| **Analytics & Executive Dashboard** | KPI cards, sprint velocity charts, and task distribution analytics | Working |
| **Offline-First + GitHub Cloud Sync** | Instant local persistence in IndexedDB (`Dexie.js`) with debounced auto-sync (2000 ms) to GitHub REST API (`data/db.json`) | Working |
| **Super Admin Console** | Cross-tenant administration, storage quota monitoring, and SQL dump export | Working |

---

## 4. Production Build Verification
Latest production build (`npm run build` via Vite v6.4.3 + TypeScript):
- `2286 modules transformed`
- Zero TypeScript compilation errors (`tsc && vite build` exited with code 0)
- Output bundle generated in `frontend/dist/`

---

## 5. UI Screenshots Included (`screenshots/`)
- `screenshot_landing.png` — Platform Landing Page
- `screenshot_dashboard.png` — Executive Dashboard
- `screenshot_kanban.png` — Interactive Kanban Board
- `screenshot_projects.png` — Projects Management View
- `screenshot_timeline.png` — Gantt / Timeline View
- `screenshot_financials.png` — Financials & Budget View
- `screenshot_team.png` — Team Directory & Invitations
- `screenshot_analytics.png` — Analytics & Reporting
- `screenshot_settings.png` — Workspace & GitHub Sync Settings
- `screenshot_superadmin.png` — Super Admin Console

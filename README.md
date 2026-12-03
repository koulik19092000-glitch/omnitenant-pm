# Multi-Tenant SaaS Project Management Platform (PS-73-076)
**Department of Master of Computer Applications | Acharya Institute of Technology, Bengaluru**  
**Candidate:** Koulik De Sarkar (USN: 1AY25MC025)  
**Faculty Guide:** Dr. Rajendra Jotawar, Assistant Professor  

---

## 🏗️ Architecture Overview

The platform is organized into a modular full-stack architecture separating the frontend client and backend REST API server:

```
main project/
  ├── frontend/                     # React 18 + TypeScript + Vite + Tailwind CSS Client
  │     ├── src/
  │     │     ├── components/       # Views (Dashboard, Kanban, Gantt, Financials, Modals)
  │     │     ├── context/          # TenantContext (data isolation), AuthContext (RBAC)
  │     │     ├── db/               # Dexie.js (IndexedDB) client-side storage engine
  │     │     ├── types/            # TypeScript interfaces (Tenant, Project, Task, User)
  │     │     └── utils/            # In-browser AI assistant & apiClient
  │     ├── public/                 # Static assets & redirects
  │     ├── index.html
  │     ├── vite.config.ts
  │     └── package.json
  │
  ├── backend/                      # Node.js + Express REST API Server
  │     ├── src/
  │     │     ├── server.js         # Express app entrypoint (Port 5000)
  │     │     ├── db/storage.js     # Multi-tenant persistent JSON storage engine
  │     │     ├── middleware/       # tenantMiddleware & RBAC authMiddleware
  │     │     └── routes/           # REST endpoints:
  │     │           ├── authRoutes.js       # Auth & tenant telemetry
  │     │           ├── projectRoutes.js    # Projects CRUD
  │     │           ├── taskRoutes.js       # Tasks & subtasks CRUD
  │     │           ├── analyticsRoutes.js  # Velocity & financials
  │     │           ├── aiRoutes.js         # AI subtasks, health risk, NL parser
  │     │           └── dbRoutes.js         # Backup dump & PostgreSQL RLS schema
  │     ├── data/                   # Persistent multi-tenant storage (db.json)
  │     └── package.json
  │
  ├── scripts/                      # Reports, automated test suites & PDF generators
  ├── run.bat                       # 1-Click launcher: starts BOTH backend & frontend
  ├── run_frontend.bat              # Launcher for Frontend only (Port 3000)
  ├── run_backend.bat               # Launcher for Backend only (Port 5000)
  └── package.json                  # Root npm workspace configuration
```

---

## 🚀 How to Run

### 1. One-Click Launcher (Recommended)
Double-click **`run.bat`** in the project root folder. It will:
1. Start the Express REST API backend on `http://localhost:5000`
2. Start the React Frontend client on `http://localhost:3000`
3. Automatically launch your default browser to `http://localhost:3000`

### 2. Run via Terminal
```bash
# Run both frontend & backend
npm run dev

# Run only frontend
npm run dev:frontend

# Run only backend
npm run dev:backend

# Production build
npm run build
```

---

## 📡 API Endpoints (Backend - Port 5000)
- `GET  /api/health` — Server health check
- `GET  /api/projects` — Multi-tenant projects list (requires `x-tenant-id`)
- `POST /api/projects` — Create project
- `GET  /api/tasks` — Tasks list with filtering (status, assignee, project)
- `POST /api/tasks` — Create task with subtasks
- `POST /api/ai/breakdown` — AI task title breakdown
- `POST /api/ai/health-risk` — AI project delivery probability
- `GET  /api/db/export` — 1-click JSON database backup
- `GET  /api/db/schema` — PostgreSQL Row-Level Security DDL export

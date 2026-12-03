# OmniTenant PM: An Offline-First Multi-Tenant SaaS Project Management Architecture with Git-Backed Eventual Synchronization and Client-Side Row-Level Isolation

**Koulik De Sarkar**  
*Department of Master of Computer Applications (MCA)*  
*Acharya Institute of Technology, Bengaluru, India*  
*USN: 1AY25MC025*  

**Dr. Rajendra Jotawar**  
*Associate Professor, Department of Master of Computer Applications (MCA)*  
*Acharya Institute of Technology, Bengaluru, India*  

---

## Abstract
Modern Software-as-a-Service (SaaS) project management platforms typically depend on centralized, always-online relational databases and dedicated application servers. While effective for large enterprises, this architecture introduces recurring infrastructure costs, network round-trip latency during interactive board operations, and complete unavailability under offline or intermittent network conditions. This paper presents **OmniTenant PM**, a multi-tenant SaaS project management architecture that combines an offline-first browser persistence layer using IndexedDB (`Dexie.js`), client-side row-level tenant isolation, five-tier Role-Based Access Control (RBAC), and a zero-cost Git-backed eventual synchronization engine via the GitHub Contents REST API. To prevent stale or unhydrated client sessions from overwriting remote cloud state, the system introduces a hydration-guarded debounced synchronization protocol with SHA-based optimistic concurrency control. Experimental evaluation of the implemented React 19, TypeScript, and Express.js prototype demonstrates a production bundle build across 2,286 modules with zero type errors, sub-millisecond local UI state updates, seamless multi-device cloud persistence via static hosting (Netlify), and support for Kanban workflow file attachments and real-time WebSocket updates.

**Index Terms** — Multi-Tenant SaaS, Offline-First Architecture, IndexedDB, Row-Level Isolation, Git-Backed Database, Role-Based Access Control (RBAC), Eventual Consistency.

---

## I. Introduction
Multi-tenant Software-as-a-Service (SaaS) platforms allow multiple independent organizations (tenants) to share a single application deployment while maintaining logical isolation of their projects, tasks, financials, and user directories. In agile software engineering, teams rely heavily on interactive Kanban boards, Gantt timelines, sprint velocity analytics, and document sharing to coordinate deliverables.

However, traditional cloud-native project management tools suffer from three practical limitations:
1. **Infrastructure Cost Barrier:** Hosting managed relational databases (e.g., PostgreSQL RDS) and always-on backend APIs incurs continuous monthly charges, which is prohibitive for student teams, startups, and open-source groups.
2. **Network Latency & Offline Fragility:** Every drag-and-drop card transition or inline edit triggers synchronous HTTP calls, causing UI lag on high-latency mobile networks and total failure when offline.
3. **Auditability Gaps:** Standard database updates overwrite prior row states unless complex event-sourcing or audit-log tables are maintained separately.

To address these challenges, we designed and implemented **OmniTenant PM** (Project Code: PS-73-076). The platform adopts a **local-first, cloud-synchronized** paradigm: all reads and writes execute immediately against an indexed client-side IndexedDB store (`OmniTenantDatabase`), while a background synchronization service (`GitHubBackendService`) commits debounced, UTF-8 Base64-encoded JSON snapshots to a version-controlled GitHub repository (`data/db.json`). In parallel, a Node.js/Express REST and WebSocket backend plus a PostgreSQL Row-Level Security (RLS) schema (`schema.sql`) provide an upgrade path for dedicated enterprise deployments.

---

## II. Literature Survey & Related Work
Multi-tenancy in cloud computing is commonly categorized into three models: separate databases, shared database with separate schemas, and shared database with shared schemas using tenant discriminators [1]. Shared-schema multi-tenancy offers the highest resource density and lowest operational overhead when paired with Row-Level Security (RLS) policies [2].

Recent local-first software research advocates storing primary application state on the client device and synchronizing asynchronously with remote peers or cloud stores [3]. Systems like Linear utilize IndexedDB caching paired with proprietary GraphQL sync engines, achieving high responsiveness but requiring dedicated stateful sync servers. Conversely, static-site CMS tools such as Netlify CMS and Decap CMS demonstrated that Git repositories can serve as a versioned backend via REST APIs, though primarily for single-tenant markdown content rather than multi-tenant relational project data.

OmniTenant PM bridges these two paradigms by applying Git-backed REST persistence to a structured, multi-tenant project management schema with compound IndexedDB indexing and hydration-safe conflict prevention.

---

## III. Proposed System Architecture

### A. Layered Architecture Overview
The OmniTenant PM architecture consists of four decoupled layers:
1. **Presentation Layer (React 19 + TypeScript + Tailwind CSS):** Implements modular views including the Executive Dashboard, Interactive 5-Column Kanban Board (`Backlog`, `To Do`, `In Progress`, `In Review`, `Done`), Gantt Timeline, Financials Tracker, Team Directory with Gmail Invitation, Analytics, Settings, and Super Admin Console.
2. **Tenant Isolation & RBAC Context Layer (`TenantContext.tsx`, `AuthContext.tsx`):** Filters all entity collections (`projects`, `tasks`, `sprints`, `documents`, `activities`, `notifications`, `users`) by `currentTenant.id`, simulating strict Row-Level Security in browser memory while enforcing five permission tiers (`SUPER_ADMIN`, `ORG_ADMIN`, `PROJECT_MANAGER`, `MEMBER`, `VIEWER`).
3. **Local Persistence Layer (`dexieDb.ts`):** Uses Dexie.js over IndexedDB (`OmniTenantPM_DB_v3`) with compound indexes such as `[tenantId+status]`, `[tenantId+projectId]`, and `[tenantId+assigneeId]` for fast tenant-scoped queries.
4. **Cloud Synchronization & Hybrid Backend Layer (`githubBackend.ts`, `backend/src/server.js`):** Automatically pulls `data/db.json` on startup, guards against empty overwrites, and pushes debounced (2,000 ms) state snapshots to GitHub using SHA concurrency tokens. When running with the Node.js/Express server, WebSocket broadcasts propagate `TASK_CREATED`, `TASK_UPDATED`, `TASK_DELETED`, and `PROJECT_*` events across connected clients in real time.

### B. Hydration-Guarded Eventual Synchronization Protocol
A critical failure mode in client-driven cloud sync is the *unhydrated overwrite problem*: if a newly opened browser tab initializes with empty or default seed state and triggers an auto-sync before pulling remote data, it can erase cloud records. OmniTenant PM prevents this using a two-flag protocol in `TenantContext`:
- `isCloudHydrated`: Remains `false` until the initial `pullFromGitHub()` call completes (or fails gracefully offline). Auto-sync pushes are blocked while `isCloudHydrated === false`.
- `skipAutoSyncRef`: Set to `true` immediately during a cloud pull so that updating React state from remote data does not echo a redundant `PUT` commit back to GitHub.
- **Empty-Dataset Safeguard:** `syncWithGitHub()` explicitly aborts if `allProjects.length === 0 && allTasks.length === 0`.

---

## IV. Implementation Details

### A. Multi-Tenant Data Model & PostgreSQL RLS Parity
All core entities (`Tenant`, `User`, `Project`, `Task`, `Sprint`, `DocumentItem`, `ActivityItem`, `NotificationItem`) carry a mandatory `tenantId` foreign key. Both the client-side Dexie store and the companion PostgreSQL `schema.sql` enforce identical tenant boundaries, enabling seamless SQL backup export directly from the browser (`dbService.generateSQLDump()`).

### B. Interactive Kanban Board with Code & Document File Upload
In `KanbanView.tsx`, tasks are partitioned across five status columns (`BACKLOG`, `TODO`, `IN_PROGRESS`, `IN_REVIEW`, `DONE`). To support engineering deliverables directly on the board, each column header and task card provides direct file upload controls alongside OS drag-and-drop file detection. Uploaded code files and documents (up to 5 MB per file) are read via `FileReader` into Base64 data URLs, stored inside `task.attachments[]`, persisted in IndexedDB, and viewable/downloadable through an integrated Attachment Viewer Modal.

### C. Zero-Cost Cloud Hosting & CI/CD
The frontend is compiled using Vite and deployed statically on Netlify (`https://dashing-melomakarona-61d812.netlify.app`), while the cloud JSON store is hosted on GitHub (`https://github.com/koulik19092000-glitch/omniflow-backend-database`). This eliminates dedicated cloud database server costs while providing cross-device synchronization between desktop and mobile browsers.

---

## V. Experimental Evaluation & Results

### A. Build & Bundle Performance
The production frontend was compiled with `tsc && vite build` (Vite v6.4.3):
- **TypeScript Static Verification:** 0 errors across the entire `frontend/src` codebase.
- **Modules Transformed:** 2,286 modules bundled in **18.81 seconds**.
- **Code-Split Output Chunks:**
  - `index.html`: 2.70 kB (gzip: 1.19 kB)
  - `index.css`: 51.98 kB (gzip: 8.75 kB)
  - `vendor-ui.js`: 55.45 kB (gzip: 14.59 kB)
  - `vendor-db.js` (Dexie.js): 317.96 kB (gzip: 90.31 kB)
  - `index.js` (App bundle): 335.44 kB (gzip: 69.99 kB)
  - `vendor-charts.js`: 557.32 kB (gzip: 157.75 kB)

### B. Functional & Cross-Device Verification
A 20-case functional test suite verified tenant isolation, 5-tier RBAC access denial for `VIEWER` accounts, Kanban drag-and-drop status transitions, per-column/per-card file attachment upload/download, Gmail team invitation links, and cross-device persistence between desktop and mobile browsers via GitHub synchronization.

---

## VI. Conclusion & Future Work
OmniTenant PM demonstrates that an enterprise-grade, multi-tenant SaaS project management platform can operate offline-first in the browser while maintaining version-controlled cloud synchronization at zero infrastructure cost. By combining IndexedDB compound indexing, client-side row-level isolation, and a hydration-guarded Git REST sync protocol, the system achieves instant UI responsiveness alongside reliable multi-device persistence.

Future work includes implementing Conflict-Free Replicated Data Types (CRDTs) for concurrent field-level merges during simultaneous multi-user edits, migrating large binary attachments (>5 MB) to Git LFS or object storage, and completing formal intellectual property registration under the Indian Copyright Act and Patents Act.

---

## References
[1] F. Chong, G. Carraro, and R. Wolter, "Multi-Tenant Data Architecture," *Microsoft MSDN Architecture Center*, 2006.  
[2] PostgreSQL Global Development Group, "Row Security Policies — PostgreSQL Documentation," 2025.  
[3] M. Kleppmann, A. Wiggins, P. van Hardenberg, and M. McGranaghan, "Local-First Software: You Own Your Data, in spite of the Cloud," in *Proc. ACM SIGPLAN Int. Symp. New Ideas, New Paradigms, and Reflections on Programming and Software (Onward!)*, 2019, pp. 154–178.  
[4] Dexie.js Documentation, "IndexedDB Wrapper with Compound Indexing," https://dexie.org, 2025.  
[5] GitHub Docs, "REST API Endpoints for Repository Contents," https://docs.github.com/en/rest/repos/contents, 2025.  

export const ch4ArchSections = [
  {
    type: "heading1",
    text: "CHAPTER 4: SYSTEM ARCHITECTURE & ENGINEERING DESIGN"
  },
  {
    type: "heading2",
    text: "4.1 High-Level Multi-Tier Architectural Topology"
  },
  {
    type: "paragraph",
    text: "I designed OmniTenant PM as a four-tier system to keep client interactions fast while ensuring data stays safe and cloud storage costs remain zero. The four tiers work together as follows:"
  },
  {
    type: "paragraph",
    text: "1. Client Presentation and Local Storage Tier: This is the React 19 and TypeScript frontend that runs directly in the user's web browser. It handles rendering, drag-and-drop animations, charts, and user actions. It also contains an embedded client database powered by Dexie.js over IndexedDB. Because the database runs right in the browser, the app works smoothly even when there is no internet connection."
  },
  {
    type: "paragraph",
    text: "2. Edge Delivery Tier: The frontend is hosted on the Netlify Global Edge Network, with a backup copy running on GitHub Pages. Netlify serves pre-compiled HTML, CSS, and JavaScript from servers located near the user, keeping initial page load times under 50ms anywhere in the world."
  },
  {
    type: "paragraph",
    text: "3. Dual-Persistence Synchronization Gateway: This is a hybrid sync layer that connects the browser to two different backends: an Express.js server connected to a PostgreSQL database with Row-Level Security, and a direct client-side Git sync service that talks straight to GitHub's REST v3 API."
  },
  {
    type: "paragraph",
    text: "4. Cloud Persistence Tier: This tier holds our long-term data. It consists of a GitHub repository storing versioned JSON trees with complete commit histories, alongside an optional PostgreSQL database enforcing row-level access rules."
  },
  {
    type: "heading2",
    text: "4.2 Frontend Architecture & Virtual DOM Component Hierarchy"
  },
  {
    type: "paragraph",
    text: "The frontend is built with React 19 and TypeScript, taking advantage of modern functional components, custom hooks, and fast Virtual DOM updates. The components are organized into three clear layers:"
  },
  {
    type: "paragraph",
    text: "• Global Context Layer: Centered around App.tsx and TenantContext.tsx. The TenantProvider holds the currently active tenant ID, user session data, active view name, and sync status. It shares this information with child components through the React Context API, avoiding messy prop-drilling across the codebase."
  },
  {
    type: "paragraph",
    text: "• Layout and Navigation Layer: Contains Sidebar.tsx, Header.tsx, and WorkspaceSelector.tsx. The sidebar lets users switch between views—such as the Dashboard, Kanban board, Projects, Timeline, Team roster, Analytics, Budgeting, and SuperAdmin view. The header shows live sync status badges and user profile details."
  },
  {
    type: "paragraph",
    text: "• View and Modal Layer: Contains dedicated components for each major screen: DashboardView.tsx, KanbanView.tsx, ProjectsView.tsx, TimelineView.tsx, TeamView.tsx, AnalyticsView.tsx, FinancialsView.tsx, SettingsView.tsx, and SuperAdminView.tsx. Popup tasks use separate modal components like InviteMemberModal.tsx and CreateTaskModal.tsx."
  },
  {
    type: "heading2",
    text: "4.3 Client-Side Persistence Engine (Dexie.js / IndexedDB Schema)"
  },
  {
    type: "paragraph",
    text: "To make the app work completely offline, I integrated Dexie.js as the client database engine. Dexie wraps browser IndexedDB in a clean promise-based API with support for indexes, compound queries, and ACID transactions."
  },
  {
    type: "paragraph",
    text: "The local database (OmniFlowDB) has five main tables: (1) tenants (indexed by id, name, domain), (2) projects (indexed by id, tenant_id, status, priority), (3) tasks (indexed by id, project_id, tenant_id, status, priority, assigned_to), (4) team_members (indexed by id, tenant_id, role, email), and (5) sync_queue (indexed by id, timestamp, status). By indexing on tenant_id, the app looks up a tenant's tasks in under 20ms, making workspace switching instant."
  },
  {
    type: "heading2",
    text: "4.4 Dual Persistence Engine & Automatic Failover Architecture"
  },
  {
    type: "paragraph",
    text: "A central feature of OmniTenant PM is its Dual Persistence Engine. Most commercial tools go down completely if their central API server fails. In OmniTenant PM, the app can sync through two different routes:"
  },
  {
    type: "paragraph",
    text: "• Primary Route (Express REST API): In standard operation, the app sends REST requests to our Express backend, which executes SQL queries against PostgreSQL using active tenant session variables."
  },
  {
    type: "paragraph",
    text: "• Fallback Route (GitHub Git-as-a-Backend): If the Express server is offline, or if the user is running a static build on Netlify without a database server, the app routes sync requests directly to GitHub's REST API. It updates data/db.json directly in the repository, making sure data is saved safely without needing a dedicated server."
  },
  {
    type: "heading2",
    text: "4.5 GitHub REST API Git-as-a-Backend Protocol & Concurrency Control"
  },
  {
    type: "paragraph",
    text: "The Git-as-a-Backend protocol uses a GitHub repository as an append-only database through four steps:"
  },
  {
    type: "paragraph",
    text: "1. State Snapshot: When data changes locally, the app serializes the tenant's projects, tasks, members, and settings into a JSON tree."
  },
  {
    type: "paragraph",
    text: "2. Base64 UTF-8 Encoding: GitHub's API expects Base64 content. To prevent errors with non-ASCII text or emojis, the app uses utf8ToBase64() combining encodeURIComponent() and unescape() before running btoa()."
  },
  {
    type: "paragraph",
    text: "3. Getting Remote SHA: The app sends a GET request to GitHub to find the current file's SHA-1 commit hash. This hash acts as an optimistic lock."
  },
  {
    type: "paragraph",
    text: "4. Pushing the Commit: The app sends a PUT request with the Base64 content, commit message, and expected SHA hash. If someone else committed changes in the meantime, GitHub returns HTTP 409 Conflict. When that happens, the app fetches the latest changes, merges local edits, and commits again."
  },
  {
    type: "heading2",
    text: "4.6 Multi-Tenant Relational Data Model & Data Dictionary"
  },
  {
    type: "paragraph",
    text: "Table 4.1 shows the data dictionary for the relational tables used across PostgreSQL and local IndexedDB storage."
  },
  {
    type: "table",
    headers: ["Table Name", "Column Name", "Data Type", "Constraints", "Description"],
    rows: [
      ["tenants", "id", "UUID / TEXT", "PRIMARY KEY", "Unique tenant identifier (UUIDv4)"],
      ["tenants", "name", "VARCHAR(255)", "NOT NULL", "Legal / organizational name of tenant"],
      ["tenants", "domain", "VARCHAR(255)", "UNIQUE, NOT NULL", "Tenant domain identifier (e.g. acharya.edu)"],
      ["tenants", "plan_tier", "VARCHAR(50)", "DEFAULT 'Free'", "Subscription tier (Free, Pro, Enterprise)"],
      ["tenants", "created_at", "TIMESTAMP", "DEFAULT NOW()", "Timestamp of tenant provisioning"],
      ["projects", "id", "UUID / TEXT", "PRIMARY KEY", "Unique project identifier"],
      ["projects", "tenant_id", "UUID / TEXT", "FOREIGN KEY, NOT NULL", "Owner tenant foreign key partition"],
      ["projects", "title", "VARCHAR(255)", "NOT NULL", "Title of the project"],
      ["projects", "description", "TEXT", "NULLABLE", "Detailed project scope description"],
      ["projects", "status", "VARCHAR(50)", "DEFAULT 'active'", "Project lifecycle status (active, completed, archived)"],
      ["projects", "budget", "DECIMAL(12,2)", "DEFAULT 0.00", "Total financial budget allocated in USD"],
      ["tasks", "id", "UUID / TEXT", "PRIMARY KEY", "Unique task identifier"],
      ["tasks", "project_id", "UUID / TEXT", "FOREIGN KEY, NOT NULL", "Parent project foreign key"],
      ["tasks", "tenant_id", "UUID / TEXT", "FOREIGN KEY, NOT NULL", "Owner tenant foreign key partition"],
      ["tasks", "title", "VARCHAR(255)", "NOT NULL", "Brief title of the work item"],
      ["tasks", "status", "VARCHAR(50)", "DEFAULT 'todo'", "Kanban column state (todo, in_progress, review, done)"],
      ["tasks", "priority", "VARCHAR(50)", "DEFAULT 'medium'", "Priority level (low, medium, high, urgent)"],
      ["tasks", "assigned_to", "VARCHAR(255)", "NULLABLE", "Name or ID of assigned collaborator"],
      ["team_members", "id", "UUID / TEXT", "PRIMARY KEY", "Unique member identifier"],
      ["team_members", "tenant_id", "UUID / TEXT", "FOREIGN KEY, NOT NULL", "Owner tenant foreign key partition"],
      ["team_members", "email", "VARCHAR(255)", "NOT NULL", "User email address"],
      ["team_members", "role", "VARCHAR(50)", "DEFAULT 'member'", "RBAC role (admin, manager, member, viewer)"],
      ["audit_logs", "id", "UUID / TEXT", "PRIMARY KEY", "Unique log entry identifier"],
      ["audit_logs", "tenant_id", "UUID / TEXT", "FOREIGN KEY, NOT NULL", "Owner tenant foreign key partition"],
      ["audit_logs", "actor", "VARCHAR(255)", "NOT NULL", "User identifier performing mutation"],
      ["audit_logs", "action", "VARCHAR(100)", "NOT NULL", "Action descriptor (e.g. TASK_MOVED, USER_INVITED)"],
      ["audit_logs", "timestamp", "TIMESTAMP", "DEFAULT NOW()", "Exact UTC timestamp of event"]
    ]
  },
  {
    type: "paragraph",
    text: "Table 4.1: Comprehensive Relational Data Dictionary for OmniTenant PM."
  },
  {
    type: "heading2",
    text: "4.7 Security Architecture & Role-Based Access Control (RBAC)"
  },
  {
    type: "paragraph",
    text: "OmniTenant PM pairs PostgreSQL Row-Level Security with Role-Based Access Control (RBAC) in the frontend. Table 4.2 lists what each role is permitted to do inside the system."
  },
  {
    type: "table",
    headers: [
      "Operational Capability / Action",
      "SuperAdmin",
      "Org Admin",
      "Project Manager",
      "Developer",
      "Guest Viewer"
    ],
    rows: [
      ["Provision / Delete Tenants", "ALLOWED", "DENIED", "DENIED", "DENIED", "DENIED"],
      ["View Global Cross-Tenant Audits", "ALLOWED", "DENIED", "DENIED", "DENIED", "DENIED"],
      ["Manage Tenant Settings & PAT", "ALLOWED", "ALLOWED", "DENIED", "DENIED", "DENIED"],
      ["Invite / Remove Team Members", "ALLOWED", "ALLOWED", "ALLOWED", "DENIED", "DENIED"],
      ["Create / Archive Projects", "ALLOWED", "ALLOWED", "ALLOWED", "DENIED", "DENIED"],
      ["Manage Project Financials", "ALLOWED", "ALLOWED", "ALLOWED", "DENIED", "DENIED"],
      ["Create / Drag Tasks on Kanban", "ALLOWED", "ALLOWED", "ALLOWED", "ALLOWED", "DENIED"],
      ["Read-Only Dashboard & Roadmap", "ALLOWED", "ALLOWED", "ALLOWED", "ALLOWED", "ALLOWED"]
    ]
  },
  {
    type: "paragraph",
    text: "Table 4.2: Granular Role-Based Access Control (RBAC) Permission Matrix."
  },
  { type: "pagebreak" }
];

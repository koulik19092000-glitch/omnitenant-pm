export const ch3SrsSections = [
  {
    type: "heading1",
    text: "CHAPTER 3: SOFTWARE REQUIREMENTS SPECIFICATION (SRS)"
  },
  {
    type: "heading2",
    text: "3.1 Stakeholder Personas & User Classes"
  },
  {
    type: "paragraph",
    text: "Before writing any code, I laid out the functional and non-functional requirements to keep the project on track. In a real-world enterprise setting, different people use a project management tool for completely different tasks. To make sure the platform meets their needs, I defined five distinct user roles:"
  },
  {
    type: "paragraph",
    text: "1. SuperAdmin (Platform Administrator): The SuperAdmin oversees the entire system across all organizations. They create new company workspaces, monitor total storage usage, inspect system-wide audit logs, manage GitHub API keys, and make sure that one organization never interferes with another."
  },
  {
    type: "paragraph",
    text: "2. Workspace Owner (Organization Admin): The Workspace Owner manages a specific company or university workspace. They handle organization branding, invite team members through email, set up project templates, and review how resources are being used across projects."
  },
  {
    type: "paragraph",
    text: "3. Project Manager (Scrum Master / Lead): Project Managers run individual projects inside a workspace. They create projects, define milestone dates, add tasks to the Kanban board, assign work to developers, and keep an eye on sprint velocity, burndown charts, and budget spending."
  },
  {
    type: "paragraph",
    text: "4. Engineer / Collaborator (Team Member): Engineers are the primary daily users of the platform. They drag and drop tasks across Kanban columns as they finish work, write notes, log hours spent, attach code links, and collaborate with their teammates."
  },
  {
    type: "paragraph",
    text: "5. Guest Observer (Client / External Reviewer): Guests get read-only access to specific project views, such as roadmap timelines and high-level progress dashboards. They cannot move cards, edit tasks, view private discussions, or touch workspace settings."
  },
  {
    type: "heading2",
    text: "3.2 Functional Requirements Specification (FR-01 to FR-15)"
  },
  {
    type: "paragraph",
    text: "Table 3.1 details the 15 functional requirements implemented in OmniTenant PM, listing the inputs, rules, and expected outputs for each feature."
  },
  {
    type: "table",
    headers: ["Req ID", "Requirement Name", "Description", "Inputs & Processing Rules", "Expected Output"],
    rows: [
      [
        "FR-01",
        "Tenant Provisioning",
        "SuperAdmin can create a new isolated tenant workspace.",
        "Input: Tenant Name, Domain, Plan Tier, Owner Email.\nRule: Generate unique UUIDv4 tenant identifier.",
        "Active tenant record created with default workspace and seed data."
      ],
      [
        "FR-02",
        "Row-Level Security Enforcement",
        "System enforces PostgreSQL RLS policies across all queries.",
        "Input: Session header 'x-tenant-id'.\nRule: Database executes SET LOCAL app.current_tenant_id.",
        "Relational queries restricted strictly to authorized tenant rows."
      ],
      [
        "FR-03",
        "Offline-First Local Storage",
        "System saves all workspace state to browser IndexedDB via Dexie.js.",
        "Input: UI task/project mutation.\nRule: Write immediately to local Dexie object stores.",
        "Sub-15ms local mutation execution and optimistic UI updates."
      ],
      [
        "FR-04",
        "Git-as-a-Backend Cloud Sync",
        "System serializes workspace state into GitHub JSON database repository.",
        "Input: Dirty state queue, GitHub PAT.\nRule: Fetch remote SHA, encode base64 tree, push commit.",
        "Remote GitHub db.json updated with new SHA and commit log entry."
      ],
      [
        "FR-05",
        "Interactive Kanban State Machine",
        "System provides HTML5 drag-and-drop task workflow management.",
        "Input: Mouse drag or touch drop on column.\nRule: Validate state transition (Todo -> Progress -> Done).",
        "Task column updated locally and queued for cloud synchronization."
      ],
      [
        "FR-06",
        "Project Portfolio Management",
        "System tracks multiple concurrent projects with health indicators.",
        "Input: Project title, category, budget, timeline.\nRule: Aggregate task completion % and budget.",
        "Portfolio grid displaying real-time velocity and completion status."
      ],
      [
        "FR-07",
        "Interactive Gantt Roadmap",
        "System visualizes project milestones on an interactive timeline.",
        "Input: Start dates, due dates, task dependencies.\nRule: Render horizontal SVG timeline tracks.",
        "Gantt chart displaying critical path, milestone dates, and progress."
      ],
      [
        "FR-08",
        "Team Roster & RBAC",
        "System manages team members with role-based access controls.",
        "Input: User profile, role assignment (Admin, Manager, Member, Viewer).\nRule: Check RBAC matrix.",
        "Updated team member directory with privilege enforcement."
      ],
      [
        "FR-09",
        "Automated Gmail Invitations",
        "System generates collaborative Gmail invitation dispatch links.",
        "Input: Recipient email, workspace name, role.\nRule: Construct mailto: protocol URI with invite token.",
        "Client email composer opened pre-populated with secure invitation body."
      ],
      [
        "FR-10",
        "Real-Time Burndown Analytics",
        "System computes velocity curves and sprint burndown trajectories.",
        "Input: Historical task completion timestamps.\nRule: Calculate remaining story points vs. timeline.",
        "Interactive visual charts displaying velocity, burndown, and distribution."
      ],
      [
        "FR-11",
        "Enterprise Cost Modeling",
        "System monitors financial budget allocation and cost burn rates.",
        "Input: Hourly resource rates, logged hours, fixed costs.\nRule: Calculate budget variance and burn rate.",
        "Financial dashboard with cost breakdowns, burn gauges, and projections."
      ],
      [
        "FR-12",
        "Dynamic Tenant Switching",
        "System enables seamless switching between authorized workspaces.",
        "Input: User selection from workspace dropdown.\nRule: Clear local cache, switch tenant context, reload state.",
        "Workspace UI dynamically re-rendered for selected tenant."
      ],
      [
        "FR-13",
        "SuperAdmin Oversight & Audit",
        "System maintains an immutable, tamper-evident audit log ledger.",
        "Input: System events (login, tenant create, role update, data export).\nRule: Append audit log entry.",
        "SuperAdmin audit ledger displaying timestamp, actor, action, and IP."
      ],
      [
        "FR-14",
        "Offline-to-Online Sync Queue",
        "System queues mutations while offline and reconciles upon reconnect.",
        "Input: Window 'online' event trigger.\nRule: Flush write-ahead queue; resolve conflicts using LWW.",
        "Offline mutations reconciled with remote GitHub backend seamlessly."
      ],
      [
        "FR-15",
        "Customizable System Settings",
        "System allows configuration of GitHub repository, branch, and tokens.",
        "Input: Repository owner, repo name, branch name, personal access token.\nRule: Validate GitHub API.",
        "Persistent backend configuration validated and stored in encrypted cache."
      ]
    ]
  },
  {
    type: "paragraph",
    text: "Table 3.1: Detailed Functional Requirements Specification Matrix (FR-01 to FR-15)."
  },
  {
    type: "heading2",
    text: "3.3 Non-Functional Requirements Specification (NFR-01 to NFR-10)"
  },
  {
    type: "paragraph",
    text: "To make sure the platform runs reliably and securely in production, I defined 10 non-functional performance and security targets in Table 3.2."
  },
  {
    type: "table",
    headers: ["Req ID", "Quality Attribute", "Specification & Metric Target", "Verification Method"],
    rows: [
      ["NFR-01", "Local UI Latency", "Local task state transitions and reads execute in < 15ms.", "Chrome Performance DevTools & Benchmarks"],
      ["NFR-02", "Data Isolation", "Cross-tenant data leakage is mathematically 0% at database tier.", "Automated SQL Penetration & RLS Test Suite"],
      ["NFR-03", "Offline Resilience", "System remains 100% operational for local mutations when offline.", "Automated Network Interruption Test Scripts"],
      ["NFR-04", "Durability", "Zero data loss across sudden browser tab termination or crash.", "IndexedDB ACID Transaction Verification"],
      ["NFR-05", "Cloud Sync Latency", "Remote GitHub Git commit synchronization completes in < 1,500ms.", "Network API Waterfall & Profiling Tools"],
      ["NFR-06", "Availability", "Platform client achieves 99.99% availability via Netlify Edge CDN.", "Netlify Edge Global Uptime Monitors"],
      ["NFR-07", "Bundle Efficiency", "Production JavaScript bundle size remains under 500 KB compressed.", "Vite Production Rollup Bundle Analyzer"],
      ["NFR-08", "Responsive Design", "UI adapts fluidly across screen widths from 375px (mobile) to 4K.", "Multi-device Viewport Emulation Suite"],
      ["NFR-09", "Auditability", "All administrative mutations generate immutable audit records.", "SuperAdmin Audit Ledger Integrity Checks"],
      ["NFR-10", "Maintainability", "TypeScript strict mode enabled with 100% compile-time type safety.", "TypeScript Compiler (tsc --noEmit) Verification"]
    ]
  },
  {
    type: "paragraph",
    text: "Table 3.2: Non-Functional Requirements Specification Matrix (NFR-01 to NFR-10)."
  },
  {
    type: "heading2",
    text: "3.4 Hardware, Software, and Network Prerequisites"
  },
  {
    type: "paragraph",
    text: "Client Environment Prerequisites:\n• Web Browser: Any modern browser like Google Chrome (v100+), Mozilla Firefox (v100+), Apple Safari (v15+), or Microsoft Edge (v100+) supporting IndexedDB 2.0, HTML5 Drag-and-Drop, and modern ES2022 JavaScript.\n• Minimum Hardware: A dual-core 1.5 GHz CPU, 2 GB RAM, and at least 250 MB free disk space for local IndexedDB caching.\n• Network: Internet connection needed only for cloud sync; 0 Mbps needed for daily offline work."
  },
  {
    type: "paragraph",
    text: "Server & Hosting Prerequisites:\n• Edge CDN: Netlify Edge CDN for serving client assets.\n• Backup Static Host: GitHub Pages with automated GitHub Actions deployments.\n• Cloud Database / Version Control: GitHub REST API v3 using Personal Access Token authentication.\n• Relational Database (Optional On-Premises): PostgreSQL 15+ with Row-Level Security enabled."
  },
  {
    type: "heading2",
    text: "3.5 Use Case Modeling & Behavioral Specifications"
  },
  {
    type: "paragraph",
    text: "Use Case 1: UC-1 Tenant Lifecycle Management\n• Primary Actor: SuperAdmin\n• Preconditions: Logged in with SuperAdmin privileges.\n• Steps: (1) SuperAdmin opens SuperAdminView. (2) Fills in the organization details (Name: \"Acharya ERP\", Domain: \"acharya.edu\", Tier: \"Enterprise\"). (3) System checks that the domain is unique and creates a UUIDv4. (4) System sets up default Kanban boards and seed tasks. (5) An audit log entry is saved automatically.\n• Postconditions: The new organization is ready for team members to join."
  },
  {
    type: "paragraph",
    text: "Use Case 2: UC-2 Interactive Kanban Drag-and-Drop Task Mutation\n• Primary Actor: Engineer / Collaborator\n• Preconditions: Viewing an active project Kanban board.\n• Steps: (1) User drags a task card from \"In Progress\". (2) Hovers the card over \"Done\". (3) The HTML5 onDrop event captures the task ID and column ID. (4) System verifies the move is allowed. (5) Dexie IndexedDB updates the task locally in under 10ms, updating the card on screen immediately. (6) The mutation is placed into the cloud sync queue.\n• Postconditions: The card sits in the Done column, and the change syncs to the cloud in the background."
  },
  {
    type: "paragraph",
    text: "Use Case 3: UC-3 Automated Collaborative Gmail Invitation\n• Primary Actor: Workspace Owner / Project Manager\n• Preconditions: Logged in with Admin or Project Manager permissions.\n• Steps: (1) Clicks \"Invite Member\" in the Team view. (2) Types the colleague's email and picks a role (e.g., \"Developer\"). (3) System generates a direct workspace invite link. (4) System creates an RFC 2368 mailto: link with the subject and message pre-filled. (5) The user's Gmail composer opens with everything ready to send.\n• Postconditions: The invitation is dispatched and an event is logged in the audit trail."
  },
  { type: "pagebreak" }
];

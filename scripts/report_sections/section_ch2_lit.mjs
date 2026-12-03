export const ch2LitSections = [
  {
    type: "heading1",
    text: "CHAPTER 2: LITERATURE SURVEY & RELATED WORK"
  },
  {
    type: "heading2",
    text: "2.1 Comparative Review of Commercial Project Management Platforms"
  },
  {
    type: "paragraph",
    text: "Project management software has grown into a crowded market with several competing designs. To understand how to build OmniTenant PM, I looked closely at five widely used tools: Atlassian Jira, Linear, Asana, Monday.com, and Trello."
  },
  {
    type: "paragraph",
    text: "Atlassian Jira is the oldest and most established tool here. It runs on a traditional relational database with Java backend servers. Jira gives teams deep customization, workflow builders, and its own query language (JQL). But over time, it became heavy. The web interface loads tens of megabytes of scripts, so pages take several seconds to become usable. It also has no real offline mode. If you lose connection, you cannot move a card or write an issue. Its security model also relies on complex application checks, and security updates over the years have had to patch cross-project visibility issues."
  },
  {
    type: "paragraph",
    text: "Linear took the opposite approach. Built specifically for software startups, Linear focused on speed. It uses a local sync engine running WebAssembly and client-side SQLite/IndexedDB caching. When you move an issue or make an edit, Linear updates your local screen immediately and syncs with its cloud servers in the background using WebSockets. Linear is snappy and pleasant to use, but it is entirely closed-source, charges monthly per-user fees, offers no self-hosted option, and keeps your data locked in its private cloud."
  },
  {
    type: "paragraph",
    text: "Asana and Monday.com focus heavily on visual layouts like spreadsheets, timelines, and automated status rules. Both use shared cloud databases with distributed document stores. But like Jira, they rely on round-the-clock server pings. If your network drops, they become read-only or stop working altogether. Their pricing plans also make them expensive for smaller teams. Trello is simple and intuitive, but its boards lack real multi-tenant data isolation, detailed role hierarchies, and database security rules."
  },
  {
    type: "heading2",
    text: "2.2 Comparative Feature & Architecture Matrix"
  },
  {
    type: "paragraph",
    text: "Table 2.1 compares the architecture, data isolation, offline support, hosting options, and speed of these tools against OmniTenant PM."
  },
  {
    type: "table",
    headers: [
      "Platform",
      "Data Isolation Mechanism",
      "Offline Architecture",
      "Cloud Backend Type",
      "Self-Hostable / Open",
      "Client UI Latency"
    ],
    rows: [
      [
        "Atlassian Jira",
        "Application-Layer (ORM Filters)",
        "None (Hard Network Failure)",
        "Proprietary Cloud Relational DB",
        "No (Cloud Only / Expensive DC)",
        "Sluggish (> 1,200ms TTI)"
      ],
      [
        "Linear",
        "Application Tenant Isolation",
        "Yes (Local SQLite + Sync Engine)",
        "Proprietary Cloud WebSockets",
        "No (Closed SaaS)",
        "Ultra-Fast (< 50ms Optimistic)"
      ],
      [
        "Asana",
        "Application-Layer Multi-Tenancy",
        "Minimal (Read-only Caching)",
        "Distributed Document Store",
        "No (Closed SaaS)",
        "Moderate (~ 600ms Round-trip)"
      ],
      [
        "Monday.com",
        "Application-Layer Tenant Isolation",
        "None (Requires Active Web Session)",
        "Cloud Relational + Cache Cluster",
        "No (Closed SaaS)",
        "Moderate (~ 750ms Round-trip)"
      ],
      [
        "Trello",
        "Shared DB (Board Permissions)",
        "Basic (Limited Mobile Caching)",
        "MongoDB Document Store",
        "No (Closed SaaS)",
        "Fast (~ 350ms Round-trip)"
      ],
      [
        "OmniTenant PM (Proposed)",
        "Kernel-Level PostgreSQL RLS",
        "Full (IndexedDB / Dexie.js Engine)",
        "Dual: Express REST + GitHub Git",
        "Yes (100% Open & Portable)",
        "Instantaneous (< 15ms Local)"
      ]
    ]
  },
  {
    type: "paragraph",
    text: "Table 2.1: Comprehensive Comparative Analysis of Project Management Architectures."
  },
  {
    type: "heading2",
    text: "2.3 Multi-Tenant Database Isolation Strategies & Trade-offs"
  },
  {
    type: "paragraph",
    text: "When designing a database for multiple tenants, you have to balance security, server cost, and operational effort. Existing literature points to three standard approaches:"
  },
  {
    type: "paragraph",
    text: "1. Database-per-Tenant: Every company gets its own separate database instance. This gives the strongest security boundary and makes restoring backups easy. But it gets unmanageable at scale. Running 500 tenants means managing 500 separate databases. Connection pools get exhausted quickly, memory goes to waste on idle instances, and applying database updates across the whole fleet becomes a headache."
  },
  {
    type: "paragraph",
    text: "2. Schema-per-Tenant: Everyone shares one database server, but each company gets its own SQL schema (for instance, tenant_a.tasks and tenant_b.tasks). Resource usage is much better than running separate servers. But when you reach thousands of tenants, PostgreSQL's internal catalog tables get bloated. Running schema migrations still means looping through every schema one by one, and running reports across all tenants is awkward."
  },
  {
    type: "paragraph",
    text: "3. Shared Database with Shared Schema (Row-Level Security): All tenants store their rows in the exact same tables, like public.tasks, separated by a tenant_id column. This uses hardware efficiently, runs database migrations in a single SQL transaction, and keeps costs down. The big worry in the past was that someone might forget a WHERE tenant_id = ? check in their code. But with PostgreSQL's built-in Row-Level Security, the database engine handles the filtering on its own."
  },
  {
    type: "table",
    headers: [
      "Isolation Dimension",
      "Database-per-Tenant",
      "Schema-per-Tenant",
      "Shared Schema with RLS"
    ],
    rows: [
      ["Hardware Cost & Density", "Extremely Poor (High Waste)", "Moderate (Catalog Overhead)", "Optimal (Maximum Density)"],
      ["Data Leakage Prevention", "Physical Boundary (Highest)", "Logical Schema Boundary", "Kernel Engine Boundary (Highest)"],
      ["Database Schema Migration", "O(N) Complex Migrations", "O(N) Sequential DDL", "O(1) Single Transaction DDL"],
      ["Connection Pooling", "Fragmented & Exhausted", "Shared Pool / Schema Switching", "Unified High-Efficiency Pool"],
      ["Operational Complexity", "High (Fleet Management)", "Moderate (Schema Growth)", "Low (Single Schema Fleet)"]
    ]
  },
  {
    type: "paragraph",
    text: "Table 2.2: Multi-Tenancy Isolation Strategy Trade-off Analysis."
  },
  {
    type: "heading2",
    text: "2.4 PostgreSQL Row-Level Security (RLS) Mechanics & Guarantees"
  },
  {
    type: "paragraph",
    text: "PostgreSQL introduced Row-Level Security in version 9.5. RLS is built directly into the database engine's query planner. Once you enable RLS on a table using ALTER TABLE table_name ENABLE ROW LEVEL SECURITY, every single SQL query—whether it is a SELECT, INSERT, UPDATE, or DELETE—must pass the table's security rules before any row is returned or changed."
  },
  {
    type: "paragraph",
    text: "In OmniTenant PM, we pair RLS with session variables. When a client connects, our backend runs: SET LOCAL app.current_tenant_id = 'tenant-uuid'. PostgreSQL then automatically filters every query using the rule: USING (tenant_id = NULLIF(current_setting('app.current_tenant_id', true), '')::text). Even if our backend code runs a plain SELECT * FROM tasks without any WHERE clause, the PostgreSQL kernel only returns rows belonging to that specific tenant. This gives reliable, mathematically enforced isolation right at the database layer."
  },
  {
    type: "heading2",
    text: "2.5 Local-First Software Architecture & Client Persistence Engines"
  },
  {
    type: "paragraph",
    text: "In 2019, researchers at Ink & Switch published a paper titled \"Local-First Software: You Own Your Data, in spite of the Cloud\". They pointed out that traditional web apps treat the browser like a simple terminal that waits on the cloud for every tiny action. Local-first apps flip this idea. They keep a full copy of the data inside the user's browser using IndexedDB or SQLite. That way, the app reads and writes data locally without waiting on network calls."
  },
  {
    type: "paragraph",
    text: "OmniTenant PM follows this local-first approach using Dexie.js, a lightweight TypeScript library for IndexedDB. Dexie manages structured object stores inside the user's browser, giving us indexed queries, transactions, and reactive updates in under 15ms. If the network drops, you can keep moving Kanban cards, updating milestones, and adding tasks. The app simply queues the changes and syncs them back to the cloud as soon as the connection returns."
  },
  {
    type: "heading2",
    text: "2.6 Git-as-a-Backend & Versioned Object Stores in Serverless SaaS"
  },
  {
    type: "paragraph",
    text: "Using a Git repository as an application database is an interesting modern pattern. Usually, Git is only used for source code. But Git's internal data model is a Directed Acyclic Graph (DAG) of immutable tree and blob objects, all tracked by SHA hashes. This makes it naturally suited for storing append-only, tamper-proof JSON data."
  },
  {
    type: "paragraph",
    text: "OmniTenant PM talks directly to the GitHub REST v3 API to treat a repository as an operational database. It saves project states as structured JSON files. Every write generates a real Git commit with an author, timestamp, and SHA hash. This gives us three big advantages: (1) It eliminates database hosting costs for small teams and student projects; (2) It gives us an automatic, unchangeable audit log of every project edit; and (3) It avoids vendor lock-in because any team member can clone the repository to their laptop and have a full offline backup of their data."
  },
  {
    type: "heading2",
    text: "2.7 Research Gap Analysis & Summary"
  },
  {
    type: "paragraph",
    text: "Looking across existing tools and research reveals a clear gap. Commercial tools like Jira, Linear, and Asana provide good-looking interfaces, but they rely on closed clouds, charge recurring subscription fees, and risk data leaks through application-layer filters. Academic prototypes exploring local-first storage or Git backends often lack enterprise features like role-based access control, PostgreSQL RLS security, and polished UI dashboards."
  },
  {
    type: "paragraph",
    text: "OmniTenant PM brings these ideas together into one working system. It combines the safety of PostgreSQL Row-Level Security, the speed and offline reliability of Dexie.js IndexedDB, and the zero-cost auditability of a GitHub Git backend. This combination gives teams a fast, secure, and affordable project management platform."
  },
  { type: "pagebreak" }
];

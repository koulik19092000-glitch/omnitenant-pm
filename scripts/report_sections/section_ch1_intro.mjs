export const ch1IntroSections = [
  {
    type: "heading1",
    text: "CHAPTER 1: INTRODUCTION & BACKGROUND"
  },
  {
    type: "heading2",
    text: "1.1 Enterprise SaaS Landscape & Multi-Tenancy Evolution"
  },
  {
    type: "paragraph",
    text: "Over the past two decades, the way we build and use software changed completely. In the past, companies bought software on discs, installed it on local desktop machines, and paid IT staff to update each computer manually. Today, almost everything has moved to Software-as-a-Service (SaaS). We expect to open a browser on a laptop, tablet, or phone, log in, and start working right away. Reports show that SaaS makes up more than 70% of business software spending because it eliminates expensive local servers and lets teams collaborate from anywhere."
  },
  {
    type: "paragraph",
    text: "At the core of every SaaS platform is multi-tenancy. Multi-tenancy simply means that a single running copy of an application serves multiple customer organizations—called tenants—at the same time. Each tenant gets what feels like their own dedicated workspace. They have their own users, roles, project boards, and settings. Behind the scenes, however, all tenants share the same server hardware, memory, and database. This sharing is what keeps hosting costs manageable and makes cloud software affordable."
  },
  {
    type: "paragraph",
    text: "Historically, developers used three main ways to build multi-tenant databases. The first was database-per-tenant, where each company gets a completely separate database instance. This keeps data safe, but running hundreds of databases wastes memory on idle servers and becomes a nightmare to update. The second was schema-per-tenant, where everyone shares a database server but has their own SQL schema. This works better, but having thousands of schemas makes database engines sluggish during migrations. The third, most common approach is a shared database with shared tables, where every record sits in the same table and has a tenant_id column. This is cheap to host, but it brings one dangerous flaw: if a developer forgets to add WHERE tenant_id = ? in a query, private project records can leak directly to a competitor."
  },
  {
    type: "heading2",
    text: "1.2 Agile Project Management & Collaborative Workflows"
  },
  {
    type: "paragraph",
    text: "While cloud software was taking over, engineering teams were also changing how they build software. Most teams dropped slow waterfall plans and adopted Agile frameworks like Scrum and Kanban. Agile is all about breaking big projects into short sprints, shipping working code frequently, and adjusting plans when requirements change. Project management tools act as the central hub for these teams, helping them track backlogs, sprints, bugs, and daily assignments."
  },
  {
    type: "paragraph",
    text: "The Kanban board is the most popular way developers track their daily work. Originally adapted from Toyota's manufacturing plants, Kanban uses cards arranged in columns such as Backlog, To Do, In Progress, In Review, and Done. Seeing work laid out visually helps teams spot when someone has too many open tasks and keeps work flowing smoothly. For remote and asynchronous teams, a responsive Kanban board is essential to stay coordinated without sitting through endless status meetings."
  },
  {
    type: "heading2",
    text: "1.3 Problem Statement & Core Deficiencies in Legacy PM Tools"
  },
  {
    type: "paragraph",
    text: "Even though there are plenty of project management tools on the market today—like Jira, Linear, Asana, and Monday.com—teams still run into four big engineering problems when using them day to day:"
  },
  {
    type: "paragraph",
    text: "1. Risky App-Level Data Isolation: Most SaaS platforms rely on application-level filtering, usually written inside web server controllers or ORM code. If a developer makes a small mistake in a query, or an ORM bug slips past code review, sensitive project roadmaps, client financials, and team discussions can leak across tenant boundaries."
  },
  {
    type: "paragraph",
    text: "2. The Offline Penalty: Traditional web apps need an active internet connection for every click. When you are traveling on a train, working through a spotty Wi-Fi connection, or flying, these apps show error popups or freeze completely. You cannot move a card, create a task, or draft a milestone until you are back online."
  },
  {
    type: "paragraph",
    text: "3. High Subscription Costs and Vendor Lock-In: Most tools charge between $8 and $20 or more per user every month. For student teams, college research labs, and early-stage startups, these recurring fees add up fast. Worse, your project history stays trapped in proprietary cloud databases, leaving you with no simple way to keep a local, version-controlled backup of your own data."
  },
  {
    type: "paragraph",
    text: "4. Bloated and Slow User Interfaces: Tools like Jira have added so many features over the years that their pages now download over 12 megabytes of JavaScript before you can do anything. It often takes 4 seconds or more just to load a board, and moving a card feels sluggish. Developers constantly complain that their project management tool slows them down instead of helping them work."
  },
  {
    type: "heading2",
    text: "1.4 Objectives of the Research & Development Project"
  },
  {
    type: "paragraph",
    text: "The main goal of this project is to build OMNITENANT PM—a clean, fast, and secure multi-tenant project management platform that solves these problems through smart architectural choices. The specific project objectives are:"
  },
  {
    type: "paragraph",
    text: "• Objective 1: Implement Kernel-Level Row-Level Security (RLS) in PostgreSQL. Instead of trusting application code to filter tenant data, we let PostgreSQL enforce tenant boundaries directly inside the database engine using session variables and security policies. This stops cross-tenant data leaks at the database level."
  },
  {
    type: "paragraph",
    text: "• Objective 2: Build an Offline-First Client Engine using Dexie.js. By storing project data in the browser's native IndexedDB through Dexie.js, local reads and writes execute in under 15ms. The UI updates instantly, and users can keep working even with no internet connection."
  },
  {
    type: "paragraph",
    text: "• Objective 3: Build a Zero-Cost Git-as-a-Backend Cloud Sync Protocol. We use GitHub's REST API and Git tree structure as a versioned cloud database. It serializes state into JSON, uses SHA-1 commit hashes to catch write conflicts, and tracks every change in a clear commit history without requiring paid database servers."
  },
  {
    type: "paragraph",
    text: "• Objective 4: Build a Complete Enterprise Collaboration Suite. The application includes an interactive drag-and-drop Kanban board, an executive project dashboard, portfolio tracking, Gantt milestone timelines, team role management with direct Gmail invite links, sprint burndown analytics, budget tracking, and a SuperAdmin view for managing organizations."
  },
  {
    type: "paragraph",
    text: "• Objective 5: Deploy to Global Edge Networks and Test Thoroughly. The platform is hosted on Netlify Edge CDN and GitHub Pages, backed by automated tests checking data isolation, offline sync, and real-world latency."
  },
  {
    type: "heading2",
    text: "1.5 System Scope & Architectural Boundaries"
  },
  {
    type: "paragraph",
    text: "OmniTenant PM is designed for software engineering teams, college departments, research groups, and startups that need reliable project tracking with strict data privacy. It covers the full project lifecycle: creating organizations, adding members, building backlogs, moving tasks across Kanban stages, tracking sprint burndowns, watching budgets, and accessing the app smoothly across phones, tablets, and laptops."
  },
  {
    type: "paragraph",
    text: "The system boundary includes a React 19 single-page application frontend, a local Dexie.js client storage engine, an Express REST microservice, a PostgreSQL database with Row-Level Security, and a remote GitHub repository for serverless storage. Network traffic is secured using HTTPS/TLS 1.3, Content Security Policies, CORS settings, and fine-grained access tokens."
  },
  {
    type: "heading2",
    text: "1.6 Methodological Approach"
  },
  {
    type: "paragraph",
    text: "I built this project using an iterative engineering process. First, I analyzed what was missing in commercial tools and studied how project reviews are organized in our department at Acharya Institute of Technology. From there, I built the system in four phases:"
  },
  {
    type: "paragraph",
    text: "First, I created the local Dexie.js IndexedDB storage so the frontend was snappy and worked completely offline. Second, I built the GitHub sync service to save changes as versioned commits through the GitHub REST API. Third, I wrote the PostgreSQL Row-Level Security policies and connected them to an Express backend. Finally, I set up GitHub Actions to run tests, check TypeScript types, and deploy builds automatically to Netlify and GitHub Pages."
  },
  {
    type: "heading2",
    text: "1.7 Organization of the Report"
  },
  {
    type: "paragraph",
    text: "The rest of this report is organized into nine chapters: Chapter 2 reviews related work, comparing existing tools and examining database isolation models, PostgreSQL RLS, local-first apps, and Git backends. Chapter 3 covers the Software Requirements Specification (SRS), detailing user personas, 15 functional requirements, 10 non-functional requirements, and formal use cases."
  },
  {
    type: "paragraph",
    text: "Chapter 4 walks through the system architecture, component trees, database models, and security rules. Chapter 5 presents actual source code listings with line-by-line explanations for the sync service, context provider, IndexedDB store, backend server, and Kanban views. Chapter 6 breaks down 10 screenshots of the live running application. Chapter 7 documents our testing results, including security checks, offline resilience, and a 20-case test matrix. Chapter 8 explains the DevOps and Netlify edge hosting setup. Chapter 9 wraps up with project results, limitations, and ideas for future improvements. References and appendices with SQL schemas and API endpoints follow at the end."
  },
  { type: "pagebreak" }
];

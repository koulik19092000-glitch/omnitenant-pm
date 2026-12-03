export const ch6UiSections = [
  {
    type: "heading1",
    text: "CHAPTER 6: USER INTERFACE DESIGN & VISUAL WALKTHROUGH"
  },
  {
    type: "paragraph",
    text: "In this chapter, I walk through the actual user interface of OmniTenant PM. I captured high-resolution screenshots from our live deployment hosted on Netlify Edge at https://dashing-melomakarona-61d812.netlify.app. For each screen, I explain the layout choices, color palette, responsive design, and how users interact with the features."
  },
  {
    type: "heading2",
    text: "6.1 Landing Page & Feature Configuration"
  },
  {
    type: "paragraph",
    text: "The landing page is the first screen new visitors and unauthenticated users see. It uses a modern dark theme and explains the three core advantages of the platform: Row-Level Security, offline persistence, and Git-as-a-Backend synchronization."
  },
  {
    type: "image",
    path: "c:/Users/kouli/OneDrive/Desktop/main project/report_assets/screenshot_landing.png",
    caption: "Figure 6.1: OmniTenant PM Landing Page & Feature Configuration Suite"
  },
  {
    type: "paragraph",
    text: "Visual & Functional Breakdown of Figure 6.1:\n• Hero Header: Clean, high-contrast typography explains what the platform does, paired with quick action buttons to \"Enter Workspace\" or \"Explore Control Plane\".\n• Architecture Feature Cards: Three cards break down the technical innovations: PostgreSQL RLS isolation, Dexie.js offline caching, and versioned GitHub cloud sync.\n• Interactive Feature Preview: Visitors can toggle between feature cards to see live previews of the Kanban board and security checks before logging in."
  },
  {
    type: "heading2",
    text: "6.2 Executive Dashboard & Velocity Monitoring"
  },
  {
    type: "paragraph",
    text: "The Executive Dashboard acts as the project command center. It gives managers a quick summary of team velocity, sprint progress, task distributions, and recent activity."
  },
  {
    type: "image",
    path: "c:/Users/kouli/OneDrive/Desktop/main project/report_assets/screenshot_dashboard.png",
    caption: "Figure 6.2: Executive Project Dashboard with Velocity & Burn-rate Gauges"
  },
  {
    type: "paragraph",
    text: "Visual & Functional Breakdown of Figure 6.2:\n• Top Metric Cards: Displays real-time numbers for Total Tasks, Completed Tasks, Active Sprints, and Velocity (Story Points per week), with green and red indicators showing trends.\n• Workspace Breadcrumb: Shows the currently selected organization (\"Acharya ERP Workspace\") and user permissions at a glance.\n• Activity Stream: A chronological log showing what team members did recently, such as moving a card, creating a milestone, or inviting a collaborator."
  },
  {
    type: "heading2",
    text: "6.3 Drag-and-Drop Agile Kanban Workflow Board"
  },
  {
    type: "paragraph",
    text: "The Kanban Board is where team members spend most of their time. Tasks are arranged across five columns: Backlog, To Do, In Progress, In Review, and Done."
  },
  {
    type: "image",
    path: "c:/Users/kouli/OneDrive/Desktop/main project/report_assets/screenshot_kanban.png",
    caption: "Figure 6.3: Agile Kanban Drag-and-Drop Workflow Board with State Transitions"
  },
  {
    type: "paragraph",
    text: "Visual & Functional Breakdown of Figure 6.3:\n• Clear Column Headers: Each column has a distinct color indicator (yellow for To Do, indigo for In Progress, emerald for Done) and a live badge showing how many tasks are inside.\n• Detailed Task Cards: Cards display priority chips (Low, Medium, High, Urgent), assignee avatars, checklist progress bars (like \"3/5 Subtasks\"), due date warnings, and comment counts.\n• Native Drag-and-Drop: Cards move smoothly with hover highlights, updating local IndexedDB in under 10ms and syncing to GitHub in the background."
  },
  {
    type: "heading2",
    text: "6.4 Project Portfolio & Enterprise Status Tracking"
  },
  {
    type: "paragraph",
    text: "The Projects View gives an overview of all active projects in the workspace, helping leads monitor budgets, completion dates, and team assignments across projects."
  },
  {
    type: "image",
    path: "c:/Users/kouli/OneDrive/Desktop/main project/report_assets/screenshot_projects.png",
    caption: "Figure 6.4: Project Portfolio View with Status Chips & Health Indicators"
  },
  {
    type: "paragraph",
    text: "Visual & Functional Breakdown of Figure 6.4:\n• Portfolio Cards: Each project card displays the title, description, category tag (such as \"ERP System\" or \"Mobile App\"), and health chips (\"On Track\", \"At Risk\").\n• Progress Bars: Radial and linear bars show what percentage of tasks are finished based on underlying Kanban cards.\n• Search and Filters: Dropdown filters let managers quickly sort projects by category, progress, or team lead."
  },
  {
    type: "heading2",
    text: "6.5 Interactive Gantt Timeline & Milestone Roadmap"
  },
  {
    type: "paragraph",
    text: "The Timeline View displays milestones on a horizontal calendar, giving teams a visual roadmap of deadlines, dependencies, and deliverables."
  },
  {
    type: "image",
    path: "c:/Users/kouli/OneDrive/Desktop/main project/report_assets/screenshot_timeline.png",
    caption: "Figure 6.5: Interactive Gantt Timeline & Milestone Delivery Roadmap"
  },
  {
    type: "paragraph",
    text: "Visual & Functional Breakdown of Figure 6.5:\n• Calendar Header: Shows days, weeks, and months with a vertical red line marking today's date.\n• Milestone Bars: Visual bars show when tasks start and when they are due, color-coded by project category with progress fills.\n• Dependency Arrows: Shows which tasks must finish before the next one can begin."
  },
  {
    type: "heading2",
    text: "6.6 Collaborative Team Roster & Granular RBAC Management"
  },
  {
    type: "paragraph",
    text: "The Team View lets administrators manage who has access to the workspace and adjust their permissions."
  },
  {
    type: "image",
    path: "c:/Users/kouli/OneDrive/Desktop/main project/report_assets/screenshot_team.png",
    caption: "Figure 6.6: Collaborative Team Roster with Granular RBAC Role Badges"
  },
  {
    type: "paragraph",
    text: "Visual & Functional Breakdown of Figure 6.6:\n• User Directory: Lists each member's name, email, department (Engineering, Product, QA), and active status.\n• Role Badges: Shows whether someone is an Admin, Project Manager, Developer, or Viewer, with dropdowns to change roles instantly.\n• Gmail Invite Button: Opens the invitation modal to send pre-filled Gmail invitations directly."
  },
  {
    type: "heading2",
    text: "6.7 Real-Time Velocity & Burndown Analytics Engine"
  },
  {
    type: "paragraph",
    text: "The Analytics View turns project activity into clear charts showing sprint velocity, task distributions, and burndown curves."
  },
  {
    type: "image",
    path: "c:/Users/kouli/OneDrive/Desktop/main project/report_assets/screenshot_analytics.png",
    caption: "Figure 6.7: Velocity, Burndown, and Task Distribution Analytics Engine"
  },
  {
    type: "paragraph",
    text: "Visual & Functional Breakdown of Figure 6.7:\n• Sprint Burndown: Plots the ideal burn line against actual remaining story points across the sprint.\n• Velocity History: A bar chart comparing planned vs. completed story points across past sprints.\n• Task Distribution: A donut chart showing the percentage of work sitting in Backlog, To Do, In Progress, Review, and Done."
  },
  {
    type: "heading2",
    text: "6.8 Enterprise Financials, Budget Tracking & Cost Modeling"
  },
  {
    type: "paragraph",
    text: "The Financials View gives teams a clean way to track project budgets, hourly labor expenses, and overall burn rates."
  },
  {
    type: "image",
    path: "c:/Users/kouli/OneDrive/Desktop/main project/report_assets/screenshot_financials.png",
    caption: "Figure 6.8: Enterprise Financials & Budget Allocation Tracking Portal"
  },
  {
    type: "paragraph",
    text: "Visual & Functional Breakdown of Figure 6.8:\n• Budget Overview Gauges: Displays Total Budget ($), Actual Spent ($), and Remaining Funds ($) with visual color alerts.\n• Expense Breakdown: A structured table tracking developer hours, software licenses, and server costs per project.\n• Cost Projections: An extrapolation chart estimating whether the project will finish within budget at current spending rates."
  },
  {
    type: "heading2",
    text: "6.9 Cloud Backend Synchronization & Tenant Configuration"
  },
  {
    type: "paragraph",
    text: "The Settings View lets administrators manage GitHub synchronization parameters, test API keys, and download data backups."
  },
  {
    type: "image",
    path: "c:/Users/kouli/OneDrive/Desktop/main project/report_assets/screenshot_settings.png",
    caption: "Figure 6.9: GitHub Cloud Backend Synchronization & Tenant Settings Portal"
  },
  {
    type: "paragraph",
    text: "Visual & Functional Breakdown of Figure 6.9:\n• GitHub Repo Settings: Form fields for Owner (koulik19092000-glitch), Repo (omniflow-backend-database), Branch (main), and File Path (data/db.json).\n• Connection Test: A \"Test Connection\" button that verifies GitHub API tokens and checks remote commit SHAs in real time.\n• Backup & Export: One-click buttons to export workspace data as JSON or trigger a manual cloud sync."
  },
  {
    type: "heading2",
    text: "6.10 SuperAdmin Multi-Tenant Oversight & Global Audit Logs"
  },
  {
    type: "paragraph",
    text: "The SuperAdmin view is the master control plane for platform operators, giving them visibility across all organizations, active users, and system audit logs."
  },
  {
    type: "image",
    path: "c:/Users/kouli/OneDrive/Desktop/main project/report_assets/screenshot_superadmin.png",
    caption: "Figure 6.10: SuperAdmin Multi-Tenant Oversight & Global Audit Trail Ledger"
  },
  {
    type: "paragraph",
    text: "Visual & Functional Breakdown of Figure 6.10:\n• Organization Directory: Lists all registered organizations (such as \"Acharya ERP Workspace\"), their custom domains, and subscription tiers.\n• Organization Actions: Buttons to create new tenants, pause inactive workspaces, or jump straight into an organization's dashboard.\n• System Audit Log: A timestamped record of administrative actions taken across the system for security auditing."
  },
  { type: "pagebreak" }
];

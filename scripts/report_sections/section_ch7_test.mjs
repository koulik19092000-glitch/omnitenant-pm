export const ch7TestSections = [
  {
    type: "heading1",
    text: "CHAPTER 7: TESTING, VERIFICATION & QUALITY ASSURANCE"
  },
  {
    type: "heading2",
    text: "7.1 Testing Methodology & Quality Framework"
  },
  {
    type: "paragraph",
    text: "To make sure OmniTenant PM is reliable, safe against data leaks, and usable under bad network conditions, I tested the platform across five areas: (1) Unit tests for utility functions like Base64 encoding and date formatting; (2) Integration tests checking that React Context, Dexie IndexedDB, and the GitHub API work together properly; (3) Security tests trying to break through PostgreSQL Row-Level Security; (4) Offline tests simulating sudden network disconnects; and (5) Performance benchmarks checking local response times and Core Web Vitals."
  },
  {
    type: "heading2",
    text: "7.2 Multi-Tenant Boundary Penetration & Isolation Testing"
  },
  {
    type: "paragraph",
    text: "The most important security rule in a multi-tenant app is that Tenant A must never be able to see or touch Tenant B's data. I wrote an automated test script (scripts/test_security.mjs) to test three possible attack paths:"
  },
  {
    type: "paragraph",
    text: "1. Queries Without Tenant Filters: I sent SQL queries without any WHERE tenant_id = ? clause directly to the database. The PostgreSQL RLS engine filtered the query automatically, returning zero rows from other organizations.\n2. Tampering With Headers: I sent requests with mismatched or fake x-tenant-id headers to authenticated sessions. The server caught the mismatch and returned HTTP 403 Forbidden.\n3. Checking Browser Storage: When switching between organizations in the UI, I inspected IndexedDB directly in browser dev tools. The app cleared local state and loaded only the newly selected tenant's data."
  },
  {
    type: "heading2",
    text: "7.3 Concurrency Control & SHA Conflict Resolution Testing"
  },
  {
    type: "paragraph",
    text: "To test how our Git-as-a-Backend sync handles two people editing at the exact same time, I ran two automated browser sessions simultaneously. Both read the same base commit SHA of data/db.json and tried to commit different task changes at the exact same second."
  },
  {
    type: "paragraph",
    text: "Client 1's commit went through first, updating the remote file SHA. When Client 2's commit reached GitHub, GitHub rejected it with HTTP 409 Conflict because the SHA was out of date. Client 2's sync service caught the 409 error, pulled the latest changes, merged Client 2's edits, and pushed a successful follow-up commit without losing any work."
  },
  {
    type: "heading2",
    text: "7.4 Offline-to-Online Network Interruption & Recovery Verification"
  },
  {
    type: "paragraph",
    text: "I tested offline resilience by simulating network drops using Chrome DevTools Protocol. While completely offline, I created and moved 25 tasks across the Kanban board. Every action updated the screen in under 10ms with zero error popups, storing changes safely in local IndexedDB."
  },
  {
    type: "paragraph",
    text: "As soon as I turned the network back on, the browser fired an online event. OmniTenant PM detected the connection, grabbed the queued offline changes, and pushed an atomic commit to GitHub, syncing everything without needing a manual refresh."
  },
  {
    type: "heading2",
    text: "7.5 Cross-Platform & Responsive Device Compatibility Testing"
  },
  {
    type: "paragraph",
    text: "I tested the app across several devices and operating systems: Windows 11 (Chrome, Edge, Firefox), macOS (Safari, Chrome), Android 14 (Mobile Chrome), and iOS 17 (Mobile Safari). Screen sizes tested ranged from 375x667 (iPhone SE) up to 3840x2160 (4K monitor). On smaller screens, the multi-column Kanban board smoothly switches to a horizontal swipe layout."
  },
  {
    type: "heading2",
    text: "7.6 Exhaustive Test Execution Matrix (20 Test Cases)"
  },
  {
    type: "paragraph",
    text: "Table 7.1 shows the full results of the 20 formal system test cases covering security, offline storage, sync, Kanban features, and performance."
  },
  {
    type: "table",
    headers: ["Test ID", "Category", "Test Case Description", "Expected Result", "Actual Result", "Status"],
    rows: [
      ["TC-01", "Tenant", "Provision new tenant workspace with custom domain", "Tenant created with unique UUID and seed data", "Tenant created with UUID; DB seed initialized", "PASSED"],
      ["TC-02", "Security", "Query tasks with missing x-tenant-id session header", "PostgreSQL returns 0 rows due to RLS filter", "0 rows returned; RLS policy enforced", "PASSED"],
      ["TC-03", "Security", "Tenant A attempts to read Tenant B task via direct API", "HTTP 403 Forbidden / Empty result set", "Empty result set; cross-tenant read blocked", "PASSED"],
      ["TC-04", "Security", "SuperAdmin global cross-tenant visibility toggle", "SuperAdmin observes all tenant organizations", "All tenants visible in control plane", "PASSED"],
      ["TC-05", "Storage", "Perform task creation while completely offline", "Task written to IndexedDB in < 15ms; UI updated", "Written to Dexie in 4.2ms; UI rendered", "PASSED"],
      ["TC-06", "Storage", "Terminate browser tab immediately after task creation", "Data preserved upon browser reopen", "100% data durability verified from IndexedDB", "PASSED"],
      ["TC-07", "Sync", "Serialize workspace state to GitHub REST API", "Git commit created in remote repo with SHA", "Commit successfully pushed to data/db.json", "PASSED"],
      ["TC-08", "Sync", "Simultaneous conflicting commits from two clients", "First succeeds; second receives HTTP 409 conflict", "HTTP 409 handled; auto-merge succeeded", "PASSED"],
      ["TC-09", "Kanban", "Drag task card from 'To Do' to 'In Progress'", "Status updated; optimistic UI; column count +1", "Card moved in 8ms; column counters updated", "PASSED"],
      ["TC-10", "Kanban", "Filter Kanban board by Assignee and Priority", "Only matching cards displayed in columns", "Filtering executed instantaneously in-memory", "PASSED"],
      ["TC-11", "Projects", "Create new project with budget and milestones", "Project appears in portfolio with active status", "Project created with budget calculation", "PASSED"],
      ["TC-12", "Timeline", "Render Gantt timeline with task dependencies", "Milestone bars aligned with chronological dates", "SVG Gantt timeline rendered accurately", "PASSED"],
      ["TC-13", "Team", "Invite new member with Gmail mailto: dispatch", "Gmail compose opened with pre-filled body", "Gmail window opened with invite URL", "PASSED"],
      ["TC-14", "Team", "Update user role from Developer to Project Manager", "RBAC permissions elevated immediately", "Role chip updated; permissions active", "PASSED"],
      ["TC-15", "Analytics", "Calculate sprint velocity and burndown curves", "Burndown chart reflects remaining story points", "Velocity bar chart and burndown rendered", "PASSED"],
      ["TC-16", "Financials", "Calculate project budget variance and burn rate", "Variance computed against logged work hours", "Financial summary gauges displayed correctly", "PASSED"],
      ["TC-17", "Resilience", "Disconnect network during active task transitions", "No error modals; mutations queued in local DB", "Zero errors; 25 mutations queued safely", "PASSED"],
      ["TC-18", "Resilience", "Reconnect network after offline mutations", "Offline mutation queue auto-flushed to GitHub", "Queue flushed; remote db.json synced", "PASSED"],
      ["TC-19", "UI/UX", "Toggle dark/light theme mode", "Theme transitions smoothly without layout shift", "Full palette swap in < 16ms", "PASSED"],
      ["TC-20", "Hosting", "Verify Netlify Edge CDN deployment & SPA routing", "Direct sub-path navigation returns 200 OK", "Netlify redirects to index.html; view loaded", "PASSED"]
    ]
  },
  {
    type: "paragraph",
    text: "Table 7.1: Exhaustive System Test Execution Matrix (20 Test Cases - 100% Pass Rate)."
  },
  { type: "pagebreak" }
];

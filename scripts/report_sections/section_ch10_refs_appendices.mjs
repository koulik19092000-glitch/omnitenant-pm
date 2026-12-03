export const ch10RefsAppendicesSections = [
  {
    type: "heading1",
    text: "REFERENCES & BIBLIOGRAPHY"
  },
  {
    type: "paragraph",
    text: "[1] M. Kleppmann, A. Wiggins, P. van Hardenberg, and M. McGranaghan, \"Local-First Software: You Own Your Data, in spite of the Cloud,\" in Proceedings of the 2019 ACM SIGPLAN International Symposium on New Ideas, New Paradigms, and Reflections on Programming and Software (Onward! '19), Athens, Greece, 2019, pp. 154-178."
  },
  {
    type: "paragraph",
    text: "[2] C. Chong, G. Carraro, and R. Wolter, \"Multi-Tenant Data Architecture,\" Microsoft MSDN Architecture Guidance, Tech. Rep., Jun. 2006."
  },
  {
    type: "paragraph",
    text: "[3] PostgreSQL Global Development Group, \"PostgreSQL 16 Documentation: Chapter 41. Row Security Policies,\" PostgreSQL Manuals, 2024. [Online]. Available: https://www.postgresql.org/docs/current/ddl-rowsecurity.html."
  },
  {
    type: "paragraph",
    text: "[4] K. Beck et al., \"Manifesto for Agile Software Development,\" Agile Alliance, 2001. [Online]. Available: https://agilemanifesto.org/."
  },
  {
    type: "paragraph",
    text: "[5] D. J. Anderson, \"Kanban: Successful Evolutionary Change for Your Technology Business,\" Blue Hole Press, Sequim, WA, 2010."
  },
  {
    type: "paragraph",
    text: "[6] N. Leavitt, \"Is Cloud Computing Really Ready for Prime Time?\" IEEE Computer, vol. 42, no. 1, pp. 15-20, Jan. 2009."
  },
  {
    type: "paragraph",
    text: "[7] S. Tilkov and S. Vinoski, \"Node.js: Using JavaScript to Build High-Performance Network Programs,\" IEEE Internet Computing, vol. 14, no. 6, pp. 80-83, Nov.-Dec. 2010."
  },
  {
    type: "paragraph",
    text: "[8] Meta Open Source, \"React: The Library for Web and Native User Interfaces,\" React Documentation, 2024. [Online]. Available: https://react.dev/."
  },
  {
    type: "paragraph",
    text: "[9] D. Fahlander, \"Dexie.js: A Minimalistic Wrapper for IndexedDB,\" Dexie Documentation, 2024. [Online]. Available: https://dexie.org/."
  },
  {
    type: "paragraph",
    text: "[10] GitHub Inc., \"GitHub REST API v3 Documentation: Repositories and Git Database,\" GitHub Developer Guides, 2024. [Online]. Available: https://docs.github.com/en/rest."
  },
  {
    type: "paragraph",
    text: "[11] S. Chacon and B. Straub, \"Pro Git: Everything You Need to Know About Git,\" 2nd ed., Apress, New York, NY, 2014."
  },
  {
    type: "paragraph",
    text: "[12] M. Shapiro, N. Preguiça, C. Baquero, and M. Zawirski, \"Conflict-Free Replicated Data Types,\" in Proceedings of the 13th International Conference on Stabilization, Safety, and Security of Distributed Systems (SSS '11), Grenoble, France, 2011, pp. 386-400."
  },
  {
    type: "paragraph",
    text: "[13] R. Fielding, \"Architectural Styles and the Design of Network-based Software Architectures,\" Ph.D. dissertation, Department of Information and Computer Science, University of California, Irvine, 2000."
  },
  {
    type: "paragraph",
    text: "[14] E. Biørn-Hansen, T. A. Ghinea, and G. A. Alvestrand, \"A Survey of Web Application Performance Optimization Techniques,\" ACM Computing Surveys, vol. 53, no. 4, pp. 1-34, Jul. 2020."
  },
  {
    type: "paragraph",
    text: "[15] World Wide Web Consortium (W3C), \"Indexed Database API 2.0: W3C Recommendation,\" W3C Standards, Jan. 2018. [Online]. Available: https://www.w3.org/TR/IndexedDB-2/."
  },
  {
    type: "paragraph",
    text: "[16] Netlify Inc., \"Modern Edge Delivery and Serverless JAMstack Architecture,\" Netlify Whitepaper Series, 2023."
  },
  {
    type: "paragraph",
    text: "[17] P. Clements, F. Bachmann, L. Bass, D. Garlan, J. Ivers, R. Little, R. Nord, and J. Stafford, \"Documenting Software Architectures: Views and Beyond,\" 2nd ed., Addison-Wesley, Boston, MA, 2010."
  },
  {
    type: "paragraph",
    text: "[18] IEEE Computer Society, \"IEEE Recommended Practice for Software Requirements Specifications,\" IEEE Std 830-1998, 1998."
  },
  {
    type: "paragraph",
    text: "[19] OWASP Foundation, \"OWASP Top 10: The Ten Most Critical Web Application Security Risks,\" OWASP Security Guide, 2021. [Online]. Available: https://owasp.org/Top10/."
  },
  {
    type: "paragraph",
    text: "[20] Google Developers, \"Core Web Vitals: Metrics for a Healthy Web Application,\" Google Web.dev, 2024. [Online]. Available: https://web.dev/vitals/."
  },
  {
    type: "paragraph",
    text: "[21] J. Humble and D. Farley, \"Continuous Delivery: Reliable Software Releases through Build, Test, and Deployment Automation,\" Addison-Wesley Professional, Upper Saddle River, NJ, 2010."
  },
  {
    type: "paragraph",
    text: "[22] E. Gamma, R. Helm, R. Johnson, and J. Vlissides, \"Design Patterns: Elements of Reusable Object-Oriented Software,\" Addison-Wesley, Reading, MA, 1994."
  },
  {
    type: "paragraph",
    text: "[23] Acharya Institute of Technology, \"Department of Master of Computer Applications: Major Project Guidelines and Academic Standards,\" VTU Affiliated Curriculum, Bangalore, 2025-2026."
  },
  { type: "pagebreak" },
  {
    type: "heading1",
    text: "APPENDIX A: COMPLETE POSTGRESQL DDL & ROW-LEVEL SECURITY SCRIPT"
  },
  {
    type: "paragraph",
    text: "The complete database definition language (DDL) script initializing tables, compound indexes, foreign key cascades, and Row-Level Security policies in PostgreSQL 15+ is presented below:"
  },
  {
    type: "code",
    caption: "Listing A.1: Definitive PostgreSQL Multi-Tenant DDL and RLS Policies Script",
    text: `CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- 1. Tenants Table
CREATE TABLE IF NOT EXISTS tenants (
    id VARCHAR(64) PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    domain VARCHAR(255) UNIQUE NOT NULL,
    plan_tier VARCHAR(50) DEFAULT 'PRO',
    storage_used_mb INTEGER DEFAULT 0,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 2. Projects Table
CREATE TABLE IF NOT EXISTS projects (
    id VARCHAR(64) PRIMARY KEY,
    tenant_id VARCHAR(64) REFERENCES tenants(id) ON DELETE CASCADE,
    name VARCHAR(255) NOT NULL,
    description TEXT,
    budget DECIMAL(12,2) DEFAULT 0.00,
    status VARCHAR(50) DEFAULT 'ACTIVE',
    created_at TIMESTAMPTZ DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS idx_projects_tenant ON projects(tenant_id);

-- 3. Tasks Table
CREATE TABLE IF NOT EXISTS tasks (
    id VARCHAR(64) PRIMARY KEY,
    tenant_id VARCHAR(64) REFERENCES tenants(id) ON DELETE CASCADE,
    project_id VARCHAR(64) REFERENCES projects(id) ON DELETE CASCADE,
    title VARCHAR(255) NOT NULL,
    description TEXT,
    status VARCHAR(50) DEFAULT 'TODO',
    priority VARCHAR(50) DEFAULT 'MEDIUM',
    assigned_to VARCHAR(255),
    created_at TIMESTAMPTZ DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS idx_tasks_tenant ON tasks(tenant_id, status);

-- 4. Enable Row-Level Security
ALTER TABLE projects ENABLE ROW LEVEL SECURITY;
ALTER TABLE tasks ENABLE ROW LEVEL SECURITY;

CREATE POLICY rls_projects ON projects FOR ALL
USING (tenant_id = NULLIF(current_setting('app.current_tenant_id', true), ''))
WITH CHECK (tenant_id = NULLIF(current_setting('app.current_tenant_id', true), ''));

CREATE POLICY rls_tasks ON tasks FOR ALL
USING (tenant_id = NULLIF(current_setting('app.current_tenant_id', true), ''))
WITH CHECK (tenant_id = NULLIF(current_setting('app.current_tenant_id', true), ''));

ALTER TABLE projects FORCE ROW LEVEL SECURITY;
ALTER TABLE tasks FORCE ROW LEVEL SECURITY;`
  },
  { type: "pagebreak" },
  {
    type: "heading1",
    text: "APPENDIX B: REST API ENDPOINT SPECIFICATION"
  },
  {
    type: "table",
    headers: ["Method", "Endpoint URI", "Mandatory Headers", "Payload / Description", "Response Code"],
    rows: [
      ["GET", "/api/health", "None", "Healthcheck diagnostic endpoint", "200 OK"],
      ["GET", "/api/tenants", "Authorization: Bearer <token>", "List all authorized tenant organizations", "200 OK"],
      ["POST", "/api/tenants", "Authorization: Bearer <token>", "Provision new tenant { name, domain, tier }", "201 Created"],
      ["GET", "/api/tasks", "x-tenant-id: <uuid>", "Fetch RLS-filtered tasks for active workspace", "200 OK"],
      ["POST", "/api/tasks", "x-tenant-id: <uuid>", "Create new task { title, status, priority }", "201 Created"],
      ["PUT", "/api/tasks/:id", "x-tenant-id: <uuid>", "Update task status / column transition", "200 OK"],
      ["DELETE", "/api/tasks/:id", "x-tenant-id: <uuid>", "Soft-delete or purge task record", "204 No Content"],
      ["POST", "/api/sync/github", "Authorization: Bearer <token>", "Trigger Git-as-a-Backend synchronization", "200 OK"]
    ]
  },
  {
    type: "paragraph",
    text: "Table B.1: REST API Endpoint Specifications for OmniTenant PM Gateway."
  },
  { type: "pagebreak" },
  {
    type: "heading1",
    text: "APPENDIX C: ENVIRONMENT CONFIGURATION & INSTALLATION"
  },
  {
    type: "paragraph",
    text: "OmniTenant PM is engineered for turnkey local setup and edge deployment. The prerequisites and setup commands are outlined below:"
  },
  {
    type: "code",
    caption: "Listing C.1: Shell Commands for Repository Setup and Edge Build",
    text: `# 1. Clone repository from GitHub
git clone https://github.com/koulik19092000-glitch/omniflow-backend-database.git
cd "main project"

# 2. Install frontend dependencies
cd frontend
npm install

# 3. Configure environment variables (.env)
cat <<EOF > .env
VITE_GITHUB_OWNER=koulik19092000-glitch
VITE_GITHUB_REPO=omniflow-backend-database
VITE_GITHUB_BRANCH=main
VITE_GITHUB_PATH=data/db.json
EOF

# 4. Start local development server (Vite HMR)
npm run dev

# 5. Compile production build for Netlify Edge CDN
npm run build`
  }
];

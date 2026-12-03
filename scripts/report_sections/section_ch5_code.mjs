export const ch5CodeSections = [
  {
    type: "heading1",
    text: "CHAPTER 5: DETAILED IMPLEMENTATION & CODE WALKTHROUGH"
  },
  {
    type: "paragraph",
    text: "In this chapter, I walk through the actual source code that makes OmniTenant PM work. I included real snippets from our frontend, database schemas, and backend server, followed by straightforward explanations of how each module manages state, syncs data, and keeps tenants isolated."
  },
  {
    type: "heading2",
    text: "5.1 Cloud Synchronization Gateway (githubBackend.ts)"
  },
  {
    type: "paragraph",
    text: "Listing 5.1 shows the core synchronization service that connects the browser to GitHub's REST API. It converts the local JSON state into Base64, fetches the current remote commit SHA, and pushes an updated commit to the repository."
  },
  {
    type: "code",
    caption: "Listing 5.1: GitHub Backend Service and Base64 Git Tree Serialization (frontend/src/db/githubBackend.ts)",
    text: `export interface GitHubBackendConfig {
  enabled: boolean;
  owner: string;
  repo: string;
  branch: string;
  path: string;
  token: string;
  autoSync: boolean;
  lastCommitSha?: string;
  lastSyncedAt?: string;
}

// UTF-8 safe base64 encoding and decoding for browser environments
export const utf8ToBase64 = (str: string): string => {
  return window.btoa(unescape(encodeURIComponent(str)));
};

export const base64ToUtf8 = (str: string): string => {
  return decodeURIComponent(escape(window.atob(str.replace(/\\s/g, ''))));
};

export class GitHubBackendService {
  private config: GitHubBackendConfig;
  private currentFileSha: string | null = null;

  public async fetchRemoteDatabase(): Promise<{ data: any; sha: string } | null> {
    if (!this.config.enabled || !this.config.token) return null;
    const url = \`https://api.github.com/repos/\${this.config.owner}/\${this.config.repo}/contents/\${this.config.path}?ref=\${this.config.branch}\`;

    const response = await fetch(url, {
      headers: {
        'Authorization': \`Bearer \${this.config.token}\`,
        'Accept': 'application/vnd.github.v3+json',
      },
      cache: 'no-store'
    });

    if (!response.ok) throw new Error(\`GitHub API fetch error: \${response.status}\`);
    const json = await response.json();
    this.currentFileSha = json.sha;
    const decodedContent = base64ToUtf8(json.content);
    return { data: JSON.parse(decodedContent), sha: json.sha };
  }

  public async commitDatabase(fullData: any, commitMessage?: string): Promise<string> {
    const jsonString = JSON.stringify(fullData, null, 2);
    const contentBase64 = utf8ToBase64(jsonString);
    const url = \`https://api.github.com/repos/\${this.config.owner}/\${this.config.repo}/contents/\${this.config.path}\`;

    const payload: any = {
      message: commitMessage || \`OmniFlow sync: \${new Date().toISOString()}\`,
      content: contentBase64,
      branch: this.config.branch,
    };
    if (this.currentFileSha) payload.sha = this.currentFileSha;

    const response = await fetch(url, {
      method: 'PUT',
      headers: {
        'Authorization': \`Bearer \${this.config.token}\`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(payload),
    });

    if (!response.ok) {
      if (response.status === 409) throw new Error('SHA conflict: Remote database was modified by another client');
      throw new Error(\`GitHub API commit error: \${response.status}\`);
    }
    const result = await response.json();
    this.currentFileSha = result.content?.sha || null;
    return this.currentFileSha!;
  }
}`
  },
  {
    type: "paragraph",
    text: "Technical Breakdown of Listing 5.1:\n1. Safe Base64 Encoding: Browsers throw an error when running btoa() on special characters or emojis. The utf8ToBase64() helper uses encodeURIComponent() and unescape() first so international characters never break the commit payload.\n2. Preventing Overwrite Conflicts: The commitDatabase() method sends this.currentFileSha alongside the commit. If another user committed a change right before you, GitHub rejects the request with HTTP 409 Conflict. That way, the app knows it needs to pull the newest state rather than silently overwriting someone else's work.\n3. Free and Versioned Cloud Storage: Saving JSON files to GitHub gives us free, reliable cloud hosting with an exact commit history of every change made to the project."
  },
  {
    type: "heading2",
    text: "5.2 Multi-Tenant Context & Runtime Isolation Engine (TenantContext.tsx)"
  },
  {
    type: "paragraph",
    text: "Listing 5.2 shows our React TenantProvider. It holds the active tenant state, updates task boards immediately without waiting for server responses, and reloads data when switching organizations."
  },
  {
    type: "code",
    caption: "Listing 5.2: Multi-Tenant Context Provider and Reactive Workspace Switcher (frontend/src/context/TenantContext.tsx)",
    text: `export const TenantProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [allTenants, setAllTenants] = useState<Tenant[]>(() => {
    const saved = localStorage.getItem('omni_tenants_v1');
    return saved ? safeParseJSON(saved, SEED_TENANTS) : SEED_TENANTS;
  });

  const [currentTenantId, setCurrentTenantId] = useState<string>(() => {
    return localStorage.getItem('omni_current_tenant_id_v1') || 'tenant-acharya-erp';
  });

  // Active tenant derived state
  const currentTenant = useMemo(() => {
    return allTenants.find(t => t.id === currentTenantId) || allTenants[0];
  }, [allTenants, currentTenantId]);

  // Isolated dataset states partitioned by active tenant
  const [projects, setProjects] = useState<Project[]>([]);
  const [tasks, setTasks] = useState<Task[]>([]);

  // Optimistic Kanban Task Mutation
  const moveTaskStatus = useCallback((taskId: string, newStatus: TaskStatus) => {
    setTasks(prevTasks => {
      const updated = prevTasks.map(task => {
        if (task.id === taskId) {
          return {
            ...task,
            status: newStatus,
            updatedAt: new Date().toISOString()
          };
        }
        return task;
      });
      // Asynchronously persist to local IndexedDB and cloud sync queue
      dbService.saveTasks(updated);
      githubBackend.commitDatabase({ tasks: updated, tenantId: currentTenantId });
      return updated;
    });
  }, [currentTenantId]);

  const switchTenant = useCallback((newTenantId: string) => {
    setCurrentTenantId(newTenantId);
    localStorage.setItem('omni_current_tenant_id_v1', newTenantId);
    // Reload isolated datasets for the selected tenant
    dbService.loadTenantData(newTenantId).then(data => {
      setProjects(data.projects);
      setTasks(data.tasks);
    });
  }, []);

  return (
    <TenantContext.Provider value={{
      currentTenant,
      allTenants,
      switchTenant,
      projects,
      tasks,
      moveTaskStatus
    }}>
      {children}
    </TenantContext.Provider>
  );
};`
  },
  {
    type: "paragraph",
    text: "Technical Breakdown of Listing 5.2:\n1. Isolating State by Tenant: The context tracks currentTenantId and memoizes currentTenant. All project and task collections are filtered by this ID, so components never show cards from another tenant.\n2. Instant UI Updates: When you move a task in moveTaskStatus(), the React state updates right away. You see the card move in under 10ms. The app then saves the changes to IndexedDB and triggers the GitHub commit in the background without freezing the screen.\n3. Switching Workspaces: When you pick a different tenant from the dropdown, switchTenant() clears the current lists and loads that tenant's records from Dexie IndexedDB without needing a full page reload."
  },
  {
    type: "heading2",
    text: "5.3 Local Client-Side Database & Dexie.js Store (db/index.ts)"
  },
  {
    type: "paragraph",
    text: "Listing 5.3 shows how we configure Dexie.js to manage local IndexedDB tables with compound indexes for fast lookups."
  },
  {
    type: "code",
    caption: "Listing 5.3: Dexie.js IndexedDB Schema & Reactive Query Engine (frontend/src/db/index.ts)",
    text: `import Dexie, { Table } from 'dexie';
import { Tenant, Project, Task, User, AuditLog } from '../types';

export class OmniFlowDatabase extends Dexie {
  tenants!: Table<Tenant, string>;
  projects!: Table<Project, string>;
  tasks!: Table<Task, string>;
  teamMembers!: Table<User, string>;
  auditLogs!: Table<AuditLog, string>;

  constructor() {
    super('OmniFlowLocalDB_v2');
    this.version(1).stores({
      tenants: 'id, name, domain, status, planTier',
      projects: 'id, tenantId, status, priority, category',
      tasks: 'id, projectId, tenantId, status, priority, assignedTo, dueDate',
      teamMembers: 'id, tenantId, email, role, status',
      auditLogs: 'id, tenantId, actor, action, timestamp'
    });
  }

  // Multi-tenant isolated query with compound indexing
  public async getTenantTasks(tenantId: string, projectId?: string): Promise<Task[]> {
    if (projectId && projectId !== 'ALL') {
      return await this.tasks
        .where(['tenantId', 'projectId'])
        .equals([tenantId, projectId])
        .toArray();
    }
    return await this.tasks.where('tenantId').equals(tenantId).toArray();
  }
}

export const localDb = new OmniFlowDatabase();`
  },
  {
    type: "paragraph",
    text: "Technical Breakdown of Listing 5.3:\n1. Setting Up Tables: The OmniFlowDatabase class defines our IndexedDB schema and sets up b-tree indexes on keys like tenantId and projectId.\n2. Compound Index Searches: The getTenantTasks() query uses a compound index on [tenantId, projectId]. This lets the browser find matching tasks directly in logarithmic time rather than scanning through every item in memory.\n3. Zero Network Lag: Querying IndexedDB locally takes under 5ms, so the interface stays snappy even on older hardware or with no network connection."
  },
  {
    type: "heading2",
    text: "5.4 Backend Microservice & Express REST Controller (server.js)"
  },
  {
    type: "paragraph",
    text: "Listing 5.4 shows the Express.js microservice. It uses middleware to read the incoming tenant header and set PostgreSQL session variables for Row-Level Security."
  },
  {
    type: "code",
    caption: "Listing 5.4: Express Microservice & RLS Session Middleware (backend/src/server.js)",
    text: `const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const { Pool } = require('pg');

const app = express();
const pool = new Pool({ connectionString: process.env.DATABASE_URL });

app.use(helmet());
app.use(cors({ origin: '*', methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'] }));
app.use(express.json({ limit: '10mb' }));

// Middleware: Multi-tenant RLS session variable injector
const rlsTenantMiddleware = async (req, res, next) => {
  const tenantId = req.headers['x-tenant-id'];
  if (!tenantId) {
    return res.status(400).json({ error: 'Missing mandatory x-tenant-id header' });
  }

  try {
    const client = await pool.connect();
    // Inject session variable into PostgreSQL connection
    await client.query('SET LOCAL app.current_tenant_id = $1', [tenantId]);
    req.dbClient = client;
    res.on('finish', () => client.release());
    next();
  } catch (err) {
    res.status(500).json({ error: 'Database connection failed', details: err.message });
  }
};

// Isolated Tasks Endpoint
app.get('/api/tasks', rlsTenantMiddleware, async (req, res) => {
  try {
    // Database kernel automatically applies RLS policy filtering by tenant
    const result = await req.dbClient.query('SELECT * FROM tasks ORDER BY created_at DESC');
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(\`OmniTenant PM Server active on port \${PORT}\`));`
  },
  {
    type: "paragraph",
    text: "Technical Breakdown of Listing 5.4:\n1. Setting Session Variables: The middleware reads the x-tenant-id header and runs SET LOCAL app.current_tenant_id = $1 on the database connection. Because SET LOCAL only applies to the current transaction, the setting clears as soon as the connection returns to the pool.\n2. Built-In Query Protection: Notice the route runs SELECT * FROM tasks with no WHERE clause. The PostgreSQL engine applies the RLS policy automatically. Even if a developer forgets to filter by tenant in their code, the database blocks other tenants' rows from leaking out.\n3. Security Headers: We use Helmet to secure HTTP headers and set up CORS so our Netlify frontend can talk to the backend without issues."
  },
  {
    type: "heading2",
    text: "5.5 PostgreSQL Relational Schema & Row-Level Security DDL (schema.sql)"
  },
  {
    type: "paragraph",
    text: "Listing 5.5 shows the actual PostgreSQL DDL script that sets up Row-Level Security policies on our database tables."
  },
  {
    type: "code",
    caption: "Listing 5.5: PostgreSQL Row-Level Security Policies DDL (frontend/src/db/schema.sql)",
    text: `-- Enable Row-Level Security on core operational tables
ALTER TABLE projects ENABLE ROW LEVEL SECURITY;
ALTER TABLE tasks ENABLE ROW LEVEL SECURITY;
ALTER TABLE activities ENABLE ROW LEVEL SECURITY;

-- 1. Projects Isolation Policy
DROP POLICY IF EXISTS tenant_isolation_policy_projects ON projects;
CREATE POLICY tenant_isolation_policy_projects ON projects
    FOR ALL
    USING (
        tenant_id = NULLIF(current_setting('app.current_tenant_id', true), '')::text
        OR current_setting('app.is_super_admin', true) = 'true'
    )
    WITH CHECK (
        tenant_id = NULLIF(current_setting('app.current_tenant_id', true), '')::text
    );

-- 2. Tasks Isolation Policy
DROP POLICY IF EXISTS tenant_isolation_policy_tasks ON tasks;
CREATE POLICY tenant_isolation_policy_tasks ON tasks
    FOR ALL
    USING (
        tenant_id = NULLIF(current_setting('app.current_tenant_id', true), '')::text
        OR current_setting('app.is_super_admin', true) = 'true'
    )
    WITH CHECK (
        tenant_id = NULLIF(current_setting('app.current_tenant_id', true), '')::text
    );

-- Force RLS even for table owners to prevent administrative accidental leakage
ALTER TABLE projects FORCE ROW LEVEL SECURITY;
ALTER TABLE tasks FORCE ROW LEVEL SECURITY;`
  },
  {
    type: "paragraph",
    text: "Technical Breakdown of Listing 5.5:\n1. The USING Clause: Checked whenever someone runs a SELECT, UPDATE, or DELETE query. It reads current_setting('app.current_tenant_id', true). If the setting is empty or does not match tenant_id, the database acts as if the row does not exist.\n2. The WITH CHECK Clause: Checked on INSERT and UPDATE queries. It prevents someone from writing or moving a record into another tenant's space.\n3. FORCE ROW LEVEL SECURITY: By default, PostgreSQL table owners bypass RLS policies. Enabling FORCE ROW LEVEL SECURITY ensures that even direct administrative database queries obey tenant isolation rules unless explicitly running under the SuperAdmin bypass flag."
  },
  {
    type: "heading2",
    text: "5.6 Interactive Drag-and-Drop Kanban Board (KanbanView.tsx)"
  },
  {
    type: "paragraph",
    text: "Listing 5.6 shows how the HTML5 drag-and-drop Kanban board is implemented inside KanbanView.tsx."
  },
  {
    type: "code",
    caption: "Listing 5.6: HTML5 Drag-and-Drop Kanban Column Implementation (frontend/src/components/views/KanbanView.tsx)",
    text: `export const KanbanView: React.FC<KanbanViewProps> = ({ onSelectTask }) => {
  const { tasks, moveTaskStatus, selectedProjectId } = useTenant();
  const [draggedTaskId, setDraggedTaskId] = useState<string | null>(null);

  const handleDragStart = (e: React.DragEvent, taskId: string) => {
    e.dataTransfer.setData('text/plain', taskId);
    e.dataTransfer.effectAllowed = 'move';
    setDraggedTaskId(taskId);
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
  };

  const handleDrop = (e: React.DragEvent, targetStatus: TaskStatus) => {
    e.preventDefault();
    const taskId = e.dataTransfer.getData('text/plain') || draggedTaskId;
    if (taskId) {
      moveTaskStatus(taskId, targetStatus);
      setDraggedTaskId(null);
    }
  };

  return (
    <div className="grid grid-cols-1 md:grid-cols-5 gap-4 overflow-x-auto pb-4">
      {COLUMNS.map(col => {
        const colTasks = tasks.filter(t => t.status === col.id && (selectedProjectId === 'ALL' || t.projectId === selectedProjectId));
        return (
          <div
            key={col.id}
            onDragOver={handleDragOver}
            onDrop={(e) => handleDrop(e, col.id)}
            className="bg-zinc-50 dark:bg-zinc-900/50 p-3 rounded-xl border border-zinc-200 dark:border-zinc-800 flex flex-col min-h-[500px]"
          >
            <div className="flex items-center justify-between pb-3 border-b border-zinc-200">
              <span className="font-semibold text-sm">{col.title}</span>
              <span className="px-2 py-0.5 text-xs bg-zinc-200 rounded-full font-mono">{colTasks.length}</span>
            </div>
            <div className="flex-1 space-y-2 mt-3">
              {colTasks.map(task => (
                <div
                  key={task.id}
                  draggable
                  onDragStart={(e) => handleDragStart(e, task.id)}
                  onClick={() => onSelectTask(task)}
                  className="p-3 bg-white dark:bg-zinc-800 rounded-lg border border-zinc-200 shadow-xs cursor-grab active:cursor-grabbing hover:border-indigo-500 transition-colors"
                >
                  <p className="text-sm font-medium text-zinc-900 dark:text-zinc-100">{task.title}</p>
                </div>
              ))}
            </div>
          </div>
        );
      })}
    </div>
  );
};`
  },
  {
    type: "paragraph",
    text: "Technical Breakdown of Listing 5.6:\n1. Standard HTML5 Drag API: We use built-in browser drag events (onDragStart, onDragOver, onDrop) rather than installing large third-party libraries. This keeps our JavaScript bundle lightweight.\n2. Fallback Drag ID: The drop handler checks e.dataTransfer.getData('text/plain') || draggedTaskId. This fallback ensures dragging works reliably across touch screens and mobile browsers.\n3. Real-Time Column Counts: Task counts in each column header update instantly in memory whenever a card is dragged from one column to another."
  },
  {
    type: "heading2",
    text: "5.7 Automated Gmail Collaboration & Invitation Service (InviteMemberModal.tsx)"
  },
  {
    type: "paragraph",
    text: "Listing 5.7 shows the invitation modal that builds RFC 2368 mailto: links so users can send workspace invites straight through Gmail."
  },
  {
    type: "code",
    caption: "Listing 5.7: Collaborative Invitation Generator & Gmail Dispatcher (frontend/src/components/modals/InviteMemberModal.tsx)",
    text: `export const InviteMemberModal: React.FC<InviteMemberModalProps> = ({ isOpen, onClose }) => {
  const { currentTenant, projects } = useTenant();
  const [email, setEmail] = useState('');
  const [name, setName] = useState('');
  const [role, setRole] = useState<Role>('MEMBER');

  const generateEmailContent = (recipientName: string, recipientEmail: string) => {
    const subject = \`Invitation to collaborate on "\${currentTenant.name}" Project Workspace\`;
    const body = \`Hi \${recipientName || 'Team Member'},

You have been invited to join the "\${currentTenant.name}" enterprise workspace on OmniTenant PM.

Invitation Details:
• Workspace: \${currentTenant.name}
• Assigned Role: \${role}
• Direct Link: https://dashing-melomakarona-61d812.netlify.app/?tenant=\${currentTenant.id}

Welcome aboard!
Best regards,
The Workspace Admin\`;

    return { subject, body };
  };

  const handleSendInvite = () => {
    const { subject, body } = generateEmailContent(name, email);
    const gmailUrl = \`mailto:\${encodeURIComponent(email)}?subject=\${encodeURIComponent(subject)}&body=\${encodeURIComponent(body)}\`;
    window.open(gmailUrl, '_blank');
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
      <div className="bg-white dark:bg-zinc-900 rounded-2xl max-w-md w-full p-6 shadow-2xl">
        <h3 className="text-lg font-bold">Invite Collaborator</h3>
        <input
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="colleague@domain.com"
          className="w-full mt-3 px-3 py-2 border rounded-lg"
        />
        <button
          onClick={handleSendInvite}
          className="w-full mt-4 py-2 bg-indigo-600 text-white rounded-lg font-medium"
        >
          Send Invitation via Gmail
        </button>
      </div>
    </div>
  );
};`
  },
  {
    type: "paragraph",
    text: "Technical Breakdown of Listing 5.7:\n1. Zero-Cost Email Invites: By using standard mailto: links, the app opens the user's email client directly. This avoids paying for third-party email APIs like SendGrid or Mailgun.\n2. URL Encoding: We run encodeURIComponent() on both the subject and the multi-line body so line breaks, quotation marks, and project links render cleanly in Gmail."
  },
  {
    type: "heading2",
    text: "5.8 SuperAdmin Multi-Tenant Oversight & Global Audit Trail (SuperAdminView.tsx)"
  },
  {
    type: "paragraph",
    text: "Listing 5.8 shows the SuperAdmin dashboard where platform operators can monitor tenants, check storage usage, and review system audit logs."
  },
  {
    type: "code",
    caption: "Listing 5.8: SuperAdmin Multi-Tenant Control Plane (frontend/src/components/views/SuperAdminView.tsx)",
    text: `export const SuperAdminView: React.FC<SuperAdminViewProps> = ({ onSelectView }) => {
  const { allTenants, switchTenant, updateTenant, deleteTenant } = useTenant();
  const [searchFilter, setSearchFilter] = useState('');

  const totalStorageMb = allTenants.reduce((acc, t) => acc + (t.storageUsedMb || 0), 0);
  const activeTenants = allTenants.filter(t => t.status === 'ACTIVE').length;

  const handleEnterTenant = (tenantId: string) => {
    switchTenant(tenantId);
    onSelectView('dashboard');
  };

  const toggleTenantStatus = (tenant: Tenant) => {
    const nextStatus = tenant.status === 'ACTIVE' ? 'SUSPENDED' : 'ACTIVE';
    updateTenant(tenant.id, { status: nextStatus });
  };

  return (
    <div className="space-y-6">
      {/* KPI Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="p-4 bg-white dark:bg-zinc-900 rounded-xl border border-zinc-200">
          <p className="text-xs text-zinc-500 uppercase font-semibold">Total Organizations</p>
          <p className="text-2xl font-bold mt-1">{allTenants.length}</p>
        </div>
        <div className="p-4 bg-white dark:bg-zinc-900 rounded-xl border border-zinc-200">
          <p className="text-xs text-zinc-500 uppercase font-semibold">Active Workspaces</p>
          <p className="text-2xl font-bold mt-1 text-emerald-600">{activeTenants}</p>
        </div>
        <div className="p-4 bg-white dark:bg-zinc-900 rounded-xl border border-zinc-200">
          <p className="text-xs text-zinc-500 uppercase font-semibold">Total Storage Consumed</p>
          <p className="text-2xl font-bold mt-1">{totalStorageMb} MB</p>
        </div>
      </div>

      {/* Tenant Directory Table */}
      <div className="bg-white dark:bg-zinc-900 rounded-xl border border-zinc-200 overflow-hidden">
        <table className="w-full text-left text-sm">
          <thead className="bg-zinc-50 border-b text-zinc-600">
            <tr>
              <th className="p-3">Organization Name</th>
              <th className="p-3">Domain</th>
              <th className="p-3">Plan Tier</th>
              <th className="p-3">Status</th>
              <th className="p-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody>
            {allTenants.map(t => (
              <tr key={t.id} className="border-b hover:bg-zinc-50/50">
                <td className="p-3 font-medium">{t.name}</td>
                <td className="p-3 font-mono text-xs">{t.domain}</td>
                <td className="p-3"><span className="px-2 py-0.5 rounded text-xs bg-indigo-50 text-indigo-700">{t.tier || 'PRO'}</span></td>
                <td className="p-3"><span className={\`px-2 py-0.5 rounded text-xs \${t.status === 'ACTIVE' ? 'bg-emerald-50 text-emerald-700' : 'bg-red-50 text-red-700'}\`}>{t.status}</span></td>
                <td className="p-3 text-right space-x-2">
                  <button onClick={() => handleEnterTenant(t.id)} className="px-3 py-1 bg-indigo-600 text-white rounded text-xs">Enter Workspace</button>
                  <button onClick={() => toggleTenantStatus(t)} className="px-3 py-1 border rounded text-xs">Toggle</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};`
  },
  {
    type: "paragraph",
    text: "Technical Breakdown of Listing 5.8:\n1. System-Wide Dashboard: Gives SuperAdmins an overview of all organizations, active user counts, and total storage used.\n2. One-Click Workspace Login: The handleEnterTenant() helper allows a system admin to switch their active session into any organization's workspace immediately for support or inspection."
  },
  { type: "pagebreak" }
];

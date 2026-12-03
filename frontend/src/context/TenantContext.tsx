import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import {
  Tenant,
  Project,
  Task,
  Sprint,
  DocumentItem,
  ActivityItem,
  NotificationItem,
  User,
  TaskStatus,
  Priority
} from '../types';
import {
  SEED_TENANTS,
  SEED_PROJECTS,
  SEED_TASKS,
  SEED_SPRINTS,
  SEED_DOCUMENTS,
  SEED_ACTIVITIES,
  SEED_NOTIFICATIONS,
  SEED_USERS
} from '../data/seedData';
import { generateId, triggerConfetti, safeParseJSON } from '../utils/helpers';
import { dbService, DatabaseStats, localDb } from '../db';
import { githubBackend, GitHubBackendConfig } from '../db/githubBackend';
import { backendApi } from '../utils/apiClient';

interface TenantContextType {
  // Current Tenant Info
  currentTenant: Tenant;
  allTenants: Tenant[];
  switchTenant: (tenantId: string) => void;
  createTenant: (tenantData: Partial<Tenant>) => Tenant;
  updateTenant: (tenantId: string, updates: Partial<Tenant>) => void;
  deleteTenant: (tenantId: string) => void;

  // Multi-tenant isolated datasets
  projects: Project[];
  tasks: Task[];
  sprints: Sprint[];
  documents: DocumentItem[];
  activities: ActivityItem[];
  notifications: NotificationItem[];
  teamMembers: User[];

  // Project CRUD
  createProject: (project: Omit<Project, 'id' | 'tenantId'>) => Project;
  updateProject: (projectId: string, updates: Partial<Project>) => void;
  deleteProject: (projectId: string) => void;

  // Task CRUD
  createTask: (task: Omit<Task, 'id' | 'tenantId' | 'createdAt' | 'updatedAt'>) => Task;
  updateTask: (taskId: string, updates: Partial<Task>) => void;
  deleteTask: (taskId: string) => void;
  moveTaskStatus: (taskId: string, newStatus: TaskStatus) => void;
  addCommentToTask: (taskId: string, content: string, user: User) => void;
  toggleSubtask: (taskId: string, subtaskId: string) => void;
  addSubtask: (taskId: string, title: string) => void;

  // Sprint CRUD
  createSprint: (sprint: Omit<Sprint, 'id' | 'tenantId'>) => Sprint;
  updateSprint: (sprintId: string, updates: Partial<Sprint>) => void;

  // Document CRUD
  uploadDocument: (doc: Omit<DocumentItem, 'id' | 'tenantId' | 'updatedAt'>) => DocumentItem;
  deleteDocument: (docId: string) => void;

  // Member CRUD
  inviteMember: (member: Omit<User, 'id' | 'tenantId' | 'joinedAt'>) => User;
  updateMemberRole: (userId: string, newRole: User['role']) => void;
  removeMember: (userId: string) => void;

  // Notifications
  markNotificationRead: (notifId: string) => void;
  clearAllNotifications: () => void;

  // Global utilities & Database Telemetry
  resetToDemoData: () => void;
  selectedProjectId: string | 'ALL';
  setSelectedProjectId: (id: string | 'ALL') => void;
  databaseStatus: 'connected' | 'syncing' | 'offline';
  realtimeStatus: 'connected' | 'connecting' | 'offline';
  databaseEngine: 'IndexedDB (Dexie)' | 'Cloud PostgreSQL (Supabase)' | 'GitHub Repository (Git Cloud Backend)';
  dbStats: DatabaseStats | null;
  refreshDbStats: () => Promise<void>;
  exportSQLBackup: () => Promise<string>;
  githubConfig: import('../db/githubBackend').GitHubBackendConfig;
  updateGitHubConfig: (updates: Partial<import('../db/githubBackend').GitHubBackendConfig>) => void;
  syncWithGitHub: () => Promise<{ success: boolean; message: string; sha?: string }>;
  pullFromGitHub: () => Promise<{ success: boolean; message: string }>;
}

const TenantContext = createContext<TenantContextType | undefined>(undefined);

const STORAGE_KEYS = {
  TENANTS: 'omni_saas_tenants_v3',
  CURRENT_TENANT_ID: 'omni_saas_current_tenant_id_v3',
  PROJECTS: 'omni_saas_projects_v3',
  TASKS: 'omni_saas_tasks_v3',
  SPRINTS: 'omni_saas_sprints_v3',
  DOCUMENTS: 'omni_saas_documents_v3',
  ACTIVITIES: 'omni_saas_activities_v3',
  NOTIFICATIONS: 'omni_saas_notifications_v3',
  USERS: 'omni_saas_users_v3',
};

export const TenantProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [allTenants, setAllTenants] = useState<Tenant[]>(() => {
    return safeParseJSON(localStorage.getItem(STORAGE_KEYS.TENANTS), SEED_TENANTS);
  });

  const [currentTenantId, setCurrentTenantId] = useState<string>(() => {
    const saved = localStorage.getItem(STORAGE_KEYS.CURRENT_TENANT_ID);
    return saved || 'tenant-main';
  });


  const [allProjects, setAllProjects] = useState<Project[]>(() => {
    return safeParseJSON(localStorage.getItem(STORAGE_KEYS.PROJECTS), SEED_PROJECTS);
  });

  const [allTasks, setAllTasks] = useState<Task[]>(() => {
    return safeParseJSON(localStorage.getItem(STORAGE_KEYS.TASKS), SEED_TASKS);
  });

  const [allSprints, setAllSprints] = useState<Sprint[]>(() => {
    return safeParseJSON(localStorage.getItem(STORAGE_KEYS.SPRINTS), SEED_SPRINTS);
  });

  const [allDocuments, setAllDocuments] = useState<DocumentItem[]>(() => {
    return safeParseJSON(localStorage.getItem(STORAGE_KEYS.DOCUMENTS), SEED_DOCUMENTS);
  });

  const [allActivities, setAllActivities] = useState<ActivityItem[]>(() => {
    return safeParseJSON(localStorage.getItem(STORAGE_KEYS.ACTIVITIES), SEED_ACTIVITIES);
  });

  const [allNotifications, setAllNotifications] = useState<NotificationItem[]>(() => {
    return safeParseJSON(localStorage.getItem(STORAGE_KEYS.NOTIFICATIONS), SEED_NOTIFICATIONS);
  });

  const [allUsersList, setAllUsersList] = useState<User[]>(() => {
    return safeParseJSON(localStorage.getItem(STORAGE_KEYS.USERS), SEED_USERS);
  });

  const [selectedProjectId, setSelectedProjectId] = useState<string | 'ALL'>('ALL');
  const [databaseStatus, setDatabaseStatus] = useState<'connected' | 'syncing' | 'offline'>('connected');
  const [realtimeStatus, setRealtimeStatus] = useState<'connected' | 'connecting' | 'offline'>('connecting');
  const [dbStats, setDbStats] = useState<DatabaseStats | null>(null);
  const [githubConfig, setGithubConfig] = useState<GitHubBackendConfig>(() => githubBackend.getConfig());
  const [isCloudHydrated, setIsCloudHydrated] = useState(false);
  const wsRef = React.useRef<WebSocket | null>(null);

  const updateGitHubConfig = useCallback((updates: Partial<GitHubBackendConfig>) => {
    const updated = githubBackend.saveConfig(updates);
    setGithubConfig(updated);
    dbService.getStats().then(setDbStats).catch(console.warn);
  }, []);

  const syncWithGitHub = useCallback(async (): Promise<{ success: boolean; message: string; sha?: string }> => {
    if (!githubBackend.isConfigured()) {
      return { success: false, message: 'Please configure GitHub repository and token in Settings.' };
    }
    // Safeguard: Never push empty state if client has not hydrated or lost in-memory state
    if (!isCloudHydrated) {
      console.warn('[GitHub Sync] Blocked push: cloud state not hydrated yet.');
      return { success: false, message: 'Cloud state not hydrated yet.' };
    }
    if (allProjects.length === 0 && allTasks.length === 0) {
      console.warn('[GitHub Sync] Prevented pushing empty dataset to cloud backend.');
      return { success: false, message: 'Safeguard: Empty dataset not pushed.' };
    }
    const snapshot = {
      version: '2.0.0',
      exportedAt: new Date().toISOString(),
      tenants: allTenants,
      projects: allProjects,
      tasks: allTasks,
      sprints: allSprints,
      documents: allDocuments,
      activities: allActivities,
      notifications: allNotifications,
      users: allUsersList,
    };
    const targetTenant = allTenants.find(t => t.id === currentTenantId);
    const res = await githubBackend.pushDatabase(snapshot, `Sync state for ${targetTenant?.name || currentTenantId}`);
    if (res.success) {
      setGithubConfig(githubBackend.getConfig());
      dbService.getStats().then(setDbStats).catch(console.warn);
    }
    return res;
  }, [allTenants, allProjects, allTasks, allSprints, allDocuments, allActivities, allNotifications, allUsersList, currentTenantId, isCloudHydrated]);

  const skipAutoSyncRef = React.useRef(false);

  const pullFromGitHub = useCallback(async (): Promise<{ success: boolean; message: string }> => {
    if (!githubBackend.isConfigured()) {
      return { success: false, message: 'Please configure GitHub repository and token in Settings.' };
    }
    skipAutoSyncRef.current = true;
    const res = await githubBackend.pullDatabase();
    if (res.success && res.data) {
      const data = res.data;
      if (Array.isArray(data.tenants) && data.tenants.length > 0) {
        setAllTenants(data.tenants);
        if (!data.tenants.some((t: any) => t.id === currentTenantId)) {
          setCurrentTenantId(data.tenants[0].id);
        }
      }
      if (Array.isArray(data.projects)) setAllProjects(data.projects);
      if (Array.isArray(data.tasks)) setAllTasks(data.tasks);
      if (Array.isArray(data.sprints)) setAllSprints(data.sprints);
      if (Array.isArray(data.documents)) setAllDocuments(data.documents);
      if (Array.isArray(data.activities)) setAllActivities(data.activities);
      if (Array.isArray(data.notifications)) setAllNotifications(data.notifications);
      if (Array.isArray(data.users)) setAllUsersList(data.users);

      try {
        if (data.tenants) await localDb.tenants.bulkPut(data.tenants);
        if (data.projects) await localDb.projects.bulkPut(data.projects);
        if (data.tasks) await localDb.tasks.bulkPut(data.tasks);
      } catch (err) {
        console.warn('Dexie hydration warning:', err);
      }

      setGithubConfig(githubBackend.getConfig());
      dbService.getStats().then(setDbStats).catch(console.warn);
      setIsCloudHydrated(true);
    }
    return res;
  }, [currentTenantId]);

  // ── 🐙 Initial Hydration from GitHub Cloud Backend on Startup ──
  const isHydratedFromGitHub = React.useRef(false);
  useEffect(() => {
    if (!isHydratedFromGitHub.current && githubBackend.isConfigured()) {
      isHydratedFromGitHub.current = true;
      pullFromGitHub().then((res) => {
        if (res.success) {
          console.log('[GitHub Backend] Initial state loaded from GitHub cloud store');
        }
        setIsCloudHydrated(true);
      }).catch((err) => {
        console.warn('[GitHub Backend] Initial pull error:', err);
        setIsCloudHydrated(true); // Allow local usage if network fails
      });
    } else if (!githubBackend.isConfigured()) {
      setIsCloudHydrated(true);
    }
  }, [pullFromGitHub]);

  // ── 🐙 Auto-Sync to GitHub on any state change ──
  const autoSyncTimerRef = React.useRef<any>(null);
  const isInitialMount = React.useRef(true);

  useEffect(() => {
    if (isInitialMount.current) {
      isInitialMount.current = false;
      return;
    }

    if (!isCloudHydrated) {
      return; // Do not push until initial cloud pull has verified or completed
    }

    if (skipAutoSyncRef.current) {
      skipAutoSyncRef.current = false;
      return;
    }

    if (!githubConfig.enabled || !githubConfig.autoSync || !githubConfig.token || !githubConfig.owner || !githubConfig.repo) {
      return;
    }

    if (autoSyncTimerRef.current) {
      clearTimeout(autoSyncTimerRef.current);
    }

    autoSyncTimerRef.current = setTimeout(() => {
      syncWithGitHub().then((res) => {
        if (res.success) {
          console.log('[GitHub Auto-Sync] Committed update to GitHub:', res.sha?.substring(0, 7));
        }
      }).catch(console.warn);
    }, 2000);

    return () => {
      if (autoSyncTimerRef.current) clearTimeout(autoSyncTimerRef.current);
    };
  }, [allProjects, allTasks, allSprints, allDocuments, allTenants, allUsersList, githubConfig.enabled, githubConfig.autoSync, githubConfig.token, githubConfig.owner, githubConfig.repo, isCloudHydrated, syncWithGitHub]);

  // Real-Time Multi-Client WebSocket Synchronization
  useEffect(() => {
    let ws: WebSocket | null = null;
    let reconnectTimer: any = null;

    const connectWebSocket = () => {
      try {
        const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
        const host = (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1')
          ? `${window.location.hostname}:5000`
          : window.location.host;
        const wsUrl = `${protocol}//${host}`;

        ws = new WebSocket(wsUrl);
        wsRef.current = ws;

        ws.onopen = () => {
          setRealtimeStatus('connected');
          ws?.send(JSON.stringify({
            type: 'SUBSCRIBE',
            tenantId: currentTenantId,
            userId: 'client-' + Math.random().toString(36).substring(7)
          }));
        };

        ws.onmessage = (event) => {
          try {
            const msg = JSON.parse(event.data);
            if (msg.type === 'BROADCAST') {
              if (msg.event === 'TASK_CREATED') {
                const newTask = msg.data;
                setAllTasks((prev) => {
                  if (prev.some(t => t.id === newTask.id)) return prev;
                  return [newTask, ...prev];
                });
                dbService.putTask(newTask).catch(console.warn);
              } else if (msg.event === 'TASK_UPDATED') {
                const updatedTask = msg.data;
                setAllTasks((prev) => prev.map(t => t.id === updatedTask.id ? { ...t, ...updatedTask } : t));
                dbService.putTask(updatedTask).catch(console.warn);
              } else if (msg.event === 'TASK_DELETED') {
                const { id } = msg.data;
                setAllTasks((prev) => prev.filter(t => t.id !== id));
                dbService.deleteTask(id).catch(console.warn);
              } else if (msg.event === 'PROJECT_CREATED') {
                const newProj = msg.data;
                setAllProjects((prev) => {
                  if (prev.some(p => p.id === newProj.id)) return prev;
                  return [newProj, ...prev];
                });
                dbService.putProject(newProj).catch(console.warn);
              } else if (msg.event === 'PROJECT_UPDATED') {
                const updatedProj = msg.data;
                setAllProjects((prev) => prev.map(p => p.id === updatedProj.id ? { ...p, ...updatedProj } : p));
                dbService.putProject(updatedProj).catch(console.warn);
              } else if (msg.event === 'PROJECT_DELETED') {
                const { id } = msg.data;
                setAllProjects((prev) => prev.filter(p => p.id !== id));
                dbService.deleteProject(id).catch(console.warn);
              }
            }
          } catch (e) {
            console.warn('[Realtime WS] Broadcast parse error:', e);
          }
        };

        ws.onclose = () => {
          setRealtimeStatus('offline');
          reconnectTimer = setTimeout(connectWebSocket, 4000);
        };

        ws.onerror = () => {
          setRealtimeStatus('offline');
        };
      } catch (err) {
        setRealtimeStatus('offline');
      }
    };

    connectWebSocket();

    return () => {
      clearTimeout(reconnectTimer);
      if (ws) {
        ws.onclose = null;
        ws.close();
      }
    };
  }, [currentTenantId]);

  // Initialize and hydrate from IndexedDB
  useEffect(() => {
    let isMounted = true;
    const hydrateDatabase = async () => {
      try {
        setDatabaseStatus('syncing');
        await dbService.init();
        const [dbTenants, dbUsers, dbProjects, dbTasks, dbSprints, dbDocs, dbActs, dbNotifs, stats] = await Promise.all([
          dbService.getAllTenants(),
          dbService.getAllUsers(),
          dbService.getAllProjects(),
          dbService.getAllTasks(),
          dbService.getSprintsByTenant(currentTenantId),
          dbService.getDocumentsByTenant(currentTenantId),
          dbService.getActivitiesByTenant(currentTenantId),
          dbService.getNotificationsByTenant(currentTenantId),
          dbService.getStats()
        ]);

        if (isMounted) {
          if (dbTenants.length > 0) setAllTenants(dbTenants);
          if (dbUsers.length > 0) setAllUsersList(dbUsers);
          if (dbProjects.length > 0) setAllProjects(dbProjects);
          if (dbTasks.length > 0) setAllTasks(dbTasks);
          if (dbSprints.length > 0) setAllSprints(dbSprints);
          if (dbDocs.length > 0) setAllDocuments(dbDocs);
          if (dbActs.length > 0) setAllActivities(dbActs);
          if (dbNotifs.length > 0) setAllNotifications(dbNotifs);
          setDbStats(stats);
          setDatabaseStatus('connected');
        }
      } catch (err) {
        console.warn('Database initialization warning, falling back to cached state:', err);
        if (isMounted) setDatabaseStatus('connected');
      }
    };

    hydrateDatabase();
    return () => { isMounted = false; };
  }, [currentTenantId]);

  const refreshDbStats = useCallback(async () => {
    try {
      const stats = await dbService.getStats();
      setDbStats(stats);
    } catch {
      // no-op
    }
  }, []);

  // Sync to local storage for backup
  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.TENANTS, JSON.stringify(allTenants));
  }, [allTenants]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.CURRENT_TENANT_ID, currentTenantId);
  }, [currentTenantId]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.PROJECTS, JSON.stringify(allProjects));
  }, [allProjects]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.TASKS, JSON.stringify(allTasks));
  }, [allTasks]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.SPRINTS, JSON.stringify(allSprints));
  }, [allSprints]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.DOCUMENTS, JSON.stringify(allDocuments));
  }, [allDocuments]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.ACTIVITIES, JSON.stringify(allActivities));
  }, [allActivities]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.NOTIFICATIONS, JSON.stringify(allNotifications));
  }, [allNotifications]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.USERS, JSON.stringify(allUsersList));
  }, [allUsersList]);

  // Current tenant resolver
  const currentTenant = allTenants.find(t => t.id === currentTenantId) || allTenants[0] || SEED_TENANTS[0];

  // Isolated tenant slices (Simulated RLS)
  const projects = allProjects.filter(p => p.tenantId === currentTenant.id);
  const tasks = allTasks.filter(t => t.tenantId === currentTenant.id && (selectedProjectId === 'ALL' || t.projectId === selectedProjectId));
  const sprints = allSprints.filter(s => s.tenantId === currentTenant.id && (selectedProjectId === 'ALL' || s.projectId === selectedProjectId));
  const documents = allDocuments.filter(d => d.tenantId === currentTenant.id && (selectedProjectId === 'ALL' || !d.projectId || d.projectId === selectedProjectId));
  const activities = allActivities.filter(a => a.tenantId === currentTenant.id);
  const notifications = allNotifications.filter(n => n.tenantId === currentTenant.id);
  const teamMembers = allUsersList.filter(u => u.tenantId === currentTenant.id || u.role === 'SUPER_ADMIN');

  // Switch tenant
  const switchTenant = (tenantId: string) => {
    const exists = allTenants.find(t => t.id === tenantId);
    if (exists) {
      setCurrentTenantId(tenantId);
      setSelectedProjectId('ALL');
    }
  };

  // Log activity helper
  const logActivity = (action: string, targetType: ActivityItem['targetType'], targetName: string, details?: string) => {
    const newActivity: ActivityItem = {
      id: generateId('act'),
      tenantId: currentTenant.id,
      userId: 'user-current',
      userName: 'Current User',
      userAvatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=120&auto=format&fit=crop&q=80',
      action,
      targetType,
      targetName,
      timestamp: new Date().toISOString(),
      details
    };
    setAllActivities(prev => [newActivity, ...prev]);
    dbService.putActivity(newActivity).catch(console.warn);
  };

  // Create Tenant
  const createTenant = (tenantData: Partial<Tenant>): Tenant => {
    const newTenant: Tenant = {
      id: generateId('tenant'),
      name: tenantData.name || 'New Organization',
      slug: tenantData.slug || (tenantData.name ? tenantData.name.toLowerCase().replace(/\s+/g, '-') : 'org-new'),
      logoUrl: tenantData.logoUrl || 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=100&auto=format&fit=crop&q=60',
      tier: tenantData.tier || 'PRO',
      storageUsedMb: 120,
      storageLimitMb: tenantData.tier === 'ENTERPRISE' ? 10000 : tenantData.tier === 'PRO' ? 2000 : 500,
      maxMembers: tenantData.tier === 'ENTERPRISE' ? 100 : tenantData.tier === 'PRO' ? 30 : 5,
      status: 'ACTIVE',
      domain: tenantData.domain || `${(tenantData.name || 'org').toLowerCase().replace(/\s+/g, '')}.saaspm.io`,
      createdAt: new Date().toISOString(),
      primaryColor: tenantData.primaryColor || '#4f46e5',
      description: tenantData.description || 'Dedicated multi-tenant workspace.',
      industry: tenantData.industry || 'Technology & Innovation'
    };

    setAllTenants(prev => [...prev, newTenant]);
    dbService.putTenant(newTenant).catch(console.warn);
    return newTenant;
  };

  const updateTenant = (tenantId: string, updates: Partial<Tenant>) => {
    setAllTenants(prev => {
      const updatedList = prev.map(t => (t.id === tenantId ? { ...t, ...updates } : t));
      const target = updatedList.find(t => t.id === tenantId);
      if (target) dbService.putTenant(target).catch(console.warn);
      return updatedList;
    });
  };

  const deleteTenant = (tenantId: string) => {
    setAllTenants(prev => prev.filter(t => t.id !== tenantId));
    dbService.deleteTenant(tenantId).catch(console.warn);
    if (currentTenantId === tenantId) {
      const remaining = allTenants.filter(t => t.id !== tenantId);
      if (remaining.length > 0) {
        setCurrentTenantId(remaining[0].id);
      }
    }
  };

  // Project CRUD
  const createProject = (projectData: Omit<Project, 'id' | 'tenantId'>): Project => {
    const newProject: Project = {
      ...projectData,
      id: generateId('proj'),
      tenantId: currentTenant.id,
    };
    setAllProjects(prev => [newProject, ...prev]);
    dbService.putProject(newProject).catch(console.warn);
    backendApi.createProject(currentTenant.id, newProject).catch(() => {});
    logActivity('created new project', 'PROJECT', newProject.name);
    return newProject;
  };

  const updateProject = (projectId: string, updates: Partial<Project>) => {
    setAllProjects(prev => {
      const updatedList = prev.map(p => (p.id === projectId ? { ...p, ...updates } : p));
      const target = updatedList.find(p => p.id === projectId);
      if (target) dbService.putProject(target).catch(console.warn);
      return updatedList;
    });
    const target = allProjects.find(p => p.id === projectId);
    if (target) {
      logActivity('updated project details for', 'PROJECT', target.name);
    }
  };

  const deleteProject = (projectId: string) => {
    const target = allProjects.find(p => p.id === projectId);
    setAllProjects(prev => prev.filter(p => p.id !== projectId));
    setAllTasks(prev => prev.filter(t => t.projectId !== projectId));
    dbService.deleteProject(projectId).catch(console.warn);
    if (target) {
      logActivity('deleted project', 'PROJECT', target.name);
    }
    if (selectedProjectId === projectId) {
      setSelectedProjectId('ALL');
    }
  };

  // Task CRUD
  const createTask = (taskData: Omit<Task, 'id' | 'tenantId' | 'createdAt' | 'updatedAt'>): Task => {
    const newTask: Task = {
      ...taskData,
      id: generateId('task'),
      tenantId: currentTenant.id,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    setAllTasks(prev => [newTask, ...prev]);
    dbService.putTask(newTask).catch(console.warn);
    backendApi.createTask(currentTenant.id, newTask).catch(() => {});
    logActivity('created new task', 'TASK', newTask.title);
    return newTask;
  };

  const updateTask = (taskId: string, updates: Partial<Task>) => {
    setAllTasks(prev => {
      const updatedList = prev.map(t => {
        if (t.id === taskId) {
          const updated = { ...t, ...updates, updatedAt: new Date().toISOString() };
          if (updates.status === 'DONE' && t.status !== 'DONE') {
            triggerConfetti();
          }
          dbService.putTask(updated).catch(console.warn);
          backendApi.updateTask(currentTenant.id, taskId, updates).catch(() => {});
          return updated;
        }
        return t;
      });
      return updatedList;
    });
  };

  const deleteTask = (taskId: string) => {
    const target = allTasks.find(t => t.id === taskId);
    setAllTasks(prev => prev.filter(t => t.id !== taskId));
    dbService.deleteTask(taskId).catch(console.warn);
    if (target) {
      logActivity('deleted task', 'TASK', target.title);
    }
  };

  const moveTaskStatus = (taskId: string, newStatus: TaskStatus) => {
    const task = allTasks.find(t => t.id === taskId);
    if (!task) return;

    if (newStatus === 'DONE' && task.status !== 'DONE') {
      triggerConfetti();
    }

    const updatedTask: Task = {
      ...task,
      status: newStatus,
      updatedAt: new Date().toISOString()
    };

    setAllTasks(prev => prev.map(t => (t.id === taskId ? updatedTask : t)));
    dbService.putTask(updatedTask).catch(console.warn);
    backendApi.updateTask(currentTenant.id, taskId, { status: newStatus }).catch(() => {});
    logActivity(`moved status to ${newStatus} on`, 'TASK', task.title);
  };

  const addCommentToTask = (taskId: string, content: string, user: User) => {
    const newComment = {
      id: generateId('comm'),
      userId: user.id,
      userName: user.name,
      userAvatar: user.avatar,
      content,
      createdAt: new Date().toISOString(),
    };

    setAllTasks(prev =>
      prev.map(t => {
        if (t.id === taskId) {
          const updated = { ...t, comments: [...t.comments, newComment], updatedAt: new Date().toISOString() };
          dbService.putTask(updated).catch(console.warn);
          return updated;
        }
        return t;
      })
    );
  };

  const toggleSubtask = (taskId: string, subtaskId: string) => {
    setAllTasks(prev =>
      prev.map(t => {
        if (t.id === taskId) {
          const updatedSubtasks = t.subtasks.map(s => (s.id === subtaskId ? { ...s, completed: !s.completed } : s));
          const updated = { ...t, subtasks: updatedSubtasks, updatedAt: new Date().toISOString() };
          dbService.putTask(updated).catch(console.warn);
          return updated;
        }
        return t;
      })
    );
  };

  const addSubtask = (taskId: string, title: string) => {
    setAllTasks(prev =>
      prev.map(t => {
        if (t.id === taskId) {
          const newSub = { id: generateId('sub'), title, completed: false };
          const updated = { ...t, subtasks: [...t.subtasks, newSub], updatedAt: new Date().toISOString() };
          dbService.putTask(updated).catch(console.warn);
          return updated;
        }
        return t;
      })
    );
  };

  // Sprint CRUD
  const createSprint = (sprintData: Omit<Sprint, 'id' | 'tenantId'>): Sprint => {
    const newSprint: Sprint = {
      ...sprintData,
      id: generateId('sprint'),
      tenantId: currentTenant.id,
    };
    setAllSprints(prev => [...prev, newSprint]);
    dbService.putSprint(newSprint).catch(console.warn);
    return newSprint;
  };

  const updateSprint = (sprintId: string, updates: Partial<Sprint>) => {
    setAllSprints(prev => {
      const updatedList = prev.map(s => (s.id === sprintId ? { ...s, ...updates } : s));
      const target = updatedList.find(s => s.id === sprintId);
      if (target) dbService.putSprint(target).catch(console.warn);
      return updatedList;
    });
  };

  // Document CRUD
  const uploadDocument = (docData: Omit<DocumentItem, 'id' | 'tenantId' | 'updatedAt'>): DocumentItem => {
    const newDoc: DocumentItem = {
      ...docData,
      id: generateId('doc'),
      tenantId: currentTenant.id,
      updatedAt: new Date().toISOString(),
    };
    setAllDocuments(prev => [newDoc, ...prev]);
    dbService.putDocument(newDoc).catch(console.warn);
    logActivity('uploaded document', 'DOCUMENT', newDoc.name);
    return newDoc;
  };

  const deleteDocument = (docId: string) => {
    const target = allDocuments.find(d => d.id === docId);
    setAllDocuments(prev => prev.filter(d => d.id !== docId));
    dbService.deleteDocument(docId).catch(console.warn);
    if (target) {
      logActivity('deleted document', 'DOCUMENT', target.name);
    }
  };

  // Member CRUD
  const inviteMember = (memberData: Omit<User, 'id' | 'tenantId' | 'joinedAt'>): User => {
    const newMember: User = {
      ...memberData,
      id: generateId('user'),
      tenantId: currentTenant.id,
      joinedAt: new Date().toISOString(),
    };
    setAllUsersList(prev => [...prev, newMember]);
    dbService.putUser(newMember).catch(console.warn);
    logActivity('invited team member', 'MEMBER', newMember.name, `Role: ${newMember.role}`);
    return newMember;
  };

  const updateMemberRole = (userId: string, newRole: User['role']) => {
    setAllUsersList(prev => {
      const updatedList = prev.map(u => (u.id === userId ? { ...u, role: newRole } : u));
      const target = updatedList.find(u => u.id === userId);
      if (target) dbService.putUser(target).catch(console.warn);
      return updatedList;
    });
  };

  const removeMember = (userId: string) => {
    setAllUsersList(prev => prev.filter(u => u.id !== userId));
    dbService.deleteUser(userId).catch(console.warn);
  };

  // Notifications
  const markNotificationRead = (notifId: string) => {
    setAllNotifications(prev => {
      const updatedList = prev.map(n => (n.id === notifId ? { ...n, read: true } : n));
      const target = updatedList.find(n => n.id === notifId);
      if (target) dbService.putNotification(target).catch(console.warn);
      return updatedList;
    });
  };

  const clearAllNotifications = () => {
    setAllNotifications(prev => prev.filter(n => n.tenantId !== currentTenant.id));
    dbService.clearNotificationsByTenant(currentTenant.id).catch(console.warn);
  };

  // Reset to factory seed data
  const resetToDemoData = () => {
    localStorage.clear();
    dbService.resetToDefaults().catch(console.warn);
    setAllTenants(SEED_TENANTS);
    setCurrentTenantId('tenant-main');
    setAllProjects(SEED_PROJECTS);

    setAllTasks(SEED_TASKS);
    setAllSprints(SEED_SPRINTS);
    setAllDocuments(SEED_DOCUMENTS);
    setAllActivities(SEED_ACTIVITIES);
    setAllNotifications(SEED_NOTIFICATIONS);
    setAllUsersList(SEED_USERS);
    setSelectedProjectId('ALL');
    refreshDbStats();
  };

  const exportSQLBackup = async (): Promise<string> => {
    return dbService.generateSQLDump();
  };

  return (
    <TenantContext.Provider
      value={{
        currentTenant,
        allTenants,
        switchTenant,
        createTenant,
        updateTenant,
        deleteTenant,
        projects,
        tasks,
        sprints,
        documents,
        activities,
        notifications,
        teamMembers,
        createProject,
        updateProject,
        deleteProject,
        createTask,
        updateTask,
        deleteTask,
        moveTaskStatus,
        addCommentToTask,
        toggleSubtask,
        addSubtask,
        createSprint,
        updateSprint,
        uploadDocument,
        deleteDocument,
        inviteMember,
        updateMemberRole,
        removeMember,
        markNotificationRead,
        clearAllNotifications,
        resetToDemoData,
        selectedProjectId,
        setSelectedProjectId,
        databaseStatus,
        realtimeStatus,
        databaseEngine: dbStats?.databaseEngine || (githubConfig.enabled ? 'GitHub Repository (Git Cloud Backend)' : 'IndexedDB (Dexie)'),
        dbStats,
        refreshDbStats,
        exportSQLBackup,
        githubConfig,
        updateGitHubConfig,
        syncWithGitHub,
        pullFromGitHub,
      }}
    >
      {children}
    </TenantContext.Provider>
  );
};

export const useTenant = (): TenantContextType => {
  const context = useContext(TenantContext);
  if (!context) {
    throw new Error('useTenant must be used within a TenantProvider');
  }
  return context;
};

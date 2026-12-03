import { localDb } from './dexieDb';
import { supabase, isCloudDbConfigured } from './supabaseClient';
import { githubBackend } from './githubBackend';
import { DatabaseStats } from './schema';
import {
  Tenant,
  User,
  Project,
  Task,
  Sprint,
  DocumentItem,
  ActivityItem,
  NotificationItem
} from '../types';

export * from './schema';
export * from './dexieDb';
export * from './supabaseClient';
export * from './githubBackend';

class DatabaseService {
  private initialized = false;

  async init(): Promise<void> {
    if (this.initialized) return;
    await localDb.ensureSeeded();
    this.initialized = true;
  }

  // ---------------------------------------------------------------------------
  // Telemetry & Diagnostics
  // ---------------------------------------------------------------------------
  async getStats(): Promise<DatabaseStats> {
    await this.init();

    const [
      tenantsCount,
      usersCount,
      projectsCount,
      tasksCount,
      sprintsCount,
      documentsCount,
      activitiesCount,
      notificationsCount
    ] = await Promise.all([
      localDb.tenants.count(),
      localDb.users.count(),
      localDb.projects.count(),
      localDb.tasks.count(),
      localDb.sprints.count(),
      localDb.documents.count(),
      localDb.activities.count(),
      localDb.notifications.count()
    ]);

    let storageEstimateMb = 0;
    if (navigator.storage && navigator.storage.estimate) {
      try {
        const estimate = await navigator.storage.estimate();
        storageEstimateMb = Number(((estimate.usage || 0) / (1024 * 1024)).toFixed(2));
      } catch {
        storageEstimateMb = 1.25;
      }
    }

    return {
      tenantsCount,
      usersCount,
      projectsCount,
      tasksCount,
      sprintsCount,
      documentsCount,
      activitiesCount,
      notificationsCount,
      databaseEngine: githubBackend.isConfigured()
        ? 'GitHub Repository (Git Cloud Backend)'
        : isCloudDbConfigured
        ? 'Cloud PostgreSQL (Supabase)'
        : 'IndexedDB (Dexie)',
      status: 'connected',
      lastSyncTime: new Date().toISOString(),
      storageEstimateMb: Math.max(storageEstimateMb, 0.8)
    };
  }

  // ---------------------------------------------------------------------------
  // Tenants
  // ---------------------------------------------------------------------------
  async getAllTenants(): Promise<Tenant[]> {
    await this.init();
    return localDb.tenants.toArray();
  }

  async putTenant(tenant: Tenant): Promise<void> {
    await this.init();
    await localDb.tenants.put(tenant);
  }

  async deleteTenant(tenantId: string): Promise<void> {
    await this.init();
    await localDb.transaction(
      'rw',
      [
        localDb.tenants,
        localDb.users,
        localDb.projects,
        localDb.tasks,
        localDb.sprints,
        localDb.documents,
        localDb.activities,
        localDb.notifications
      ],
      async () => {
        await localDb.tenants.delete(tenantId);
        await localDb.users.where('tenantId').equals(tenantId).delete();
        await localDb.projects.where('tenantId').equals(tenantId).delete();
        await localDb.tasks.where('tenantId').equals(tenantId).delete();
        await localDb.sprints.where('tenantId').equals(tenantId).delete();
        await localDb.documents.where('tenantId').equals(tenantId).delete();
        await localDb.activities.where('tenantId').equals(tenantId).delete();
        await localDb.notifications.where('tenantId').equals(tenantId).delete();
      }
    );
  }

  // ---------------------------------------------------------------------------
  // Users
  // ---------------------------------------------------------------------------
  async getAllUsers(): Promise<User[]> {
    await this.init();
    return localDb.users.toArray();
  }

  async getUsersByTenant(tenantId: string): Promise<User[]> {
    await this.init();
    return localDb.users.where('tenantId').equals(tenantId).toArray();
  }

  async putUser(user: User): Promise<void> {
    await this.init();
    await localDb.users.put(user);
  }

  async deleteUser(userId: string): Promise<void> {
    await this.init();
    await localDb.users.delete(userId);
  }

  // ---------------------------------------------------------------------------
  // Projects
  // ---------------------------------------------------------------------------
  async getProjectsByTenant(tenantId: string): Promise<Project[]> {
    await this.init();
    return localDb.projects.where('tenantId').equals(tenantId).toArray();
  }

  async getAllProjects(): Promise<Project[]> {
    await this.init();
    return localDb.projects.toArray();
  }

  async putProject(project: Project): Promise<void> {
    await this.init();
    await localDb.projects.put(project);
  }

  async deleteProject(projectId: string): Promise<void> {
    await this.init();
    await localDb.transaction('rw', [localDb.projects, localDb.tasks, localDb.sprints], async () => {
      await localDb.projects.delete(projectId);
      await localDb.tasks.where('projectId').equals(projectId).delete();
      await localDb.sprints.where('projectId').equals(projectId).delete();
    });
  }

  // ---------------------------------------------------------------------------
  // Tasks
  // ---------------------------------------------------------------------------
  async getTasksByTenant(tenantId: string): Promise<Task[]> {
    await this.init();
    return localDb.tasks.where('tenantId').equals(tenantId).toArray();
  }

  async getAllTasks(): Promise<Task[]> {
    await this.init();
    return localDb.tasks.toArray();
  }

  async putTask(task: Task): Promise<void> {
    await this.init();
    await localDb.tasks.put(task);
  }

  async deleteTask(taskId: string): Promise<void> {
    await this.init();
    await localDb.tasks.delete(taskId);
  }

  // ---------------------------------------------------------------------------
  // Sprints
  // ---------------------------------------------------------------------------
  async getSprintsByTenant(tenantId: string): Promise<Sprint[]> {
    await this.init();
    return localDb.sprints.where('tenantId').equals(tenantId).toArray();
  }

  async putSprint(sprint: Sprint): Promise<void> {
    await this.init();
    await localDb.sprints.put(sprint);
  }

  // ---------------------------------------------------------------------------
  // Documents
  // ---------------------------------------------------------------------------
  async getDocumentsByTenant(tenantId: string): Promise<DocumentItem[]> {
    await this.init();
    return localDb.documents.where('tenantId').equals(tenantId).toArray();
  }

  async putDocument(doc: DocumentItem): Promise<void> {
    await this.init();
    await localDb.documents.put(doc);
  }

  async deleteDocument(docId: string): Promise<void> {
    await this.init();
    await localDb.documents.delete(docId);
  }

  // ---------------------------------------------------------------------------
  // Activities
  // ---------------------------------------------------------------------------
  async getActivitiesByTenant(tenantId: string): Promise<ActivityItem[]> {
    await this.init();
    const list = await localDb.activities.where('tenantId').equals(tenantId).toArray();
    return list.sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());
  }

  async putActivity(act: ActivityItem): Promise<void> {
    await this.init();
    await localDb.activities.put(act);
  }

  // ---------------------------------------------------------------------------
  // Notifications
  // ---------------------------------------------------------------------------
  async getNotificationsByTenant(tenantId: string): Promise<NotificationItem[]> {
    await this.init();
    return localDb.notifications.where('tenantId').equals(tenantId).toArray();
  }

  async putNotification(notif: NotificationItem): Promise<void> {
    await this.init();
    await localDb.notifications.put(notif);
  }

  async clearNotificationsByTenant(tenantId: string): Promise<void> {
    await this.init();
    await localDb.notifications.where('tenantId').equals(tenantId).delete();
  }

  // ---------------------------------------------------------------------------
  // Database Reset
  // ---------------------------------------------------------------------------
  async resetToDefaults(): Promise<void> {
    await localDb.resetToFactoryDefaults();
  }

  // ---------------------------------------------------------------------------
  // SQL Dump Generator
  // ---------------------------------------------------------------------------
  async generateSQLDump(): Promise<string> {
    await this.init();
    const tenants = await localDb.tenants.toArray();
    const users = await localDb.users.toArray();
    const projects = await localDb.projects.toArray();
    const tasks = await localDb.tasks.toArray();
    const sprints = await localDb.sprints.toArray();

    let sql = `-- =============================================================\n`;
    sql += `-- OMNITENANT SAAS PM PLATFORM - DATABASE SQL BACKUP DUMP\n`;
    sql += `-- Generated on: ${new Date().toISOString()}\n`;
    sql += `-- Database Engine: IndexedDB (Dexie.js) / PostgreSQL Compatible\n`;
    sql += `-- =============================================================\n\n`;

    // Tenants
    sql += `-- 1. TENANTS (${tenants.length} records)\n`;
    for (const t of tenants) {
      sql += `INSERT INTO tenants (id, name, slug, domain, tier, industry, description, primary_color, status) VALUES ('${t.id}', '${t.name.replace(/'/g, "''")}', '${t.slug}', '${t.domain}', '${t.tier}', '${t.industry}', '${(t.description || '').replace(/'/g, "''")}', '${t.primaryColor}', '${t.status}') ON CONFLICT (id) DO NOTHING;\n`;
    }
    sql += `\n`;

    // Users
    sql += `-- 2. USERS (${users.length} records)\n`;
    for (const u of users) {
      sql += `INSERT INTO users (id, tenant_id, name, email, role, status, designation, department) VALUES ('${u.id}', '${u.tenantId || ''}', '${u.name.replace(/'/g, "''")}', '${u.email}', '${u.role}', '${u.status}', '${u.designation || ''}', '${u.department || ''}') ON CONFLICT (id) DO NOTHING;\n`;
    }
    sql += `\n`;

    // Projects
    sql += `-- 3. PROJECTS (${projects.length} records)\n`;
    for (const p of projects) {
      sql += `INSERT INTO projects (id, tenant_id, name, key, description, status, progress, start_date, due_date, budget, category, priority) VALUES ('${p.id}', '${p.tenantId}', '${p.name.replace(/'/g, "''")}', '${p.key}', '${(p.description || '').replace(/'/g, "''")}', '${p.status}', ${p.progress}, '${p.startDate}', '${p.dueDate}', ${p.budget}, '${p.category}', '${p.priority}') ON CONFLICT (id) DO NOTHING;\n`;
    }
    sql += `\n`;

    // Tasks
    sql += `-- 4. TASKS (${tasks.length} records)\n`;
    for (const task of tasks) {
      sql += `INSERT INTO tasks (id, tenant_id, project_id, title, status, priority, due_date, estimated_hours, logged_hours) VALUES ('${task.id}', '${task.tenantId}', '${task.projectId}', '${task.title.replace(/'/g, "''")}', '${task.status}', '${task.priority}', '${task.dueDate}', ${task.estimatedHours}, ${task.loggedHours}) ON CONFLICT (id) DO NOTHING;\n`;
    }

    return sql;
  }
}

export const dbService = new DatabaseService();

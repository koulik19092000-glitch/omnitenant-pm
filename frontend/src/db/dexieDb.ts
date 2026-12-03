import Dexie, { type Table } from 'dexie';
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
import {
  SEED_TENANTS,
  SEED_USERS,
  SEED_PROJECTS,
  SEED_TASKS,
  SEED_SPRINTS,
  SEED_DOCUMENTS,
  SEED_ACTIVITIES,
  SEED_NOTIFICATIONS
} from '../data/seedData';

export class OmniTenantDatabase extends Dexie {
  tenants!: Table<Tenant, string>;
  users!: Table<User, string>;
  projects!: Table<Project, string>;
  tasks!: Table<Task, string>;
  sprints!: Table<Sprint, string>;
  documents!: Table<DocumentItem, string>;
  activities!: Table<ActivityItem, string>;
  notifications!: Table<NotificationItem, string>;

  constructor() {
    super('OmniTenantPM_DB_v3');


    // Define schema & indexes
    this.version(1).stores({
      tenants: 'id, slug, domain, tier, status',
      users: 'id, tenantId, email, role, status',
      projects: 'id, tenantId, status, priority, managerId, category, [tenantId+status]',
      tasks: 'id, tenantId, projectId, sprintId, status, priority, assigneeId, dueDate, [tenantId+status], [tenantId+projectId], [tenantId+assigneeId]',
      sprints: 'id, tenantId, projectId, status',
      documents: 'id, tenantId, projectId, category, uploadedAt',
      activities: 'id, tenantId, timestamp, [tenantId+timestamp]',
      notifications: 'id, tenantId, userId, read, timestamp'
    });
  }

  /**
   * Initializes database with seed data if tables are empty.
   */
  async ensureSeeded(): Promise<void> {
    try {
      const count = await this.tenants.count();
      if (count === 0) {
        await this.transaction(
          'rw',
          [
            this.tenants,
            this.users,
            this.projects,
            this.tasks,
            this.sprints,
            this.documents,
            this.activities,
            this.notifications
          ],
          async () => {
            await this.tenants.bulkAdd(SEED_TENANTS);
            await this.users.bulkAdd(SEED_USERS);
            await this.projects.bulkAdd(SEED_PROJECTS);
            await this.tasks.bulkAdd(SEED_TASKS);
            await this.sprints.bulkAdd(SEED_SPRINTS);
            await this.documents.bulkAdd(SEED_DOCUMENTS);
            await this.activities.bulkAdd(SEED_ACTIVITIES);
            await this.notifications.bulkAdd(SEED_NOTIFICATIONS);
          }
        );
      }
    } catch (err) {
      console.warn('Database seed check error:', err);
    }
  }

  /**
   * Clears and resets all tables to factory default demo seed data.
   */
  async resetToFactoryDefaults(): Promise<void> {
    await this.transaction(
      'rw',
      [
        this.tenants,
        this.users,
        this.projects,
        this.tasks,
        this.sprints,
        this.documents,
        this.activities,
        this.notifications
      ],
      async () => {
        await this.tenants.clear();
        await this.users.clear();
        await this.projects.clear();
        await this.tasks.clear();
        await this.sprints.clear();
        await this.documents.clear();
        await this.activities.clear();
        await this.notifications.clear();

        await this.tenants.bulkAdd(SEED_TENANTS);
        await this.users.bulkAdd(SEED_USERS);
        await this.projects.bulkAdd(SEED_PROJECTS);
        await this.tasks.bulkAdd(SEED_TASKS);
        await this.sprints.bulkAdd(SEED_SPRINTS);
        await this.documents.bulkAdd(SEED_DOCUMENTS);
        await this.activities.bulkAdd(SEED_ACTIVITIES);
        await this.notifications.bulkAdd(SEED_NOTIFICATIONS);
      }
    );
  }
}

export const localDb = new OmniTenantDatabase();

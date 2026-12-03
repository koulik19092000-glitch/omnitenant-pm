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

export interface DatabaseStats {
  tenantsCount: number;
  usersCount: number;
  projectsCount: number;
  tasksCount: number;
  sprintsCount: number;
  documentsCount: number;
  activitiesCount: number;
  notificationsCount: number;
  databaseEngine: 'IndexedDB (Dexie)' | 'Cloud PostgreSQL (Supabase)' | 'GitHub Repository (Git Cloud Backend)';
  status: 'connected' | 'syncing' | 'offline' | 'error';
  lastSyncTime: string;
  storageEstimateMb: number;
}

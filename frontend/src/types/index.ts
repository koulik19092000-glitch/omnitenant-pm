export type Role = 'SUPER_ADMIN' | 'ORG_ADMIN' | 'PROJECT_MANAGER' | 'MEMBER' | 'VIEWER';

export type TenantTier = 'FREE' | 'PRO' | 'ENTERPRISE';

export type TenantStatus = 'ACTIVE' | 'SUSPENDED';

export interface Tenant {
  id: string;
  name: string;
  slug: string;
  logoUrl: string;
  tier: TenantTier;
  storageUsedMb: number;
  storageLimitMb: number;
  maxMembers: number;
  status: TenantStatus;
  domain: string;
  createdAt: string;
  primaryColor: string;
  description: string;
  industry: string;
}

export interface User {
  id: string;
  name: string;
  email: string;
  avatar: string;
  role: Role;
  tenantId: string;
  status: 'ACTIVE' | 'OFFLINE' | 'BUSY';
  designation: string;
  department: string;
  joinedAt: string;
}

export type ProjectStatus = 'PLANNING' | 'ACTIVE' | 'ON_HOLD' | 'COMPLETED';
export type Priority = 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL' | 'URGENT';

export interface Project {
  id: string;
  tenantId: string;
  name: string;
  key: string;
  description: string;
  status: ProjectStatus;
  progress: number;
  startDate: string;
  dueDate: string;
  managerId: string;
  budget: number;
  spent: number;
  teamMemberIds: string[];
  category: string;
  priority: Priority;
  color: string;
}

export type TaskStatus = 'BACKLOG' | 'TODO' | 'IN_PROGRESS' | 'IN_REVIEW' | 'DONE';

export interface Subtask {
  id: string;
  title: string;
  completed: boolean;
}

export interface Attachment {
  id: string;
  name: string;
  size: string;
  type: string;
  url: string;
  uploadDate: string;
}

export interface TaskComment {
  id: string;
  userId: string;
  userName: string;
  userAvatar: string;
  content: string;
  createdAt: string;
}

export interface Task {
  id: string;
  projectId: string;
  tenantId: string;
  title: string;
  description: string;
  status: TaskStatus;
  priority: Priority;
  assigneeId: string;
  reporterId: string;
  sprintId?: string;
  dueDate: string;
  estimatedHours: number;
  loggedHours: number;
  tags: string[];
  subtasks: Subtask[];
  attachments: Attachment[];
  comments: TaskComment[];
  createdAt: string;
  updatedAt: string;
}

export interface Sprint {
  id: string;
  projectId: string;
  tenantId: string;
  name: string;
  goal: string;
  startDate: string;
  endDate: string;
  status: 'PLANNED' | 'ACTIVE' | 'COMPLETED';
  velocity: number;
}

export interface DocumentItem {
  id: string;
  tenantId: string;
  projectId?: string;
  name: string;
  category: 'SPEC' | 'DESIGN' | 'REPORT' | 'CONTRACT' | 'WIKI';
  size: string;
  updatedBy: string;
  updatedAt: string;
  content?: string;
  tags: string[];
  downloadUrl?: string;
}

export interface ActivityItem {
  id: string;
  tenantId: string;
  userId: string;
  userName: string;
  userAvatar: string;
  action: string;
  targetType: 'PROJECT' | 'TASK' | 'DOCUMENT' | 'MEMBER' | 'TENANT';
  targetName: string;
  timestamp: string;
  details?: string;
}

export interface NotificationItem {
  id: string;
  tenantId: string;
  userId: string;
  title: string;
  message: string;
  read: boolean;
  timestamp: string;
  type: 'TASK' | 'SYSTEM' | 'MENTION' | 'DEADLINE';
}

export type ViewType = 
  | 'dashboard'
  | 'kanban'
  | 'projects'
  | 'timeline'
  | 'financials'
  | 'documents'
  | 'team'
  | 'analytics'
  | 'settings'
  | 'superadmin'
  | 'landing';

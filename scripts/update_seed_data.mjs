import fs from 'fs';

const db = JSON.parse(fs.readFileSync('backend/data/recovered_user_db.json', 'utf8'));

const fileContent = `import { Tenant, User, Project, Task, Sprint, DocumentItem, ActivityItem, NotificationItem } from '../types';

export const SEED_TENANTS: Tenant[] = ${JSON.stringify(db.tenants || [], null, 2)};

export const SEED_USERS: User[] = ${JSON.stringify(db.users || [], null, 2)};

export const SEED_PROJECTS: Project[] = ${JSON.stringify(db.projects || [], null, 2)};

export const SEED_TASKS: Task[] = ${JSON.stringify(db.tasks || [], null, 2)};

export const SEED_SPRINTS: Sprint[] = ${JSON.stringify(db.sprints || [], null, 2)};

export const SEED_DOCUMENTS: DocumentItem[] = ${JSON.stringify(db.documents || [], null, 2)};

export const SEED_ACTIVITIES: ActivityItem[] = ${JSON.stringify(db.activities || [], null, 2)};

export const SEED_NOTIFICATIONS: NotificationItem[] = ${JSON.stringify(db.notifications || [], null, 2)};
`;

fs.writeFileSync('frontend/src/data/seedData.ts', fileContent, 'utf8');
console.log('Successfully updated frontend/src/data/seedData.ts with user data!');

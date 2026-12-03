import { postgresService } from './postgresPool.js';

export const POSTGRES_RLS_SCHEMA_DDL = `
-- =========================================================================
-- Multi-Tenant SaaS Project Management Platform (PS-73-076)
-- PostgreSQL Row-Level Security (RLS) DDL & Multi-Tenant Engine
-- Enforced via session configuration variable: app.current_tenant_id
-- =========================================================================

CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- 1. Tenants Table
CREATE TABLE IF NOT EXISTS tenants (
  id VARCHAR(64) PRIMARY KEY,
  name VARCHAR(255) NOT NULL,
  slug VARCHAR(100) UNIQUE NOT NULL,
  tier VARCHAR(50) DEFAULT 'ENTERPRISE',
  status VARCHAR(50) DEFAULT 'ACTIVE',
  storage_used_mb INTEGER DEFAULT 0,
  storage_limit_mb INTEGER DEFAULT 50000,
  domain VARCHAR(255),
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 2. Users Table with Authentication & Verification
CREATE TABLE IF NOT EXISTS users (
  id VARCHAR(64) PRIMARY KEY,
  tenant_id VARCHAR(64) NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
  name VARCHAR(255) NOT NULL,
  email VARCHAR(255) UNIQUE NOT NULL,
  password_hash VARCHAR(255) NOT NULL,
  role VARCHAR(50) DEFAULT 'MEMBER',
  avatar VARCHAR(500),
  status VARCHAR(50) DEFAULT 'ACTIVE',
  email_verified BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 3. Refresh Tokens Table (Rotation & Invalidation)
CREATE TABLE IF NOT EXISTS refresh_tokens (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  token VARCHAR(500) UNIQUE NOT NULL,
  user_id VARCHAR(64) NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  tenant_id VARCHAR(64) NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
  revoked BOOLEAN DEFAULT FALSE,
  expires_at TIMESTAMPTZ NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 4. Projects Table with Mandatory Row-Level Security (RLS)
CREATE TABLE IF NOT EXISTS projects (
  id VARCHAR(64) PRIMARY KEY,
  tenant_id VARCHAR(64) NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
  name VARCHAR(255) NOT NULL,
  key VARCHAR(20) NOT NULL,
  description TEXT,
  budget NUMERIC(12,2) DEFAULT 0,
  spent NUMERIC(12,2) DEFAULT 0,
  progress INTEGER DEFAULT 0,
  status VARCHAR(50) DEFAULT 'ACTIVE',
  priority VARCHAR(50) DEFAULT 'MEDIUM',
  color VARCHAR(50) DEFAULT '#4f46e5',
  category VARCHAR(100) DEFAULT 'General',
  manager_id VARCHAR(64),
  start_date DATE DEFAULT CURRENT_DATE,
  due_date DATE,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 5. Tasks Table with Mandatory Row-Level Security (RLS)
CREATE TABLE IF NOT EXISTS tasks (
  id VARCHAR(64) PRIMARY KEY,
  tenant_id VARCHAR(64) NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
  project_id VARCHAR(64) NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
  sprint_id VARCHAR(64),
  title VARCHAR(255) NOT NULL,
  description TEXT,
  status VARCHAR(50) DEFAULT 'BACKLOG',
  priority VARCHAR(50) DEFAULT 'MEDIUM',
  assignee_id VARCHAR(64),
  reporter_id VARCHAR(64),
  estimated_hours NUMERIC(6,1) DEFAULT 4,
  logged_hours NUMERIC(6,1) DEFAULT 0,
  due_date DATE,
  tags JSONB DEFAULT '[]'::jsonb,
  subtasks JSONB DEFAULT '[]'::jsonb,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 6. Sprints Table with Mandatory Row-Level Security (RLS)
CREATE TABLE IF NOT EXISTS sprints (
  id VARCHAR(64) PRIMARY KEY,
  tenant_id VARCHAR(64) NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
  name VARCHAR(255) NOT NULL,
  goal TEXT,
  status VARCHAR(50) DEFAULT 'PLANNING',
  start_date DATE,
  end_date DATE,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- =========================================================================
-- ROW LEVEL SECURITY (RLS) ACTIVATION & POLICIES
-- Strict Isolation: Queries only return records matching app.current_tenant_id
-- =========================================================================

ALTER TABLE projects ENABLE ROW LEVEL SECURITY;
ALTER TABLE tasks ENABLE ROW LEVEL SECURITY;
ALTER TABLE sprints ENABLE ROW LEVEL SECURITY;

DO $$ BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE policyname = 'tenant_isolation_projects') THEN
    CREATE POLICY tenant_isolation_projects ON projects
      FOR ALL
      USING (tenant_id = current_setting('app.current_tenant_id', true));
  END IF;

  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE policyname = 'tenant_isolation_tasks') THEN
    CREATE POLICY tenant_isolation_tasks ON tasks
      FOR ALL
      USING (tenant_id = current_setting('app.current_tenant_id', true));
  END IF;

  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE policyname = 'tenant_isolation_sprints') THEN
    CREATE POLICY tenant_isolation_sprints ON sprints
      FOR ALL
      USING (tenant_id = current_setting('app.current_tenant_id', true));
  END IF;
END $$;

-- Compound Indexes for sub-millisecond multi-tenant queries
CREATE INDEX IF NOT EXISTS idx_projects_tenant ON projects(tenant_id, status);
CREATE INDEX IF NOT EXISTS idx_tasks_tenant_proj ON tasks(tenant_id, project_id, status);
CREATE INDEX IF NOT EXISTS idx_tasks_tenant_assignee ON tasks(tenant_id, assignee_id);
`;

export async function runPostgresMigration() {
  console.log('[PostgreSQL Migration] Checking connection...');
  const status = await postgresService.checkConnection();
  if (!status.connected) {
    console.log('[PostgreSQL Migration] PostgreSQL not reachable. Hybrid storage active.');
    return { success: false, reason: status.error };
  }

  console.log(`[PostgreSQL Migration] Connected to ${status.database}. Applying Row-Level Security DDL...`);
  await postgresService.query(POSTGRES_RLS_SCHEMA_DDL);
  console.log('[PostgreSQL Migration] Row-Level Security schema and tenant policies applied successfully.');
  return { success: true, database: status.database };
}

// Allow CLI execution: `node src/db/migratePostgres.js`
if (process.argv[1]?.endsWith('migratePostgres.js')) {
  runPostgresMigration()
    .then((res) => {
      console.log('Migration Result:', res);
      process.exit(res.success ? 0 : 1);
    })
    .catch((err) => {
      console.error('Migration Failed:', err);
      process.exit(1);
    });
}

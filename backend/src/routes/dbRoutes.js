import { Router } from 'express';
import { db } from '../db/storage.js';
import { requireRole } from '../middleware/authMiddleware.js';

export const dbRouter = Router();

// GET /api/db/export — 1-click JSON database dump
dbRouter.get('/export', requireRole('ORG_ADMIN'), (req, res) => {
  const data = db.dump();
  res.setHeader('Content-Type', 'application/json');
  res.setHeader('Content-Disposition', `attachment; filename=omnicloud_saas_backup_${Date.now()}.json`);
  res.json({
    success: true,
    timestamp: new Date().toISOString(),
    tenantContext: req.tenantId,
    database: data
  });
});

// GET /api/db/schema — PostgreSQL Row-Level Security DDL schema
dbRouter.get('/schema', (req, res) => {
  const schemaSQL = `
-- =========================================================================
-- Multi-Tenant SaaS Project Management Platform (PS-73-076)
-- PostgreSQL Row-Level Security (RLS) DDL Specification
-- Enforced via session configuration variable: app.current_tenant_id
-- =========================================================================

CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Tenants Table
CREATE TABLE IF NOT EXISTS tenants (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name VARCHAR(255) NOT NULL,
  slug VARCHAR(100) UNIQUE NOT NULL,
  tier VARCHAR(50) DEFAULT 'ENTERPRISE',
  status VARCHAR(50) DEFAULT 'ACTIVE',
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Projects Table with Mandatory RLS
CREATE TABLE IF NOT EXISTS projects (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  tenant_id UUID NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
  name VARCHAR(255) NOT NULL,
  key VARCHAR(20) NOT NULL,
  description TEXT,
  status VARCHAR(50) DEFAULT 'ACTIVE',
  progress INTEGER DEFAULT 0,
  budget NUMERIC(12,2) DEFAULT 0,
  spent NUMERIC(12,2) DEFAULT 0,
  start_date DATE,
  due_date DATE,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE projects ENABLE ROW LEVEL SECURITY;

CREATE POLICY tenant_isolation_projects ON projects
  AS RESTRICTIVE
  USING (tenant_id = NULLIF(current_setting('app.current_tenant_id', true), '')::UUID)
  WITH CHECK (tenant_id = NULLIF(current_setting('app.current_tenant_id', true), '')::UUID);

-- Tasks Table with Mandatory RLS
CREATE TABLE IF NOT EXISTS tasks (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  tenant_id UUID NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
  project_id UUID NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
  title VARCHAR(255) NOT NULL,
  description TEXT,
  status VARCHAR(50) DEFAULT 'TODO',
  priority VARCHAR(50) DEFAULT 'MEDIUM',
  assignee_id VARCHAR(100),
  due_date DATE,
  estimated_hours NUMERIC(6,2) DEFAULT 0,
  logged_hours NUMERIC(6,2) DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE tasks ENABLE ROW LEVEL SECURITY;

CREATE POLICY tenant_isolation_tasks ON tasks
  AS RESTRICTIVE
  USING (tenant_id = NULLIF(current_setting('app.current_tenant_id', true), '')::UUID)
  WITH CHECK (tenant_id = NULLIF(current_setting('app.current_tenant_id', true), '')::UUID);
  `;

  res.setHeader('Content-Type', 'text/plain');
  res.send(schemaSQL.trim());
});

// POST /api/db/seed — Reset to initial seed data
dbRouter.post('/seed', requireRole('SUPER_ADMIN'), (req, res) => {
  db.resetToSeed();
  res.json({ success: true, message: 'Database reset to initial sample dataset.' });
});

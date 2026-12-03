import { Router } from 'express';
import { db } from '../db/storage.js';
import { requireRole } from '../middleware/authMiddleware.js';
import { broadcastToTenant } from '../realtime/socketServer.js';

export const projectRouter = Router();

// GET all projects for current tenant
projectRouter.get('/', (req, res) => {
  const projects = db.getProjects(req.tenantId);
  res.json({ success: true, count: projects.length, data: projects });
});

// GET single project
projectRouter.get('/:id', (req, res) => {
  const project = db.getProjectById(req.tenantId, req.params.id);
  if (!project) {
    return res.status(404).json({ success: false, error: 'Project not found' });
  }
  res.json({ success: true, data: project });
});

// POST create project (PM or higher)
projectRouter.post('/', requireRole('PROJECT_MANAGER'), (req, res) => {
  const { name, key, description, budget, dueDate, priority, color, category } = req.body;
  if (!name || !key) {
    return res.status(400).json({ success: false, error: 'Project name and key are required' });
  }

  const project = db.createProject(req.tenantId, {
    name,
    key: key.toUpperCase(),
    description: description || '',
    budget: Number(budget) || 0,
    dueDate: dueDate || new Date(Date.now() + 30 * 86400000).toISOString().split('T')[0],
    startDate: new Date().toISOString().split('T')[0],
    priority: priority || 'MEDIUM',
    color: color || '#4f46e5',
    category: category || 'General',
    status: 'ACTIVE',
    managerId: req.userId || req.headers['x-user-id'] || 'user-admin'
  });

  // Real-Time Multi-Client Broadcast
  broadcastToTenant(req.tenantId, 'PROJECT_CREATED', project);

  res.status(201).json({ success: true, message: 'Project created successfully', data: project });
});

// PUT update project
projectRouter.put('/:id', requireRole('PROJECT_MANAGER'), (req, res) => {
  const updated = db.updateProject(req.tenantId, req.params.id, req.body);
  if (!updated) {
    return res.status(404).json({ success: false, error: 'Project not found' });
  }

  // Real-Time Multi-Client Broadcast
  broadcastToTenant(req.tenantId, 'PROJECT_UPDATED', updated);

  res.json({ success: true, message: 'Project updated', data: updated });
});

// DELETE project (OrgAdmin or SuperAdmin)
projectRouter.delete('/:id', requireRole('ORG_ADMIN'), (req, res) => {
  const deleted = db.deleteProject(req.tenantId, req.params.id);
  if (!deleted) {
    return res.status(404).json({ success: false, error: 'Project not found' });
  }

  // Real-Time Multi-Client Broadcast
  broadcastToTenant(req.tenantId, 'PROJECT_DELETED', { id: req.params.id });

  res.json({ success: true, message: 'Project deleted successfully' });
});

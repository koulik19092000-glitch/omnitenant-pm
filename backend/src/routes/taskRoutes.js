import { Router } from 'express';
import { db } from '../db/storage.js';
import { requireRole } from '../middleware/authMiddleware.js';
import { broadcastToTenant } from '../realtime/socketServer.js';

export const taskRouter = Router();

// GET all tasks for current tenant (supports filtering by projectId, status, assigneeId)
taskRouter.get('/', (req, res) => {
  const { projectId, status, assigneeId, sprintId } = req.query;
  const tasks = db.getTasks(req.tenantId, { projectId, status, assigneeId, sprintId });
  res.json({ success: true, count: tasks.length, data: tasks });
});

// GET single task
taskRouter.get('/:id', (req, res) => {
  const task = db.getTaskById(req.tenantId, req.params.id);
  if (!task) {
    return res.status(404).json({ success: false, error: 'Task not found' });
  }
  res.json({ success: true, data: task });
});

// POST create task (Member or higher)
taskRouter.post('/', requireRole('MEMBER'), (req, res) => {
  const { title, projectId, description, priority, assigneeId, dueDate, estimatedHours, tags, subtasks } = req.body;
  if (!title || !projectId) {
    return res.status(400).json({ success: false, error: 'Task title and projectId are required' });
  }

  const task = db.createTask(req.tenantId, {
    title,
    projectId,
    description: description || '',
    priority: priority || 'MEDIUM',
    assigneeId: assigneeId || req.userId || 'user-admin',
    reporterId: req.userId || req.headers['x-user-id'] || 'user-admin',
    dueDate: dueDate || new Date(Date.now() + 7 * 86400000).toISOString().split('T')[0],
    estimatedHours: Number(estimatedHours) || 4,
    tags: Array.isArray(tags) ? tags : [],
    subtasks: Array.isArray(subtasks) ? subtasks : []
  });

  // Real-Time Multi-Client Broadcast
  broadcastToTenant(req.tenantId, 'TASK_CREATED', task);

  res.status(201).json({ success: true, message: 'Task created successfully', data: task });
});

// PUT update task (status move, details edit)
taskRouter.put('/:id', requireRole('MEMBER'), (req, res) => {
  const updated = db.updateTask(req.tenantId, req.params.id, req.body);
  if (!updated) {
    return res.status(404).json({ success: false, error: 'Task not found' });
  }

  // Real-Time Multi-Client Broadcast
  broadcastToTenant(req.tenantId, 'TASK_UPDATED', updated);

  res.json({ success: true, message: 'Task updated', data: updated });
});

// POST add subtask to task
taskRouter.post('/:id/subtasks', requireRole('MEMBER'), (req, res) => {
  const task = db.getTaskById(req.tenantId, req.params.id);
  if (!task) {
    return res.status(404).json({ success: false, error: 'Task not found' });
  }

  const { title } = req.body;
  if (!title) {
    return res.status(400).json({ success: false, error: 'Subtask title is required' });
  }

  const newSubtask = {
    id: `sub-${Date.now()}`,
    title,
    completed: false
  };

  const updatedSubtasks = [...(task.subtasks || []), newSubtask];
  const updated = db.updateTask(req.tenantId, req.params.id, { subtasks: updatedSubtasks });

  // Real-Time Multi-Client Broadcast
  broadcastToTenant(req.tenantId, 'TASK_UPDATED', updated);

  res.status(201).json({ success: true, message: 'Subtask added', data: updated });
});

// DELETE task (PM or higher)
taskRouter.delete('/:id', requireRole('PROJECT_MANAGER'), (req, res) => {
  const deleted = db.deleteTask(req.tenantId, req.params.id);
  if (!deleted) {
    return res.status(404).json({ success: false, error: 'Task not found' });
  }

  // Real-Time Multi-Client Broadcast
  broadcastToTenant(req.tenantId, 'TASK_DELETED', { id: req.params.id });

  res.json({ success: true, message: 'Task deleted successfully' });
});

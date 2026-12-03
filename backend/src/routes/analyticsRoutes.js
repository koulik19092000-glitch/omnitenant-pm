import { Router } from 'express';
import { db } from '../db/storage.js';

export const analyticsRouter = Router();

// GET sprint velocity & workload analytics
analyticsRouter.get('/velocity', (req, res) => {
  const projects = db.getProjects(req.tenantId);
  const tasks = db.getTasks(req.tenantId);

  const completed = tasks.filter(t => t.status === 'DONE');
  const totalLoggedHours = tasks.reduce((sum, t) => sum + (t.loggedHours || 0), 0);
  const totalEstimatedHours = tasks.reduce((sum, t) => sum + (t.estimatedHours || 0), 0);

  const velocityBySprint = [
    { sprint: 'Sprint 1', planned: 40, completed: 38 },
    { sprint: 'Sprint 2', planned: 48, completed: 44 },
    { sprint: 'Sprint 3', planned: 52, completed: 50 },
    { sprint: 'Sprint 4 (Active)', planned: 56, completed: 42 }
  ];

  res.json({
    success: true,
    data: {
      totalProjects: projects.length,
      totalTasks: tasks.length,
      completedTasks: completed.length,
      totalLoggedHours,
      totalEstimatedHours,
      velocityBySprint,
      teamWorkload: [
        { member: 'Koulik De Sarkar', assignedTasks: 4, hours: 26 },
        { member: 'Alex Rivera', assignedTasks: 3, hours: 18 },
        { member: 'Sarah Connor', assignedTasks: 2, hours: 12 }
      ]
    }
  });
});

// GET financial metrics
analyticsRouter.get('/financials', (req, res) => {
  const projects = db.getProjects(req.tenantId);

  const totalBudget = projects.reduce((sum, p) => sum + (p.budget || 0), 0);
  const totalSpent = projects.reduce((sum, p) => sum + (p.spent || 0), 0);
  const remaining = totalBudget - totalSpent;
  const burnRatePercent = totalBudget > 0 ? Math.round((totalSpent / totalBudget) * 100) : 0;

  res.json({
    success: true,
    data: {
      totalBudget,
      totalSpent,
      remaining,
      burnRatePercent,
      projects: projects.map(p => ({
        id: p.id,
        name: p.name,
        budget: p.budget,
        spent: p.spent,
        variance: (p.budget || 0) - (p.spent || 0)
      }))
    }
  });
});

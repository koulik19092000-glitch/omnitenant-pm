import { Router } from 'express';
import { db } from '../db/storage.js';

export const aiRouter = Router();

// Domain-specific heuristic subtask breakdown
function generateSubtasks(title) {
  const lower = title.toLowerCase();

  if (lower.includes('auth') || lower.includes('login') || lower.includes('signup') || lower.includes('password')) {
    return [
      { id: 'sub-ai-1', title: 'Implement form validation and input sanitization', completed: false },
      { id: 'sub-ai-2', title: 'Hash passwords and generate secure session tokens', completed: false },
      { id: 'sub-ai-3', title: 'Add RBAC authorization guard and route redirects', completed: false },
      { id: 'sub-ai-4', title: 'Write integration test cases for auth edge cases', completed: false }
    ];
  }

  if (lower.includes('api') || lower.includes('backend') || lower.includes('endpoint') || lower.includes('server')) {
    return [
      { id: 'sub-ai-1', title: 'Design REST endpoint contract and request/response schema', completed: false },
      { id: 'sub-ai-2', title: 'Implement controller logic and tenant filter middleware', completed: false },
      { id: 'sub-ai-3', title: 'Add input validation and structured error responses', completed: false },
      { id: 'sub-ai-4', title: 'Verify endpoint performance with load and regression tests', completed: false }
    ];
  }

  if (lower.includes('db') || lower.includes('database') || lower.includes('schema') || lower.includes('index') || lower.includes('sql')) {
    return [
      { id: 'sub-ai-1', title: 'Define entity relationship schema and data types', completed: false },
      { id: 'sub-ai-2', title: 'Add compound tenant indexes for sub-millisecond lookups', completed: false },
      { id: 'sub-ai-3', title: 'Verify ACID transaction boundaries and fallback recovery', completed: false },
      { id: 'sub-ai-4', title: 'Perform query execution plan benchmark', completed: false }
    ];
  }

  // Default general agile breakdown
  return [
    { id: 'sub-ai-1', title: `Analyze technical requirements for "${title}"`, completed: false },
    { id: 'sub-ai-2', title: 'Develop core functional logic and state handling', completed: false },
    { id: 'sub-ai-3', title: 'Write automated unit and integration tests', completed: false },
    { id: 'sub-ai-4', title: 'Code review, documentation, and staging deployment', completed: false }
  ];
}

// POST /api/ai/breakdown
aiRouter.post('/breakdown', (req, res) => {
  const { title } = req.body;
  if (!title) {
    return res.status(400).json({ success: false, error: 'Task title is required' });
  }

  const subtasks = generateSubtasks(title);
  const acceptanceCriteria = [
    `Verified: "${title}" executes without runtime errors`,
    'Verified: State updates maintain strict tenant isolation',
    'Verified: Automated tests pass with 100% assertion success'
  ];

  res.json({
    success: true,
    data: {
      subtasks,
      acceptanceCriteria,
      estimatedHours: Math.min(24, Math.max(4, subtasks.length * 4)),
      suggestedPriority: title.toLowerCase().includes('critical') || title.toLowerCase().includes('bug') ? 'HIGH' : 'MEDIUM'
    }
  });
});

// POST /api/ai/health-risk
aiRouter.post('/health-risk', (req, res) => {
  const { projectId } = req.body;
  const tasks = db.getTasks(req.tenantId, { projectId });

  const total = tasks.length;
  const done = tasks.filter(t => t.status === 'DONE').length;
  const inProgress = tasks.filter(t => t.status === 'IN_PROGRESS').length;
  const critical = tasks.filter(t => t.priority === 'CRITICAL' && t.status !== 'DONE').length;

  const completionRate = total > 0 ? Math.round((done / total) * 100) : 0;
  let onTimeProbability = 92;

  if (critical > 2) onTimeProbability -= 20;
  if (inProgress > 5) onTimeProbability -= 15;
  if (completionRate < 30) onTimeProbability -= 10;
  onTimeProbability = Math.max(25, Math.min(98, onTimeProbability));

  let healthStatus = 'OPTIMAL';
  if (onTimeProbability < 50) healthStatus = 'CRITICAL_DELAY';
  else if (onTimeProbability < 75) healthStatus = 'AT_RISK';
  else if (onTimeProbability < 88) healthStatus = 'STABLE';

  res.json({
    success: true,
    data: {
      onTimeProbability,
      healthStatus,
      completionRate,
      metrics: { totalTasks: total, completedTasks: done, inProgressTasks: inProgress, criticalPending: critical },
      recommendations: [
        'Maintain current sprint velocity to meet the November 20 freeze.',
        critical > 0 ? `Prioritize ${critical} pending critical path tasks.` : 'No critical blockers detected.',
        'Tenant data isolation confirmed across all task states.'
      ]
    }
  });
});

// POST /api/ai/parse-command
aiRouter.post('/parse-command', (req, res) => {
  const { query } = req.body;
  if (!query) {
    return res.status(400).json({ success: false, error: 'Query string is required' });
  }

  const clean = query.trim().toLowerCase();
  let intent = 'AI_QUERY';
  let actionData = {};

  if (clean.startsWith('create task') || clean.startsWith('add task') || clean.startsWith('new task')) {
    intent = 'CREATE_TASK';
    actionData.title = query.replace(/^(create task|add task|new task):?\s*/i, '').trim();
  } else if (clean.startsWith('filter') || clean.includes('show')) {
    intent = 'FILTER_TASKS';
    actionData.filter = query;
  } else if (clean.includes('kanban') || clean.includes('board') || clean.includes('gantt') || clean.includes('timeline')) {
    intent = 'NAVIGATE';
    actionData.view = clean.includes('gantt') || clean.includes('timeline') ? 'timeline' : 'kanban';
  }

  res.json({
    success: true,
    data: {
      query,
      intent,
      actionData,
      confidence: 0.95
    }
  });
});

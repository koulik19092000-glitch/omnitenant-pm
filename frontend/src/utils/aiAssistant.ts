import { Task, Project, Sprint, User, Priority, TaskStatus } from '../types';

export interface AITaskBreakdown {
  enhancedDescription: string;
  acceptanceCriteria: string[];
  subtasks: { title: string; estimatedHours: number }[];
  suggestedPriority: Priority;
  suggestedHours: number;
  suggestedTags: string[];
  testCases: string[];
}

export interface AIRiskAnalysis {
  onTimeProbability: number; // 0 - 100
  healthStatus: 'OPTIMAL' | 'STABLE' | 'AT_RISK' | 'CRITICAL_DELAY';
  statusLabel: string;
  statusColor: string;
  riskScore: number; // 0 - 100 (higher = riskier)
  keyRiskFactors: {
    category: 'TIMELINE' | 'WORKLOAD' | 'BUDGET' | 'SCOPE';
    severity: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
    message: string;
  }[];
  aiRecommendations: {
    id: string;
    impact: 'HIGH' | 'MEDIUM' | 'LOW';
    title: string;
    description: string;
    actionLabel?: string;
  }[];
  summary: string;
}

export interface AIParsedCommand {
  intent: 'CREATE_TASK' | 'FILTER_TASKS' | 'NAVIGATE' | 'AI_QUERY' | 'CREATE_PROJECT' | 'UNKNOWN';
  confidence: number;
  summary: string;
  data?: {
    taskTitle?: string;
    priority?: Priority;
    status?: TaskStatus;
    tags?: string[];
    assigneeName?: string;
    assigneeId?: string;
    projectId?: string;
    view?: string;
    filterPriority?: string;
    filterAssignee?: string;
    filterQuery?: string;
    projectName?: string;
    aiAnswer?: string;
  };
}

/**
 * AI Subtask & Acceptance Criteria Generator
 * Intelligently decomposes a task title and context into technical deliverables,
 * acceptance tests, and atomic subtasks.
 */
export function generateTaskBreakdown(
  title: string,
  existingDescription?: string,
  projectCategory?: string,
  tags: string[] = []
): AITaskBreakdown {
  const t = title.trim().toLowerCase();
  
  // Detect domain/archetype
  const isBug = t.includes('fix') || t.includes('bug') || t.includes('issue') || t.includes('error') || t.includes('crash') || t.includes('broken') || t.includes('fail');
  const isAuth = t.includes('auth') || t.includes('login') || t.includes('signup') || t.includes('oauth') || t.includes('jwt') || t.includes('session') || t.includes('sso') || t.includes('permission') || t.includes('rbac');
  const isDatabase = t.includes('db') || t.includes('database') || t.includes('sql') || t.includes('schema') || t.includes('migration') || t.includes('postgres') || t.includes('indexeddb') || t.includes('query') || t.includes('dexie');
  const isUI = t.includes('ui') || t.includes('ux') || t.includes('design') || t.includes('modal') || t.includes('button') || t.includes('table') || t.includes('theme') || t.includes('dark mode') || t.includes('responsive') || t.includes('view') || t.includes('component');
  const isDevOps = t.includes('deploy') || t.includes('ci/cd') || t.includes('docker') || t.includes('kubernetes') || t.includes('aws') || t.includes('netlify') || t.includes('pipeline') || t.includes('build') || t.includes('nginx');
  const isPerformance = t.includes('perf') || t.includes('speed') || t.includes('optimize') || t.includes('latency') || t.includes('memory') || t.includes('cache') || t.includes('bundle') || t.includes('lcp');
  const isAnalytics = t.includes('chart') || t.includes('analytics') || t.includes('report') || t.includes('metric') || t.includes('financial') || t.includes('csv') || t.includes('pdf') || t.includes('export');

  let subtasks: { title: string; estimatedHours: number }[] = [];
  let criteria: string[] = [];
  let testCases: string[] = [];
  let suggestedPriority: Priority = 'MEDIUM';
  let suggestedHours = 8;
  const suggestedTags = [...tags];

  if (isBug) {
    suggestedPriority = t.includes('crash') || t.includes('critical') || t.includes('security') ? 'CRITICAL' : 'HIGH';
    suggestedHours = 4;
    suggestedTags.push('Bug', 'Maintenance');
    subtasks = [
      { title: `Reproduce and isolate root cause for: "${title}"`, estimatedHours: 1 },
      { title: 'Write failing regression unit test', estimatedHours: 1 },
      { title: 'Implement patch and verify edge case handling', estimatedHours: 1.5 },
      { title: 'Run test suite and verify no downstream side-effects', estimatedHours: 0.5 }
    ];
    criteria = [
      'Root cause identified and documented in issue comment',
      'Regression test added to prevent recurrence',
      'Zero console warnings or unhandled promise rejections',
      'Verified functional across dark and light modes'
    ];
    testCases = [
      'Verify behavior with valid standard inputs',
      'Verify graceful degradation on network disconnect or timeout',
      'Verify error boundary catches unexpected payloads'
    ];
  } else if (isAuth) {
    suggestedPriority = 'HIGH';
    suggestedHours = 12;
    suggestedTags.push('Security', 'Auth', 'Backend');
    subtasks = [
      { title: 'Design auth flow, token lifecycle, and session store', estimatedHours: 3 },
      { title: 'Implement security middleware and role-based permissions', estimatedHours: 4 },
      { title: 'Build responsive client UI with error states and validation', estimatedHours: 3 },
      { title: 'Audit OWASP compliance, rate limiting, and token refresh', estimatedHours: 2 }
    ];
    criteria = [
      'Secure token storage with automatic rotation and logout handling',
      'Strict multi-tenant context isolation enforced on every request',
      'Accessible UI with clear error messaging for invalid credentials',
      'Comprehensive authorization test coverage (>85%)'
    ];
    testCases = [
      'Successful authentication returns scoped JWT payload',
      'Unauthorized user receives 403 Forbidden with clean UX prompt',
      'Expired tokens trigger transparent background refresh or redirect'
    ];
  } else if (isDatabase) {
    suggestedPriority = 'HIGH';
    suggestedHours = 10;
    suggestedTags.push('Database', 'Data', 'Architecture');
    subtasks = [
      { title: 'Draft schema migration plan and compound index specs', estimatedHours: 2.5 },
      { title: 'Implement data access repository and transactional queries', estimatedHours: 3.5 },
      { title: 'Add database seeding and rollback migration scripts', estimatedHours: 2 },
      { title: 'Benchmark query latency and tenant isolation boundaries', estimatedHours: 2 }
    ];
    criteria = [
      'Schema changes are backwards-compatible and idempotent',
      'Tenant ID indexed on all foreign keys for sub-10ms queries',
      'Zero data loss during migrations with automated rollback hooks',
      'Type-safe TypeScript models matched with DB schema'
    ];
    testCases = [
      'Verify bulk insertion of 1,000+ records executes in <100ms',
      'Verify cross-tenant data leak tests fail strictly',
      'Verify offline persistence recovers cleanly on page reload'
    ];
  } else if (isUI) {
    suggestedPriority = 'MEDIUM';
    suggestedHours = 6;
    suggestedTags.push('Frontend', 'UI/UX');
    subtasks = [
      { title: 'Wireframe component layout, hierarchy, and micro-states', estimatedHours: 1.5 },
      { title: 'Implement React component with Tailwind styling', estimatedHours: 2.5 },
      { title: 'Add keyboard navigation (Tab, Enter, Escape) and ARIA attributes', estimatedHours: 1 },
      { title: 'Test responsive viewports (Mobile, Tablet, Desktop)', estimatedHours: 1 }
    ];
    criteria = [
      'Pixel-perfect alignment matching design system guidelines',
      'Smooth 60fps animations with zero layout shift (CLS < 0.1)',
      'Full keyboard navigability and WCAG AA color contrast ratios',
      'Seamless support for Dark and Light theme modes'
    ];
    testCases = [
      'Component renders properly on mobile (375px) and desktop (1440px)',
      'Interactive elements provide visual focus rings on keyboard navigation',
      'Modals close on Escape key and backdrop click'
    ];
  } else if (isDevOps) {
    suggestedPriority = 'HIGH';
    suggestedHours = 8;
    suggestedTags.push('DevOps', 'Infrastructure', 'CI/CD');
    subtasks = [
      { title: 'Configure environment variables, secrets, and build targets', estimatedHours: 2 },
      { title: 'Write automation workflow pipeline and lint/build steps', estimatedHours: 3 },
      { title: 'Configure CDN caching, security headers, and SPA redirects', estimatedHours: 1.5 },
      { title: 'Run smoke test on staging preview environment', estimatedHours: 1.5 }
    ];
    criteria = [
      'Automated build passes with zero TypeScript and lint errors',
      'Deploy artifacts generated and verified on preview URL',
      'Security headers (HSTS, CSP, X-Frame-Options) active on all routes',
      'Fast build completion under 60 seconds'
    ];
    testCases = [
      'Direct navigation to sub-routes does not return 404',
      'Production bundle size remains under optimal budgets',
      'Automated health check endpoint returns 200 OK'
    ];
  } else if (isPerformance) {
    suggestedPriority = 'HIGH';
    suggestedHours = 6;
    suggestedTags.push('Performance', 'Optimization');
    subtasks = [
      { title: 'Profile runtime bottlenecks using browser performance tools', estimatedHours: 1.5 },
      { title: 'Implement memoization, code-splitting, or query caching', estimatedHours: 2.5 },
      { title: 'Reduce bundle payload and optimize re-render cycles', estimatedHours: 1 },
      { title: 'Verify Core Web Vitals (LCP < 2.5s, CLS < 0.1, INP < 200ms)', estimatedHours: 1 }
    ];
    criteria = [
      'Measurable latency reduction of at least 30%',
      'No unnecessary component re-renders during state updates',
      'Production bundle assets compressed with gzip/brotli',
      'Memory footprint remains stable over extended sessions'
    ];
    testCases = [
      'Heap snapshot shows zero detached DOM nodes or memory leaks',
      'Re-rendering parent components does not re-render pure children',
      'Initial render completes in <300ms'
    ];
  } else {
    // General Feature / Task
    suggestedPriority = 'MEDIUM';
    suggestedHours = 8;
    suggestedTags.push('Feature', projectCategory || 'Engineering');
    subtasks = [
      { title: `Technical specification & architecture design for: "${title}"`, estimatedHours: 2 },
      { title: 'Core implementation and business logic integration', estimatedHours: 3.5 },
      { title: 'UI components, user feedback alerts, and edge case handling', estimatedHours: 1.5 },
      { title: 'Automated test suite and peer review validation', estimatedHours: 1 }
    ];
    criteria = [
      'Feature meets all specified functional requirements',
      'User feedback toasts provide clear visual confirmation',
      'Full TypeScript typing with zero any escapes',
      'Documented in release notes and team activity stream'
    ];
    testCases = [
      'Happy path executes successfully with accurate state updates',
      'Invalid user input displays helpful inline validation messages',
      'Component gracefully handles empty and loading states'
    ];
  }

  // Unique tags
  const uniqueTags = Array.from(new Set(suggestedTags.filter(Boolean)));

  const enhancedDescription = existingDescription && existingDescription.length > 15
    ? existingDescription
    : `### 🎯 Objective\nImplement **${title}** with robust multi-tenant data isolation, clean user feedback, and production-grade error handling.\n\n### 📋 Scope of Work\n- Deliver atomic, fully tested components matching the OmniTenant design language.\n- Ensure data persistence via Dexie IndexedDB with real-time UI synchronization.\n- Adhere to WCAG AA accessibility standards and dark/light mode compatibility.`;

  return {
    enhancedDescription,
    acceptanceCriteria: criteria,
    subtasks,
    suggestedPriority,
    suggestedHours,
    suggestedTags: uniqueTags,
    testCases
  };
}

/**
 * AI Project Health & Delay Risk Predictor
 * Computes on-time delivery probability, detects schedule/workload risks,
 * and formulates actionable AI prescriptions.
 */
export function analyzeProjectHealthAndRisk(
  projects: Project[],
  tasks: Task[],
  sprints: Sprint[],
  teamMembers: User[]
): AIRiskAnalysis {
  const totalTasks = tasks.length;
  if (totalTasks === 0) {
    return {
      onTimeProbability: 100,
      healthStatus: 'OPTIMAL',
      statusLabel: 'Optimal Health',
      statusColor: 'text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/40 border-emerald-200 dark:border-emerald-800',
      riskScore: 0,
      keyRiskFactors: [],
      aiRecommendations: [
        {
          id: 'rec-1',
          impact: 'LOW',
          title: 'Plan Next Sprint Scope',
          description: 'No active risks detected. Add initial tasks and assign them to kick off the sprint.'
        }
      ],
      summary: 'All project indicators are healthy with zero blocking delays.'
    };
  }

  const now = new Date();
  const completedTasks = tasks.filter(t => t.status === 'DONE');
  const inProgressTasks = tasks.filter(t => t.status === 'IN_PROGRESS' || t.status === 'IN_REVIEW');
  const overdueTasks = tasks.filter(t => t.status !== 'DONE' && new Date(t.dueDate) < now);
  const urgentUnresolved = tasks.filter(t => (t.priority === 'URGENT' || t.priority === 'CRITICAL') && t.status !== 'DONE');

  // Workload distribution
  const memberTaskCounts: Record<string, number> = {};
  inProgressTasks.forEach(t => {
    if (t.assigneeId) {
      memberTaskCounts[t.assigneeId] = (memberTaskCounts[t.assigneeId] || 0) + 1;
    }
  });

  const overloadedMembers = teamMembers.filter(m => (memberTaskCounts[m.id] || 0) >= 4);

  // Budget vs Progress metrics
  const totalBudget = projects.reduce((acc, p) => acc + (p.budget || 0), 0);
  const totalDirectSpent = projects.reduce((acc, p) => acc + (p.spent || 0), 0);
  const totalLaborCost = tasks.reduce((acc, t) => acc + (t.loggedHours || 0) * 50, 0);
  const totalCost = totalDirectSpent + totalLaborCost;
  const budgetUtilization = totalBudget > 0 ? (totalCost / totalBudget) * 100 : 0;
  const completionRate = (completedTasks.length / totalTasks) * 100;

  // Compute Risk Penalty Points (0 - 100)
  let riskScore = 10; // baseline

  // 1. Overdue penalty
  const overdueRatio = overdueTasks.length / totalTasks;
  riskScore += overdueRatio * 45;

  // 2. Urgent blockers penalty
  if (urgentUnresolved.length > 0) {
    riskScore += Math.min(25, urgentUnresolved.length * 8);
  }

  // 3. Workload bottleneck penalty
  if (overloadedMembers.length > 0) {
    riskScore += Math.min(15, overloadedMembers.length * 6);
  }

  // 4. Budget burn divergence penalty
  if (budgetUtilization > completionRate + 25 && budgetUtilization > 60) {
    riskScore += 15;
  }

  // Clamp risk score to [5, 95]
  riskScore = Math.max(5, Math.min(95, Math.round(riskScore)));
  const onTimeProbability = 100 - riskScore;

  // Determine Health Status
  let healthStatus: 'OPTIMAL' | 'STABLE' | 'AT_RISK' | 'CRITICAL_DELAY' = 'OPTIMAL';
  let statusLabel = 'Optimal Health';
  let statusColor = 'text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/40 border-emerald-200 dark:border-emerald-800';

  if (onTimeProbability >= 85) {
    healthStatus = 'OPTIMAL';
    statusLabel = 'Optimal Trajectory';
    statusColor = 'text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/40 border-emerald-200 dark:border-emerald-800';
  } else if (onTimeProbability >= 70) {
    healthStatus = 'STABLE';
    statusLabel = 'Stable with Minor Watchpoints';
    statusColor = 'text-blue-600 dark:text-blue-400 bg-blue-50 dark:bg-blue-950/40 border-blue-200 dark:border-blue-800';
  } else if (onTimeProbability >= 50) {
    healthStatus = 'AT_RISK';
    statusLabel = 'Moderate Delay Risk';
    statusColor = 'text-amber-600 dark:text-amber-400 bg-amber-50 dark:bg-amber-950/40 border-amber-200 dark:border-amber-800';
  } else {
    healthStatus = 'CRITICAL_DELAY';
    statusLabel = 'Critical Spillover Risk';
    statusColor = 'text-rose-600 dark:text-rose-400 bg-rose-50 dark:bg-rose-950/40 border-rose-200 dark:border-rose-800';
  }

  // Build Key Risk Factors
  const keyRiskFactors: AIRiskAnalysis['keyRiskFactors'] = [];

  if (overdueTasks.length > 0) {
    keyRiskFactors.push({
      category: 'TIMELINE',
      severity: overdueTasks.length >= 3 ? 'HIGH' : 'MEDIUM',
      message: `${overdueTasks.length} task${overdueTasks.length > 1 ? 's are' : ' is'} past due date (e.g. "${overdueTasks[0]?.title}").`
    });
  }

  if (urgentUnresolved.length > 0) {
    keyRiskFactors.push({
      category: 'SCOPE',
      severity: urgentUnresolved.length >= 2 ? 'CRITICAL' : 'HIGH',
      message: `${urgentUnresolved.length} unresolved high-severity blocker${urgentUnresolved.length > 1 ? 's require' : ' requires'} attention.`
    });
  }

  if (overloadedMembers.length > 0) {
    keyRiskFactors.push({
      category: 'WORKLOAD',
      severity: 'MEDIUM',
      message: `Team capacity bottleneck: ${overloadedMembers.map(m => m.name.split(' ')[0]).join(', ')} currently handling ${overloadedMembers.length > 1 ? 'many' : 'multiple'} concurrent tasks.`
    });
  }

  if (budgetUtilization > completionRate + 20 && totalBudget > 0) {
    keyRiskFactors.push({
      category: 'BUDGET',
      severity: 'HIGH',
      message: `Budget burn rate (${Math.round(budgetUtilization)}%) is outpacing task completion rate (${Math.round(completionRate)}%).`
    });
  }

  // Build AI Recommendations
  const aiRecommendations: AIRiskAnalysis['aiRecommendations'] = [];

  if (overdueTasks.length > 0) {
    aiRecommendations.push({
      id: 'rec-overdue',
      impact: 'HIGH',
      title: 'Triage & Re-baseline Overdue Tasks',
      description: `Shift deadlines or reallocate resources for "${overdueTasks[0]?.title}" to restore schedule confidence by +12%.`,
      actionLabel: 'View Overdue'
    });
  }

  if (overloadedMembers.length > 0) {
    const overloaded = overloadedMembers[0];
    const underloaded = teamMembers.find(m => (memberTaskCounts[m.id] || 0) <= 1 && m.id !== overloaded?.id);
    aiRecommendations.push({
      id: 'rec-rebalance',
      impact: 'MEDIUM',
      title: 'Load-Balance Sprint Assignments',
      description: underloaded
        ? `Reassign 1-2 items from ${overloaded.name.split(' ')[0]} to ${underloaded.name.split(' ')[0]} to avoid developer burnout.`
        : `Redistribute concurrent tasks across the team to accelerate pull-request turnaround.`
    });
  }

  if (urgentUnresolved.length > 0) {
    aiRecommendations.push({
      id: 'rec-blockers',
      impact: 'HIGH',
      title: 'Initiate Blocker Swarm Session',
      description: `Pair-program on "${urgentUnresolved[0]?.title}" to unblock dependent downstream deliverables.`
    });
  }

  if (aiRecommendations.length === 0) {
    aiRecommendations.push({
      id: 'rec-velocity',
      impact: 'LOW',
      title: 'Maintain Current Velocity',
      description: 'Sprint delivery pace is optimal. Consider pulling in stretch backlog items if capacity allows.'
    });
  }

  const summary = `AI model estimates **${onTimeProbability}% On-Time Delivery Probability** across ${projects.length} active project${projects.length > 1 ? 's' : ''}. ` +
    (overdueTasks.length > 0 ? `Identified ${overdueTasks.length} overdue item(s) impacting velocity. ` : 'No schedule slippage detected. ') +
    `Primary recommendation: ${aiRecommendations[0]?.title}.`;

  return {
    onTimeProbability,
    healthStatus,
    statusLabel,
    statusColor,
    riskScore,
    keyRiskFactors,
    aiRecommendations,
    summary
  };
}

/**
 * Smart Natural Language Command Bar Parser
 * Understands natural language queries from Ctrl+K / Cmd+K.
 */
export function parseNaturalLanguageCommand(
  query: string,
  context: {
    projects: Project[];
    teamMembers: User[];
    tasks: Task[];
    currentTenantName: string;
  }
): AIParsedCommand {
  const q = query.trim();
  const lower = q.toLowerCase();

  // 1. Create Task / Bug Intent
  // e.g. "create bug: fix login timeout", "add task implement oauth", "new issue fix payment"
  const createTaskMatch = lower.match(/^(?:create|add|new)\s+(?:task|issue|bug|ticket|feature)?(?:\s*[:\-]\s*|\s+)(.+)$/i);
  if (createTaskMatch && createTaskMatch[1]) {
    const rawTitle = createTaskMatch[1].trim();
    const isBug = lower.includes('bug') || rawTitle.toLowerCase().includes('fix') || rawTitle.toLowerCase().includes('error');
    const priority: Priority = isBug || lower.includes('urgent') ? 'HIGH' : 'MEDIUM';
    
    return {
      intent: 'CREATE_TASK',
      confidence: 0.95,
      summary: `Create ${isBug ? 'Bug' : 'Task'}: "${rawTitle}"`,
      data: {
        taskTitle: rawTitle.charAt(0).toUpperCase() + rawTitle.slice(1),
        priority,
        status: 'TODO',
        tags: isBug ? ['Bug', 'FastTrack'] : ['Feature', 'AI-Generated'],
        projectId: context.projects[0]?.id
      }
    };
  }

  // 2. Filter / Search Tasks Intent
  // e.g. "show high priority tasks assigned to Alex", "filter bugs", "find done tasks"
  if (lower.startsWith('show') || lower.startsWith('filter') || lower.startsWith('find') || lower.startsWith('search')) {
    let priorityFilter = 'ALL';
    if (lower.includes('urgent') || lower.includes('critical')) priorityFilter = 'URGENT';
    else if (lower.includes('high')) priorityFilter = 'HIGH';
    else if (lower.includes('medium')) priorityFilter = 'MEDIUM';
    else if (lower.includes('low')) priorityFilter = 'LOW';

    // Find if a member name is mentioned
    let matchedMember: User | undefined;
    for (const member of context.teamMembers) {
      const firstName = member.name.toLowerCase().split(' ')[0];
      if (lower.includes(firstName) || lower.includes(member.name.toLowerCase())) {
        matchedMember = member;
        break;
      }
    }

    return {
      intent: 'FILTER_TASKS',
      confidence: 0.9,
      summary: `Filter Kanban: ${priorityFilter !== 'ALL' ? `${priorityFilter} Priority` : ''} ${matchedMember ? `Assigned to ${matchedMember.name}` : ''}`.trim(),
      data: {
        view: 'kanban',
        filterPriority: priorityFilter,
        filterAssignee: matchedMember ? matchedMember.id : 'ALL',
        filterQuery: q.replace(/^(show|filter|find|search)\s+/i, '').trim()
      }
    };
  }

  // 3. Navigation Intent
  // e.g. "go to budget", "open analytics", "switch to kanban", "show financials"
  if (lower.startsWith('go to') || lower.startsWith('open') || lower.startsWith('switch to') || lower.startsWith('view')) {
    if (lower.includes('budget') || lower.includes('financial') || lower.includes('money') || lower.includes('expense')) {
      return { intent: 'NAVIGATE', confidence: 0.98, summary: 'Navigate to Financials & Budget', data: { view: 'financials' } };
    }
    if (lower.includes('kanban') || lower.includes('board') || lower.includes('tasks')) {
      return { intent: 'NAVIGATE', confidence: 0.98, summary: 'Navigate to Kanban Board', data: { view: 'kanban' } };
    }
    if (lower.includes('analytics') || lower.includes('report') || lower.includes('metrics')) {
      return { intent: 'NAVIGATE', confidence: 0.98, summary: 'Navigate to Analytics & Reports', data: { view: 'analytics' } };
    }
    if (lower.includes('timeline') || lower.includes('gantt') || lower.includes('roadmap')) {
      return { intent: 'NAVIGATE', confidence: 0.98, summary: 'Navigate to Timeline & Roadmap', data: { view: 'timeline' } };
    }
    if (lower.includes('team') || lower.includes('member') || lower.includes('rbac')) {
      return { intent: 'NAVIGATE', confidence: 0.98, summary: 'Navigate to Team & Permissions', data: { view: 'team' } };
    }
    if (lower.includes('document') || lower.includes('file') || lower.includes('spec')) {
      return { intent: 'NAVIGATE', confidence: 0.98, summary: 'Navigate to Documents Hub', data: { view: 'documents' } };
    }
    if (lower.includes('project')) {
      return { intent: 'NAVIGATE', confidence: 0.98, summary: 'Navigate to Projects Portfolio', data: { view: 'projects' } };
    }
    if (lower.includes('setting') || lower.includes('database')) {
      return { intent: 'NAVIGATE', confidence: 0.98, summary: 'Navigate to Settings & Database', data: { view: 'settings' } };
    }
  }

  // 4. Create Project Intent
  // e.g. "create project Mobile App"
  const createProjMatch = lower.match(/^(?:create|new)\s+project(?:\s*[:\-]\s*|\s+)(.+)$/i);
  if (createProjMatch && createProjMatch[1]) {
    return {
      intent: 'CREATE_PROJECT',
      confidence: 0.95,
      summary: `Create Project: "${createProjMatch[1].trim()}"`,
      data: {
        projectName: createProjMatch[1].trim()
      }
    };
  }

  // 5. AI Query / Health Query
  // e.g. "what is the project risk", "summarize progress", "how many tasks are left"
  if (lower.includes('risk') || lower.includes('health') || lower.includes('status') || lower.includes('summary') || lower.includes('progress') || lower.includes('how many')) {
    const done = context.tasks.filter(t => t.status === 'DONE').length;
    const pending = context.tasks.length - done;
    const answer = `Workspace **${context.currentTenantName}** currently has **${context.projects.length} active project(s)**, **${done} completed tasks**, and **${pending} pending tasks**.`;
    
    return {
      intent: 'AI_QUERY',
      confidence: 0.85,
      summary: `Ask AI: "${q}"`,
      data: {
        aiAnswer: answer,
        view: 'analytics'
      }
    };
  }

  return {
    intent: 'UNKNOWN',
    confidence: 0,
    summary: q
  };
}

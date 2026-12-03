import React, { useState } from 'react';
import {
  FolderKanban,
  CheckCircle2,
  Clock,
  Users,
  TrendingUp,
  Plus,
  ArrowUpRight,
  Award,
  Zap,
  Activity,
  Calendar,
  Layers,
  Sparkles,
  Bot,
  AlertTriangle,
  ShieldCheck,
  ChevronRight,
  CheckCircle,
  Lightbulb
} from 'lucide-react';
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell
} from 'recharts';
import { useTenant } from '../../context/TenantContext';
import { useAuth } from '../../context/AuthContext';
import { formatDate, formatTimeAgo, getPriorityBadgeColor, getStatusBadgeColor } from '../../utils/helpers';
import { analyzeProjectHealthAndRisk } from '../../utils/aiAssistant';
import { Task, ViewType } from '../../types';
import { ProgressRing, DeadlineBadge } from '../ui/index';

interface DashboardViewProps {
  onSelectView: (view: ViewType) => void;
  onOpenCreateTask: () => void;
  onOpenCreateProject: () => void;
  onSelectTask: (task: Task) => void;
  onOpenSynopsis: () => void;
}

export const DashboardView: React.FC<DashboardViewProps> = ({
  onSelectView,
  onOpenCreateTask,
  onOpenCreateProject,
  onSelectTask,
  onOpenSynopsis
}) => {
  const { currentTenant, projects, tasks, sprints, teamMembers, activities } = useTenant();
  const { currentUser } = useAuth();
  const [showAllAIRecs, setShowAllAIRecs] = useState(false);

  // Compute AI Risk & Health Prediction
  const aiHealth = analyzeProjectHealthAndRisk(projects, tasks, sprints, teamMembers);

  // Metrics
  const activeProjectsCount = projects.filter(p => p.status === 'ACTIVE').length;
  const completedTasksCount = tasks.filter(t => t.status === 'DONE').length;
  const inProgressTasksCount = tasks.filter(t => t.status === 'IN_PROGRESS' || t.status === 'IN_REVIEW').length;
  const overallProgress = tasks.length > 0 ? Math.round((completedTasksCount / tasks.length) * 100) : 0;

  // Sprint Burndown chart data
  const burndownData = [
    { day: 'Day 1', ideal: 45, actual: 45 },
    { day: 'Day 3', ideal: 38, actual: 40 },
    { day: 'Day 5', ideal: 30, actual: 32 },
    { day: 'Day 7', ideal: 22, actual: 20 },
    { day: 'Day 9', ideal: 15, actual: 12 },
    { day: 'Day 12', ideal: 8, actual: 6 },
    { day: 'Day 14', ideal: 0, actual: 2 },
  ];

  // Task Status Distribution for Pie chart
  const statusPieData = [
    { name: 'Backlog', value: tasks.filter(t => t.status === 'BACKLOG').length, color: '#71717a' },
    { name: 'To Do', value: tasks.filter(t => t.status === 'TODO').length, color: '#f59e0b' },
    { name: 'In Progress', value: tasks.filter(t => t.status === 'IN_PROGRESS').length, color: '#4f46e5' },
    { name: 'In Review', value: tasks.filter(t => t.status === 'IN_REVIEW').length, color: '#818cf8' },
    { name: 'Done', value: tasks.filter(t => t.status === 'DONE').length, color: '#10b981' },
  ].filter(d => d.value > 0);

  const activeSprint = sprints.find(s => s.status === 'ACTIVE') || sprints[0];

  const urgentTasks = tasks
    .filter(t => (t.priority === 'URGENT' || t.priority === 'HIGH' || t.priority === 'CRITICAL') && t.status !== 'DONE')
    .slice(0, 5);

  return (
    <div className="space-y-5 animate-in fade-in" role="main">
      {/* ── Executive Header Bar ── */}
      <div className="p-4 md:p-5 bg-white dark:bg-zinc-900/90 rounded-xl border border-zinc-200 dark:border-zinc-800 shadow-2xs flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="inline-flex items-center gap-1.5 px-2 py-0.5 text-[10px] font-mono font-medium bg-zinc-100 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-400 rounded-md border border-zinc-200 dark:border-zinc-700/60">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 inline-block" />
              {currentTenant.name} ({currentTenant.tier})
            </span>
            <span className="text-zinc-400 text-xs">•</span>
            <span className="text-[11px] text-zinc-500 dark:text-zinc-400">
              Logged in as <strong className="text-zinc-800 dark:text-zinc-200">{currentUser.name}</strong> ({currentUser.role.replace('_', ' ')})
            </span>
          </div>
          <h1 className="text-lg md:text-xl font-bold tracking-tight text-zinc-900 dark:text-zinc-100">
            Workspace Overview
          </h1>
          <p className="text-xs text-zinc-500 dark:text-zinc-400 max-w-xl line-clamp-1">
            {currentTenant.description}
          </p>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          <button
            onClick={onOpenSynopsis}
            aria-label="View Academic Problem Statement PS-73-076"
            className="px-3 py-1.5 text-xs font-medium text-zinc-700 dark:text-zinc-300 bg-zinc-100 dark:bg-zinc-800 hover:bg-zinc-200 dark:hover:bg-zinc-700 rounded-lg border border-zinc-200 dark:border-zinc-700/80 transition-colors flex items-center gap-1.5"
          >
            <Award className="w-3.5 h-3.5 text-indigo-500" />
            <span>PS-73-076 Synopsis</span>
          </button>
          <button
            onClick={onOpenCreateTask}
            className="px-3.5 py-1.5 text-xs font-medium text-white bg-indigo-600 hover:bg-indigo-700 rounded-lg shadow-2xs transition-colors flex items-center gap-1"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>New Issue</span>
          </button>
        </div>
      </div>

      {/* ── Project Health & Delay Risk Predictor ── */}
      <div className="p-5 md:p-6 bg-white dark:bg-zinc-900 rounded-xl border border-zinc-200 dark:border-zinc-800 shadow-card relative">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="space-y-1.5 flex-1">
            <div className="flex items-center gap-2">
              <span className="inline-flex items-center gap-1.5 px-2 py-0.5 text-[10px] font-mono font-semibold bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 rounded-md border border-indigo-500/20">
                <ShieldCheck className="w-3 h-3 text-indigo-500" />
                Delivery Risk & Health Forecast
              </span>
              <span className={`px-2 py-0.5 text-[10px] font-mono font-semibold rounded-md border ${aiHealth.statusColor}`}>
                {aiHealth.statusLabel}
              </span>
            </div>
            <p className="text-xs text-zinc-700 dark:text-zinc-300 leading-relaxed font-normal">
              {aiHealth.summary}
            </p>

            {/* Key Risk Factors chips */}
            {aiHealth.keyRiskFactors.length > 0 && (
              <div className="flex items-center gap-2 flex-wrap pt-1">
                {aiHealth.keyRiskFactors.map((rf, i) => (
                  <span
                    key={i}
                    className="inline-flex items-center gap-1 text-[10px] font-mono px-2 py-0.5 rounded bg-zinc-100 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-300 border border-zinc-200 dark:border-zinc-700 shadow-2xs"
                  >
                    <AlertTriangle className="w-2.5 h-2.5 text-amber-500 shrink-0" />
                    {rf.message}
                  </span>
                ))}
              </div>
            )}
          </div>

          {/* Probability Score & Action */}
          <div className="flex items-center gap-4 shrink-0 bg-zinc-50 dark:bg-zinc-950 p-3.5 rounded-lg border border-zinc-200 dark:border-zinc-800">
            <div className="text-center">
              <span className="text-[10px] font-mono uppercase text-zinc-400 block mb-0.5">On-Time Forecast</span>
              <div className="flex items-baseline justify-center gap-0.5">
                <span className={`text-2xl font-black font-mono ${
                  aiHealth.onTimeProbability >= 80 ? 'text-emerald-500' :
                  aiHealth.onTimeProbability >= 60 ? 'text-amber-500' : 'text-rose-500'
                }`}>
                  {aiHealth.onTimeProbability}%
                </span>
              </div>
              <span className="text-[9px] text-zinc-400">Confidence</span>
            </div>

            <div className="h-10 w-px bg-zinc-200 dark:bg-zinc-800" />

            <div className="space-y-1">
              <button
                onClick={() => onSelectView('analytics')}
                className="w-full inline-flex items-center justify-center gap-1 px-3 py-1 text-xs font-medium text-white bg-indigo-600 hover:bg-indigo-700 rounded-md shadow-2xs transition-colors"
              >
                <span>Full AI Forecast</span>
                <ChevronRight className="w-3 h-3" />
              </button>
              <button
                onClick={() => setShowAllAIRecs(!showAllAIRecs)}
                className="w-full text-center text-[10px] text-zinc-500 hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors"
              >
                {showAllAIRecs ? 'Hide AI Actions' : `View AI Prescriptions (${aiHealth.aiRecommendations.length})`}
              </button>
            </div>
          </div>
        </div>

        {/* Expandable AI Prescriptions */}
        {showAllAIRecs && (
          <div className="mt-3.5 pt-3.5 border-t border-zinc-200 dark:border-zinc-800 grid grid-cols-1 md:grid-cols-2 gap-2.5">
            {aiHealth.aiRecommendations.map(rec => (
              <div
                key={rec.id}
                className="p-2.5 bg-white/90 dark:bg-zinc-900/90 rounded-lg border border-zinc-200 dark:border-zinc-800 text-xs space-y-1"
              >
                <div className="flex items-center justify-between">
                  <span className="font-semibold text-zinc-900 dark:text-zinc-100 flex items-center gap-1.5">
                    <Lightbulb className="w-3.5 h-3.5 text-amber-500" />
                    {rec.title}
                  </span>
                  <span className={`text-[9px] font-mono px-1.5 py-0.2 rounded ${
                    rec.impact === 'HIGH' ? 'bg-rose-100 dark:bg-rose-950/60 text-rose-600 dark:text-rose-400 border border-rose-200 dark:border-rose-800' :
                    rec.impact === 'MEDIUM' ? 'bg-amber-100 dark:bg-amber-950/60 text-amber-600 dark:text-amber-400 border border-amber-200 dark:border-amber-800' :
                    'bg-zinc-100 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-400'
                  }`}>
                    {rec.impact} IMPACT
                  </span>
                </div>
                <p className="text-[11px] text-zinc-600 dark:text-zinc-400 leading-snug">
                  {rec.description}
                </p>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* ── KPI Cards ── */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 md:gap-5" aria-label="Key performance indicators">
        {/* Active Projects */}
        <div className="p-5 bg-white dark:bg-zinc-900 rounded-xl border border-zinc-200 dark:border-zinc-800 shadow-2xs flex flex-col justify-between">
          <div className="flex items-center justify-between text-zinc-400">
            <span className="text-[11px] font-medium uppercase tracking-wider text-zinc-400">Active Projects</span>
            <FolderKanban className="w-4 h-4 text-zinc-400" />
          </div>
          <div className="mt-2.5 flex items-baseline justify-between">
            <span className="text-2xl font-bold tracking-tight text-zinc-900 dark:text-zinc-100">{activeProjectsCount}</span>
            <span className="text-[11px] text-zinc-400">of {projects.length} total</span>
          </div>
          <div className="mt-2 text-[10px] text-zinc-400 flex items-center gap-1 font-mono">
            <span>● Isolated Store</span>
          </div>
        </div>

        {/* Overall Progress */}
        <div className="p-5 bg-white dark:bg-zinc-900 rounded-xl border border-zinc-200 dark:border-zinc-800 shadow-2xs flex items-center justify-between">
          <div>
            <span className="text-[11px] font-medium uppercase tracking-wider text-zinc-400">Completion</span>
            <div className="mt-1 flex items-baseline gap-1.5">
              <span className="text-2xl font-bold tracking-tight text-zinc-900 dark:text-zinc-100">{overallProgress}%</span>
            </div>
            <span className="text-[11px] text-zinc-400">{completedTasksCount}/{tasks.length} Done</span>
          </div>
          <ProgressRing value={overallProgress} size={48} strokeWidth={4} color="#10b981">
            <span className="text-[10px] font-mono font-bold text-zinc-800 dark:text-zinc-200">{overallProgress}%</span>
          </ProgressRing>
        </div>

        {/* In Flight Tasks */}
        <div className="p-5 bg-white dark:bg-zinc-900 rounded-xl border border-zinc-200 dark:border-zinc-800 shadow-2xs flex flex-col justify-between">
          <div className="flex items-center justify-between text-zinc-400">
            <span className="text-[11px] font-medium uppercase tracking-wider text-zinc-400">In Flight</span>
            <Clock className="w-4 h-4 text-zinc-400" />
          </div>
          <div className="mt-2.5 flex items-baseline justify-between">
            <span className="text-2xl font-bold tracking-tight text-zinc-900 dark:text-zinc-100">{inProgressTasksCount}</span>
            <span className="text-[11px] text-zinc-400">In Progress / Review</span>
          </div>
          <div className="mt-2 text-[10px] text-zinc-400 flex items-center gap-1 font-mono">
            <span>● WIP Limit: 10</span>
          </div>
        </div>

        {/* Team Members */}
        <div className="p-5 bg-white dark:bg-zinc-900 rounded-xl border border-zinc-200 dark:border-zinc-800 shadow-2xs flex flex-col justify-between">
          <div className="flex items-center justify-between text-zinc-400">
            <span className="text-[11px] font-medium uppercase tracking-wider text-zinc-400">Team Size</span>
            <Users className="w-4 h-4 text-zinc-400" />
          </div>
          <div className="mt-2.5 flex items-baseline justify-between">
            <span className="text-2xl font-bold tracking-tight text-zinc-900 dark:text-zinc-100">{teamMembers.length}</span>
            <span className="text-[11px] text-zinc-400">active members</span>
          </div>
          <div className="mt-2 text-[10px] text-zinc-400 flex items-center gap-1 font-mono">
            <span>● RBAC Active</span>
          </div>
        </div>
      </div>

      {/* ── Charts Section ── */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        {/* Sprint Burndown */}
        <div className="lg:col-span-2 p-4 md:p-5 bg-white dark:bg-zinc-900 rounded-xl border border-zinc-200 dark:border-zinc-800 shadow-2xs">
          <div className="flex items-center justify-between mb-3">
            <div>
              <h3 className="text-xs font-semibold text-zinc-900 dark:text-zinc-100 flex items-center gap-1.5">
                <Activity className="w-3.5 h-3.5 text-indigo-500" />
                Sprint Burndown Velocity
              </h3>
              <p className="text-[11px] text-zinc-400 mt-0.5">
                {activeSprint ? activeSprint.name : 'Current iteration'}
              </p>
            </div>
            <button
              onClick={() => onSelectView('analytics')}
              className="text-xs text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-100 flex items-center gap-0.5 transition-colors"
              aria-label="View full analytics"
            >
              <span>Analytics</span>
              <ArrowUpRight className="w-3 h-3" />
            </button>
          </div>

          <div className="h-56 w-full" role="img" aria-label="Sprint burndown chart">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={burndownData} margin={{ top: 5, right: 5, left: -25, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#27272a" opacity={0.3} />
                <XAxis dataKey="day" tick={{ fontSize: 10, fill: '#71717a' }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 10, fill: '#71717a' }} axisLine={false} tickLine={false} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#18181b',
                    border: '1px solid #27272a',
                    borderRadius: '8px',
                    fontSize: '11px',
                    color: '#f4f4f5'
                  }}
                  cursor={{ stroke: '#4f46e5', strokeWidth: 1, strokeDasharray: '3 3' }}
                />
                <Area
                  type="monotone"
                  dataKey="actual"
                  stroke="#4f46e5"
                  strokeWidth={2}
                  fillOpacity={0.08}
                  fill="#4f46e5"
                  name="Remaining Tasks"
                  dot={{ r: 2.5, fill: '#4f46e5', strokeWidth: 0 }}
                  activeDot={{ r: 4, fill: '#4f46e5' }}
                />
                <Area
                  type="monotone"
                  dataKey="ideal"
                  stroke="#71717a"
                  strokeDasharray="4 4"
                  strokeWidth={1}
                  fillOpacity={0}
                  name="Ideal Guideline"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Task Status Breakdown */}
        <div className="p-4 md:p-5 bg-white dark:bg-zinc-900 rounded-xl border border-zinc-200 dark:border-zinc-800 shadow-2xs flex flex-col">
          <div>
            <h3 className="text-xs font-semibold text-zinc-900 dark:text-zinc-100">Issue Distribution</h3>
            <p className="text-[11px] text-zinc-400 mt-0.5">{tasks.length} total issues</p>
          </div>

          <div className="h-40 w-full my-2" role="img" aria-label="Task status distribution pie chart">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={statusPieData}
                  cx="50%"
                  cy="50%"
                  innerRadius={36}
                  outerRadius={56}
                  paddingAngle={3}
                  dataKey="value"
                >
                  {statusPieData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#18181b',
                    border: '1px solid #27272a',
                    borderRadius: '8px',
                    fontSize: '11px',
                    color: '#f4f4f5'
                  }}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>

          <div className="grid grid-cols-2 gap-1.5 mt-auto pt-2 border-t border-zinc-100 dark:border-zinc-800">
            {statusPieData.map((item, idx) => (
              <div key={`${item.name}-${idx}`} className="flex items-center gap-1.5">
                <div className="w-1.5 h-1.5 rounded-full flex-shrink-0" style={{ backgroundColor: item.color }} aria-hidden="true" />
                <span className="text-[10px] text-zinc-500 dark:text-zinc-400 truncate">
                  {item.name}: <strong className="text-zinc-800 dark:text-zinc-200">{item.value}</strong>
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* ── Urgent Issues & Activity Stream ── */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {/* Urgent Action Items */}
        <div className="p-4 md:p-5 bg-white dark:bg-zinc-900 rounded-xl border border-zinc-200 dark:border-zinc-800 shadow-2xs">
          <div className="flex items-center justify-between mb-3">
            <div>
              <h3 className="text-xs font-semibold text-zinc-900 dark:text-zinc-100 flex items-center gap-1.5">
                <Zap className="w-3.5 h-3.5 text-amber-500" />
                High Priority Issues
              </h3>
              <p className="text-[11px] text-zinc-400 mt-0.5">Requiring immediate action</p>
            </div>
            <button
              onClick={() => onSelectView('kanban')}
              className="text-xs text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-100 flex items-center gap-0.5 transition-colors"
              aria-label="View Kanban board"
            >
              <span>Board</span>
              <ArrowUpRight className="w-3 h-3" />
            </button>
          </div>

          <div className="space-y-1.5" role="list" aria-label="Urgent tasks">
            {urgentTasks.length === 0 ? (
              <div className="py-8 text-center">
                <CheckCircle2 className="w-6 h-6 text-zinc-400 mx-auto mb-1.5" />
                <p className="text-xs text-zinc-400">All clear — no high-priority blockers.</p>
              </div>
            ) : (
              urgentTasks.map(task => {
                const pStyle = getPriorityBadgeColor(task.priority);
                const sStyle = getStatusBadgeColor(task.status);
                const proj = projects.find(p => p.id === task.projectId);
                return (
                  <div
                    key={task.id}
                    role="listitem"
                    onClick={() => onSelectTask(task)}
                    tabIndex={0}
                    onKeyDown={e => { if (e.key === 'Enter' || e.key === ' ') onSelectTask(task); }}
                    className="p-2.5 bg-zinc-50/70 dark:bg-zinc-950/60 hover:bg-zinc-100 dark:hover:bg-zinc-800/80 rounded-lg border border-zinc-200/80 dark:border-zinc-800 cursor-pointer transition-colors flex items-center justify-between gap-3 group focus:outline-none"
                    aria-label={`Task: ${task.title}, ${task.priority} priority`}
                  >
                    <div className="truncate flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-0.5">
                        <span className="text-[9px] font-mono font-semibold text-zinc-400 flex-shrink-0">{proj?.key}</span>
                        <h4 className="text-xs font-medium text-zinc-900 dark:text-zinc-100 truncate group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors">
                          {task.title}
                        </h4>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className={`text-[9px] px-1.5 py-0.2 rounded font-mono font-medium border ${pStyle.border} ${pStyle.bg} ${pStyle.text}`}>
                          {task.priority}
                        </span>
                        <DeadlineBadge dueDate={task.dueDate} />
                      </div>
                    </div>
                    <span className={`text-[9px] px-2 py-0.5 rounded font-mono font-medium flex-shrink-0 ${sStyle.bg}`}>
                      {sStyle.text}
                    </span>
                  </div>
                );
              })
            )}
          </div>
        </div>

        {/* Activity Feed */}
        <div className="p-4 md:p-5 bg-white dark:bg-zinc-900 rounded-xl border border-zinc-200 dark:border-zinc-800 shadow-2xs">
          <div className="flex items-center justify-between mb-3">
            <div>
              <h3 className="text-xs font-semibold text-zinc-900 dark:text-zinc-100">Live Activity Feed</h3>
              <p className="text-[11px] text-zinc-400 mt-0.5">Real-time collaborative events</p>
            </div>
            <span className="px-1.5 py-0.5 text-[9px] font-mono bg-zinc-100 dark:bg-zinc-800 text-zinc-500 dark:text-zinc-400 rounded border border-zinc-200 dark:border-zinc-700">
              Live
            </span>
          </div>

          <div className="space-y-3" role="log" aria-live="polite" aria-label="Activity feed">
            {activities.length === 0 ? (
              <p className="text-xs text-zinc-400 py-6 text-center">No recent activity recorded.</p>
            ) : (
              activities.slice(0, 5).map(act => (
                <div key={act.id} className="flex items-start gap-2.5 text-xs">
                  <img
                    src={act.userAvatar}
                    alt={`Avatar of ${act.userName}`}
                    className="w-5 h-5 rounded-full object-cover flex-shrink-0 mt-0.5 ring-1 ring-zinc-300 dark:ring-zinc-700"
                    crossOrigin="anonymous"
                    loading="lazy"
                  />
                  <div className="flex-1 min-w-0">
                    <p className="text-zinc-800 dark:text-zinc-200 leading-tight">
                      <strong className="font-medium text-zinc-900 dark:text-zinc-100">{act.userName}</strong>{' '}
                      <span className="text-zinc-500 dark:text-zinc-400">{act.action}</span>{' '}
                      <span className="font-medium text-zinc-900 dark:text-zinc-200 truncate">
                        "{act.targetName}"
                      </span>
                    </p>
                    <time
                      className="text-[10px] text-zinc-400 font-mono"
                      dateTime={act.timestamp}
                    >
                      {formatTimeAgo(act.timestamp)}
                    </time>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

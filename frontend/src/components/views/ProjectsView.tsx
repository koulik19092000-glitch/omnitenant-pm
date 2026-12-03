import React, { useState } from 'react';
import {
  FolderKanban,
  Plus,
  Calendar,
  DollarSign,
  Trash2,
  LayoutGrid,
  List,
  TrendingUp,
  Clock,
  AlertTriangle,
  CheckCircle2,
  X,
  Edit3,
  UserPlus,
  Mail
} from 'lucide-react';
import { useTenant } from '../../context/TenantContext';
import { useAuth } from '../../context/AuthContext';
import { formatDate, getPriorityBadgeColor } from '../../utils/helpers';
import { Project, ViewType } from '../../types';
import { useToast } from '../ui/index';

interface ProjectsViewProps {
  onOpenCreateProject: () => void;
  onSelectView: (view: ViewType) => void;
  onOpenInviteMember?: (projectId?: string) => void;
}

export const ProjectsView: React.FC<ProjectsViewProps> = ({
  onOpenCreateProject,
  onSelectView,
  onOpenInviteMember
}) => {
  const { projects, tasks, teamMembers, deleteProject, updateProject, setSelectedProjectId } = useTenant();
  const { canCreateProject } = useAuth();
  const { confirm, addToast } = useToast();

  const [viewMode, setViewMode] = useState<'grid' | 'table'>('grid');
  const [filterCategory, setFilterCategory] = useState('ALL');
  const [financialsProject, setFinancialsProject] = useState<Project | null>(null);
  const [editBudgetInput, setEditBudgetInput] = useState<number>(0);
  const [editExpensesInput, setEditExpensesInput] = useState<number>(0);

  const categories = Array.from(new Set(projects.map(p => p.category)));

  const filteredProjects = projects.filter(p => {
    if (filterCategory !== 'ALL' && p.category !== filterCategory) return false;
    return true;
  });

  const handleOpenProjectBoard = (projId: string) => {
    setSelectedProjectId(projId);
    onSelectView('kanban');
  };

  const handleOpenFinancials = (e: React.MouseEvent, project: Project) => {
    e.stopPropagation();
    setFinancialsProject(project);
    setEditBudgetInput(project.budget);
    setEditExpensesInput(project.spent);
  };

  const handleSaveFinancials = (e: React.FormEvent) => {
    e.preventDefault();
    if (!financialsProject) return;

    const newBudget = Math.max(0, Number(editBudgetInput) || 0);
    const newExpenses = Math.max(0, Number(editExpensesInput) || 0);

    updateProject(financialsProject.id, {
      budget: newBudget,
      spent: newExpenses
    });

    addToast({
      type: 'success',
      title: 'Project financials updated',
      message: `Updated "${financialsProject.name}" budget to $${newBudget.toLocaleString()}.`
    });

    setFinancialsProject(null);
  };

  const handleDelete = async (e: React.MouseEvent, p: Project) => {
    e.stopPropagation();
    const ok = await confirm(
      'Delete Project',
      `"${p.name}" and all its tasks will be permanently deleted.`
    );
    if (ok) {
      deleteProject(p.id);
      addToast({ type: 'success', title: 'Project deleted', message: `"${p.name}" has been removed.` });
    }
  };

  return (
    <div className="space-y-4 animate-in fade-in">
      {/* Header & Controls */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-white dark:bg-zinc-900 p-4 rounded-xl border border-zinc-200 dark:border-zinc-800 shadow-2xs">
        <div>
          <h2 className="text-base font-bold text-zinc-900 dark:text-zinc-100 flex items-center gap-2">
            <FolderKanban className="w-4 h-4 text-indigo-500" />
            Projects ({projects.length})
          </h2>
          <p className="text-xs text-zinc-400 mt-0.5">
            Isolated project portfolios and deliverables within current tenant
          </p>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          {/* Category Filter */}
          <select
            value={filterCategory}
            onChange={(e) => setFilterCategory(e.target.value)}
            className="text-xs px-2.5 py-1.5 bg-zinc-100 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700/80 rounded-lg text-zinc-700 dark:text-zinc-300 focus:outline-none"
          >
            <option value="ALL">All Categories</option>
            {categories.map(c => (
              <option key={c} value={c}>{c}</option>
            ))}
          </select>

          {/* View Mode Toggle */}
          <div className="flex items-center bg-zinc-100 dark:bg-zinc-800 p-0.5 rounded-lg border border-zinc-200 dark:border-zinc-700/80">
            <button
              onClick={() => setViewMode('grid')}
              className={`p-1 rounded-md transition-colors ${
                viewMode === 'grid'
                  ? 'bg-white dark:bg-zinc-700 text-zinc-900 dark:text-zinc-100 shadow-2xs'
                  : 'text-zinc-400 hover:text-zinc-600'
              }`}
              title="Grid View"
            >
              <LayoutGrid className="w-3.5 h-3.5" />
            </button>
            <button
              onClick={() => setViewMode('table')}
              className={`p-1 rounded-md transition-colors ${
                viewMode === 'table'
                  ? 'bg-white dark:bg-zinc-700 text-zinc-900 dark:text-zinc-100 shadow-2xs'
                  : 'text-zinc-400 hover:text-zinc-600'
              }`}
              title="Table View"
            >
              <List className="w-3.5 h-3.5" />
            </button>
          </div>

          <button
            onClick={() => onSelectView('financials')}
            className="px-3 py-1.5 text-xs font-medium text-emerald-700 dark:text-emerald-300 bg-emerald-50 dark:bg-emerald-950/40 hover:bg-emerald-100 dark:hover:bg-emerald-900/60 rounded-lg border border-emerald-200 dark:border-emerald-800/80 transition-colors flex items-center gap-1.5 shadow-2xs"
            title="Open Financials & Budget Management"
          >
            <DollarSign className="w-3.5 h-3.5 text-emerald-500" />
            <span>Financials & Budget</span>
          </button>

          {canCreateProject && (
            <button
              onClick={onOpenCreateProject}
              className="px-3 py-1.5 text-xs font-medium text-white bg-indigo-600 hover:bg-indigo-700 rounded-lg shadow-2xs transition-colors flex items-center gap-1"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>New Project</span>
            </button>
          )}
        </div>
      </div>

      {/* Grid View */}
      {viewMode === 'grid' ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredProjects.map((project) => {
            const projectTasks = tasks.filter(t => t.projectId === project.id);
            const doneTasks = projectTasks.filter(t => t.status === 'DONE').length;
            const progress = projectTasks.length > 0 ? Math.round((doneTasks / projectTasks.length) * 100) : project.progress;
            const totalLoggedHours = projectTasks.reduce((acc, t) => acc + (t.loggedHours || 0), 0);
            const taskLaborCost = totalLoggedHours * 50; // $50/hr standard billable rate
            const totalSpent = (project.spent || 0) + taskLaborCost;
            const isOverBudget = project.budget > 0 && totalSpent > project.budget;
            const isNearBudget = project.budget > 0 && totalSpent >= project.budget * 0.8 && !isOverBudget;
            const manager = teamMembers.find(m => m.id === project.managerId);
            const pStyle = getPriorityBadgeColor(project.priority);

            return (
              <div
                key={project.id}
                onClick={() => handleOpenProjectBoard(project.id)}
                className="p-4 bg-white dark:bg-zinc-900 rounded-xl border border-zinc-200 dark:border-zinc-800 shadow-2xs hover:border-zinc-400 dark:hover:border-zinc-700 transition-all cursor-pointer flex flex-col justify-between group"
              >
                <div>
                  <div className="flex items-center justify-between mb-2.5">
                    <div className="flex items-center space-x-2">
                      <span
                        className="px-1.5 py-0.2 text-[10px] font-mono font-bold rounded"
                        style={{ backgroundColor: `${project.color}15`, color: project.color }}
                      >
                        {project.key}
                      </span>
                      <span className="text-[10px] font-medium text-zinc-400">
                        {project.category}
                      </span>
                    </div>

                    <div className="flex items-center space-x-1">
                      <span className={`text-[9px] px-1.5 py-0.2 rounded font-mono font-medium border ${pStyle.border} ${pStyle.bg} ${pStyle.text}`}>
                        {project.priority}
                      </span>
                      {onOpenInviteMember && (
                        <button
                          onClick={(e) => { e.stopPropagation(); onOpenInviteMember(project.id); }}
                          className="p-1 text-zinc-400 hover:text-indigo-600 rounded transition-colors"
                          title="Invite teammate to this project via Gmail"
                        >
                          <UserPlus className="w-3 h-3" />
                        </button>
                      )}
                      {canCreateProject && (
                        <button
                          onClick={(e) => handleDelete(e, project)}
                          className="p-1 text-zinc-400 hover:text-rose-600 rounded opacity-0 group-hover:opacity-100 transition-opacity"
                          title="Delete Project"
                        >
                          <Trash2 className="w-3 h-3" />
                        </button>
                      )}
                    </div>
                  </div>

                  <h3 className="text-sm font-semibold text-zinc-900 dark:text-zinc-100 group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors">
                    {project.name}
                  </h3>
                  <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-1 line-clamp-2 leading-relaxed">
                    {project.description}
                  </p>
                </div>

                <div className="mt-4 pt-3 border-t border-zinc-100 dark:border-zinc-800 space-y-2.5">
                  <div>
                    <div className="flex items-center justify-between text-xs mb-1">
                      <span className="text-[10px] text-zinc-400">Progress</span>
                      <span className="text-xs font-mono font-medium text-zinc-800 dark:text-zinc-200">{progress}%</span>
                    </div>
                    <div className="w-full bg-zinc-100 dark:bg-zinc-800 h-1.5 rounded-full overflow-hidden">
                      <div
                        className="h-full rounded-full transition-all duration-300"
                        style={{ width: `${progress}%`, backgroundColor: project.color }}
                      />
                    </div>
                  </div>

                  <div className="flex items-center justify-between text-[11px] text-zinc-400 pt-0.5">
                    <div className="flex items-center gap-1">
                      <Calendar className="w-3 h-3 text-zinc-400" />
                      <span>{formatDate(project.dueDate)}</span>
                    </div>

                    {/* Interactive Budget / Financials Pill */}
                    <button
                      type="button"
                      onClick={(e) => handleOpenFinancials(e, project)}
                      className={`flex items-center gap-1 font-mono text-[11px] px-2 py-0.5 rounded-md transition-colors cursor-pointer ${
                        isOverBudget
                          ? 'bg-rose-50 dark:bg-rose-950/50 text-rose-600 dark:text-rose-400 border border-rose-200 dark:border-rose-800 font-semibold'
                          : isNearBudget
                          ? 'bg-amber-50 dark:bg-amber-950/50 text-amber-600 dark:text-amber-400 border border-amber-200 dark:border-amber-800'
                          : 'bg-zinc-100 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-300 hover:bg-zinc-200 dark:hover:bg-zinc-700'
                      }`}
                      title={`Budget utilization: $${totalSpent.toLocaleString()} spent of $${project.budget.toLocaleString()} (${totalLoggedHours}h labor @ $50/hr + $${(project.spent || 0).toLocaleString()} direct expenses). Click to manage.`}
                    >
                      <DollarSign className={`w-3 h-3 ${isOverBudget ? 'text-rose-500' : isNearBudget ? 'text-amber-500' : 'text-emerald-500'}`} />
                      <span>${totalSpent.toLocaleString()} / ${project.budget.toLocaleString()}</span>
                    </button>

                    {manager && (
                      <img
                        src={manager.avatar}
                        alt={manager.name}
                        title={`Lead: ${manager.name}`}
                        className="w-5 h-5 rounded-full object-cover ring-1 ring-zinc-300 dark:ring-zinc-700"
                      />
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        /* Table View */
        <div className="bg-white dark:bg-zinc-900 rounded-xl border border-zinc-200 dark:border-zinc-800 shadow-2xs overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-zinc-50 dark:bg-zinc-800/60 text-zinc-400 uppercase font-mono text-[10px] border-b border-zinc-200 dark:border-zinc-800">
                <tr>
                  <th className="px-4 py-3">Project</th>
                  <th className="px-3 py-3">Category</th>
                  <th className="px-3 py-3">Priority</th>
                  <th className="px-3 py-3">Manager</th>
                  <th className="px-3 py-3">Progress</th>
                  <th className="px-3 py-3">Budget (Spent / Total)</th>
                  <th className="px-3 py-3">Due Date</th>
                  <th className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-100 dark:divide-zinc-800">
                {filteredProjects.map((p) => {
                  const manager = teamMembers.find(m => m.id === p.managerId);
                  const pStyle = getPriorityBadgeColor(p.priority);
                  const pTasks = tasks.filter(t => t.projectId === p.id);
                  const pDone = pTasks.filter(t => t.status === 'DONE').length;
                  const pProg = pTasks.length > 0 ? Math.round((pDone / pTasks.length) * 100) : p.progress;
                  const pLogged = pTasks.reduce((acc, t) => acc + (t.loggedHours || 0), 0);
                  const pTotalSpent = (p.spent || 0) + (pLogged * 50);

                  return (
                    <tr
                      key={p.id}
                      onClick={() => handleOpenProjectBoard(p.id)}
                      className="hover:bg-zinc-50 dark:hover:bg-zinc-800/50 cursor-pointer transition-colors"
                    >
                      <td className="px-4 py-3">
                        <div className="flex items-center space-x-2">
                          <span
                            className="px-1.5 py-0.2 text-[10px] font-mono font-bold rounded"
                            style={{ backgroundColor: `${p.color}15`, color: p.color }}
                          >
                            {p.key}
                          </span>
                          <div>
                            <p className="font-medium text-zinc-900 dark:text-zinc-100">{p.name}</p>
                            <p className="text-[10px] text-zinc-400 line-clamp-1">{p.description}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-3 py-3 text-zinc-600 dark:text-zinc-400">{p.category}</td>
                      <td className="px-3 py-3">
                        <span className={`text-[9px] px-1.5 py-0.2 rounded font-mono font-medium border ${pStyle.border} ${pStyle.bg} ${pStyle.text}`}>
                          {p.priority}
                        </span>
                      </td>
                      <td className="px-3 py-3">
                        <div className="flex items-center space-x-1.5">
                          <img src={manager?.avatar} alt="" className="w-4 h-4 rounded-full object-cover" />
                          <span className="text-zinc-700 dark:text-zinc-300">{manager?.name}</span>
                        </div>
                      </td>
                      <td className="px-3 py-3">
                        <div className="w-20">
                          <span className="text-[10px] font-mono mb-0.5 block">{pProg}%</span>
                          <div className="w-full bg-zinc-200 dark:bg-zinc-700 h-1 rounded-full overflow-hidden">
                            <div className="h-full bg-indigo-500 rounded-full" style={{ width: `${pProg}%` }} />
                          </div>
                        </div>
                      </td>
                      <td className="px-3 py-3 font-mono text-zinc-700 dark:text-zinc-300">
                        <button
                          type="button"
                          onClick={(e) => handleOpenFinancials(e, p)}
                          className="hover:underline flex items-center gap-1"
                        >
                          <DollarSign className="w-3 h-3 text-emerald-500" />
                          <span>${pTotalSpent.toLocaleString()} / ${p.budget.toLocaleString()}</span>
                        </button>
                      </td>
                      <td className="px-3 py-3 text-zinc-400">{formatDate(p.dueDate)}</td>
                      <td className="px-4 py-3 text-right">
                        <button
                          onClick={(e) => handleDelete(e, p)}
                          className="p-1 text-zinc-400 hover:text-rose-600 rounded hover:bg-rose-50 dark:hover:bg-rose-950/40"
                          title="Delete Project"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Project Financials & Budget Modal */}
      {financialsProject && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 overflow-y-auto animate-in fade-in"
          role="dialog"
          aria-modal="true"
          aria-label="Project Financials & Budget"
          onClick={(e) => { if (e.target === e.currentTarget) setFinancialsProject(null); }}
        >
          <div className="relative w-full max-w-md bg-white dark:bg-zinc-900 rounded-xl shadow-2xl border border-zinc-200 dark:border-zinc-800 p-5 space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-zinc-200 dark:border-zinc-800">
              <div className="flex items-center space-x-2">
                <div className="p-1.5 bg-emerald-50 dark:bg-emerald-950/50 text-emerald-600 dark:text-emerald-400 rounded-lg">
                  <DollarSign className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">
                    Project Financials & Budget
                  </h3>
                  <p className="text-[11px] text-zinc-400 font-mono">
                    [{financialsProject.key}] {financialsProject.name}
                  </p>
                </div>
              </div>
              <button
                onClick={() => setFinancialsProject(null)}
                className="p-1 text-zinc-400 hover:text-zinc-600 dark:hover:text-zinc-200 rounded transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Financial Summary KPIs */}
            {(() => {
              const pTasks = tasks.filter(t => t.projectId === financialsProject.id);
              const pLoggedHours = pTasks.reduce((acc, t) => acc + (t.loggedHours || 0), 0);
              const pLaborCost = pLoggedHours * 50;
              const pTotalSpend = (Number(editExpensesInput) || 0) + pLaborCost;
              const pBudget = Number(editBudgetInput) || 0;
              const pRemaining = pBudget - pTotalSpend;
              const pBurnPercent = pBudget > 0 ? Math.round((pTotalSpend / pBudget) * 100) : 0;

              return (
                <div className="space-y-3.5">
                  <div className="grid grid-cols-3 gap-2 text-center">
                    <div className="p-2.5 bg-zinc-50 dark:bg-zinc-950 rounded-lg border border-zinc-200 dark:border-zinc-800">
                      <span className="text-[9px] uppercase font-mono text-zinc-400 block">Total Spend</span>
                      <span className="text-xs font-bold font-mono text-zinc-900 dark:text-zinc-100 mt-0.5 block">
                        ${pTotalSpend.toLocaleString()}
                      </span>
                    </div>
                    <div className="p-2.5 bg-zinc-50 dark:bg-zinc-950 rounded-lg border border-zinc-200 dark:border-zinc-800">
                      <span className="text-[9px] uppercase font-mono text-zinc-400 block">Remaining</span>
                      <span className={`text-xs font-bold font-mono mt-0.5 block ${pRemaining < 0 ? 'text-rose-600' : 'text-emerald-600 dark:text-emerald-400'}`}>
                        ${pRemaining.toLocaleString()}
                      </span>
                    </div>
                    <div className="p-2.5 bg-zinc-50 dark:bg-zinc-950 rounded-lg border border-zinc-200 dark:border-zinc-800">
                      <span className="text-[9px] uppercase font-mono text-zinc-400 block">Burn Rate</span>
                      <span className={`text-xs font-bold font-mono mt-0.5 block ${pBurnPercent > 100 ? 'text-rose-600' : pBurnPercent > 80 ? 'text-amber-500' : 'text-indigo-600 dark:text-indigo-400'}`}>
                        {pBurnPercent}%
                      </span>
                    </div>
                  </div>

                  {/* Labor breakdown */}
                  <div className="p-3 bg-zinc-50 dark:bg-zinc-950 rounded-lg border border-zinc-200 dark:border-zinc-800 text-xs space-y-1.5">
                    <div className="flex items-center justify-between text-zinc-500 dark:text-zinc-400">
                      <span className="flex items-center gap-1">
                        <Clock className="w-3.5 h-3.5 text-zinc-400" />
                        Task Logged Hours ({pLoggedHours} hrs @ $50/hr):
                      </span>
                      <strong className="font-mono text-zinc-800 dark:text-zinc-200">${pLaborCost.toLocaleString()}</strong>
                    </div>
                    <div className="flex items-center justify-between text-zinc-500 dark:text-zinc-400">
                      <span>Direct Project Expenses:</span>
                      <strong className="font-mono text-zinc-800 dark:text-zinc-200">${(Number(editExpensesInput) || 0).toLocaleString()}</strong>
                    </div>
                  </div>

                  {/* Edit Form */}
                  <form onSubmit={handleSaveFinancials} className="space-y-3 pt-1">
                    <div>
                      <label className="block text-[10px] font-semibold uppercase text-zinc-400 mb-1">
                        Allocated Project Budget ($)
                      </label>
                      <input
                        type="number"
                        min={0}
                        step={100}
                        value={editBudgetInput}
                        onChange={(e) => setEditBudgetInput(Number(e.target.value))}
                        className="w-full text-xs font-mono bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-lg px-3 py-1.5 text-zinc-800 dark:text-zinc-200 focus:outline-none"
                      />
                    </div>

                    <div>
                      <label className="block text-[10px] font-semibold uppercase text-zinc-400 mb-1">
                        Additional Direct Expenses ($)
                      </label>
                      <input
                        type="number"
                        min={0}
                        step={50}
                        value={editExpensesInput}
                        onChange={(e) => setEditExpensesInput(Number(e.target.value))}
                        className="w-full text-xs font-mono bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-lg px-3 py-1.5 text-zinc-800 dark:text-zinc-200 focus:outline-none"
                      />
                    </div>

                    <div className="flex justify-end gap-2 pt-2">
                      <button
                        type="button"
                        onClick={() => setFinancialsProject(null)}
                        className="px-3 py-1.5 text-xs text-zinc-600 dark:text-zinc-400 hover:bg-zinc-100 dark:hover:bg-zinc-800 rounded-lg"
                      >
                        Cancel
                      </button>
                      <button
                        type="submit"
                        className="px-4 py-1.5 text-xs font-medium text-white bg-indigo-600 hover:bg-indigo-700 rounded-lg shadow-2xs"
                      >
                        Save Financials
                      </button>
                    </div>
                  </form>
                </div>
              );
            })()}
          </div>
        </div>
      )}
    </div>
  );
};

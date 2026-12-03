import React, { useState } from 'react';
import {
  DollarSign,
  TrendingUp,
  Clock,
  AlertTriangle,
  CheckCircle2,
  PieChart as PieIcon,
  BarChart3,
  Edit3,
  Plus,
  ArrowUpRight,
  Receipt,
  Download,
  FileSpreadsheet,
  X,
  Wallet,
  Building2,
  FolderKanban
} from 'lucide-react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
  Cell,
  PieChart,
  Pie
} from 'recharts';
import { useTenant } from '../../context/TenantContext';
import { useAuth } from '../../context/AuthContext';
import { formatDate, exportToCSV, exportToJSON } from '../../utils/helpers';
import { Project, ViewType } from '../../types';
import { useToast, ProgressRing } from '../ui/index';

interface FinancialsViewProps {
  onSelectView?: (view: ViewType) => void;
}

export const FinancialsView: React.FC<FinancialsViewProps> = ({ onSelectView }) => {
  const { currentTenant, projects, tasks, teamMembers, updateProject } = useTenant();
  const { canCreateProject } = useAuth();
  const { addToast } = useToast();

  const [selectedProjectForEdit, setSelectedProjectForEdit] = useState<Project | null>(null);
  const [budgetInput, setBudgetInput] = useState<number>(0);
  const [expensesInput, setExpensesInput] = useState<number>(0);
  const [expenseNote, setExpenseNote] = useState<string>('');
  const [filterHealth, setFilterHealth] = useState<'ALL' | 'HEALTHY' | 'WARNING' | 'OVER_BUDGET'>('ALL');

  // Compute detailed financial metrics for each project
  const projectFinancials = projects.map(p => {
    const pTasks = tasks.filter(t => t.projectId === p.id);
    const loggedHours = pTasks.reduce((acc, t) => acc + (t.loggedHours || 0), 0);
    const laborCost = loggedHours * 50; // $50/hr standard developer billable rate
    const directExpenses = p.spent || 0;
    const totalSpent = directExpenses + laborCost;
    const budget = p.budget || 0;
    const remaining = budget - totalSpent;
    const burnPercent = budget > 0 ? Math.round((totalSpent / budget) * 100) : 0;
    const manager = teamMembers.find(m => m.id === p.managerId);

    let status: 'HEALTHY' | 'WARNING' | 'OVER_BUDGET' = 'HEALTHY';
    if (burnPercent > 100) status = 'OVER_BUDGET';
    else if (burnPercent >= 80) status = 'WARNING';

    return {
      project: p,
      manager,
      taskCount: pTasks.length,
      loggedHours,
      laborCost,
      directExpenses,
      totalSpent,
      budget,
      remaining,
      burnPercent,
      status
    };
  });

  // Overall Tenant-Wide Totals
  const totalAllocatedBudget = projectFinancials.reduce((acc, pf) => acc + pf.budget, 0);
  const totalLaborCost = projectFinancials.reduce((acc, pf) => acc + pf.laborCost, 0);
  const totalDirectExpenses = projectFinancials.reduce((acc, pf) => acc + pf.directExpenses, 0);
  const totalExpenditure = totalLaborCost + totalDirectExpenses;
  const netRemainingFunds = totalAllocatedBudget - totalExpenditure;
  const overallBurnRate = totalAllocatedBudget > 0 ? Math.round((totalExpenditure / totalAllocatedBudget) * 100) : 0;
  const totalLoggedHours = projectFinancials.reduce((acc, pf) => acc + pf.loggedHours, 0);

  // Filtered project list
  const filteredList = projectFinancials.filter(pf => {
    if (filterHealth === 'ALL') return true;
    return pf.status === filterHealth;
  });

  // Chart data: Budget vs Actual spend by project
  const chartData = projectFinancials.map(pf => ({
    name: pf.project.key || pf.project.name.slice(0, 8),
    fullName: pf.project.name,
    budget: pf.budget,
    spent: pf.totalSpent,
    labor: pf.laborCost,
    expenses: pf.directExpenses
  }));

  // Pie data: Labor vs Direct Expenses
  const costDistributionData = [
    { name: 'Task Labor Costs ($50/hr)', value: totalLaborCost, color: '#6366f1' },
    { name: 'Direct Project Expenses', value: totalDirectExpenses, color: '#10b981' },
  ].filter(d => d.value > 0);

  const handleOpenEdit = (project: Project) => {
    setSelectedProjectForEdit(project);
    setBudgetInput(project.budget);
    setExpensesInput(project.spent || 0);
    setExpenseNote('');
  };

  const handleSaveBudget = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedProjectForEdit) return;

    const newBudget = Math.max(0, Number(budgetInput) || 0);
    const newExpenses = Math.max(0, Number(expensesInput) || 0);

    updateProject(selectedProjectForEdit.id, {
      budget: newBudget,
      spent: newExpenses
    });

    addToast({
      type: 'success',
      title: 'Budget updated',
      message: `"${selectedProjectForEdit.name}" budget set to $${newBudget.toLocaleString()} (Expenses: $${newExpenses.toLocaleString()}).`
    });

    setSelectedProjectForEdit(null);
  };

  const handleExportFinancialsCSV = () => {
    const rows = projectFinancials.map(pf => ({
      ProjectKey: pf.project.key,
      ProjectName: pf.project.name,
      Category: pf.project.category,
      Manager: pf.manager?.name || 'Unassigned',
      AllocatedBudget: pf.budget,
      LoggedHours: pf.loggedHours,
      LaborCost: pf.laborCost,
      DirectExpenses: pf.directExpenses,
      TotalSpent: pf.totalSpent,
      RemainingFunds: pf.remaining,
      BurnRatePercent: `${pf.burnPercent}%`,
      HealthStatus: pf.status,
      Tenant: currentTenant.name
    }));

    exportToCSV(`${currentTenant.slug}-financial-report`, rows);
    addToast({ type: 'success', title: 'Financial report exported', message: `${rows.length} project financial rows saved.` });
  };

  return (
    <div className="space-y-5 animate-in fade-in" role="region" aria-label="Financials and Budget Management">
      {/* ── Executive Financial Header ── */}
      <div className="p-4 md:p-5 bg-white dark:bg-zinc-900 rounded-xl border border-zinc-200 dark:border-zinc-800 shadow-2xs flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1 flex-wrap">
            <span className="inline-flex items-center gap-1.5 px-2 py-0.5 text-[10px] font-mono font-medium bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-400 rounded-md border border-emerald-200 dark:border-emerald-800/60">
              <Wallet className="w-3 h-3 text-emerald-500" />
              Capital & Cost Governance (PS-73-076)
            </span>
            <span className="text-zinc-400 text-xs">•</span>
            <span className="text-xs text-zinc-500 dark:text-zinc-400 font-mono">
              Organization: <strong>{currentTenant.name}</strong>
            </span>
          </div>
          <h1 className="text-lg md:text-xl font-bold tracking-tight text-zinc-900 dark:text-zinc-100 flex items-center gap-2">
            <DollarSign className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
            Financials & Budget Management
          </h1>
          <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-0.5">
            Manage project budgets, log operational expenses, and monitor real-time developer labor burn rates.
          </p>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          <button
            onClick={handleExportFinancialsCSV}
            className="px-3 py-1.5 text-xs font-medium text-zinc-700 dark:text-zinc-300 bg-zinc-100 dark:bg-zinc-800 hover:bg-zinc-200 dark:hover:bg-zinc-700 rounded-lg border border-zinc-200 dark:border-zinc-700/80 transition-colors flex items-center gap-1.5"
            title="Download Financial CSV Audit Sheet"
          >
            <FileSpreadsheet className="w-3.5 h-3.5 text-emerald-500" />
            <span>Export CSV</span>
          </button>
          {projects.length > 0 ? (
            <button
              onClick={() => handleOpenEdit(projects[0])}
              className="px-3.5 py-1.5 text-xs font-medium text-white bg-indigo-600 hover:bg-indigo-700 rounded-lg shadow-2xs transition-colors flex items-center gap-1"
            >
              <Edit3 className="w-3.5 h-3.5" />
              <span>Update Project Budget</span>
            </button>
          ) : (
            <button
              onClick={() => onSelectView?.('projects')}
              className="px-3.5 py-1.5 text-xs font-medium text-white bg-indigo-600 hover:bg-indigo-700 rounded-lg shadow-2xs transition-colors flex items-center gap-1"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Create Project & Allocate Budget</span>
            </button>
          )}
        </div>
      </div>

      {/* ── Financial KPI Metrics ── */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
        {/* Total Allocated Budget */}
        <div className="p-4 bg-white dark:bg-zinc-900 rounded-xl border border-zinc-200 dark:border-zinc-800 shadow-2xs flex flex-col justify-between">
          <div className="flex items-center justify-between text-zinc-400">
            <span className="text-[11px] font-medium uppercase tracking-wider text-zinc-400">Total Allocated Budget</span>
            <Wallet className="w-4 h-4 text-indigo-500" />
          </div>
          <div className="mt-2.5 flex items-baseline justify-between">
            <span className="text-2xl font-bold font-mono tracking-tight text-zinc-900 dark:text-zinc-100">
              ${totalAllocatedBudget.toLocaleString()}
            </span>
            <span className="text-[11px] text-zinc-400 font-mono">{projects.length} Projects</span>
          </div>
          <p className="mt-2 text-[10px] text-zinc-400 truncate">Total authorized capital envelope</p>
        </div>

        {/* Total Expenditure */}
        <div className="p-4 bg-white dark:bg-zinc-900 rounded-xl border border-zinc-200 dark:border-zinc-800 shadow-2xs flex flex-col justify-between">
          <div className="flex items-center justify-between text-zinc-400">
            <span className="text-[11px] font-medium uppercase tracking-wider text-zinc-400">Total Expenditure</span>
            <DollarSign className="w-4 h-4 text-emerald-500" />
          </div>
          <div className="mt-2.5 flex items-baseline justify-between">
            <span className="text-2xl font-bold font-mono tracking-tight text-zinc-900 dark:text-zinc-100">
              ${totalExpenditure.toLocaleString()}
            </span>
            <span className="text-[11px] text-zinc-500 font-mono">
              ${totalLaborCost.toLocaleString()} labor
            </span>
          </div>
          <p className="mt-2 text-[10px] text-zinc-400 truncate">
            {totalLoggedHours}h billable labor + ${totalDirectExpenses.toLocaleString()} expenses
          </p>
        </div>

        {/* Remaining Net Funds */}
        <div className="p-4 bg-white dark:bg-zinc-900 rounded-xl border border-zinc-200 dark:border-zinc-800 shadow-2xs flex flex-col justify-between">
          <div className="flex items-center justify-between text-zinc-400">
            <span className="text-[11px] font-medium uppercase tracking-wider text-zinc-400">Net Remaining Funds</span>
            <Receipt className="w-4 h-4 text-amber-500" />
          </div>
          <div className="mt-2.5 flex items-baseline justify-between">
            <span className={`text-2xl font-bold font-mono tracking-tight ${netRemainingFunds < 0 ? 'text-rose-600' : 'text-emerald-600 dark:text-emerald-400'}`}>
              ${netRemainingFunds.toLocaleString()}
            </span>
            <span className="text-[11px] font-mono text-zinc-400">
              {netRemainingFunds < 0 ? 'Deficit' : 'Available'}
            </span>
          </div>
          <p className="mt-2 text-[10px] text-zinc-400 truncate">
            {netRemainingFunds >= 0 ? 'Surplus capital in reserve' : 'Over budget envelope!'}
          </p>
        </div>

        {/* Overall Burn Rate */}
        <div className="p-4 bg-white dark:bg-zinc-900 rounded-xl border border-zinc-200 dark:border-zinc-800 shadow-2xs flex items-center justify-between">
          <div>
            <span className="text-[11px] font-medium uppercase tracking-wider text-zinc-400">Capital Burn Rate</span>
            <div className="mt-1 flex items-baseline gap-1.5">
              <span className={`text-2xl font-bold font-mono tracking-tight ${overallBurnRate > 100 ? 'text-rose-600' : overallBurnRate > 80 ? 'text-amber-500' : 'text-zinc-900 dark:text-zinc-100'}`}>
                {overallBurnRate}%
              </span>
            </div>
            <span className="text-[10px] text-zinc-400">
              {overallBurnRate > 100 ? '🔴 Over Budget' : overallBurnRate > 80 ? '🟡 Near Cap' : '🟢 Healthy'}
            </span>
          </div>
          <ProgressRing
            value={Math.min(100, overallBurnRate)}
            size={48}
            strokeWidth={4}
            color={overallBurnRate > 100 ? '#e11d48' : overallBurnRate > 80 ? '#f59e0b' : '#10b981'}
          >
            <span className="text-[10px] font-mono font-bold text-zinc-800 dark:text-zinc-200">{overallBurnRate}%</span>
          </ProgressRing>
        </div>
      </div>

      {/* ── Visual Financial Analytics Charts ── */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        {/* Budget vs Spend Comparison Bar Chart */}
        <div className="lg:col-span-2 p-4 md:p-5 bg-white dark:bg-zinc-900 rounded-xl border border-zinc-200 dark:border-zinc-800 shadow-2xs">
          <div className="flex items-center justify-between mb-3">
            <div>
              <h3 className="text-xs font-semibold text-zinc-900 dark:text-zinc-100 flex items-center gap-1.5">
                <BarChart3 className="w-3.5 h-3.5 text-indigo-500" />
                Budget vs. Actual Expenditure by Project
              </h3>
              <p className="text-[11px] text-zinc-400 mt-0.5">
                Comparison of authorized budget vs accumulated labor + direct expenses
              </p>
            </div>
            <span className="text-[10px] font-mono text-zinc-400 bg-zinc-100 dark:bg-zinc-800 px-2 py-0.5 rounded">
              USD ($)
            </span>
          </div>

          <div className="h-60 w-full" role="img" aria-label="Budget vs Actual Spend Chart">
            {chartData.length === 0 ? (
              <div className="h-full flex items-center justify-center text-xs text-zinc-400">
                No project budget records found.
              </div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={chartData} margin={{ top: 10, right: 10, left: -15, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#27272a" opacity={0.3} />
                  <XAxis dataKey="name" tick={{ fontSize: 10, fill: '#71717a' }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fontSize: 10, fill: '#71717a' }} axisLine={false} tickLine={false} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#18181b',
                      border: '1px solid #27272a',
                      borderRadius: '8px',
                      fontSize: '11px',
                      color: '#f4f4f5'
                    }}
                    formatter={(value: any) => [`$${Number(value).toLocaleString()}`, '']}
                  />
                  <Legend wrapperStyle={{ fontSize: '11px', paddingTop: '8px' }} />
                  <Bar dataKey="budget" name="Allocated Budget" fill="#4f46e5" radius={[4, 4, 0, 0]} />
                  <Bar dataKey="spent" name="Actual Total Spend" fill="#10b981" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            )}
          </div>
        </div>

        {/* Cost Type Distribution */}
        <div className="p-4 md:p-5 bg-white dark:bg-zinc-900 rounded-xl border border-zinc-200 dark:border-zinc-800 shadow-2xs flex flex-col">
          <div>
            <h3 className="text-xs font-semibold text-zinc-900 dark:text-zinc-100 flex items-center gap-1.5">
              <PieIcon className="w-3.5 h-3.5 text-indigo-500" />
              Expenditure Breakdown
            </h3>
            <p className="text-[11px] text-zinc-400 mt-0.5">Labor billables vs direct expenses</p>
          </div>

          <div className="h-44 w-full my-auto" role="img" aria-label="Cost Distribution Pie Chart">
            {costDistributionData.length === 0 ? (
              <div className="h-full flex items-center justify-center text-xs text-zinc-400">
                $0 total spent across all projects.
              </div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={costDistributionData}
                    cx="50%"
                    cy="50%"
                    innerRadius={38}
                    outerRadius={60}
                    paddingAngle={3}
                    dataKey="value"
                  >
                    {costDistributionData.map((entry, index) => (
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
                    formatter={(val: any) => [`$${Number(val).toLocaleString()}`, '']}
                  />
                </PieChart>
              </ResponsiveContainer>
            )}
          </div>

          <div className="space-y-1.5 pt-2 border-t border-zinc-100 dark:border-zinc-800 text-xs">
            <div className="flex items-center justify-between text-zinc-600 dark:text-zinc-400">
              <span className="flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-indigo-500 inline-block" />
                Labor Costs ({totalLoggedHours}h @ $50/hr):
              </span>
              <strong className="font-mono text-zinc-800 dark:text-zinc-200">
                ${totalLaborCost.toLocaleString()}
              </strong>
            </div>
            <div className="flex items-center justify-between text-zinc-600 dark:text-zinc-400">
              <span className="flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-emerald-500 inline-block" />
                Direct Project Expenses:
              </span>
              <strong className="font-mono text-zinc-800 dark:text-zinc-200">
                ${totalDirectExpenses.toLocaleString()}
              </strong>
            </div>
          </div>
        </div>
      </div>

      {/* ── Project Financial Ledger & Budget Editor Table ── */}
      <div className="bg-white dark:bg-zinc-900 rounded-xl border border-zinc-200 dark:border-zinc-800 shadow-2xs overflow-hidden">
        {/* Table Toolbar */}
        <div className="p-4 border-b border-zinc-200 dark:border-zinc-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h3 className="text-sm font-semibold text-zinc-900 dark:text-zinc-100 flex items-center gap-2">
              <FolderKanban className="w-4 h-4 text-indigo-500" />
              Project Financial Ledger & Budget Controls
            </h3>
            <p className="text-xs text-zinc-400 mt-0.5">
              Click "Edit Budget" on any row to adjust budget allocations or log direct project expenses.
            </p>
          </div>

          <div className="flex items-center gap-2">
            <select
              value={filterHealth}
              onChange={(e) => setFilterHealth(e.target.value as any)}
              className="text-xs px-2.5 py-1.5 bg-zinc-100 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700/80 rounded-lg text-zinc-700 dark:text-zinc-300 focus:outline-none"
            >
              <option value="ALL">All Health States</option>
              <option value="HEALTHY">🟢 On Track (&lt;80%)</option>
              <option value="WARNING">🟡 Near Budget (80-100%)</option>
              <option value="OVER_BUDGET">🔴 Over Budget (&gt;100%)</option>
            </select>
          </div>
        </div>

        {/* Ledger Table */}
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-zinc-50 dark:bg-zinc-800/60 text-zinc-400 uppercase font-mono text-[10px] border-b border-zinc-200 dark:border-zinc-800">
              <tr>
                <th className="px-4 py-3">Project</th>
                <th className="px-3 py-3">Lead Manager</th>
                <th className="px-3 py-3">Allocated Budget</th>
                <th className="px-3 py-3">Task Labor Cost</th>
                <th className="px-3 py-3">Direct Expenses</th>
                <th className="px-3 py-3">Total Spend</th>
                <th className="px-3 py-3">Remaining</th>
                <th className="px-3 py-3">Burn Rate</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-100 dark:divide-zinc-800">
              {filteredList.length === 0 ? (
                <tr>
                  <td colSpan={9} className="py-12 text-center text-xs text-zinc-400">
                    <p className="font-semibold text-zinc-700 dark:text-zinc-200">No project financial records found.</p>
                    <p className="text-[11px] text-zinc-400 mt-1">Create a project to allocate money, track billable labor, and log expenses.</p>
                    {onSelectView && (
                      <button
                        onClick={() => onSelectView('projects')}
                        className="mt-3 px-3 py-1.5 text-xs font-medium bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors inline-flex items-center gap-1 shadow-2xs"
                      >
                        <Plus className="w-3.5 h-3.5" />
                        <span>Go to Projects</span>
                      </button>
                    )}
                  </td>
                </tr>
              ) : (
                filteredList.map((pf) => (
                  <tr
                    key={pf.project.id}
                    className="hover:bg-zinc-50 dark:hover:bg-zinc-800/50 transition-colors"
                  >
                    {/* Project */}
                    <td className="px-4 py-3">
                      <div className="flex items-center space-x-2">
                        <span
                          className="px-1.5 py-0.2 text-[10px] font-mono font-bold rounded flex-shrink-0"
                          style={{ backgroundColor: `${pf.project.color}15`, color: pf.project.color }}
                        >
                          {pf.project.key}
                        </span>
                        <div>
                          <div className="font-medium text-zinc-900 dark:text-zinc-100">{pf.project.name}</div>
                          <div className="text-[10px] text-zinc-400">{pf.project.category}</div>
                        </div>
                      </div>
                    </td>

                    {/* Manager */}
                    <td className="px-3 py-3 text-zinc-600 dark:text-zinc-400">
                      <div className="flex items-center space-x-1.5">
                        {pf.manager && (
                          <img
                            src={pf.manager.avatar}
                            alt=""
                            className="w-4 h-4 rounded-full object-cover"
                            crossOrigin="anonymous"
                          />
                        )}
                        <span>{pf.manager?.name || 'Unassigned'}</span>
                      </div>
                    </td>

                    {/* Allocated Budget */}
                    <td className="px-3 py-3 font-mono font-semibold text-zinc-900 dark:text-zinc-100">
                      ${pf.budget.toLocaleString()}
                    </td>

                    {/* Labor Cost */}
                    <td className="px-3 py-3 font-mono text-zinc-600 dark:text-zinc-400">
                      <div>${pf.laborCost.toLocaleString()}</div>
                      <div className="text-[10px] text-zinc-400">({pf.loggedHours} hrs @ $50/h)</div>
                    </td>

                    {/* Direct Expenses */}
                    <td className="px-3 py-3 font-mono text-zinc-600 dark:text-zinc-400">
                      ${pf.directExpenses.toLocaleString()}
                    </td>

                    {/* Total Spend */}
                    <td className="px-3 py-3 font-mono font-bold text-zinc-800 dark:text-zinc-200">
                      ${pf.totalSpent.toLocaleString()}
                    </td>

                    {/* Remaining */}
                    <td className="px-3 py-3 font-mono font-bold">
                      <span className={pf.remaining < 0 ? 'text-rose-600' : 'text-emerald-600 dark:text-emerald-400'}>
                        ${pf.remaining.toLocaleString()}
                      </span>
                    </td>

                    {/* Burn Rate */}
                    <td className="px-3 py-3">
                      <div className="w-24 space-y-1">
                        <div className="flex items-center justify-between text-[10px] font-mono">
                          <span className={pf.burnPercent > 100 ? 'text-rose-600 font-bold' : pf.burnPercent > 80 ? 'text-amber-500 font-bold' : 'text-zinc-600 dark:text-zinc-300'}>
                            {pf.burnPercent}%
                          </span>
                          <span className="text-[9px] text-zinc-400">
                            {pf.burnPercent > 100 ? 'ALERT' : pf.burnPercent > 80 ? 'WARN' : 'OK'}
                          </span>
                        </div>
                        <div className="w-full bg-zinc-200 dark:bg-zinc-700 h-1 rounded-full overflow-hidden">
                          <div
                            className={`h-full rounded-full transition-all duration-300 ${
                              pf.burnPercent > 100
                                ? 'bg-rose-600'
                                : pf.burnPercent > 80
                                ? 'bg-amber-500'
                                : 'bg-emerald-500'
                            }`}
                            style={{ width: `${Math.min(100, pf.burnPercent)}%` }}
                          />
                        </div>
                      </div>
                    </td>

                    {/* Actions */}
                    <td className="px-4 py-3 text-right">
                      <button
                        onClick={() => handleOpenEdit(pf.project)}
                        className="px-2.5 py-1 text-xs font-medium text-indigo-600 dark:text-indigo-400 bg-indigo-50 dark:bg-indigo-950/40 hover:bg-indigo-100 dark:hover:bg-indigo-900/60 rounded-lg transition-colors inline-flex items-center gap-1"
                        title="Edit Project Budget & Direct Expenses"
                      >
                        <Edit3 className="w-3 h-3" />
                        <span>Update Money</span>
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* ── Interactive Project Budget & Expense Editor Modal ── */}
      {selectedProjectForEdit && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 overflow-y-auto animate-in fade-in"
          role="dialog"
          aria-modal="true"
          aria-label="Update Project Budget and Expenses"
          onClick={(e) => { if (e.target === e.currentTarget) setSelectedProjectForEdit(null); }}
        >
          <div className="relative w-full max-w-md bg-white dark:bg-zinc-900 rounded-xl shadow-2xl border border-zinc-200 dark:border-zinc-800 p-5 space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-zinc-200 dark:border-zinc-800">
              <div className="flex items-center space-x-2">
                <div className="p-1.5 bg-emerald-50 dark:bg-emerald-950/50 text-emerald-600 dark:text-emerald-400 rounded-lg">
                  <DollarSign className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">
                    Update Project Budget & Expenses
                  </h3>
                  <p className="text-[11px] text-zinc-400 font-mono">
                    [{selectedProjectForEdit.key}] {selectedProjectForEdit.name}
                  </p>
                </div>
              </div>
              <button
                onClick={() => setSelectedProjectForEdit(null)}
                className="p-1 text-zinc-400 hover:text-zinc-600 dark:hover:text-zinc-200 rounded transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {(() => {
              const pTasks = tasks.filter(t => t.projectId === selectedProjectForEdit.id);
              const pLoggedHours = pTasks.reduce((acc, t) => acc + (t.loggedHours || 0), 0);
              const pLaborCost = pLoggedHours * 50;
              const pTotalSpend = (Number(expensesInput) || 0) + pLaborCost;
              const pBudget = Number(budgetInput) || 0;
              const pRemaining = pBudget - pTotalSpend;
              const pBurnPercent = pBudget > 0 ? Math.round((pTotalSpend / pBudget) * 100) : 0;

              return (
                <div className="space-y-3.5">
                  {/* Financial KPI preview */}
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

                  {/* Labor cost indicator */}
                  <div className="p-3 bg-zinc-50 dark:bg-zinc-950 rounded-lg border border-zinc-200 dark:border-zinc-800 text-xs space-y-1">
                    <div className="flex items-center justify-between text-zinc-600 dark:text-zinc-400">
                      <span className="flex items-center gap-1">
                        <Clock className="w-3.5 h-3.5 text-zinc-400" />
                        Task Logged Hours ({pLoggedHours} hrs @ $50/hr):
                      </span>
                      <strong className="font-mono text-zinc-800 dark:text-zinc-200">
                        ${pLaborCost.toLocaleString()}
                      </strong>
                    </div>
                    <p className="text-[10px] text-zinc-400">
                      Labor costs are automatically computed whenever team members log hours on tasks.
                    </p>
                  </div>

                  {/* Form */}
                  <form onSubmit={handleSaveBudget} className="space-y-3 pt-1">
                    <div>
                      <label className="block text-[10px] font-semibold uppercase text-zinc-400 mb-1">
                        Allocated Project Budget ($) <span className="text-rose-500">*</span>
                      </label>
                      <input
                        type="number"
                        min={0}
                        step={50}
                        required
                        value={budgetInput}
                        onChange={(e) => setBudgetInput(Number(e.target.value))}
                        className="w-full text-xs font-mono bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-lg px-3 py-1.5 text-zinc-800 dark:text-zinc-200 focus:outline-none focus:border-indigo-500"
                        placeholder="e.g. 5000"
                      />
                    </div>

                    <div>
                      <label className="block text-[10px] font-semibold uppercase text-zinc-400 mb-1">
                        Additional Direct Project Expenses ($)
                      </label>
                      <input
                        type="number"
                        min={0}
                        step={25}
                        value={expensesInput}
                        onChange={(e) => setExpensesInput(Number(e.target.value))}
                        className="w-full text-xs font-mono bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-lg px-3 py-1.5 text-zinc-800 dark:text-zinc-200 focus:outline-none focus:border-indigo-500"
                        placeholder="e.g. 450"
                      />
                    </div>

                    <div className="flex justify-end gap-2 pt-2 border-t border-zinc-100 dark:border-zinc-800">
                      <button
                        type="button"
                        onClick={() => setSelectedProjectForEdit(null)}
                        className="px-3 py-1.5 text-xs text-zinc-600 dark:text-zinc-400 hover:bg-zinc-100 dark:hover:bg-zinc-800 rounded-lg transition-colors"
                      >
                        Cancel
                      </button>
                      <button
                        type="submit"
                        className="px-4 py-1.5 text-xs font-medium text-white bg-indigo-600 hover:bg-indigo-700 rounded-lg shadow-2xs transition-colors"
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

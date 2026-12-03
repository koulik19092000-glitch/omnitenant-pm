import React from 'react';
import {
  LayoutDashboard,
  Trello,
  FolderKanban,
  CalendarDays,
  DollarSign,
  FileText,
  Users,
  BarChart3,
  Settings,
  ShieldCheck,
  Award,
  HardDrive,
  FolderPlus
} from 'lucide-react';
import { ViewType } from '../../types';
import { useTenant } from '../../context/TenantContext';
import { useAuth } from '../../context/AuthContext';

interface SidebarProps {
  currentView: ViewType;
  onSelectView: (view: ViewType) => void;
  onOpenSynopsis: () => void;
  onOpenCreateProject: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({
  currentView,
  onSelectView,
  onOpenSynopsis,
  onOpenCreateProject,
}) => {
  const { currentTenant, projects, tasks, teamMembers, selectedProjectId, setSelectedProjectId } = useTenant();
  const { isSuperAdmin } = useAuth();

  const navItems: { id: ViewType; label: string; icon: any; count?: number }[] = [
    { id: 'landing', label: 'Overview', icon: FileText },
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'kanban', label: 'Kanban', icon: Trello, count: tasks.length },
    { id: 'projects', label: 'Projects', icon: FolderKanban, count: projects.length },
    { id: 'timeline', label: 'Timeline', icon: CalendarDays },
    { id: 'financials', label: 'Financials & Budget', icon: DollarSign },
    { id: 'documents', label: 'Documents', icon: FileText },
    { id: 'team', label: 'Team', icon: Users, count: teamMembers.length },
    { id: 'analytics', label: 'Analytics', icon: BarChart3 },
    { id: 'settings', label: 'Settings', icon: Settings },
  ];

  const storagePercentage = Math.min(
    100,
    Math.round((currentTenant.storageUsedMb / currentTenant.storageLimitMb) * 100)
  );

  return (
    <aside className="w-60 bg-white dark:bg-zinc-900 border-r border-zinc-200/80 dark:border-zinc-800/80 flex flex-col flex-shrink-0 min-h-[calc(100vh-3.5rem)] transition-colors">
      <div className="p-3.5 space-y-4 flex-1 overflow-y-auto">
        {/* Project Scope Filter */}
        <div>
          <div className="flex items-center justify-between px-2 mb-1.5">
            <span className="text-[10px] font-mono font-semibold uppercase tracking-wider text-zinc-400">
              Project Scope
            </span>
            <button
              onClick={onOpenCreateProject}
              title="Create new project"
              className="p-1 text-zinc-400 hover:text-indigo-600 dark:hover:text-indigo-400 rounded transition-colors"
            >
              <FolderPlus className="w-3.5 h-3.5" />
            </button>
          </div>
          <select
            value={selectedProjectId}
            onChange={(e) => setSelectedProjectId(e.target.value)}
            className="w-full text-xs font-medium bg-zinc-50 dark:bg-zinc-800 border border-zinc-200/80 dark:border-zinc-700/80 rounded-lg px-2.5 py-1.5 text-zinc-700 dark:text-zinc-200 focus:outline-none"
          >
            <option value="ALL">📁 All Active Projects ({projects.length})</option>
            {projects.map((p) => (
              <option key={p.id} value={p.id}>
                [{p.key}] {p.name}
              </option>
            ))}
          </select>
        </div>

        {/* Primary Navigation */}
        <div className="space-y-0.5">
          <div className="px-2 pb-1 text-[10px] font-mono font-semibold uppercase tracking-wider text-zinc-400">
            Workspace
          </div>
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = currentView === item.id;
            return (
              <button
                key={item.id}
                onClick={() => onSelectView(item.id)}
                className={`w-full flex items-center justify-between px-2.5 py-1.5 rounded-lg text-xs font-medium transition-all ${
                  isActive
                    ? 'bg-indigo-50 dark:bg-indigo-950/50 text-indigo-600 dark:text-indigo-400 font-semibold shadow-2xs'
                    : 'text-zinc-600 dark:text-zinc-400 hover:bg-zinc-50 dark:hover:bg-zinc-800/60 hover:text-zinc-900 dark:hover:text-zinc-200'
                }`}
              >
                <div className="flex items-center space-x-2.5">
                  <Icon className={`w-4 h-4 ${isActive ? 'text-indigo-600 dark:text-indigo-400' : 'text-zinc-400'}`} />
                  <span>{item.label}</span>
                </div>
                {typeof item.count === 'number' && (
                  <span
                    className={`text-[10px] font-mono px-1.5 py-0.2 rounded-full ${
                      isActive
                        ? 'bg-indigo-600 text-white dark:bg-indigo-500'
                        : 'bg-zinc-100 dark:bg-zinc-800 text-zinc-500 dark:text-zinc-400'
                    }`}
                  >
                    {item.count}
                  </span>
                )}
              </button>
            );
          })}
        </div>

        {/* SuperAdmin Management Section */}
        {isSuperAdmin && (
          <div className="pt-2 border-t border-zinc-100 dark:border-zinc-800 space-y-0.5">
            <div className="px-2 pb-1 text-[10px] font-mono font-semibold uppercase tracking-wider text-indigo-600 dark:text-indigo-400 flex items-center justify-between">
              <span>Platform Admin</span>
              <span className="text-[9px] bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 px-1.5 py-0.2 rounded font-mono">
                GLOBAL
              </span>
            </div>
            <button
              onClick={() => onSelectView('superadmin')}
              className={`w-full flex items-center space-x-2.5 px-2.5 py-1.5 rounded-lg text-xs font-medium transition-all ${
                currentView === 'superadmin'
                  ? 'bg-indigo-50 dark:bg-indigo-950/50 text-indigo-600 dark:text-indigo-400 font-semibold shadow-2xs'
                  : 'text-zinc-600 dark:text-zinc-400 hover:bg-zinc-50 dark:hover:bg-zinc-800/60 hover:text-zinc-900 dark:hover:text-zinc-200'
              }`}
            >
              <ShieldCheck className="w-4 h-4 text-indigo-500" />
              <span>SuperAdmin Hub</span>
            </button>
          </div>
        )}
      </div>

      {/* Footer / Storage & Academic Guide Info */}
      <div className="p-3 border-t border-zinc-200 dark:border-zinc-800 space-y-3 bg-zinc-50 dark:bg-zinc-950">
        {/* Storage Quota Bar */}
        <div className="space-y-1.5">
          <div className="flex items-center justify-between text-[11px]">
            <span className="text-zinc-500 dark:text-zinc-400 font-medium flex items-center gap-1">
              <HardDrive className="w-3 h-3 text-zinc-400" />
              Storage
            </span>
            <span className="font-mono text-zinc-600 dark:text-zinc-300 text-[10px]">
              {currentTenant.storageUsedMb} / {currentTenant.storageLimitMb} MB
            </span>
          </div>
          <div className="w-full bg-zinc-200 dark:bg-zinc-800 h-1.5 rounded-full overflow-hidden">
            <div
              className={`h-full rounded-full transition-all duration-300 ${
                storagePercentage > 85 ? 'bg-rose-500' : 'bg-indigo-500'
              }`}
              style={{ width: `${storagePercentage}%` }}
            />
          </div>
        </div>

        {/* Academic Project Badge */}
        <button
          onClick={onOpenSynopsis}
          className="w-full p-2 bg-white dark:bg-zinc-900 rounded-lg border border-zinc-200/80 dark:border-zinc-800/80 hover:border-indigo-300 dark:hover:border-indigo-700 transition-colors text-left flex items-center justify-between group shadow-2xs"
        >
          <div className="flex items-center space-x-2">
            <Award className="w-4 h-4 text-indigo-500 group-hover:scale-110 transition-transform" />
            <div>
              <div className="text-[10px] font-mono font-bold text-zinc-800 dark:text-zinc-200">
                PS-73-076
              </div>
              <div className="text-[9px] text-zinc-400 truncate max-w-[120px]">
                Dr. Rajendra Jotawar
              </div>
            </div>
          </div>
          <span className="text-[9px] font-mono text-indigo-600 dark:text-indigo-400 font-semibold bg-indigo-50 dark:bg-indigo-950/40 px-1.5 py-0.5 rounded">
            Dossier
          </span>
        </button>
      </div>
    </aside>
  );
};

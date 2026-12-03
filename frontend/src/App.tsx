import React, { useState, useEffect } from 'react';
import { TenantProvider, useTenant } from './context/TenantContext';
import { AuthProvider, useAuth } from './context/AuthContext';
import { ToastProvider, useToast } from './components/ui/index';
import { CommandPalette, CommandItem, AICommandContext } from './components/ui/index';
import { Navbar } from './components/layout/Navbar';
import { Sidebar } from './components/layout/Sidebar';
import { SynopsisModal } from './components/layout/SynopsisModal';

// Modals
import { TaskDetailModal } from './components/modals/TaskDetailModal';
import { CreateTaskModal } from './components/modals/CreateTaskModal';
import { CreateProjectModal } from './components/modals/CreateProjectModal';
import { InviteMemberModal } from './components/modals/InviteMemberModal';
import { CreateTenantModal } from './components/modals/CreateTenantModal';

// Views
import { LandingView } from './components/views/LandingView';
import { DashboardView } from './components/views/DashboardView';
import { KanbanView } from './components/views/KanbanView';
import { ProjectsView } from './components/views/ProjectsView';
import { TimelineView } from './components/views/TimelineView';
import { FinancialsView } from './components/views/FinancialsView';
import { DocumentsView } from './components/views/DocumentsView';
import { TeamView } from './components/views/TeamView';
import { AnalyticsView } from './components/views/AnalyticsView';
import { SuperAdminView } from './components/views/SuperAdminView';
import { SettingsView } from './components/views/SettingsView';

import { ViewType, Task, TaskStatus, Priority } from './types';
import {
  Menu, LayoutDashboard, Trello, FolderKanban,
  CalendarDays, DollarSign, FileText, Users, BarChart3,
  ShieldCheck, Settings, Plus, Sparkles
} from 'lucide-react';
import { VIEW_LABELS } from './utils/helpers';

const AppContent: React.FC = () => {
  const [currentView, setCurrentView] = useState<ViewType>(() => {
    try {
      const params = new URLSearchParams(window.location.search);
      const v = params.get('view') as ViewType;
      if (v) return v;
    } catch {
      // fallback
    }
    return 'dashboard';
  });
  const [isDarkMode, setIsDarkMode] = useState<boolean>(() => {
    const saved = localStorage.getItem('omni_theme_mode');
    return saved ? saved === 'dark' : false;
  });

  const [isSynopsisOpen, setIsSynopsisOpen] = useState(false);
  const [selectedTask, setSelectedTask] = useState<Task | null>(null);
  const [isCreateTaskOpen, setIsCreateTaskOpen] = useState(false);
  const [createTaskStatus, setCreateTaskStatus] = useState<TaskStatus>('TODO');
  const [isCreateProjectOpen, setIsCreateProjectOpen] = useState(false);
  const [isInviteMemberOpen, setIsInviteMemberOpen] = useState(false);
  const [inviteProjectId, setInviteProjectId] = useState<string | undefined>(undefined);
  const [isCreateTenantOpen, setIsCreateTenantOpen] = useState(false);
  const [isMobileSidebarOpen, setIsMobileSidebarOpen] = useState(false);
  const [isCommandPaletteOpen, setIsCommandPaletteOpen] = useState(false);

  const { isSuperAdmin, currentUser } = useAuth();
  const { currentTenant, projects, teamMembers, tasks, createTask, createProject } = useTenant();
  const { addToast } = useToast();

  useEffect(() => {
    if (isDarkMode) {
      document.documentElement.classList.add('dark');
      localStorage.setItem('omni_theme_mode', 'dark');
    } else {
      document.documentElement.classList.remove('dark');
      localStorage.setItem('omni_theme_mode', 'light');
    }
  }, [isDarkMode]);

  // Keyboard shortcut: Ctrl+K / Cmd+K → command palette
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key === 'k') {
        e.preventDefault();
        setIsCommandPaletteOpen(prev => !prev);
      }
      if (e.key === 'Escape') {
        setIsMobileSidebarOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  const handleOpenCreateTaskWithStatus = (status: TaskStatus) => {
    setCreateTaskStatus(status);
    setIsCreateTaskOpen(true);
  };

  // AI Command Context for Smart Natural Language Command Bar
  const aiCommandContext: AICommandContext = {
    projects,
    teamMembers,
    tasks,
    currentTenantName: currentTenant.name,
    onAICreateTask: (title: string, priority: Priority = 'MEDIUM', tags: string[] = []) => {
      const targetProj = projects[0]?.id;
      if (!targetProj) {
        addToast({ type: 'error', title: 'No project available', message: 'Create a project first.' });
        return;
      }
      createTask({
        projectId: targetProj,
        title,
        description: 'Created via quick command bar.',
        status: 'TODO',
        priority,
        assigneeId: currentUser.id,
        reporterId: currentUser.id,
        dueDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
        estimatedHours: priority === 'HIGH' || priority === 'CRITICAL' ? 6 : 4,
        loggedHours: 0,
        tags: tags.length > 0 ? tags : ['CommandBar'],
        subtasks: [],
        attachments: [],
        comments: []
      });
      addToast({
        type: 'success',
        title: 'Issue created',
        message: `"${title}" added to Kanban with ${priority} priority.`
      });
      setCurrentView('kanban');
    },
    onAIFilterKanban: () => {
      setCurrentView('kanban');
      addToast({
        type: 'info',
        title: 'Filter applied',
        message: 'Kanban view filtered based on your query.'
      });
    },
    onAINavigate: (view: ViewType) => {
      setCurrentView(view);
      addToast({
        type: 'info',
        title: 'Navigated to view',
        message: `Switched to ${VIEW_LABELS[view] || view}.`
      });
    },
    onAICreateProject: (name: string) => {
      const generatedKey = name
        .split(' ')
        .map(w => w.charAt(0))
        .join('')
        .toUpperCase()
        .slice(0, 4) || 'PRJ';

      createProject({
        name,
        key: generatedKey,
        description: 'Created via quick command bar.',
        status: 'ACTIVE',
        progress: 0,
        priority: 'HIGH',
        managerId: currentUser.id,
        startDate: new Date().toISOString().split('T')[0],
        dueDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
        budget: 25000,
        spent: 0,
        teamMemberIds: [currentUser.id],
        category: 'Engineering',
        color: '#6366f1'
      });
      addToast({
        type: 'success',
        title: 'Project created',
        message: `"${name}" portfolio initialized.`
      });
      setCurrentView('projects');
    }
  };

  // Command palette commands
  const commands: CommandItem[] = [
    { id: 'nav-landing', category: 'Navigation', label: 'Product Overview & Landing Page', description: 'Architecture, benchmarks, and honest product breakdown', icon: <FileText className="w-3.5 h-3.5" />, action: () => setCurrentView('landing') },
    { id: 'nav-dashboard', category: 'Navigation', label: 'Dashboard', description: 'Metrics, sprint velocity, stream', icon: <LayoutDashboard className="w-3.5 h-3.5" />, action: () => setCurrentView('dashboard') },
    { id: 'nav-kanban', category: 'Navigation', label: 'Kanban Board', description: 'Interactive issue workflow', icon: <Trello className="w-3.5 h-3.5" />, action: () => setCurrentView('kanban') },
    { id: 'nav-projects', category: 'Navigation', label: 'Projects', description: 'Portfolios and milestones', icon: <FolderKanban className="w-3.5 h-3.5" />, action: () => setCurrentView('projects') },
    { id: 'nav-timeline', category: 'Navigation', label: 'Roadmap & Timeline', description: 'Timeline scheduler', icon: <CalendarDays className="w-3.5 h-3.5" />, action: () => setCurrentView('timeline') },
    { id: 'nav-financials', category: 'Navigation', label: 'Financials & Budget', description: 'Project cost tracking and expenses', icon: <DollarSign className="w-3.5 h-3.5" />, action: () => setCurrentView('financials') },
    { id: 'nav-documents', category: 'Navigation', label: 'Documents Hub', description: 'Specifications and assets', icon: <FileText className="w-3.5 h-3.5" />, action: () => setCurrentView('documents') },
    { id: 'nav-team', category: 'Navigation', label: 'Team & RBAC', description: 'Directory and permissions', icon: <Users className="w-3.5 h-3.5" />, action: () => setCurrentView('team') },
    { id: 'nav-analytics', category: 'Navigation', label: 'Analytics & Reports', description: 'Productivity and reports', icon: <BarChart3 className="w-3.5 h-3.5" />, action: () => setCurrentView('analytics') },
    { id: 'nav-settings', category: 'Navigation', label: 'Settings', description: 'Organization and database', icon: <Settings className="w-3.5 h-3.5" />, action: () => setCurrentView('settings') },
    ...(isSuperAdmin ? [{ id: 'nav-superadmin', category: 'Navigation', label: 'SuperAdmin Hub', description: 'Manage all tenants', icon: <ShieldCheck className="w-3.5 h-3.5" />, action: () => setCurrentView('superadmin') }] : []),
    { id: 'action-create-task', category: 'Actions', label: 'Create New Issue', description: 'Add an issue to the board', icon: <Plus className="w-3.5 h-3.5" />, action: () => { setCreateTaskStatus('TODO'); setIsCreateTaskOpen(true); } },
    { id: 'action-create-project', category: 'Actions', label: 'Create New Project', icon: <Plus className="w-3.5 h-3.5" />, action: () => setIsCreateProjectOpen(true) },
    { id: 'action-synopsis', category: 'Actions', label: 'View Academic Synopsis (PS-73-076)', icon: <FolderKanban className="w-3.5 h-3.5" />, action: () => setIsSynopsisOpen(true) },
    { id: 'action-toggle-dark', category: 'Actions', label: isDarkMode ? 'Switch to Light Mode' : 'Switch to Dark Mode', icon: <Settings className="w-3.5 h-3.5" />, action: () => setIsDarkMode(!isDarkMode) },
  ];

  const renderView = () => {
    switch (currentView) {
      case 'landing':
        return (
          <LandingView
            onEnterApp={(v) => setCurrentView(v || 'dashboard')}
            onOpenSynopsis={() => setIsSynopsisOpen(true)}
          />
        );
      case 'dashboard':
        return (
          <DashboardView
            onSelectView={setCurrentView}
            onOpenCreateTask={() => { setCreateTaskStatus('TODO'); setIsCreateTaskOpen(true); }}
            onOpenCreateProject={() => setIsCreateProjectOpen(true)}
            onSelectTask={task => setSelectedTask(task)}
            onOpenSynopsis={() => setIsSynopsisOpen(true)}
          />
        );
      case 'kanban':
        return (
          <KanbanView
            onSelectTask={task => setSelectedTask(task)}
            onOpenCreateTaskWithStatus={handleOpenCreateTaskWithStatus}
          />
        );
      case 'projects':
        return (
          <ProjectsView
            onOpenCreateProject={() => setIsCreateProjectOpen(true)}
            onSelectView={setCurrentView}
            onOpenInviteMember={(projId) => {
              setInviteProjectId(projId);
              setIsInviteMemberOpen(true);
            }}
          />
        );
      case 'timeline':
        return <TimelineView onSelectTask={task => setSelectedTask(task)} />;
      case 'financials':
        return <FinancialsView onSelectView={setCurrentView} />;
      case 'documents':
        return <DocumentsView />;
      case 'team':
        return <TeamView onOpenInviteModal={() => setIsInviteMemberOpen(true)} />;
      case 'analytics':
        return <AnalyticsView />;
      case 'superadmin':
        return (
          <SuperAdminView
            onOpenCreateTenant={() => setIsCreateTenantOpen(true)}
            onSelectView={setCurrentView}
          />
        );
      case 'settings':
        return <SettingsView />;
      default:
        return (
          <DashboardView
            onSelectView={setCurrentView}
            onOpenCreateTask={() => setIsCreateTaskOpen(true)}
            onOpenCreateProject={() => setIsCreateProjectOpen(true)}
            onSelectTask={task => setSelectedTask(task)}
            onOpenSynopsis={() => setIsSynopsisOpen(true)}
          />
        );
    }
  };

  const viewLabel = VIEW_LABELS[currentView] ?? currentView;

  return (
    <div className="min-h-screen bg-[#f8fafc] dark:bg-[#09090b] text-zinc-900 dark:text-zinc-100 flex flex-col font-sans transition-colors">
      {/* Smart Command Palette with AI Natural Language */}
      <CommandPalette
        isOpen={isCommandPaletteOpen}
        onClose={() => setIsCommandPaletteOpen(false)}
        commands={commands}
        aiContext={aiCommandContext}
      />

      {/* Top Navigation */}
      <Navbar
        onOpenSynopsis={() => setIsSynopsisOpen(true)}
        isDarkMode={isDarkMode}
        onToggleDarkMode={() => setIsDarkMode(!isDarkMode)}
        onOpenCreateTask={() => setIsCreateTaskOpen(true)}
        onOpenCommandPalette={() => setIsCommandPaletteOpen(true)}
        onSelectView={setCurrentView}
      />

      {currentView === 'landing' ? (
        <main className="flex-1 overflow-y-auto">
          <LandingView
            onEnterApp={(v) => setCurrentView(v || 'dashboard')}
            onOpenSynopsis={() => setIsSynopsisOpen(true)}
          />
        </main>
      ) : (
        <div className="flex-1 flex overflow-hidden">
          {/* Desktop Sidebar */}
          <div className="hidden md:block">
            <Sidebar
              currentView={currentView}
              onSelectView={setCurrentView}
              onOpenSynopsis={() => setIsSynopsisOpen(true)}
              onOpenCreateProject={() => setIsCreateProjectOpen(true)}
            />
          </div>

          {/* Mobile Sidebar Overlay */}
          {isMobileSidebarOpen && (
            <div className="fixed inset-0 z-40 md:hidden flex" role="dialog" aria-modal="true" aria-label="Navigation menu">
              <div
                className="fixed inset-0 bg-black/50"
                onClick={() => setIsMobileSidebarOpen(false)}
                aria-hidden="true"
              />
              <div className="relative z-50 w-64 bg-white dark:bg-zinc-950 h-full shadow-2xl flex flex-col animate-in slide-in-from-left-5 duration-150">
                <Sidebar
                  currentView={currentView}
                  onSelectView={v => { setCurrentView(v); setIsMobileSidebarOpen(false); }}
                  onOpenSynopsis={() => { setIsSynopsisOpen(true); setIsMobileSidebarOpen(false); }}
                  onOpenCreateProject={() => { setIsCreateProjectOpen(true); setIsMobileSidebarOpen(false); }}
                />
              </div>
            </div>
          )}

          {/* Main Content Area */}
          <main className="flex-1 overflow-y-auto p-4 md:p-6 lg:p-7 max-w-7xl mx-auto w-full">
            {/* Mobile and Tablet Navigation & Header */}
            <div className="md:hidden pb-3 mb-3 border-b border-zinc-200 dark:border-zinc-800 space-y-2.5">
              <div className="flex items-center justify-between">
                <button
                  onClick={() => setIsMobileSidebarOpen(true)}
                  aria-label="Open navigation menu"
                  aria-expanded={isMobileSidebarOpen}
                  className="p-1.5 rounded-lg bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 text-zinc-700 dark:text-zinc-200 flex items-center gap-1.5 text-xs font-medium hover:bg-zinc-50 dark:hover:bg-zinc-800 transition-colors shadow-2xs"
                >
                  <Menu className="w-4 h-4" />
                  <span>All Menus</span>
                </button>
                <span className="text-xs font-mono font-medium text-zinc-500 tracking-wide">
                  {viewLabel}
                </span>
              </div>

              {/* Quick View Switcher Bar */}
              <div className="flex items-center gap-1.5 overflow-x-auto pb-1 no-scrollbar text-xs">
                {(
                  [
                    { id: 'landing', label: 'Overview' },
                    { id: 'dashboard', label: 'Dashboard' },
                    { id: 'kanban', label: 'Kanban' },
                    { id: 'projects', label: 'Projects' },
                    { id: 'financials', label: 'Financials' },
                    { id: 'timeline', label: 'Timeline' },
                    { id: 'team', label: 'Team' },
                    { id: 'analytics', label: 'Analytics' },
                    { id: 'settings', label: 'Settings' }
                  ] as const
                ).map((v) => {
                  const isActive = currentView === v.id;
                  return (
                    <button
                      key={v.id}
                      onClick={() => setCurrentView(v.id)}
                      className={`px-2.5 py-1 rounded-lg font-medium whitespace-nowrap transition-colors flex-shrink-0 ${
                        isActive
                          ? 'bg-indigo-600 text-white shadow-2xs font-semibold'
                          : 'bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 text-zinc-600 dark:text-zinc-400 hover:bg-zinc-50 dark:hover:bg-zinc-800'
                      }`}
                    >
                      {v.label}
                    </button>
                  );
                })}
              </div>
            </div>

            {renderView()}
          </main>
        </div>
      )}

      {/* Global Modals */}
      <SynopsisModal isOpen={isSynopsisOpen} onClose={() => setIsSynopsisOpen(false)} />

      <TaskDetailModal
        task={selectedTask}
        isOpen={!!selectedTask}
        onClose={() => setSelectedTask(null)}
      />

      <CreateTaskModal
        isOpen={isCreateTaskOpen}
        onClose={() => setIsCreateTaskOpen(false)}
        defaultStatus={createTaskStatus}
      />

      <CreateProjectModal
        isOpen={isCreateProjectOpen}
        onClose={() => setIsCreateProjectOpen(false)}
      />

      <InviteMemberModal
        isOpen={isInviteMemberOpen}
        onClose={() => {
          setIsInviteMemberOpen(false);
          setInviteProjectId(undefined);
        }}
        defaultProjectId={inviteProjectId}
      />

      <CreateTenantModal
        isOpen={isCreateTenantOpen}
        onClose={() => setIsCreateTenantOpen(false)}
      />
    </div>
  );
};

export const App: React.FC = () => {
  return (
    <ToastProvider>
      <TenantProvider>
        <AuthProvider>
          <AppContent />
        </AuthProvider>
      </TenantProvider>
    </ToastProvider>
  );
};

export default App;

import React, { useState, useEffect } from 'react';
import { useTenant } from '../../context/TenantContext';
import { useAuth } from '../../context/AuthContext';
import { ViewType } from '../../types';
import {
  LayoutDashboard,
  Trello,
  FolderKanban,
  CalendarDays,
  FileText,
  Users,
  BarChart3,
  Settings,
  ShieldCheck,
  Plus,
  Terminal,
  Award,
  Volume2,
  HardDrive,
  UserCheck,
  Building,
  HelpCircle
} from 'lucide-react';

interface TaskbarProps {
  currentView: ViewType;
  onSelectView: (view: ViewType) => void;
  onOpenSynopsis: () => void;
  onOpenCreateTask: () => void;
  onOpenCreateProject: () => void;
  onOpenCommandPalette: () => void;
}

export const Taskbar: React.FC<TaskbarProps> = ({
  currentView,
  onSelectView,
  onOpenSynopsis,
  onOpenCreateTask,
  onOpenCreateProject,
  onOpenCommandPalette
}) => {
  const { currentTenant } = useTenant();
  const { isSuperAdmin } = useAuth();
  const [isStartOpen, setIsStartOpen] = useState(false);
  const [currentTime, setCurrentTime] = useState<string>('');

  useEffect(() => {
    const updateClock = () => {
      const now = new Date();
      let hours = now.getHours();
      const minutes = now.getMinutes().toString().padStart(2, '0');
      const ampm = hours >= 12 ? 'PM' : 'AM';
      hours = hours % 12 || 12;
      setCurrentTime(`${hours}:${minutes} ${ampm}`);
    };
    updateClock();
    const interval = setInterval(updateClock, 1000);
    return () => clearInterval(interval);
  }, []);

  // Close start menu when clicking outside
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      const target = e.target as HTMLElement;
      if (!target.closest('#win98-start-menu') && !target.closest('#win98-start-btn')) {
        setIsStartOpen(false);
      }
    };
    if (isStartOpen) {
      window.addEventListener('mousedown', handleClickOutside);
      return () => window.removeEventListener('mousedown', handleClickOutside);
    }
  }, [isStartOpen]);

  const viewTitles: Record<ViewType, string> = {
    landing: 'Product Overview',
    dashboard: 'Workspace Overview',
    kanban: 'Kanban Board',
    projects: 'Projects Portfolio',
    timeline: 'Roadmap & Gantt',
    financials: 'Financials & Budget',
    documents: 'Documents Hub',
    team: 'Team & RBAC Matrix',
    analytics: 'Analytics & Reports',
    settings: 'Database Studio & Settings',
    superadmin: 'SuperAdmin Control Plane'
  };

  return (
    <>
      {/* ── Windows 98 Start Menu Popup ── */}
      {isStartOpen && (
        <div
          id="win98-start-menu"
          className="fixed bottom-8 left-0 z-50 flex win98-window shadow-2xl animate-in fade-in"
          style={{ width: 260 }}
        >
          {/* Left Vertical Blue Brand Banner */}
          <div className="w-8 bg-[#000080] flex flex-col justify-end items-center pb-3 text-white font-bold tracking-widest select-none">
            <span
              className="text-[13px] font-bold text-white tracking-widest uppercase transform -rotate-90 origin-center whitespace-nowrap mb-6 font-sans"
              style={{ textShadow: '1px 1px 2px #000' }}
            >
              Windows<span className="font-normal text-zinc-300 ml-1">98</span>
            </span>
          </div>

          {/* Menu Items List */}
          <div className="flex-1 p-1 bg-[#c0c0c0] space-y-0.5 text-[11px] font-sans">
            {/* View Links */}
            <button
              onClick={() => { onSelectView('dashboard'); setIsStartOpen(false); }}
              className="w-full flex items-center gap-2 px-2 py-1 hover:bg-[#000080] hover:text-white rounded-none text-left"
            >
              <LayoutDashboard className="w-4 h-4 text-indigo-700" />
              <span>Workspace Overview</span>
            </button>

            <button
              onClick={() => { onSelectView('kanban'); setIsStartOpen(false); }}
              className="w-full flex items-center gap-2 px-2 py-1 hover:bg-[#000080] hover:text-white rounded-none text-left"
            >
              <Trello className="w-4 h-4 text-amber-700" />
              <span>Kanban Board</span>
            </button>

            <button
              onClick={() => { onSelectView('projects'); setIsStartOpen(false); }}
              className="w-full flex items-center gap-2 px-2 py-1 hover:bg-[#000080] hover:text-white rounded-none text-left"
            >
              <FolderKanban className="w-4 h-4 text-blue-700" />
              <span>Projects Directory</span>
            </button>

            <button
              onClick={() => { onSelectView('timeline'); setIsStartOpen(false); }}
              className="w-full flex items-center gap-2 px-2 py-1 hover:bg-[#000080] hover:text-white rounded-none text-left"
            >
              <CalendarDays className="w-4 h-4 text-emerald-700" />
              <span>Roadmap & Gantt</span>
            </button>

            <button
              onClick={() => { onSelectView('documents'); setIsStartOpen(false); }}
              className="w-full flex items-center gap-2 px-2 py-1 hover:bg-[#000080] hover:text-white rounded-none text-left"
            >
              <FileText className="w-4 h-4 text-indigo-700" />
              <span>Documents Hub</span>
            </button>

            <button
              onClick={() => { onSelectView('team'); setIsStartOpen(false); }}
              className="w-full flex items-center gap-2 px-2 py-1 hover:bg-[#000080] hover:text-white rounded-none text-left"
            >
              <Users className="w-4 h-4 text-teal-700" />
              <span>Team & RBAC Matrix</span>
            </button>

            <button
              onClick={() => { onSelectView('analytics'); setIsStartOpen(false); }}
              className="w-full flex items-center gap-2 px-2 py-1 hover:bg-[#000080] hover:text-white rounded-none text-left"
            >
              <BarChart3 className="w-4 h-4 text-rose-700" />
              <span>Analytics & Burndown</span>
            </button>

            <button
              onClick={() => { onSelectView('settings'); setIsStartOpen(false); }}
              className="w-full flex items-center gap-2 px-2 py-1 hover:bg-[#000080] hover:text-white rounded-none text-left"
            >
              <Settings className="w-4 h-4 text-zinc-700" />
              <span>Control Panel (Settings)</span>
            </button>

            {isSuperAdmin && (
              <button
                onClick={() => { onSelectView('superadmin'); setIsStartOpen(false); }}
                className="w-full flex items-center gap-2 px-2 py-1 hover:bg-[#000080] hover:text-white rounded-none text-left font-bold"
              >
                <ShieldCheck className="w-4 h-4 text-indigo-700" />
                <span>SuperAdmin SaaS Hub</span>
              </button>
            )}

            <div className="border-t border-[#808080] border-b border-white my-1" />

            {/* Quick Actions */}
            <button
              onClick={() => { onOpenCreateTask(); setIsStartOpen(false); }}
              className="w-full flex items-center gap-2 px-2 py-1 hover:bg-[#000080] hover:text-white rounded-none text-left"
            >
              <Plus className="w-4 h-4 text-indigo-700" />
              <span>New Issue...</span>
            </button>

            <button
              onClick={() => { onOpenCreateProject(); setIsStartOpen(false); }}
              className="w-full flex items-center gap-2 px-2 py-1 hover:bg-[#000080] hover:text-white rounded-none text-left"
            >
              <FolderKanban className="w-4 h-4 text-blue-700" />
              <span>New Project...</span>
            </button>

            <button
              onClick={() => { onOpenCommandPalette(); setIsStartOpen(false); }}
              className="w-full flex items-center gap-2 px-2 py-1 hover:bg-[#000080] hover:text-white rounded-none text-left font-mono"
            >
              <Terminal className="w-4 h-4 text-zinc-800" />
              <span>Run Command (Ctrl+K)...</span>
            </button>

            <div className="border-t border-[#808080] border-b border-white my-1" />

            {/* Academic Help */}
            <button
              onClick={() => { onOpenSynopsis(); setIsStartOpen(false); }}
              className="w-full flex items-center gap-2 px-2 py-1 hover:bg-[#000080] hover:text-white rounded-none text-left"
            >
              <Award className="w-4 h-4 text-amber-600" />
              <span>PS-73-076 Synopsis (Help)</span>
            </button>
          </div>
        </div>
      )}

      {/* ── Windows 98 Taskbar (Bottom of Screen) ── */}
      <footer
        className="fixed bottom-0 left-0 right-0 h-7 bg-[#c0c0c0] border-t-2 border-white z-40 flex items-center justify-between px-1 shadow-md select-none font-sans"
        style={{
          borderTop: '2px solid #ffffff',
          boxShadow: 'inset 0 1px 0 #dfdfdf, 0 -1px 0 #808080'
        }}
      >
        {/* Left Side: Start Button + Quick Launch */}
        <div className="flex items-center space-x-1.5">
          {/* Start Button */}
          <button
            id="win98-start-btn"
            onClick={() => setIsStartOpen(!isStartOpen)}
            className={`win98-btn flex items-center gap-1.5 px-2 py-0.5 font-bold text-xs ${
              isStartOpen ? 'win98-btn-pressed' : ''
            }`}
          >
            {/* Windows 4-Color Flag Icon */}
            <div className="grid grid-cols-2 gap-0.5 w-3.5 h-3.5">
              <span className="w-1.5 h-1.5 bg-[#e81123]" />
              <span className="w-1.5 h-1.5 bg-[#7fba00]" />
              <span className="w-1.5 h-1.5 bg-[#00a4ef]" />
              <span className="w-1.5 h-1.5 bg-[#ffb900]" />
            </div>
            <span>Start</span>
          </button>

          {/* Divider */}
          <div className="w-0.5 h-5 border-l border-[#808080] border-r border-white mx-0.5" />

          {/* Quick Launch Icons */}
          <button
            onClick={() => onSelectView('dashboard')}
            title="Desktop / Workspace"
            className="p-1 hover:bg-[#dfdfdf] active:bg-[#808080] rounded-none text-zinc-800"
          >
            <HardDrive className="w-3.5 h-3.5" />
          </button>

          <button
            onClick={() => onOpenCommandPalette()}
            title="Command Prompt (Ctrl+K)"
            className="p-1 hover:bg-[#dfdfdf] active:bg-[#808080] rounded-none text-zinc-800"
          >
            <Terminal className="w-3.5 h-3.5" />
          </button>

          <button
            onClick={() => onOpenSynopsis()}
            title="Academic Defense Synopsis PS-73-076"
            className="p-1 hover:bg-[#dfdfdf] active:bg-[#808080] rounded-none text-amber-700"
          >
            <HelpCircle className="w-3.5 h-3.5" />
          </button>

          {/* Divider */}
          <div className="w-0.5 h-5 border-l border-[#808080] border-r border-white mx-0.5" />

          {/* Active Window Button on Taskbar */}
          <div className="win98-btn win98-btn-pressed flex items-center gap-1.5 px-2 py-0.5 max-w-[200px] truncate text-[11px] font-bold">
            <div className="w-2.5 h-2.5 bg-[#000080] border border-white" />
            <span className="truncate">OmniTenant: {viewTitles[currentView]}</span>
          </div>
        </div>

        {/* Right Side: System Tray */}
        <div className="win98-status-panel flex items-center gap-2 px-2 py-0.5 bg-[#c0c0c0] text-[10px]">
          <div className="flex items-center gap-1" title="Dexie IndexedDB Engine Active">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-600 inline-block" />
            <span className="font-mono text-[10px] font-semibold">IndexedDB</span>
          </div>

          <div className="w-px h-3 bg-[#808080]" />

          <span className="font-mono text-zinc-700 hidden sm:inline" title="Current Tenant">
            [{currentTenant.name}]
          </span>

          <div className="w-px h-3 bg-[#808080]" />

          <Volume2 className="w-3 h-3 text-zinc-700" />

          <div className="w-px h-3 bg-[#808080]" />

          {/* Digital Clock */}
          <span className="font-sans font-medium text-black">
            {currentTime || '12:00 PM'}
          </span>
        </div>
      </footer>
    </>
  );
};

import React, { useState, useRef, useEffect } from 'react';
import {
  Search,
  ChevronDown,
  Building2,
  Award,
  RotateCcw,
  Check,
  User,
  Sun,
  Moon,
  Plus,
  Command,
  Database
} from 'lucide-react';

import { useTenant } from '../../context/TenantContext';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../ui/index';

interface NavbarProps {
  onOpenSynopsis: () => void;
  isDarkMode?: boolean;
  onToggleDarkMode?: () => void;
  onOpenCreateTask: () => void;
  onOpenCommandPalette?: () => void;
  onSelectView?: (view: any) => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  onOpenSynopsis,
  isDarkMode = false,
  onToggleDarkMode,
  onOpenCreateTask,
  onOpenCommandPalette,
  onSelectView
}) => {
  const {
    currentTenant,
    allTenants,
    switchTenant,
    resetToDemoData,
    tasks,
    projects,
    databaseStatus,
    realtimeStatus,
    githubConfig
  } = useTenant();

  const { currentUser, switchUser, allUsers } = useAuth();
  const { confirm } = useToast();

  const [isTenantOpen, setIsTenantOpen] = useState(false);
  const [isUserMenuOpen, setIsUserMenuOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [isSearchOpen, setIsSearchOpen] = useState(false);

  const tenantRef = useRef<HTMLDivElement>(null);
  const userRef = useRef<HTMLDivElement>(null);

  // Close dropdowns on outside click
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (tenantRef.current && !tenantRef.current.contains(event.target as Node)) {
        setIsTenantOpen(false);
      }
      if (userRef.current && !userRef.current.contains(event.target as Node)) {
        setIsUserMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const searchResults = searchQuery.trim() === '' ? [] : [
    ...tasks.filter(t => t.title.toLowerCase().includes(searchQuery.toLowerCase())).map(t => ({ type: 'Task', title: t.title, subtitle: `Status: ${t.status}` })),
    ...projects.filter(p => p.name.toLowerCase().includes(searchQuery.toLowerCase())).map(p => ({ type: 'Project', title: p.name, subtitle: `Key: ${p.key}` }))
  ].slice(0, 5);

  return (
    <header className="sticky top-0 z-30 bg-white dark:bg-zinc-900 border-b border-zinc-200 dark:border-zinc-800 transition-colors" role="banner">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-14 gap-4">
          {/* Left: Brand & Tenant Switcher */}
          <div className="flex items-center space-x-3 min-w-0">
            <button
              onClick={() => onSelectView?.('landing')}
              className="flex items-center space-x-2 flex-shrink-0 hover:opacity-80 transition-opacity text-left"
              title="View Product Overview & Architecture"
            >
              <div className="w-8 h-8 rounded-lg bg-indigo-600 flex items-center justify-center text-white font-bold text-sm shadow-xs">
                Ω
              </div>
              <span className="font-bold text-sm tracking-tight text-zinc-900 dark:text-white hidden sm:inline">
                OmniTenant
              </span>
            </button>

            <span className="text-zinc-300 dark:text-zinc-700 hidden sm:inline">/</span>

            {/* Tenant Selector Dropdown */}
            <div className="relative min-w-0" ref={tenantRef}>
              <button
                onClick={() => setIsTenantOpen(!isTenantOpen)}
                aria-expanded={isTenantOpen}
                aria-haspopup="true"
                className="flex items-center space-x-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium text-zinc-700 dark:text-zinc-200 bg-zinc-100 dark:bg-zinc-800 hover:bg-zinc-200 dark:hover:bg-zinc-700 transition-colors border border-zinc-200 dark:border-zinc-700"
              >
                <Building2 className="w-3.5 h-3.5 text-indigo-500 flex-shrink-0" />
                <span className="truncate max-w-[120px] md:max-w-[180px] font-semibold">
                  {currentTenant.name}
                </span>
                <span className="px-1.5 py-0.2 text-[9px] font-mono uppercase bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 rounded">
                  {currentTenant.tier}
                </span>
                <ChevronDown className="w-3 h-3 text-zinc-400 flex-shrink-0" />
              </button>

              {isTenantOpen && (
                <div className="absolute left-0 mt-1.5 w-64 bg-white dark:bg-zinc-900 rounded-xl shadow-xl border border-zinc-200 dark:border-zinc-800 p-1.5 z-50 animate-in fade-in zoom-in-95 duration-100">
                  <div className="px-2.5 py-1 text-[10px] font-mono font-medium text-zinc-400 uppercase tracking-wider">
                    Organizations (Tenants)
                  </div>
                  <div className="space-y-0.5 mt-1 max-h-56 overflow-y-auto">
                    {allTenants.map((t) => {
                      const isSelected = t.id === currentTenant.id;
                      return (
                        <button
                          key={t.id}
                          onClick={() => {
                            switchTenant(t.id);
                            setIsTenantOpen(false);
                          }}
                          className={`w-full flex items-center justify-between px-2.5 py-2 rounded-lg text-xs transition-colors text-left ${
                            isSelected
                              ? 'bg-indigo-50 dark:bg-indigo-950/40 text-indigo-600 dark:text-indigo-400 font-medium'
                              : 'text-zinc-700 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-zinc-800'
                          }`}
                        >
                          <div className="min-w-0 pr-2">
                            <div className="truncate font-medium">{t.name}</div>
                            <div className="text-[10px] text-zinc-400 truncate">{t.domain}</div>
                          </div>
                          {isSelected && <Check className="w-3.5 h-3.5 text-indigo-600 dark:text-indigo-400 flex-shrink-0" />}
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>

            {/* Real-Time WebSocket Synchronization Status Pill */}
            <div
              className={`hidden lg:flex items-center gap-1.5 px-2 py-1 rounded-md text-[10px] font-mono border transition-colors ${
                realtimeStatus === 'connected'
                  ? 'bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 border-emerald-200 dark:border-emerald-800'
                  : 'bg-zinc-100 dark:bg-zinc-800 text-zinc-500 border-zinc-200 dark:border-zinc-700'
              }`}
              title={`Real-Time WebSocket Sync: ${realtimeStatus}`}
            >
              <span className={`w-1.5 h-1.5 rounded-full ${realtimeStatus === 'connected' ? 'bg-emerald-500 animate-pulse' : 'bg-zinc-400'}`} />
              <span className="font-semibold tracking-tight">
                {realtimeStatus === 'connected' ? 'Live Sync' : 'Connecting'}
              </span>
            </div>

            {/* GitHub Cloud Backend Status Badge */}
            <button
              onClick={() => onSelectView?.('settings')}
              className={`hidden sm:flex items-center gap-1.5 px-2 py-1 rounded-md text-[10px] font-mono border transition-colors ${
                githubConfig.enabled && githubConfig.token
                  ? 'bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-900 border-zinc-900 dark:border-zinc-100'
                  : 'bg-zinc-100 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-400 border-zinc-200 dark:border-zinc-700 hover:text-indigo-600'
              }`}
              title={
                githubConfig.enabled && githubConfig.token
                  ? `GitHub Backend Connected: ${githubConfig.owner}/${githubConfig.repo} (Auto-Sync Active)`
                  : 'Click to configure GitHub as your serverless backend'
              }
            >
              <span className={`w-1.5 h-1.5 rounded-full ${githubConfig.enabled && githubConfig.token ? 'bg-emerald-400 animate-pulse' : 'bg-zinc-400'}`} />
              <span className="font-semibold tracking-tight">
                {githubConfig.enabled && githubConfig.token ? 'GitHub Backend' : 'Connect GitHub'}
              </span>
            </button>
          </div>

          {/* Center: Search & Command Palette Quick Launcher */}
          <div className="flex-1 max-w-md hidden md:block">
            <div className="relative">
              <button
                onClick={onOpenCommandPalette}
                className="w-full flex items-center justify-between px-3 py-1.5 text-xs text-zinc-400 bg-zinc-100 dark:bg-zinc-800 hover:bg-zinc-200 dark:hover:bg-zinc-700 border border-zinc-200 dark:border-zinc-700 rounded-lg transition-colors group"
              >
                <div className="flex items-center space-x-2">
                  <Search className="w-3.5 h-3.5 text-zinc-400 group-hover:text-zinc-600 dark:group-hover:text-zinc-300" />
                  <span>Search issues, projects, commands...</span>
                </div>
                <kbd className="hidden lg:inline-flex items-center gap-0.5 px-1.5 py-0.5 text-[10px] font-mono text-zinc-400 bg-white dark:bg-zinc-900 rounded border border-zinc-200 dark:border-zinc-700">
                  <Command className="w-2.5 h-2.5" /> K
                </kbd>
              </button>
            </div>
          </div>

          {/* Right: Actions, Persona Switcher, Academic Synopsis & Theme */}
          <div className="flex items-center space-x-2 flex-shrink-0">
            {/* Quick Create Task */}
            <button
              onClick={onOpenCreateTask}
              className="inline-flex items-center space-x-1.5 px-3 py-1.5 text-xs font-medium text-white bg-indigo-600 hover:bg-indigo-700 rounded-lg shadow-2xs transition-colors"
            >
              <Plus className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">New Issue</span>
            </button>

            {/* Academic Synopsis Modal Button */}
            <button
              onClick={onOpenSynopsis}
              title="Academic Defense Dossier (PS-73-076)"
              className="p-1.5 text-amber-600 dark:text-amber-400 bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800/60 hover:bg-amber-100 dark:hover:bg-amber-900/60 rounded-lg transition-colors"
            >
              <Award className="w-4 h-4" />
            </button>

            {/* Theme Toggle */}
            {onToggleDarkMode && (
              <button
                onClick={onToggleDarkMode}
                aria-label="Toggle theme mode"
                title="Toggle Theme"
                className="p-1.5 text-zinc-500 dark:text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-200 bg-zinc-100 dark:bg-zinc-800 rounded-lg border border-zinc-200 dark:border-zinc-700 transition-colors"
              >
                {isDarkMode ? <Sun className="w-4 h-4 text-amber-500" /> : <Moon className="w-4 h-4 text-zinc-600" />}
              </button>
            )}

            {/* User Persona Switcher */}
            <div className="relative" ref={userRef}>
              <button
                onClick={() => setIsUserMenuOpen(!isUserMenuOpen)}
                aria-expanded={isUserMenuOpen}
                aria-haspopup="true"
                className="flex items-center space-x-2 p-1 rounded-lg hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors"
              >
                <img
                  src={currentUser.avatar}
                  alt={currentUser.name}
                  className="w-7 h-7 rounded-full object-cover ring-1 ring-zinc-200 dark:ring-zinc-700"
                  crossOrigin="anonymous"
                />
                <div className="hidden lg:block text-left">
                  <div className="text-xs font-semibold text-zinc-800 dark:text-zinc-200 leading-none">
                    {currentUser.name}
                  </div>
                  <div className="text-[10px] text-zinc-400 font-mono mt-0.5">
                    {currentUser.role.replace('_', ' ')}
                  </div>
                </div>
                <ChevronDown className="w-3 h-3 text-zinc-400 hidden lg:block" />
              </button>

              {isUserMenuOpen && (
                <div className="absolute right-0 mt-1.5 w-64 bg-white dark:bg-zinc-900 rounded-xl shadow-xl border border-zinc-200 dark:border-zinc-800 p-1.5 z-50 animate-in fade-in zoom-in-95 duration-100">
                  <div className="px-2.5 py-1 text-[10px] font-mono font-medium text-zinc-400 uppercase tracking-wider">
                    Switch User Persona (RBAC)
                  </div>
                  <div className="space-y-0.5 mt-1 max-h-56 overflow-y-auto">
                    {allUsers.map((u) => {
                      const isSelected = u.id === currentUser.id;
                      return (
                        <button
                          key={u.id}
                          onClick={() => {
                            switchUser(u.id);
                            setIsUserMenuOpen(false);
                          }}
                          className={`w-full flex items-center space-x-2.5 px-2.5 py-2 rounded-lg text-xs transition-colors text-left ${
                            isSelected
                              ? 'bg-indigo-50 dark:bg-indigo-950/40 text-indigo-600 dark:text-indigo-400 font-medium'
                              : 'text-zinc-700 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-zinc-800'
                          }`}
                        >
                          <img
                            src={u.avatar}
                            alt={u.name}
                            className="w-6 h-6 rounded-full object-cover flex-shrink-0"
                            crossOrigin="anonymous"
                          />
                          <div className="min-w-0 flex-1">
                            <div className="truncate font-medium">{u.name}</div>
                            <div className="text-[10px] text-zinc-400 font-mono truncate">{u.role.replace('_', ' ')}</div>
                          </div>
                          {isSelected && <Check className="w-3.5 h-3.5 text-indigo-600 dark:text-indigo-400 flex-shrink-0" />}
                        </button>
                      );
                    })}
                  </div>
                  <div className="mt-1 pt-1 border-t border-zinc-100 dark:border-zinc-800">
                    <button
                      onClick={async () => {
                        setIsUserMenuOpen(false);
                        const ok = await confirm('Reset Demo Database', 'Reset all local storage records to default seed values?');
                        if (ok) resetToDemoData();
                      }}
                      className="w-full flex items-center space-x-2 px-2.5 py-1.5 text-xs text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/40 rounded-lg transition-colors"
                    >
                      <RotateCcw className="w-3.5 h-3.5" />
                      <span>Reset Database</span>
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </header>
  );
};

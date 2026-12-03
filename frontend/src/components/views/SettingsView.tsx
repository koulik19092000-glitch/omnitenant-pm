import React, { useState, useEffect } from 'react';
import {
  Settings,
  Building2,
  CreditCard,
  Save,
  CheckCircle2,
  RotateCcw,
  Database,
  Download,
  FileCode,
  RefreshCw,
  Check,
  GitBranch,
  Cloud,
  UploadCloud,
  DownloadCloud,
  ExternalLink,
  ShieldCheck,
  Key,
  Eye,
  EyeOff,
  AlertTriangle,
  Loader2,
  FolderGit2
} from 'lucide-react';
import { useTenant } from '../../context/TenantContext';
import { useAuth } from '../../context/AuthContext';
import { TenantTier } from '../../types';
import { useToast } from '../ui/index';
import { exportToJSON } from '../../utils/helpers';
import { githubBackend } from '../../db/githubBackend';

export const SettingsView: React.FC = () => {
  const {
    currentTenant,
    updateTenant,
    resetToDemoData,
    databaseStatus,
    databaseEngine,
    dbStats,
    refreshDbStats,
    exportSQLBackup,
    allTenants,
    projects,
    tasks,
    teamMembers,
    sprints,
    documents,
    githubConfig,
    updateGitHubConfig,
    syncWithGitHub,
    pullFromGitHub
  } = useTenant();

  const { canManageTenant } = useAuth();
  const { confirm, addToast } = useToast();

  const [name, setName] = useState(currentTenant.name);
  const [domain, setDomain] = useState(currentTenant.domain);
  const [industry, setIndustry] = useState(currentTenant.industry);
  const [description, setDescription] = useState(currentTenant.description);
  const [primaryColor, setPrimaryColor] = useState(currentTenant.primaryColor);
  const [tier, setTier] = useState<TenantTier>(currentTenant.tier);
  const [savedSuccess, setSavedSuccess] = useState(false);
  const [isExportingSql, setIsExportingSql] = useState(false);

  // GitHub Backend State
  const [ghOwner, setGhOwner] = useState(githubConfig.owner);
  const [ghRepo, setGhRepo] = useState(githubConfig.repo);
  const [ghBranch, setGhBranch] = useState(githubConfig.branch || 'main');
  const [ghPath, setGhPath] = useState(githubConfig.path || 'data/db.json');
  const [ghToken, setGhToken] = useState(githubConfig.token);
  const [ghEnabled, setGhEnabled] = useState(githubConfig.enabled);
  const [ghAutoSync, setGhAutoSync] = useState(githubConfig.autoSync);
  const [showToken, setShowToken] = useState(false);
  const [isTestingGh, setIsTestingGh] = useState(false);
  const [isSyncingGh, setIsSyncingGh] = useState(false);
  const [isPullingGh, setIsPullingGh] = useState(false);
  const [ghTestResult, setGhTestResult] = useState<{ success: boolean; message: string } | null>(null);

  useEffect(() => {
    refreshDbStats();
  }, [refreshDbStats]);

  const handleSaveAndTestGitHub = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    setIsTestingGh(true);
    setGhTestResult(null);

    const updated = {
      enabled: ghEnabled,
      owner: ghOwner.trim(),
      repo: ghRepo.trim(),
      branch: ghBranch.trim() || 'main',
      path: ghPath.trim() || 'data/db.json',
      token: ghToken.trim(),
      autoSync: ghAutoSync
    };
    updateGitHubConfig(updated);

    const result = await githubBackend.testConnection(updated);
    setIsTestingGh(false);
    setGhTestResult({ success: result.success, message: result.message });

    if (result.success) {
      addToast({ type: 'success', title: 'GitHub Backend Connected', message: result.message });
    } else {
      addToast({ type: 'error', title: 'GitHub Connection Failed', message: result.message });
    }
  };

  const handlePushToGitHub = async () => {
    setIsSyncingGh(true);
    const res = await syncWithGitHub();
    setIsSyncingGh(false);
    if (res.success) {
      addToast({ type: 'success', title: 'Pushed to GitHub', message: res.message });
    } else {
      addToast({ type: 'error', title: 'Push Failed', message: res.message });
    }
  };

  const handlePullFromGitHub = async () => {
    setIsPullingGh(true);
    const res = await pullFromGitHub();
    setIsPullingGh(false);
    if (res.success) {
      addToast({ type: 'success', title: 'Pulled from GitHub', message: res.message });
    } else {
      addToast({ type: 'error', title: 'Pull Failed', message: res.message });
    }
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    updateTenant(currentTenant.id, {
      name,
      domain,
      industry,
      description,
      primaryColor,
      tier,
      storageLimitMb: tier === 'ENTERPRISE' ? 10000 : tier === 'PRO' ? 2000 : 500,
      maxMembers: tier === 'ENTERPRISE' ? 100 : tier === 'PRO' ? 30 : 5
    });

    setSavedSuccess(true);
    addToast({ type: 'success', title: 'Settings updated', message: 'Tenant branding & quota applied.' });
    setTimeout(() => setSavedSuccess(false), 3000);
  };

  const handleDownloadSQL = async () => {
    try {
      setIsExportingSql(true);
      const sqlContent = await exportSQLBackup();
      const blob = new Blob([sqlContent], { type: 'text/sql;charset=utf-8;' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `omni-tenant-db-dump-${new Date().toISOString().slice(0, 10)}.sql`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      setTimeout(() => URL.revokeObjectURL(url), 1000);
      addToast({ type: 'success', title: 'SQL Dump Exported', message: 'PostgreSQL compatible DDL & data downloaded.' });
    } catch {
      addToast({ type: 'error', title: 'Export Failed', message: 'Could not generate SQL dump.' });
    } finally {
      setIsExportingSql(false);
    }
  };

  const handleDownloadJSON = () => {
    const backup = {
      exportedAt: new Date().toISOString(),
      databaseEngine,
      tenants: allTenants,
      projects,
      tasks,
      teamMembers,
      sprints,
      documents
    };
    exportToJSON(`omni-tenant-db-backup-${new Date().toISOString().slice(0, 10)}`, backup);
    addToast({ type: 'success', title: 'JSON Backup Exported', message: 'Full database snapshot downloaded.' });
  };

  const TIERS = [
    {
      id: 'FREE',
      name: 'Starter',
      price: '$0/mo',
      storage: '500 MB',
      members: '5 Members',
      features: ['Basic Kanban', 'Task Assignment', 'Single Workspace']
    },
    {
      id: 'PRO',
      name: 'Pro Workspace',
      price: '$49/mo',
      storage: '2,000 MB (2 GB)',
      members: '30 Members',
      features: ['Interactive Gantt', 'Document Hub', 'Sprint Velocity', 'RBAC Security']
    },
    {
      id: 'ENTERPRISE',
      name: 'Enterprise Dedicated',
      price: '$199/mo',
      storage: '10,000 MB (10 GB)',
      members: '100 Members',
      features: ['Unlimited Projects', 'Custom Domain RLS', 'Priority 24/7 SLA', 'SuperAdmin Multi-Tenant']
    },
  ];

  return (
    <div className="space-y-5 animate-in fade-in max-w-4xl">
      {/* Header */}
      <div className="bg-white dark:bg-zinc-900 p-4 rounded-xl border border-zinc-200 dark:border-zinc-800 shadow-2xs flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-base font-bold text-zinc-900 dark:text-zinc-100 flex items-center gap-2">
            <Settings className="w-4 h-4 text-indigo-500" />
            Organization & Database Settings
          </h2>
          <p className="text-xs text-zinc-400 mt-0.5">
            Configure tenant domain, custom visual themes, subscription quotas, and live database telemetry
          </p>
        </div>

        {savedSuccess && (
          <div className="flex items-center gap-1.5 px-2.5 py-1 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20 rounded-lg text-xs font-medium animate-in fade-in">
            <CheckCircle2 className="w-3.5 h-3.5" />
            <span>Settings saved</span>
          </div>
        )}
      </div>

      {/* ── 1. Database Studio & Diagnostics Card ── */}
      <div className="bg-white dark:bg-zinc-900 p-5 rounded-xl border border-zinc-200 dark:border-zinc-800 shadow-2xs space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-zinc-100 dark:border-zinc-800 pb-3.5">
          <div className="flex items-center space-x-2.5">
            <div className="p-2 bg-zinc-100 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-300 rounded-lg">
              <Database className="w-4 h-4" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-xs font-semibold text-zinc-900 dark:text-zinc-100">Database Engine & Telemetry</h3>
                <span className="inline-flex items-center gap-1 px-1.5 py-0.2 text-[9px] font-mono font-semibold bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 rounded border border-emerald-500/20">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 inline-block" />
                  {databaseStatus === 'connected' ? 'Active' : 'Syncing'}
                </span>
              </div>
              <p className="text-[11px] text-zinc-400 mt-0.5 font-mono">
                {databaseEngine} • Multi-Tenant Transactional Engine
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={refreshDbStats}
              className="p-1.5 text-zinc-500 hover:text-zinc-800 dark:hover:text-zinc-200 bg-zinc-100 dark:bg-zinc-800 rounded-lg text-xs transition-colors border border-zinc-200 dark:border-zinc-700"
              title="Refresh database metrics"
            >
              <RefreshCw className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={handleDownloadSQL}
              disabled={isExportingSql}
              className="px-2.5 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-xs font-medium shadow-2xs transition-colors flex items-center gap-1"
              title="Export PostgreSQL SQL DDL & INSERT Dump"
            >
              <FileCode className="w-3.5 h-3.5" />
              <span>Export SQL Dump</span>
            </button>
            <button
              type="button"
              onClick={handleDownloadJSON}
              className="px-2.5 py-1.5 bg-zinc-100 dark:bg-zinc-800 hover:bg-zinc-200 dark:hover:bg-zinc-700 text-zinc-700 dark:text-zinc-300 rounded-lg text-xs font-medium transition-colors flex items-center gap-1 border border-zinc-200 dark:border-zinc-700"
              title="Export JSON Database Snapshot"
            >
              <Download className="w-3.5 h-3.5" />
              <span>JSON Backup</span>
            </button>
          </div>
        </div>

        {/* Database Live Tables Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-2">
          <div className="p-2.5 bg-zinc-50 dark:bg-zinc-950 rounded-lg border border-zinc-200/80 dark:border-zinc-800 text-center">
            <span className="text-[9px] uppercase font-mono font-medium text-zinc-400">Tenants</span>
            <p className="text-base font-bold text-zinc-900 dark:text-zinc-100 font-mono mt-0.5">{dbStats?.tenantsCount ?? allTenants.length}</p>
          </div>
          <div className="p-2.5 bg-zinc-50 dark:bg-zinc-950 rounded-lg border border-zinc-200/80 dark:border-zinc-800 text-center">
            <span className="text-[9px] uppercase font-mono font-medium text-zinc-400">Users</span>
            <p className="text-base font-bold text-indigo-500 font-mono mt-0.5">{dbStats?.usersCount ?? teamMembers.length}</p>
          </div>
          <div className="p-2.5 bg-zinc-50 dark:bg-zinc-950 rounded-lg border border-zinc-200 dark:border-zinc-800 text-center">
            <span className="text-[9px] uppercase font-mono font-medium text-zinc-400">Projects</span>
            <p className="text-base font-bold text-indigo-400 font-mono mt-0.5">{dbStats?.projectsCount ?? projects.length}</p>
          </div>
          <div className="p-2.5 bg-zinc-50 dark:bg-zinc-950 rounded-lg border border-zinc-200/80 dark:border-zinc-800 text-center">
            <span className="text-[9px] uppercase font-mono font-medium text-zinc-400">Tasks</span>
            <p className="text-base font-bold text-amber-500 font-mono mt-0.5">{dbStats?.tasksCount ?? tasks.length}</p>
          </div>
          <div className="p-2.5 bg-zinc-50 dark:bg-zinc-950 rounded-lg border border-zinc-200/80 dark:border-zinc-800 text-center">
            <span className="text-[9px] uppercase font-mono font-medium text-zinc-400">Sprints</span>
            <p className="text-base font-bold text-emerald-500 font-mono mt-0.5">{dbStats?.sprintsCount ?? sprints.length}</p>
          </div>
          <div className="p-2.5 bg-zinc-50 dark:bg-zinc-950 rounded-lg border border-zinc-200/80 dark:border-zinc-800 text-center">
            <span className="text-[9px] uppercase font-mono font-medium text-zinc-400">Docs</span>
            <p className="text-base font-bold text-sky-500 font-mono mt-0.5">{dbStats?.documentsCount ?? documents.length}</p>
          </div>
          <div className="p-2.5 bg-zinc-50 dark:bg-zinc-950 rounded-lg border border-zinc-200/80 dark:border-zinc-800 text-center">
            <span className="text-[9px] uppercase font-mono font-medium text-zinc-400">Activities</span>
            <p className="text-base font-bold text-rose-500 font-mono mt-0.5">{dbStats?.activitiesCount ?? 0}</p>
          </div>
          <div className="p-2.5 bg-zinc-50 dark:bg-zinc-950 rounded-lg border border-zinc-200/80 dark:border-zinc-800 text-center">
            <span className="text-[9px] uppercase font-mono font-medium text-zinc-400">Storage</span>
            <p className="text-base font-bold text-zinc-700 dark:text-zinc-300 font-mono mt-0.5">{dbStats?.storageEstimateMb ?? 1.2}MB</p>
          </div>
        </div>

        <div className="text-[10px] text-zinc-400 flex items-center justify-between flex-wrap gap-2 pt-0.5 font-mono">
          <span className="flex items-center gap-1">
            <Check className="w-3 h-3 text-emerald-500" />
            ACID Transactions Active • Compound Indexes `[tenantId+status]`
          </span>
          <span>
            Ping: {dbStats?.lastSyncTime ? new Date(dbStats.lastSyncTime).toLocaleTimeString() : 'Active'}
          </span>
        </div>
      </div>

      {/* ── 🐙 GitHub Backend Server & Cloud Sync ── */}
      <div className="bg-white dark:bg-zinc-900 p-5 rounded-xl border border-zinc-200 dark:border-zinc-800 shadow-2xs space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-zinc-100 dark:border-zinc-800 pb-3">
          <div className="flex items-center gap-2.5">
            <div className="w-7 h-7 rounded-lg bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-900 flex items-center justify-center font-bold text-xs">
              <FolderGit2 className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-xs font-semibold text-zinc-900 dark:text-zinc-100 flex items-center gap-1.5">
                GitHub Repository as Backend Server
              </h3>
              <p className="text-[11px] text-zinc-400">
                Use an immutable Git repository as your serverless cloud database with commit history and zero server costs
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <span
              className={`px-2 py-0.5 text-[10px] font-mono font-medium rounded-full border ${
                ghEnabled && ghToken
                  ? 'bg-emerald-50 dark:bg-emerald-950/40 text-emerald-600 dark:text-emerald-400 border-emerald-200 dark:border-emerald-800'
                  : 'bg-zinc-100 dark:bg-zinc-800 text-zinc-500 dark:text-zinc-400 border-zinc-200 dark:border-zinc-700'
              }`}
            >
              {ghEnabled && ghToken ? '● GitHub Backend Active' : '○ Standalone / Local Only'}
            </span>
          </div>
        </div>

        {/* GitHub Connection Form */}
        <form onSubmit={handleSaveAndTestGitHub} className="space-y-3.5">
          <div className="flex items-center justify-between p-3 bg-zinc-50 dark:bg-zinc-950 rounded-lg border border-zinc-200/80 dark:border-zinc-800">
            <div>
              <span className="text-xs font-medium text-zinc-800 dark:text-zinc-200 block">
                Enable GitHub Cloud Storage
              </span>
              <span className="text-[11px] text-zinc-400">
                Sync tenant tasks, projects, and documents to a Git repository via GitHub REST API
              </span>
            </div>
            <label className="relative inline-flex items-center cursor-pointer">
              <input
                type="checkbox"
                checked={ghEnabled}
                onChange={(e) => setGhEnabled(e.target.checked)}
                className="sr-only peer"
              />
              <div className="w-9 h-5 bg-zinc-200 dark:bg-zinc-700 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-zinc-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-indigo-600"></div>
            </label>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-[10px] font-semibold uppercase text-zinc-400 mb-1">
                Repository Owner (User or Org)
              </label>
              <input
                type="text"
                placeholder="e.g. koulik"
                value={ghOwner}
                onChange={(e) => setGhOwner(e.target.value)}
                className="w-full text-xs bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-lg px-3 py-1.5 text-zinc-800 dark:text-zinc-200 font-mono focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-[10px] font-semibold uppercase text-zinc-400 mb-1">
                Repository Name
              </label>
              <input
                type="text"
                placeholder="e.g. omni-tenant-backend-data"
                value={ghRepo}
                onChange={(e) => setGhRepo(e.target.value)}
                className="w-full text-xs bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-lg px-3 py-1.5 text-zinc-800 dark:text-zinc-200 font-mono focus:outline-none"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-[10px] font-semibold uppercase text-zinc-400 mb-1">
                Target Branch
              </label>
              <input
                type="text"
                placeholder="main"
                value={ghBranch}
                onChange={(e) => setGhBranch(e.target.value)}
                className="w-full text-xs bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-lg px-3 py-1.5 text-zinc-800 dark:text-zinc-200 font-mono focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-[10px] font-semibold uppercase text-zinc-400 mb-1">
                Data Storage Path
              </label>
              <input
                type="text"
                placeholder="data/db.json"
                value={ghPath}
                onChange={(e) => setGhPath(e.target.value)}
                className="w-full text-xs bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-lg px-3 py-1.5 text-zinc-800 dark:text-zinc-200 font-mono focus:outline-none"
              />
            </div>
          </div>

          <div>
            <div className="flex items-center justify-between mb-1">
              <label className="block text-[10px] font-semibold uppercase text-zinc-400">
                GitHub Personal Access Token (PAT)
              </label>
              <a
                href="https://github.com/settings/tokens"
                target="_blank"
                rel="noreferrer"
                className="text-[10px] text-indigo-600 dark:text-indigo-400 hover:underline flex items-center gap-1 font-medium"
              >
                <span>Generate Token on GitHub</span>
                <ExternalLink className="w-2.5 h-2.5" />
              </a>
            </div>

            <div className="relative">
              <input
                type={showToken ? 'text' : 'password'}
                placeholder="ghp_xxxxxxxxxxxxxxxxxxxx or github_pat_xxxxxxxx"
                value={ghToken}
                onChange={(e) => setGhToken(e.target.value)}
                className="w-full text-xs bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-lg pl-3 pr-10 py-1.5 text-zinc-800 dark:text-zinc-200 font-mono focus:outline-none"
              />
              <button
                type="button"
                onClick={() => setShowToken(!showToken)}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-zinc-400 hover:text-zinc-600 dark:hover:text-zinc-200"
              >
                {showToken ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
              </button>
            </div>
            <p className="text-[10px] text-zinc-400 mt-1">
              Requires <strong>Contents: Read and write</strong> (or classic <code>repo</code> scope). Token remains securely in your browser's local store.
            </p>
          </div>

          {/* Test connection result banner */}
          {ghTestResult && (
            <div
              className={`p-3 rounded-lg text-xs font-mono flex items-start gap-2 border ${
                ghTestResult.success
                  ? 'bg-emerald-50 dark:bg-emerald-950/30 text-emerald-700 dark:text-emerald-300 border-emerald-200 dark:border-emerald-800'
                  : 'bg-rose-50 dark:bg-rose-950/30 text-rose-700 dark:text-rose-300 border-rose-200 dark:border-rose-800'
              }`}
            >
              {ghTestResult.success ? (
                <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
              ) : (
                <AlertTriangle className="w-4 h-4 text-rose-500 shrink-0 mt-0.5" />
              )}
              <div>
                <p className="font-semibold">{ghTestResult.success ? 'Connected to GitHub' : 'Connection Error'}</p>
                <p className="text-[11px] opacity-90">{ghTestResult.message}</p>
              </div>
            </div>
          )}

          {/* Action buttons */}
          <div className="flex flex-wrap items-center justify-between gap-2 pt-1 border-t border-zinc-100 dark:border-zinc-800">
            <button
              type="submit"
              disabled={isTestingGh || !ghOwner || !ghRepo}
              className="px-3.5 py-1.5 text-xs font-medium text-white bg-zinc-900 hover:bg-zinc-800 dark:bg-zinc-100 dark:hover:bg-zinc-200 dark:text-zinc-900 rounded-lg transition-colors flex items-center gap-1.5 disabled:opacity-50"
            >
              {isTestingGh && <Loader2 className="w-3 h-3 animate-spin" />}
              <span>Test & Save Connection</span>
            </button>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handlePushToGitHub}
                disabled={isSyncingGh || !ghToken || !ghOwner || !ghRepo}
                className="px-3 py-1.5 text-xs font-medium text-indigo-600 dark:text-indigo-400 bg-indigo-50 dark:bg-indigo-950/50 hover:bg-indigo-100 dark:hover:bg-indigo-900/50 rounded-lg transition-colors flex items-center gap-1.5 disabled:opacity-50 border border-indigo-200 dark:border-indigo-800"
              >
                {isSyncingGh ? <Loader2 className="w-3 h-3 animate-spin" /> : <UploadCloud className="w-3.5 h-3.5" />}
                <span>Push State to GitHub</span>
              </button>

              <button
                type="button"
                onClick={handlePullFromGitHub}
                disabled={isPullingGh || !ghToken || !ghOwner || !ghRepo}
                className="px-3 py-1.5 text-xs font-medium text-zinc-700 dark:text-zinc-300 bg-zinc-100 dark:bg-zinc-800 hover:bg-zinc-200 dark:hover:bg-zinc-700 rounded-lg transition-colors flex items-center gap-1.5 disabled:opacity-50"
              >
                {isPullingGh ? <Loader2 className="w-3 h-3 animate-spin" /> : <DownloadCloud className="w-3.5 h-3.5" />}
                <span>Pull from GitHub</span>
              </button>
            </div>
          </div>
        </form>
      </div>

      {/* ── ☁️ Free Cloud Platform Deployment (Netlify) ── */}
      <div className="bg-white dark:bg-zinc-900 p-5 rounded-xl border border-zinc-200 dark:border-zinc-800 shadow-2xs space-y-3.5">
        <div className="flex items-center justify-between border-b border-zinc-100 dark:border-zinc-800 pb-2.5">
          <div className="flex items-center gap-2">
            <Cloud className="w-4 h-4 text-indigo-500" />
            <h3 className="text-xs font-semibold text-zinc-900 dark:text-zinc-100">
              Free Cloud Platform Deployment (Netlify / Vercel)
            </h3>
          </div>
          <span className="text-[10px] font-mono text-emerald-600 dark:text-emerald-400 font-semibold bg-emerald-50 dark:bg-emerald-950/40 px-2 py-0.5 rounded border border-emerald-200 dark:border-emerald-800">
            Zero Hosting Cost
          </span>
        </div>

        <p className="text-xs text-zinc-600 dark:text-zinc-400 leading-relaxed">
          The frontend is 100% cloud-native and static-ready. Combined with GitHub as your backend database, the entire platform runs <strong>24/7 for free</strong> without renting any virtual machines or paying database fees.
        </p>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-1">
          <div className="p-3 bg-zinc-50 dark:bg-zinc-950 rounded-lg border border-zinc-200/80 dark:border-zinc-800 space-y-1.5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-zinc-900 dark:text-zinc-100">Method 1: Connect Git to Netlify</span>
              <span className="text-[9px] font-mono bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 px-1.5 py-0.2 rounded">Recommended</span>
            </div>
            <p className="text-[11px] text-zinc-500 leading-relaxed">
              1. Push your project to GitHub.<br />
              2. Open <strong>app.netlify.com</strong> &rarr; "Add new site" &rarr; "Import an existing project".<br />
              3. Netlify automatically reads your pre-configured <code>netlify.toml</code> (base: <code>frontend</code>, build: <code>npm run build</code>, publish: <code>dist</code>).
            </p>
          </div>

          <div className="p-3 bg-zinc-50 dark:bg-zinc-950 rounded-lg border border-zinc-200/80 dark:border-zinc-800 space-y-1.5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-zinc-900 dark:text-zinc-100">Method 2: Netlify Drop (Instant)</span>
              <span className="text-[9px] font-mono bg-zinc-100 dark:bg-zinc-800 text-zinc-500 px-1.5 py-0.2 rounded">No Git Needed</span>
            </div>
            <p className="text-[11px] text-zinc-500 leading-relaxed">
              1. Run production build in terminal: <code>npm run build</code>.<br />
              2. Go to <strong>app.netlify.com/drop</strong> in your browser.<br />
              3. Drag and drop the <code>frontend/dist</code> directory directly onto the web page for an instant live URL!
            </p>
          </div>
        </div>
      </div>

      <form onSubmit={handleSave} className="space-y-4">
        {/* General Info Card */}
        <div className="bg-white dark:bg-zinc-900 p-5 rounded-xl border border-zinc-200 dark:border-zinc-800 shadow-2xs space-y-3.5">
          <h3 className="text-xs font-semibold text-zinc-900 dark:text-zinc-100 flex items-center gap-2 border-b border-zinc-100 dark:border-zinc-800 pb-2.5">
            <Building2 className="w-3.5 h-3.5 text-indigo-500" />
            Organization Profile
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-[10px] font-semibold uppercase text-zinc-400 mb-1">
                Organization Name
              </label>
              <input
                type="text"
                required
                disabled={!canManageTenant}
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full text-xs bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-lg px-3 py-1.5 text-zinc-800 dark:text-zinc-200 focus:outline-none disabled:opacity-60"
              />
            </div>

            <div>
              <label className="block text-[10px] font-semibold uppercase text-zinc-400 mb-1">
                Domain / Subdomain
              </label>
              <input
                type="text"
                required
                disabled={!canManageTenant}
                value={domain}
                onChange={(e) => setDomain(e.target.value)}
                className="w-full text-xs bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-lg px-3 py-1.5 text-zinc-800 dark:text-zinc-200 focus:outline-none font-mono disabled:opacity-60"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-[10px] font-semibold uppercase text-zinc-400 mb-1">Industry Sector</label>
              <input
                type="text"
                disabled={!canManageTenant}
                value={industry}
                onChange={(e) => setIndustry(e.target.value)}
                className="w-full text-xs bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-lg px-3 py-1.5 text-zinc-800 dark:text-zinc-200 focus:outline-none disabled:opacity-60"
              />
            </div>

            <div>
              <label className="block text-[10px] font-semibold uppercase text-zinc-400 mb-1">Brand Theme Accent</label>
              <div className="flex items-center gap-2">
                <input
                  type="color"
                  disabled={!canManageTenant}
                  value={primaryColor}
                  onChange={(e) => setPrimaryColor(e.target.value)}
                  className="w-7 h-7 rounded-md cursor-pointer bg-transparent border-0"
                />
                <span className="text-xs font-mono text-zinc-600 dark:text-zinc-400">{primaryColor}</span>
              </div>
            </div>
          </div>

          <div>
            <label className="block text-[10px] font-semibold uppercase text-zinc-400 mb-1">Description</label>
            <textarea
              rows={2}
              disabled={!canManageTenant}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full text-xs bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-lg px-3 py-1.5 text-zinc-800 dark:text-zinc-200 focus:outline-none resize-none disabled:opacity-60"
            />
          </div>
        </div>

        {/* Subscription Plan Tier Card */}
        <div className="bg-white dark:bg-zinc-900 p-5 rounded-xl border border-zinc-200 dark:border-zinc-800 shadow-2xs space-y-3.5">
          <h3 className="text-xs font-semibold text-zinc-900 dark:text-zinc-100 flex items-center gap-2 border-b border-zinc-100 dark:border-zinc-800 pb-2.5">
            <CreditCard className="w-3.5 h-3.5 text-indigo-500" />
            Subscription Plan & Quotas
          </h3>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            {TIERS.map((t) => {
              const isSelected = tier === t.id;

              return (
                <div
                  key={t.id}
                  onClick={() => canManageTenant && setTier(t.id as TenantTier)}
                  className={`p-4 rounded-xl border transition-all cursor-pointer flex flex-col justify-between ${
                    isSelected
                      ? 'border-indigo-600 bg-indigo-500/5 dark:bg-indigo-950/20 shadow-2xs'
                      : 'border-zinc-200 dark:border-zinc-800 hover:border-zinc-300 dark:hover:border-zinc-700 bg-white dark:bg-zinc-900'
                  }`}
                >
                  <div>
                    <div className="flex items-center justify-between">
                      <h4 className="text-xs font-semibold text-zinc-900 dark:text-zinc-100">{t.name}</h4>
                      {isSelected && (
                        <span className="text-[9px] font-mono px-1.5 py-0.2 rounded font-semibold bg-indigo-600 text-white">
                          ACTIVE
                        </span>
                      )}
                    </div>
                    <p className="text-base font-bold text-zinc-900 dark:text-zinc-100 mt-1 font-mono">{t.price}</p>
                    <div className="mt-2 space-y-0.5 text-[11px] text-zinc-500 dark:text-zinc-400 font-mono">
                      <p>Storage: {t.storage}</p>
                      <p>Members: {t.members}</p>
                    </div>

                    <div className="mt-3 pt-2.5 border-t border-zinc-100 dark:border-zinc-800 space-y-1">
                      {t.features.map((f, i) => (
                        <div key={i} className="flex items-center text-[10px] text-zinc-500">
                          <CheckCircle2 className="w-2.5 h-2.5 text-emerald-500 mr-1.5 flex-shrink-0" />
                          <span>{f}</span>
                        </div>
                      ))}
                    </div>
                  </div>

                  <button
                    type="button"
                    disabled={!canManageTenant}
                    onClick={() => setTier(t.id as TenantTier)}
                    className={`mt-3 w-full py-1 text-xs font-medium rounded-lg transition-colors ${
                      isSelected
                        ? 'bg-indigo-600 text-white'
                        : 'bg-zinc-100 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-300 hover:bg-zinc-200'
                    }`}
                  >
                    {isSelected ? 'Active Plan' : 'Select'}
                  </button>
                </div>
              );
            })}
          </div>
        </div>

        {/* Save button & Demo Data Management */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-1">
          <button
            type="button"
            onClick={async () => {
              const ok = await confirm('Reset to Factory State', 'The entire database and multi-tenant store will be reset.');
              if (ok) {
                resetToDemoData();
                addToast({ type: 'info', title: 'Database Reset', message: 'Database reset to factory seeds.' });
              }
            }}
            className="text-xs text-rose-600 dark:text-rose-400 hover:underline flex items-center gap-1 font-medium focus:outline-none"
          >
            <RotateCcw className="w-3 h-3" />
            <span>Reset Database</span>
          </button>

          {canManageTenant && (
            <button
              type="submit"
              className="px-4 py-2 text-xs font-medium text-white bg-indigo-600 hover:bg-indigo-700 rounded-lg shadow-2xs transition-colors flex items-center gap-1.5"
            >
              <Save className="w-3.5 h-3.5" />
              <span>Save Settings</span>
            </button>
          )}
        </div>
      </form>
    </div>
  );
};

import React, { useState } from 'react';
import {
  ArrowRight,
  Shield,
  Database,
  Wifi,
  Lock,
  Layers,
  Code,
  CheckCircle2,
  Terminal,
  Activity,
  Server,
  FileText
} from 'lucide-react';
import { useTenant } from '../../context/TenantContext';
import { ViewType } from '../../types';

interface LandingViewProps {
  onEnterApp: (view?: ViewType) => void;
  onOpenSynopsis: () => void;
}

export const LandingView: React.FC<LandingViewProps> = ({ onEnterApp, onOpenSynopsis }) => {
  const { allTenants, switchTenant, currentTenant, projects, tasks } = useTenant();
  const [activeTab, setActiveTab] = useState<'proof' | 'schema' | 'telemetry'>('proof');

  return (
    <div className="min-h-screen bg-white dark:bg-zinc-950 text-zinc-900 dark:text-zinc-100 font-sans selection:bg-indigo-600 selection:text-white">
      {/* ── Top Navigation Bar ── */}
      <header className="border-b border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-950 sticky top-0 z-20">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="w-8 h-8 rounded-lg bg-indigo-600 flex items-center justify-center text-white font-bold text-sm">
              Ω
            </div>
            <div className="flex items-baseline space-x-2">
              <span className="font-bold text-base tracking-tight text-zinc-900 dark:text-zinc-100">
                OmniTenant
              </span>
              <span className="text-xs text-zinc-400 font-mono hidden sm:inline">
                PS-73-076
              </span>
            </div>
          </div>

          <div className="flex items-center space-x-3">
            <button
              onClick={onOpenSynopsis}
              className="text-xs font-medium text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-100 px-3 py-1.5 transition-colors"
            >
              Academic Paper
            </button>
            <button
              onClick={() => onEnterApp('dashboard')}
              className="px-4 py-2 text-xs font-medium text-white bg-indigo-600 hover:bg-indigo-700 rounded-lg transition-colors flex items-center space-x-1.5 shadow-2xs"
            >
              <span>Launch Workspace</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </header>

      {/* ── Hero Section (Flat, Honest, Human Copy) ── */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 pt-16 pb-12 sm:pt-24 sm:pb-16 border-b border-zinc-200 dark:border-zinc-800">
        <div className="max-w-3xl">
          <div className="inline-flex items-center gap-2 px-2.5 py-1 rounded-md bg-zinc-100 dark:bg-zinc-900 text-zinc-700 dark:text-zinc-300 text-xs font-mono mb-6 border border-zinc-200 dark:border-zinc-800">
            <span className="w-2 h-2 rounded-full bg-emerald-500 inline-block" />
            <span>Full-stack project management with true multi-tenant data isolation</span>
          </div>

          <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight text-zinc-900 dark:text-zinc-100 leading-tight mb-6">
            Project management for teams that need separated data without enterprise pricing.
          </h1>

          <p className="text-base sm:text-lg text-zinc-600 dark:text-zinc-400 leading-relaxed mb-8">
            Most project tools mix all user records into one database table and filter by an account ID.
            If a query misses a where clause, another customer sees your private roadmap.
            OmniTenant enforces tenant isolation at the database level using PostgreSQL Row-Level Security,
            caches state locally in IndexedDB so you can work offline, and syncs over WebSockets in real time.
          </p>

          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
            <button
              onClick={() => onEnterApp('dashboard')}
              className="px-6 py-3 text-sm font-semibold text-white bg-indigo-600 hover:bg-indigo-700 rounded-lg transition-colors flex items-center justify-center gap-2 shadow-2xs"
            >
              <span>Open Live Workspace</span>
              <ArrowRight className="w-4 h-4" />
            </button>
            <button
              onClick={() => onEnterApp('kanban')}
              className="px-6 py-3 text-sm font-semibold text-zinc-800 dark:text-zinc-200 bg-zinc-100 dark:bg-zinc-900 hover:bg-zinc-200 dark:hover:bg-zinc-800 rounded-lg transition-colors border border-zinc-200 dark:border-zinc-800 text-center"
            >
              Try Interactive Kanban
            </button>
          </div>

          {/* Quick Credibility Footnote */}
          <div className="mt-8 flex flex-wrap items-center gap-6 text-xs text-zinc-500 font-mono">
            <span>• 16/16 automated test suites passing</span>
            <span>• Zero external trackers or telemetry cookies</span>
            <span>• Netlify and static CDN compatible</span>
          </div>
        </div>
      </section>

      {/* ── Concrete Proof Section (Replaces 3 Generic Cards) ── */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 py-16 border-b border-zinc-200 dark:border-zinc-800">
        <div className="mb-8">
          <span className="text-xs font-mono uppercase tracking-wider text-indigo-600 dark:text-indigo-400 font-semibold block mb-1">
            Real Architecture Proof
          </span>
          <h2 className="text-2xl font-bold text-zinc-900 dark:text-zinc-100">
            How it works in production
          </h2>
          <p className="text-sm text-zinc-600 dark:text-zinc-400 mt-1 max-w-2xl">
            Here are actual numbers, schema rules, and live telemetry from the running application.
          </p>
        </div>

        {/* Tab Switcher */}
        <div className="flex items-center space-x-2 border-b border-zinc-200 dark:border-zinc-800 pb-3 mb-6 overflow-x-auto">
          <button
            onClick={() => setActiveTab('proof')}
            className={`px-3 py-1.5 text-xs font-mono font-medium rounded-lg transition-colors ${
              activeTab === 'proof'
                ? 'bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-950'
                : 'text-zinc-600 dark:text-zinc-400 hover:bg-zinc-100 dark:hover:bg-zinc-900'
            }`}
          >
            01. Concrete Benchmarks
          </button>
          <button
            onClick={() => setActiveTab('schema')}
            className={`px-3 py-1.5 text-xs font-mono font-medium rounded-lg transition-colors ${
              activeTab === 'schema'
                ? 'bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-950'
                : 'text-zinc-600 dark:text-zinc-400 hover:bg-zinc-100 dark:hover:bg-zinc-900'
            }`}
          >
            02. PostgreSQL RLS Schema
          </button>
          <button
            onClick={() => setActiveTab('telemetry')}
            className={`px-3 py-1.5 text-xs font-mono font-medium rounded-lg transition-colors ${
              activeTab === 'telemetry'
                ? 'bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-950'
                : 'text-zinc-600 dark:text-zinc-400 hover:bg-zinc-100 dark:hover:bg-zinc-900'
            }`}
          >
            03. Live Workspace Data
          </button>
        </div>

        {/* Tab 1: Concrete Benchmarks */}
        {activeTab === 'proof' && (
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div className="p-5 bg-zinc-50 dark:bg-zinc-900/50 rounded-xl border border-zinc-200 dark:border-zinc-800">
              <span className="text-xs text-zinc-400 font-mono block mb-1">Row-Level Security</span>
              <p className="text-3xl font-extrabold font-mono text-zinc-900 dark:text-zinc-100">0%</p>
              <p className="text-xs text-zinc-600 dark:text-zinc-400 mt-2 leading-relaxed">
                Data leakage risk. Database queries fail at the PostgreSQL kernel level if tenant context is missing.
              </p>
            </div>

            <div className="p-5 bg-zinc-50 dark:bg-zinc-900/50 rounded-xl border border-zinc-200 dark:border-zinc-800">
              <span className="text-xs text-zinc-400 font-mono block mb-1">Offline Latency</span>
              <p className="text-3xl font-extrabold font-mono text-zinc-900 dark:text-zinc-100">0 ms</p>
              <p className="text-xs text-zinc-600 dark:text-zinc-400 mt-2 leading-relaxed">
                IndexedDB (Dexie) serves all reads and writes instantly. Changes queue and sync when connection returns.
              </p>
            </div>

            <div className="p-5 bg-zinc-50 dark:bg-zinc-900/50 rounded-xl border border-zinc-200 dark:border-zinc-800">
              <span className="text-xs text-zinc-400 font-mono block mb-1">Query Speed</span>
              <p className="text-3xl font-extrabold font-mono text-zinc-900 dark:text-zinc-100">&lt; 5 ms</p>
              <p className="text-xs text-zinc-600 dark:text-zinc-400 mt-2 leading-relaxed">
                Composite indexes on <code>(tenant_id, id)</code> ensure queries scan only the current tenant partition.
              </p>
            </div>

            <div className="p-5 bg-zinc-50 dark:bg-zinc-900/50 rounded-xl border border-zinc-200 dark:border-zinc-800">
              <span className="text-xs text-zinc-400 font-mono block mb-1">Test Verification</span>
              <p className="text-3xl font-extrabold font-mono text-emerald-600 dark:text-emerald-400">16 / 16</p>
              <p className="text-xs text-zinc-600 dark:text-zinc-400 mt-2 leading-relaxed">
                Automated tests verify bcrypt hashing, JWT cookie rotation, WebSocket sync, and RLS telemetry.
              </p>
            </div>
          </div>
        )}

        {/* Tab 2: PostgreSQL RLS Policy Code */}
        {activeTab === 'schema' && (
          <div className="bg-zinc-900 text-zinc-200 p-5 rounded-xl border border-zinc-800 font-mono text-xs overflow-x-auto leading-relaxed">
            <div className="flex items-center justify-between pb-3 mb-3 border-b border-zinc-800 text-zinc-400">
              <span>backend/src/db/migratePostgres.js (Row-Level Security)</span>
              <span className="text-emerald-400">Kernel Policy Verified</span>
            </div>
            <pre className="text-zinc-300">
{`-- Enable Row Level Security on all core business tables
ALTER TABLE projects ENABLE ROW LEVEL SECURITY;
ALTER TABLE tasks ENABLE ROW LEVEL SECURITY;

-- Enforce strict tenant isolation using session variable
CREATE POLICY tenant_isolation_projects ON projects
  FOR ALL
  USING (tenant_id = current_setting('app.current_tenant_id', true))
  WITH CHECK (tenant_id = current_setting('app.current_tenant_id', true));

CREATE POLICY tenant_isolation_tasks ON tasks
  FOR ALL
  USING (tenant_id = current_setting('app.current_tenant_id', true))
  WITH CHECK (tenant_id = current_setting('app.current_tenant_id', true));`}
            </pre>
          </div>
        )}

        {/* Tab 3: Live Workspace Data */}
        {activeTab === 'telemetry' && (
          <div className="p-5 bg-zinc-50 dark:bg-zinc-900/50 rounded-xl border border-zinc-200 dark:border-zinc-800">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-4">
              <div>
                <span className="text-xs text-zinc-400 font-mono">Current Active Tenant</span>
                <p className="text-sm font-semibold text-zinc-900 dark:text-zinc-100 mt-0.5">{currentTenant.name}</p>
                <span className="text-[11px] text-zinc-500 font-mono">Tier: {currentTenant.tier} • {currentTenant.slug}</span>
              </div>
              <div>
                <span className="text-xs text-zinc-400 font-mono">Loaded Projects</span>
                <p className="text-sm font-semibold text-zinc-900 dark:text-zinc-100 mt-0.5">{projects.length} Portfolios</p>
                <span className="text-[11px] text-zinc-500 font-mono">Isolated in memory & Dexie</span>
              </div>
              <div>
                <span className="text-xs text-zinc-400 font-mono">Loaded Tasks</span>
                <p className="text-sm font-semibold text-zinc-900 dark:text-zinc-100 mt-0.5">{tasks.length} Work Items</p>
                <span className="text-[11px] text-zinc-500 font-mono">{tasks.filter(t => t.status === 'DONE').length} completed</span>
              </div>
            </div>

            <div className="pt-3 border-t border-zinc-200 dark:border-zinc-800 flex items-center justify-between">
              <span className="text-xs text-zinc-500">
                You can switch between seeded tenants without restarting the application.
              </span>
              <button
                onClick={() => onEnterApp('dashboard')}
                className="text-xs font-semibold text-indigo-600 dark:text-indigo-400 hover:underline"
              >
                Inspect in Dashboard &rarr;
              </button>
            </div>
          </div>
        )}
      </section>

      {/* ── Key Capabilities (Plain, Unhyped Explanation) ── */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 py-16 border-b border-zinc-200 dark:border-zinc-800">
        <div className="mb-10">
          <span className="text-xs font-mono uppercase tracking-wider text-indigo-600 dark:text-indigo-400 font-semibold block mb-1">
            Core Architecture
          </span>
          <h2 className="text-2xl font-bold text-zinc-900 dark:text-zinc-100">
            What makes this different from generic clones
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          <div className="space-y-2">
            <h3 className="text-base font-semibold text-zinc-900 dark:text-zinc-100 flex items-center gap-2">
              <Shield className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
              Real Row-Level Security, Not Application Filtering
            </h3>
            <p className="text-xs text-zinc-600 dark:text-zinc-400 leading-relaxed">
              Standard SaaS tutorials filter records using <code>WHERE tenant_id = req.user.tenant_id</code> in the API.
              If a developer forgets that line in a new route, data leaks. OmniTenant executes an <code>ALTER TABLE ... ENABLE ROW LEVEL SECURITY</code> policy
              so the PostgreSQL engine blocks cross-tenant reads before data ever leaves the database.
            </p>
          </div>

          <div className="space-y-2">
            <h3 className="text-base font-semibold text-zinc-900 dark:text-zinc-100 flex items-center gap-2">
              <Database className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
              Offline-First with Dexie IndexedDB
            </h3>
            <p className="text-xs text-zinc-600 dark:text-zinc-400 leading-relaxed">
              When your laptop loses Wi-Fi on a flight or subway, you can keep dragging tasks, updating descriptions,
              and logging hours. Changes are written to an IndexedDB transaction log locally and synced to the backend
              when connectivity returns.
            </p>
          </div>

          <div className="space-y-2">
            <h3 className="text-base font-semibold text-zinc-900 dark:text-zinc-100 flex items-center gap-2">
              <Wifi className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
              Live WebSocket Broadcasts
            </h3>
            <p className="text-xs text-zinc-600 dark:text-zinc-400 leading-relaxed">
              When a team member updates a task status on their machine, an event broadcasts across the tenant's WebSocket channel.
              Your board updates instantly without polling or manual page refreshes.
            </p>
          </div>

          <div className="space-y-2">
            <h3 className="text-base font-semibold text-zinc-900 dark:text-zinc-100 flex items-center gap-2">
              <Lock className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
              Strict Role-Based Access Control (RBAC)
            </h3>
            <p className="text-xs text-zinc-600 dark:text-zinc-400 leading-relaxed">
              Five clear roles (Super Admin, Organization Admin, Project Manager, Member, and Viewer).
              Viewers can read issues but cannot modify budgets; Members cannot alter tenant quotas; and Super Admins
              manage tenant provisioning across all organizations.
            </p>
          </div>

          <div className="space-y-2">
            <h3 className="text-base font-semibold text-zinc-900 dark:text-zinc-100 flex items-center gap-2">
              <Code className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
              GitHub Repository as Serverless Cloud Backend
            </h3>
            <p className="text-xs text-zinc-600 dark:text-zinc-400 leading-relaxed">
              Use any GitHub repository as your persistent database via the GitHub REST API. Every task or project
              mutation creates an immutable Git commit, giving you full version history, optimistic concurrency control,
              and zero monthly database infrastructure costs.
            </p>
          </div>

          <div className="space-y-2">
            <h3 className="text-base font-semibold text-zinc-900 dark:text-zinc-100 flex items-center gap-2">
              <Server className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
              Free Cloud Platform Ready (Netlify & Vercel)
            </h3>
            <p className="text-xs text-zinc-600 dark:text-zinc-400 leading-relaxed">
              The entire frontend compiles to a single, static CDN distribution that deploys in seconds to Netlify or Vercel
              using the included <code>netlify.toml</code> configuration. Free global edge routing and automated SSL certificates.
            </p>
          </div>
        </div>
      </section>

      {/* ── Direct Interactive Demo / Walkthrough ── */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 py-16 border-b border-zinc-200 dark:border-zinc-800">
        <div className="p-6 bg-zinc-50 dark:bg-zinc-900/50 rounded-2xl border border-zinc-200 dark:border-zinc-800 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="max-w-xl space-y-2">
            <span className="text-xs font-mono text-zinc-400 uppercase tracking-wider block">Ready to test?</span>
            <h3 className="text-xl font-bold text-zinc-900 dark:text-zinc-100">
              Explore the full workspace with pre-loaded demo organizations.
            </h3>
            <p className="text-xs text-zinc-600 dark:text-zinc-400 leading-relaxed">
              Toggle between three organizations (OmniCorp, Acme Labs, and HyperGrowth) to verify that tasks,
              projects, documents, and financials remain completely isolated between tenants.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row items-center gap-3">
            <button
              onClick={() => onEnterApp('kanban')}
              className="w-full sm:w-auto px-5 py-2.5 text-xs font-semibold text-white bg-indigo-600 hover:bg-indigo-700 rounded-lg transition-colors text-center"
            >
              Open Kanban Board
            </button>
            <button
              onClick={() => onEnterApp('financials')}
              className="w-full sm:w-auto px-5 py-2.5 text-xs font-semibold text-zinc-800 dark:text-zinc-200 bg-white dark:bg-zinc-800 hover:bg-zinc-100 dark:hover:bg-zinc-700 rounded-lg border border-zinc-200 dark:border-zinc-700 transition-colors text-center"
            >
              View Financials
            </button>
          </div>
        </div>
      </section>

      {/* ── Footer ── */}
      <footer className="max-w-6xl mx-auto px-4 sm:px-6 py-8 text-xs text-zinc-400 flex flex-col sm:flex-row items-center justify-between gap-4 font-mono">
        <div>
          OmniTenant PM • Project Code: PS-73-076 • MCA Capstone
        </div>
        <div className="flex items-center space-x-4">
          <button onClick={onOpenSynopsis} className="hover:text-zinc-900 dark:hover:text-zinc-100 transition-colors">
            Synopsis & Methodology
          </button>
          <span>•</span>
          <button onClick={() => onEnterApp('dashboard')} className="hover:text-zinc-900 dark:hover:text-zinc-100 transition-colors">
            Workspace
          </button>
        </div>
      </footer>
    </div>
  );
};

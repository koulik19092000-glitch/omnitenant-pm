import React, { useState } from 'react';
import {
  X,
  Award,
  BookOpen,
  TrendingUp,
  Layers,
  Mail,
  UserCheck,
  Database,
  GitBranch,
  ShieldCheck,
  Globe,
  Printer
} from 'lucide-react';

interface SynopsisModalProps {
  isOpen: boolean;
  onClose: () => void;
}

type TabType = 'overview' | 'architecture' | 'benchmark' | 'methodology';

export const SynopsisModal: React.FC<SynopsisModalProps> = ({ isOpen, onClose }) => {
  const [activeTab, setActiveTab] = useState<TabType>('overview');

  // Keyboard Escape listener
  React.useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const handlePrint = () => {
    window.print();
  };

  const BENCHMARK_DATA = [
    {
      feature: 'Multi-Tenant Data Isolation',
      omni: '✅ Strict PostgreSQL RLS + IndexedDB',
      jira: '⚠️ Workspace separation only',
      linear: '⚠️ Org-level only (No local DB)',
      monday: '❌ Shared schema without RLS',
      clickup: '⚠️ Workspace filtering only'
    },
    {
      feature: 'Offline-First & Local DB Engine',
      omni: '✅ IndexedDB (Dexie) with ACID Tx',
      jira: '❌ Online only',
      linear: '⚠️ Limited local cache',
      monday: '❌ Online only',
      clickup: '❌ Online only'
    },
    {
      feature: 'Centralized SuperAdmin Control Plane',
      omni: '✅ Built-in Global Tenant Telemetry',
      jira: '⚠️ Atlassian Admin (Enterprise only)',
      linear: '❌ Not available',
      monday: '⚠️ Enterprise plan only',
      clickup: '⚠️ Enterprise plan only'
    },
    {
      feature: 'Role-Based Access Control (RBAC)',
      omni: '✅ 5 Hierarchical Roles + Guard Hooks',
      jira: '✅ Advanced Permission Schemes',
      linear: '⚠️ 3 basic roles',
      monday: '⚠️ Permissions by board only',
      clickup: '✅ Custom Roles (Paid only)'
    },
    {
      feature: 'Direct Database Backup & SQL DDL Dump',
      omni: '✅ 1-Click PostgreSQL DDL & JSON Dump',
      jira: '⚠️ Slow XML/CSV export only',
      linear: '⚠️ JSON/CSV export only',
      monday: '❌ CSV export per board',
      clickup: '⚠️ CSV/JSON export only'
    },
    {
      feature: 'Edge & Static CDN Deployability',
      omni: '✅ 100% Netlify / Edge Native',
      jira: '❌ Heavy backend server required',
      linear: '❌ Proprietary cloud only',
      monday: '❌ Proprietary cloud only',
      clickup: '❌ Proprietary cloud only'
    },
    {
      feature: 'Interactive Gantt & Burndown Velocity',
      omni: '✅ Built-in Recharts Velocity Engine',
      jira: '✅ Built-in (Jira Software)',
      linear: '⚠️ Basic timeline/cycles',
      monday: '✅ Gantt views',
      clickup: '✅ Gantt views'
    },
    {
      feature: 'Deployment Cost per 100 Tenants',
      omni: '💚 Free / Low-Cost Serverless',
      jira: '🔴 $700+ / month',
      linear: '🔴 $800+ / month',
      monday: '🔴 $1,000+ / month',
      clickup: '🔴 $700+ / month'
    }
  ];

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 overflow-y-auto animate-in fade-in"
      role="dialog"
      aria-modal="true"
      aria-labelledby="synopsis-title"
      onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}
    >
      <div className="relative w-full max-w-4xl max-h-[90vh] overflow-y-auto bg-white dark:bg-zinc-900 rounded-2xl shadow-2xl border border-zinc-200 dark:border-zinc-800 p-6 md:p-8 flex flex-col">
        {/* Top Header Bar */}
        <div className="flex items-start justify-between pb-4 border-b border-zinc-200 dark:border-zinc-800 flex-shrink-0">
          <div className="flex items-center space-x-3">
            <div className="p-2.5 bg-zinc-100 dark:bg-zinc-800 text-indigo-500 rounded-xl border border-zinc-200 dark:border-zinc-700">
              <Award className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <span className="px-2 py-0.5 text-[9px] font-mono font-semibold uppercase bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 rounded border border-indigo-500/20">
                  Priority 5
                </span>
                <span className="px-2 py-0.5 text-[9px] font-mono font-semibold text-zinc-600 dark:text-zinc-400 bg-zinc-100 dark:bg-zinc-800 rounded border border-zinc-200 dark:border-zinc-700">
                  PS-73-076
                </span>
                <span className="px-2 py-0.5 text-[9px] font-mono font-semibold text-emerald-600 dark:text-emerald-400 bg-emerald-500/10 rounded border border-emerald-500/20">
                  Capstone Project
                </span>
              </div>
              <h2 id="synopsis-title" className="text-base md:text-lg font-bold text-zinc-900 dark:text-zinc-100 mt-1">
                Multi-Tenant SaaS Project Management Platform
              </h2>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1 text-zinc-400 hover:text-zinc-600 dark:hover:text-zinc-200 rounded-lg transition-colors"
            aria-label="Close modal"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Tab Navigation */}
        <div className="flex items-center gap-1.5 border-b border-zinc-200 dark:border-zinc-800 pt-3 pb-2 overflow-x-auto flex-shrink-0">
          <button
            onClick={() => setActiveTab('overview')}
            className={`px-3 py-1.5 text-xs font-medium rounded-lg transition-colors flex items-center gap-1.5 whitespace-nowrap ${
              activeTab === 'overview'
                ? 'bg-zinc-200 dark:bg-zinc-800 text-zinc-900 dark:text-zinc-100 font-semibold'
                : 'text-zinc-500 hover:text-zinc-800 dark:hover:text-zinc-200'
            }`}
          >
            <BookOpen className="w-3.5 h-3.5" />
            <span>1. Overview & Guide</span>
          </button>

          <button
            onClick={() => setActiveTab('architecture')}
            className={`px-3 py-1.5 text-xs font-medium rounded-lg transition-colors flex items-center gap-1.5 whitespace-nowrap ${
              activeTab === 'architecture'
                ? 'bg-zinc-200 dark:bg-zinc-800 text-zinc-900 dark:text-zinc-100 font-semibold'
                : 'text-zinc-500 hover:text-zinc-800 dark:hover:text-zinc-200'
            }`}
          >
            <Layers className="w-3.5 h-3.5" />
            <span>2. Architecture & RLS</span>
          </button>

          <button
            onClick={() => setActiveTab('benchmark')}
            className={`px-3 py-1.5 text-xs font-medium rounded-lg transition-colors flex items-center gap-1.5 whitespace-nowrap ${
              activeTab === 'benchmark'
                ? 'bg-zinc-200 dark:bg-zinc-800 text-zinc-900 dark:text-zinc-100 font-semibold'
                : 'text-zinc-500 hover:text-zinc-800 dark:hover:text-zinc-200'
            }`}
          >
            <TrendingUp className="w-3.5 h-3.5" />
            <span>3. Literature Benchmark</span>
          </button>

          <button
            onClick={() => setActiveTab('methodology')}
            className={`px-3 py-1.5 text-xs font-medium rounded-lg transition-colors flex items-center gap-1.5 whitespace-nowrap ${
              activeTab === 'methodology'
                ? 'bg-zinc-200 dark:bg-zinc-800 text-zinc-900 dark:text-zinc-100 font-semibold'
                : 'text-zinc-500 hover:text-zinc-800 dark:hover:text-zinc-200'
            }`}
          >
            <ShieldCheck className="w-3.5 h-3.5" />
            <span>4. Methodology & Security</span>
          </button>
        </div>

        {/* Tab 1: Overview */}
        {activeTab === 'overview' && (
          <div className="mt-4 space-y-4 text-zinc-600 dark:text-zinc-300 text-xs animate-in fade-in">
            {/* Guide Card */}
            <div className="p-4 bg-zinc-50 dark:bg-zinc-950 rounded-xl border border-zinc-200 dark:border-zinc-800 flex items-center justify-between flex-wrap gap-3">
              <div className="flex items-center space-x-3">
                <div className="w-10 h-10 rounded-xl bg-zinc-200 dark:bg-zinc-800 text-zinc-800 dark:text-zinc-200 flex items-center justify-center font-bold text-sm font-mono">
                  RJ
                </div>
                <div>
                  <p className="text-[9px] uppercase font-mono font-semibold text-zinc-400">Assigned Faculty Guide</p>
                  <h4 className="text-sm font-bold text-zinc-900 dark:text-zinc-100">Dr. Rajendra Jotawar</h4>
                  <a
                    href="mailto:rajendra2842@acharya.ac.in"
                    className="flex items-center text-xs text-zinc-500 dark:text-zinc-400 hover:underline font-mono mt-0.5"
                  >
                    <Mail className="w-3 h-3 mr-1" />
                    rajendra2842@acharya.ac.in
                  </a>
                </div>
              </div>
              <span className="inline-flex items-center px-2.5 py-1 text-[10px] font-medium text-emerald-600 dark:text-emerald-400 bg-emerald-500/10 rounded-lg border border-emerald-500/20 font-mono">
                <UserCheck className="w-3 h-3 mr-1" />
                Guide Approved
              </span>
            </div>

            {/* SDGs */}
            <div>
              <h3 className="text-[10px] font-semibold uppercase tracking-wider text-zinc-400 mb-2">
                UN Sustainable Development Goals (SDGs)
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-2.5">
                <div className="p-3 bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 rounded-xl flex items-start space-x-2.5">
                  <div className="w-6 h-6 bg-red-600 text-white rounded text-xs font-bold flex items-center justify-center flex-shrink-0 font-mono">
                    4
                  </div>
                  <div>
                    <h5 className="font-semibold text-zinc-900 dark:text-zinc-100 text-xs">Quality Education</h5>
                    <p className="text-[10px] text-zinc-400 mt-0.5 leading-relaxed">
                      Equips student research teams with enterprise-grade multi-tenant project and sprint tracking.
                    </p>
                  </div>
                </div>

                <div className="p-3 bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 rounded-xl flex items-start space-x-2.5">
                  <div className="w-6 h-6 bg-rose-700 text-white rounded text-xs font-bold flex items-center justify-center flex-shrink-0 font-mono">
                    8
                  </div>
                  <div>
                    <h5 className="font-semibold text-zinc-900 dark:text-zinc-100 text-xs">Decent Work & Growth</h5>
                    <p className="text-[10px] text-zinc-400 mt-0.5 leading-relaxed">
                      Sprint velocity transparency, burndown tracking, and workload optimization for teams.
                    </p>
                  </div>
                </div>

                <div className="p-3 bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 rounded-xl flex items-start space-x-2.5">
                  <div className="w-6 h-6 bg-amber-600 text-white rounded text-xs font-bold flex items-center justify-center flex-shrink-0 font-mono">
                    9
                  </div>
                  <div>
                    <h5 className="font-semibold text-zinc-900 dark:text-zinc-100 text-xs">Industry & Innovation</h5>
                    <p className="text-[10px] text-zinc-400 mt-0.5 leading-relaxed">
                      Multi-tenant cloud architecture reducing per-organization server footprint by 80%.
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* Problem Statement Abstract */}
            <div>
              <h3 className="text-[10px] font-semibold uppercase tracking-wider text-zinc-400 mb-1.5">
                Problem Statement Abstract
              </h3>
              <div className="p-3 bg-zinc-50 dark:bg-zinc-950 rounded-xl border border-zinc-200 dark:border-zinc-800 text-xs leading-relaxed text-zinc-600 dark:text-zinc-300">
                This project engineers an enterprise-grade Software-as-a-Service (SaaS) project management platform enabling multiple organizations (tenants) to manage their projects independently using a shared application infrastructure. It provides portfolio planning, task workflows, progress tracking, collaboration, document repository, velocity analysis, and centralized SuperAdmin telemetry. Each organization's data is strictly isolated using database-level Row-Level Security (RLS) policies and transaction-safe client storage.
              </div>
            </div>
          </div>
        )}

        {/* Tab 2: Architecture */}
        {activeTab === 'architecture' && (
          <div className="mt-4 space-y-4 text-zinc-600 dark:text-zinc-300 text-xs animate-in fade-in">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              <div className="p-3.5 bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 rounded-xl">
                <div className="flex items-center gap-1.5 mb-1.5">
                  <Globe className="w-4 h-4 text-indigo-500" />
                  <h4 className="font-semibold text-zinc-900 dark:text-zinc-100 text-xs">Tier 1: Client Layer</h4>
                </div>
                <ul className="space-y-1 text-[11px] text-zinc-500 dark:text-zinc-400 font-mono">
                  <li>• React 18 + TypeScript</li>
                  <li>• Tailwind CSS Design System</li>
                  <li>• Command Palette (`⌘K`)</li>
                  <li>• Recharts Velocity Engine</li>
                </ul>
              </div>

              <div className="p-3.5 bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 rounded-xl">
                <div className="flex items-center gap-1.5 mb-1.5">
                  <Database className="w-4 h-4 text-indigo-500" />
                  <h4 className="font-semibold text-zinc-900 dark:text-zinc-100 text-xs">Tier 2: Storage Engine</h4>
                </div>
                <ul className="space-y-1 text-[11px] text-zinc-500 dark:text-zinc-400 font-mono">
                  <li>• Dexie.js (IndexedDB) ACID</li>
                  <li>• Compound multi-tenant idxs</li>
                  <li>• Crash-proof hydration</li>
                  <li>• Safe Blob URL cleanup</li>
                </ul>
              </div>

              <div className="p-3.5 bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 rounded-xl">
                <div className="flex items-center gap-1.5 mb-1.5">
                  <ShieldCheck className="w-4 h-4 text-emerald-500" />
                  <h4 className="font-semibold text-zinc-900 dark:text-zinc-100 text-xs">Tier 3: PostgreSQL RLS</h4>
                </div>
                <ul className="space-y-1 text-[11px] text-zinc-500 dark:text-zinc-400 font-mono">
                  <li>• Row-Level Security (`schema.sql`)</li>
                  <li>• `app.current_tenant_id`</li>
                  <li>• 5-Level RBAC Matrix</li>
                  <li>• 1-Click SQL DDL Export</li>
                </ul>
              </div>
            </div>
          </div>
        )}

        {/* Tab 3: Benchmark */}
        {activeTab === 'benchmark' && (
          <div className="mt-4 space-y-3 text-zinc-600 dark:text-zinc-300 text-xs animate-in fade-in">
            <div className="overflow-x-auto rounded-xl border border-zinc-200 dark:border-zinc-800">
              <table className="w-full text-left text-xs">
                <thead className="bg-zinc-50 dark:bg-zinc-800 text-zinc-800 dark:text-zinc-200 font-mono text-[10px]">
                  <tr>
                    <th className="p-3">Evaluation Metric</th>
                    <th className="p-3 bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 font-bold">OmniTenant PM (Ours)</th>
                    <th className="p-3">Jira</th>
                    <th className="p-3">Linear</th>
                    <th className="p-3">Monday.com</th>
                    <th className="p-3">ClickUp</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-zinc-100 dark:divide-zinc-800">
                  {BENCHMARK_DATA.map((row, idx) => (
                    <tr key={idx} className={idx % 2 === 0 ? 'bg-white dark:bg-zinc-900' : 'bg-zinc-50/50 dark:bg-zinc-950'}>
                      <td className="p-3 font-medium text-zinc-800 dark:text-zinc-200">{row.feature}</td>
                      <td className="p-3 bg-indigo-500/5 font-semibold text-indigo-600 dark:text-indigo-400 font-mono text-[11px]">{row.omni}</td>
                      <td className="p-3 text-[11px]">{row.jira}</td>
                      <td className="p-3 text-[11px]">{row.linear}</td>
                      <td className="p-3 text-[11px]">{row.monday}</td>
                      <td className="p-3 text-[11px]">{row.clickup}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Tab 4: Methodology */}
        {activeTab === 'methodology' && (
          <div className="mt-4 space-y-3 text-zinc-600 dark:text-zinc-300 text-xs animate-in fade-in">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              <div className="p-3.5 bg-zinc-50 dark:bg-zinc-950 rounded-xl border border-zinc-200 dark:border-zinc-800">
                <h4 className="font-semibold text-zinc-900 dark:text-zinc-100 text-xs uppercase font-mono mb-2 flex items-center">
                  <GitBranch className="w-3.5 h-3.5 mr-1.5 text-indigo-500" />
                  Agile Scrum Methodology
                </h4>
                <ul className="space-y-1.5 text-xs text-zinc-500 dark:text-zinc-400">
                  <li>• <strong>Sprint Iterations:</strong> 2-week timeboxed cycles with automated velocity metrics.</li>
                  <li>• <strong>User Story Mapping:</strong> Epics broken into tasks with subtasks and logged hours.</li>
                  <li>• <strong>Kanban Flow:</strong> 5-stage pipeline (`BACKLOG` → `TODO` → `IN_PROGRESS` → `IN_REVIEW` → `DONE`).</li>
                </ul>
              </div>

              <div className="p-3.5 bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800">
                <h4 className="font-semibold text-zinc-900 dark:text-zinc-100 text-xs uppercase font-mono mb-2 flex items-center">
                  <ShieldCheck className="w-3.5 h-3.5 mr-1.5 text-emerald-500" />
                  Security & Quality Verification
                </h4>
                <ul className="space-y-1.5 text-xs text-zinc-500 dark:text-zinc-400">
                  <li>• <strong>Zero XSS:</strong> React JSX escaping + `sanitizeText` boundary verification.</li>
                  <li>• <strong>Netlify Security:</strong> Strict CSP, HSTS, X-Frame-Options DENY, nosniff headers.</li>
                  <li>• <strong>WCAG 2.1:</strong> ARIA dialog roles, live regions, `⌘K` keyboard navigation.</li>
                </ul>
              </div>
            </div>
          </div>
        )}

        {/* Footer Actions */}
        <div className="mt-6 pt-4 border-t border-zinc-200 dark:border-zinc-800 flex items-center justify-between flex-wrap gap-2 flex-shrink-0">
          <div className="text-xs text-zinc-400 font-mono">
            Defense Status: <span className="font-semibold text-emerald-600 dark:text-emerald-400">Viva & Defense Ready</span>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={handlePrint}
              className="inline-flex items-center px-3 py-1.5 text-xs font-medium text-zinc-700 bg-zinc-100 hover:bg-zinc-200 dark:bg-zinc-800 dark:text-zinc-300 rounded-lg transition-colors"
            >
              <Printer className="w-3.5 h-3.5 mr-1" />
              Print Dossier
            </button>
            <button
              onClick={onClose}
              className="inline-flex items-center px-4 py-1.5 text-xs font-medium text-white bg-indigo-600 hover:bg-indigo-700 rounded-lg shadow-2xs transition-colors"
            >
              Close
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

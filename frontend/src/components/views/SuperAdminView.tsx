import React, { useState } from 'react';
import {
  ShieldCheck,
  Building2,
  HardDrive,
  Activity,
  Plus,
  Power,
  Trash2,
  Globe
} from 'lucide-react';
import { useTenant } from '../../context/TenantContext';
import { useAuth } from '../../context/AuthContext';
import { formatDate } from '../../utils/helpers';
import { Tenant, ViewType } from '../../types';
import { useToast } from '../ui/index';

interface SuperAdminViewProps {
  onOpenCreateTenant: () => void;
  onSelectView: (view: ViewType) => void;
}

export const SuperAdminView: React.FC<SuperAdminViewProps> = ({
  onOpenCreateTenant,
  onSelectView
}) => {
  const { allTenants, currentTenant, switchTenant, deleteTenant, updateTenant } = useTenant();
  const { isSuperAdmin } = useAuth();
  const { confirm, addToast } = useToast();

  const [searchFilter, setSearchFilter] = useState('');

  const totalTenants = allTenants.length;
  const activeTenants = allTenants.filter(t => t.status === 'ACTIVE').length;
  const totalStorageUsedMb = allTenants.reduce((acc, t) => acc + t.storageUsedMb, 0);

  const filteredTenants = allTenants.filter(t =>
    t.name.toLowerCase().includes(searchFilter.toLowerCase()) ||
    t.domain.toLowerCase().includes(searchFilter.toLowerCase())
  );

  const toggleTenantStatus = (tenant: Tenant) => {
    const newStatus = tenant.status === 'ACTIVE' ? 'SUSPENDED' : 'ACTIVE';
    updateTenant(tenant.id, { status: newStatus });
  };

  const handleEnterTenant = (tenantId: string) => {
    switchTenant(tenantId);
    onSelectView('dashboard');
  };

  return (
    <div className="space-y-4 animate-in fade-in">
      {/* SuperAdmin Master Banner */}
      <div className="bg-white dark:bg-zinc-900 p-5 rounded-xl border border-zinc-200 dark:border-zinc-800 shadow-2xs flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <span className="px-2 py-0.5 text-[9px] font-mono font-semibold uppercase tracking-wider bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 rounded border border-indigo-500/20">
              SaaS Control Plane
            </span>
            <span className="text-[10px] font-mono text-zinc-400">
              PS-73-076 Root
            </span>
          </div>
          <h1 className="text-lg md:text-xl font-bold tracking-tight text-zinc-900 dark:text-zinc-100">
            Global Tenant Management & Telemetry
          </h1>
          <p className="text-xs text-zinc-500 dark:text-zinc-400 max-w-2xl">
            Centralized administration for managing isolated tenant organizations, resource sharding, and subscription quotas.
          </p>
        </div>

        <button
          onClick={onOpenCreateTenant}
          className="px-3.5 py-2 text-xs font-medium bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg shadow-2xs transition-colors flex items-center gap-1.5 whitespace-nowrap"
        >
          <Plus className="w-3.5 h-3.5" />
          <span>Provision Tenant</span>
        </button>
      </div>

      {/* Global SaaS Telemetry Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        <div className="p-4 bg-white dark:bg-zinc-900 rounded-xl border border-zinc-200 dark:border-zinc-800 shadow-2xs">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-medium uppercase tracking-wider text-zinc-400 font-mono">Total Tenants</span>
            <Building2 className="w-4 h-4 text-zinc-400" />
          </div>
          <div className="mt-2 flex items-baseline justify-between">
            <span className="text-xl font-bold font-mono text-zinc-900 dark:text-zinc-100">{totalTenants}</span>
            <span className="text-[10px] text-emerald-600 font-medium font-mono">{activeTenants} Active</span>
          </div>
          <p className="mt-1 text-[10px] text-zinc-400 font-mono">100% schema isolation</p>
        </div>

        <div className="p-4 bg-white dark:bg-zinc-900 rounded-xl border border-zinc-200 dark:border-zinc-800 shadow-2xs">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-medium uppercase tracking-wider text-zinc-400 font-mono">Storage Used</span>
            <HardDrive className="w-4 h-4 text-zinc-400" />
          </div>
          <div className="mt-2 flex items-baseline justify-between">
            <span className="text-xl font-bold font-mono text-zinc-900 dark:text-zinc-100">
              {(totalStorageUsedMb / 1024).toFixed(2)} GB
            </span>
            <span className="text-[10px] text-zinc-400 font-mono">Across clusters</span>
          </div>
          <p className="mt-1 text-[10px] text-zinc-400 font-mono">Quota Metered</p>
        </div>

        <div className="p-4 bg-white dark:bg-zinc-900 rounded-xl border border-zinc-200 dark:border-zinc-800 shadow-2xs">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-medium uppercase tracking-wider text-zinc-400 font-mono">API Health</span>
            <Activity className="w-4 h-4 text-zinc-400" />
          </div>
          <div className="mt-2 flex items-baseline justify-between">
            <span className="text-xl font-bold font-mono text-emerald-600 dark:text-emerald-400">99.99%</span>
            <span className="text-[10px] text-emerald-600 font-medium font-mono">Optimal</span>
          </div>
          <p className="mt-1 text-[10px] text-zinc-400 font-mono">Avg latency: 1.8ms</p>
        </div>

        <div className="p-4 bg-white dark:bg-zinc-900 rounded-xl border border-zinc-200 dark:border-zinc-800 shadow-2xs">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-medium uppercase tracking-wider text-zinc-400 font-mono">Edge CDN</span>
            <Globe className="w-4 h-4 text-zinc-400" />
          </div>
          <div className="mt-2 flex items-baseline justify-between">
            <span className="text-xl font-bold font-mono text-zinc-900 dark:text-zinc-100">98.6%</span>
            <span className="text-[10px] text-zinc-400 font-mono">Netlify Edge</span>
          </div>
          <p className="mt-1 text-[10px] text-zinc-400 font-mono">Global DNS active</p>
        </div>
      </div>

      {/* Tenants Management Table */}
      <div className="bg-white dark:bg-zinc-900 rounded-xl border border-zinc-200 dark:border-zinc-800 shadow-2xs overflow-hidden">
        <div className="p-4 border-b border-zinc-200 dark:border-zinc-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h3 className="text-xs font-semibold text-zinc-900 dark:text-zinc-100 flex items-center gap-1.5">
              <ShieldCheck className="w-3.5 h-3.5 text-indigo-500" />
              Registered Organizations ({allTenants.length})
            </h3>
            <p className="text-[10px] text-zinc-400">Directly switch, audit, or toggle organization tenant state</p>
          </div>

          <input
            type="text"
            placeholder="Search organizations..."
            value={searchFilter}
            onChange={(e) => setSearchFilter(e.target.value)}
            className="text-xs px-2.5 py-1 bg-zinc-100 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700/80 rounded-lg text-zinc-800 dark:text-zinc-200 focus:outline-none w-48"
          />
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-zinc-50 dark:bg-zinc-800/60 text-zinc-400 uppercase font-mono text-[10px] border-b border-zinc-200 dark:border-zinc-800">
              <tr>
                <th className="px-4 py-3">Organization & Domain</th>
                <th className="px-3 py-3">Tier</th>
                <th className="px-3 py-3">Industry</th>
                <th className="px-3 py-3">Storage</th>
                <th className="px-3 py-3">Status</th>
                <th className="px-3 py-3">Created</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-100 dark:divide-zinc-800">
              {filteredTenants.map((t) => {
                const storagePercent = Math.round((t.storageUsedMb / t.storageLimitMb) * 100);
                const isCurrent = t.id === currentTenant.id;

                return (
                  <tr
                    key={t.id}
                    className={`hover:bg-zinc-50 dark:hover:bg-zinc-800/50 transition-colors ${
                      isCurrent ? 'bg-zinc-50 dark:bg-zinc-800/40' : ''
                    }`}
                  >
                    <td className="px-4 py-3">
                      <div className="flex items-center space-x-2.5">
                        <div
                          className="w-7 h-7 rounded-md flex items-center justify-center text-white font-bold text-xs flex-shrink-0"
                          style={{ backgroundColor: t.primaryColor }}
                        >
                          {t.name.charAt(0)}
                        </div>
                        <div>
                          <div className="flex items-center gap-1.5">
                            <span className="font-medium text-zinc-900 dark:text-zinc-100">{t.name}</span>
                            {isCurrent && (
                              <span className="text-[9px] font-mono px-1 py-0.2 rounded font-semibold bg-zinc-200 dark:bg-zinc-700 text-zinc-800 dark:text-zinc-200">
                                ACTIVE
                              </span>
                            )}
                          </div>
                          <p className="text-[10px] text-zinc-400 font-mono">{t.domain}</p>
                        </div>
                      </div>
                    </td>

                    <td className="px-3 py-3">
                      <span className="px-1.5 py-0.2 text-[9px] font-mono font-medium rounded uppercase bg-zinc-100 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-300 border border-zinc-200 dark:border-zinc-700">
                        {t.tier}
                      </span>
                    </td>

                    <td className="px-3 py-3 text-zinc-600 dark:text-zinc-400">
                      {t.industry}
                    </td>

                    <td className="px-3 py-3">
                      <div className="w-24">
                        <div className="flex justify-between text-[9px] font-mono text-zinc-400 mb-0.5">
                          <span>{t.storageUsedMb}MB</span>
                          <span>{t.storageLimitMb}MB</span>
                        </div>
                        <div className="w-full bg-zinc-200 dark:bg-zinc-700 h-1 rounded-full overflow-hidden">
                          <div
                            className="h-full bg-indigo-500 rounded-full"
                            style={{ width: `${storagePercent}%` }}
                          />
                        </div>
                      </div>
                    </td>

                    <td className="px-3 py-3">
                      <span
                        className={`inline-flex items-center px-1.5 py-0.2 rounded font-mono text-[9px] font-medium ${
                          t.status === 'ACTIVE'
                            ? 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20'
                            : 'bg-rose-500/10 text-rose-600 dark:text-rose-400 border border-rose-500/20'
                        }`}
                      >
                        {t.status}
                      </span>
                    </td>

                    <td className="px-3 py-3 text-zinc-400 font-mono text-[10px]">
                      {formatDate(t.createdAt)}
                    </td>

                    <td className="px-4 py-3 text-right space-x-1">
                      <button
                        onClick={() => handleEnterTenant(t.id)}
                        className="px-2 py-1 text-[11px] font-medium text-zinc-700 dark:text-zinc-300 bg-zinc-100 dark:bg-zinc-800 hover:bg-zinc-200 rounded transition-colors"
                        title="Enter Workspace"
                      >
                        Enter
                      </button>

                      <button
                        onClick={() => toggleTenantStatus(t)}
                        className="p-1 text-zinc-400 hover:text-amber-600 rounded hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors"
                        title={t.status === 'ACTIVE' ? 'Suspend' : 'Activate'}
                      >
                        <Power className="w-3.5 h-3.5" />
                      </button>

                      {allTenants.length > 1 && (
                        <button
                          onClick={async () => {
                            const ok = await confirm(
                              'Delete Tenant',
                              `"${t.name}" and all its data will be permanently deleted.`
                            );
                            if (ok) {
                              deleteTenant(t.id);
                              addToast({ type: 'success', title: 'Tenant deleted', message: `"${t.name}" has been removed.` });
                            }
                          }}
                          className="p-1 text-zinc-400 hover:text-rose-600 rounded hover:bg-rose-50 dark:hover:bg-rose-950/40 transition-colors"
                          title="Delete Tenant"
                          aria-label={`Delete tenant ${t.name}`}
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

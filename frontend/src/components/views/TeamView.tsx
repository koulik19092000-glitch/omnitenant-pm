import React, { useState } from 'react';
import {
  Users,
  UserPlus,
  Shield,
  Mail,
  Trash2,
  Building
} from 'lucide-react';
import { useTenant } from '../../context/TenantContext';
import { useAuth } from '../../context/AuthContext';
import { Role } from '../../types';
import { useToast } from '../ui/index';

interface TeamViewProps {
  onOpenInviteModal: () => void;
}

export const TeamView: React.FC<TeamViewProps> = ({ onOpenInviteModal }) => {
  const { teamMembers, currentTenant, updateMemberRole, removeMember } = useTenant();
  const { currentUser, canManageUsers } = useAuth();
  const { confirm, addToast } = useToast();

  const [roleFilter, setRoleFilter] = useState('ALL');

  const filteredMembers = teamMembers.filter((m) => {
    if (roleFilter !== 'ALL' && m.role !== roleFilter) return false;
    return true;
  });

  const getRoleBadge = (role: Role) => {
    switch (role) {
      case 'SUPER_ADMIN':
        return { bg: 'bg-indigo-600 text-white border-indigo-700 font-semibold' };
      case 'ORG_ADMIN':
        return { bg: 'bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 border-indigo-500/20' };
      case 'PROJECT_MANAGER':
        return { bg: 'bg-blue-500/10 text-blue-600 dark:text-blue-400 border-blue-500/20' };
      case 'MEMBER':
        return { bg: 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/20' };
      case 'VIEWER':
      default:
        return { bg: 'bg-zinc-100 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-400 border-zinc-200 dark:border-zinc-700' };
    }
  };

  return (
    <div className="space-y-4 animate-in fade-in">
      {/* Header Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-white dark:bg-zinc-900 p-4 rounded-xl border border-zinc-200 dark:border-zinc-800 shadow-2xs">
        <div>
          <h2 className="text-base font-bold text-zinc-900 dark:text-zinc-100 flex items-center gap-2">
            <Users className="w-4 h-4 text-indigo-500" />
            Team Directory & RBAC Matrix ({teamMembers.length}/{currentTenant.maxMembers})
          </h2>
          <p className="text-xs text-zinc-400 mt-0.5">
            Role-Based Access Control and member directory for <strong>{currentTenant.name}</strong>
          </p>
        </div>

        <div className="flex items-center gap-2">
          <select
            value={roleFilter}
            onChange={(e) => setRoleFilter(e.target.value)}
            className="text-xs px-2.5 py-1.5 bg-zinc-100 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700/80 rounded-lg text-zinc-700 dark:text-zinc-300 focus:outline-none"
          >
            <option value="ALL">All Roles ({teamMembers.length})</option>
            <option value="SUPER_ADMIN">Super Admin</option>
            <option value="ORG_ADMIN">Org Admin</option>
            <option value="PROJECT_MANAGER">Project Manager</option>
            <option value="MEMBER">Member</option>
            <option value="VIEWER">Viewer</option>
          </select>

          {canManageUsers && (
            <button
              onClick={onOpenInviteModal}
              className="px-3 py-1.5 text-xs font-medium text-white bg-indigo-600 hover:bg-indigo-700 rounded-lg shadow-2xs transition-colors flex items-center gap-1"
            >
              <UserPlus className="w-3.5 h-3.5" />
              <span>Invite</span>
            </button>
          )}
        </div>
      </div>

      {/* Members Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3.5">
        {filteredMembers.map((member) => {
          const roleBadge = getRoleBadge(member.role);
          const isSelf = member.id === currentUser.id;

          return (
            <div
              key={member.id}
              className="p-4 bg-white dark:bg-zinc-900 rounded-xl border border-zinc-200 dark:border-zinc-800 shadow-2xs hover:border-zinc-400 dark:hover:border-zinc-700 transition-all flex flex-col justify-between"
            >
              <div>
                <div className="flex items-start justify-between">
                  <div className="flex items-center space-x-3">
                    <div className="relative">
                      <img
                        src={member.avatar}
                        alt={member.name}
                        className="w-10 h-10 rounded-full object-cover ring-1 ring-zinc-300 dark:ring-zinc-700"
                      />
                      <span className="absolute bottom-0 right-0 w-2.5 h-2.5 bg-emerald-500 rounded-full ring-2 ring-white dark:ring-zinc-900" />
                    </div>
                    <div>
                      <h4 className="text-xs font-semibold text-zinc-900 dark:text-zinc-100 flex items-center gap-1.5">
                        <span>{member.name}</span>
                        {isSelf && (
                          <span className="text-[9px] px-1 py-0.2 bg-zinc-100 dark:bg-zinc-800 rounded text-zinc-500 font-mono">
                            You
                          </span>
                        )}
                      </h4>
                      <p className="text-[11px] text-zinc-400">{member.designation}</p>
                    </div>
                  </div>
                </div>

                <div className="mt-3 space-y-1 text-xs text-zinc-400">
                  <div className="flex items-center gap-1.5 text-[11px]">
                    <Mail className="w-3 h-3 text-zinc-400" />
                    <span className="truncate">{member.email}</span>
                  </div>
                  <div className="flex items-center gap-1.5 text-[11px]">
                    <Building className="w-3 h-3 text-zinc-400" />
                    <span>{member.department}</span>
                  </div>
                </div>
              </div>

              <div className="mt-3.5 pt-2.5 border-t border-zinc-100 dark:border-zinc-800 flex items-center justify-between">
                {canManageUsers && !isSelf && member.role !== 'SUPER_ADMIN' ? (
                  <select
                    value={member.role}
                    onChange={(e) => updateMemberRole(member.id, e.target.value as Role)}
                    className="text-[11px] font-medium px-2 py-0.5 bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-md text-zinc-800 dark:text-zinc-200 focus:outline-none"
                  >
                    <option value="ORG_ADMIN">Org Admin</option>
                    <option value="PROJECT_MANAGER">Project Manager</option>
                    <option value="MEMBER">Member</option>
                    <option value="VIEWER">Viewer</option>
                  </select>
                ) : (
                  <span className={`text-[9px] font-mono font-medium px-2 py-0.5 rounded border ${roleBadge.bg}`}>
                    {member.role.replace('_', ' ')}
                  </span>
                )}

                {canManageUsers && !isSelf && member.role !== 'SUPER_ADMIN' && (
                  <button
                    onClick={async () => {
                      const ok = await confirm('Remove Member', `${member.name} will be removed from this organization.`);
                      if (ok) {
                        removeMember(member.id);
                        addToast({ type: 'success', title: 'Member removed', message: `${member.name} has been removed.` });
                      }
                    }}
                    className="p-1 text-zinc-400 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/40 rounded transition-colors"
                    title="Remove member"
                    aria-label={`Remove ${member.name} from organization`}
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Role Permissions Reference Matrix */}
      <div className="bg-white dark:bg-zinc-900 rounded-xl border border-zinc-200 dark:border-zinc-800 p-4 shadow-2xs">
        <h3 className="text-xs font-semibold text-zinc-900 dark:text-zinc-100 mb-2.5 flex items-center gap-1.5">
          <Shield className="w-3.5 h-3.5 text-indigo-500" />
          Multi-Tenant Role-Based Access Control (RBAC) Matrix
        </h3>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-zinc-50 dark:bg-zinc-800/60 text-zinc-400 uppercase font-mono text-[10px]">
              <tr>
                <th className="px-3 py-2">Capability</th>
                <th className="px-3 py-2 text-center">Super Admin</th>
                <th className="px-3 py-2 text-center">Org Admin</th>
                <th className="px-3 py-2 text-center">Project Manager</th>
                <th className="px-3 py-2 text-center">Member</th>
                <th className="px-3 py-2 text-center">Viewer</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-100 dark:divide-zinc-800 text-zinc-600 dark:text-zinc-300">
              <tr>
                <td className="px-3 py-2 font-medium">Provision Tenants & Global Telemetry</td>
                <td className="px-3 py-2 text-center text-emerald-500 font-bold">✓</td>
                <td className="px-3 py-2 text-center text-zinc-300 dark:text-zinc-700">—</td>
                <td className="px-3 py-2 text-center text-zinc-300 dark:text-zinc-700">—</td>
                <td className="px-3 py-2 text-center text-zinc-300 dark:text-zinc-700">—</td>
                <td className="px-3 py-2 text-center text-zinc-300 dark:text-zinc-700">—</td>
              </tr>
              <tr>
                <td className="px-3 py-2 font-medium">Tenant Settings, Quotas & Branding</td>
                <td className="px-3 py-2 text-center text-emerald-500 font-bold">✓</td>
                <td className="px-3 py-2 text-center text-emerald-500 font-bold">✓</td>
                <td className="px-3 py-2 text-center text-zinc-300 dark:text-zinc-700">—</td>
                <td className="px-3 py-2 text-center text-zinc-300 dark:text-zinc-700">—</td>
                <td className="px-3 py-2 text-center text-zinc-300 dark:text-zinc-700">—</td>
              </tr>
              <tr>
                <td className="px-3 py-2 font-medium">Create Projects & Sprints</td>
                <td className="px-3 py-2 text-center text-emerald-500 font-bold">✓</td>
                <td className="px-3 py-2 text-center text-emerald-500 font-bold">✓</td>
                <td className="px-3 py-2 text-center text-emerald-500 font-bold">✓</td>
                <td className="px-3 py-2 text-center text-zinc-300 dark:text-zinc-700">—</td>
                <td className="px-3 py-2 text-center text-zinc-300 dark:text-zinc-700">—</td>
              </tr>
              <tr>
                <td className="px-3 py-2 font-medium">Create, Move & Comment on Issues</td>
                <td className="px-3 py-2 text-center text-emerald-500 font-bold">✓</td>
                <td className="px-3 py-2 text-center text-emerald-500 font-bold">✓</td>
                <td className="px-3 py-2 text-center text-emerald-500 font-bold">✓</td>
                <td className="px-3 py-2 text-center text-emerald-500 font-bold">✓</td>
                <td className="px-3 py-2 text-center text-zinc-300 dark:text-zinc-700">—</td>
              </tr>
              <tr>
                <td className="px-3 py-2 font-medium">Read-Only Workspace Viewer</td>
                <td className="px-3 py-2 text-center text-emerald-500 font-bold">✓</td>
                <td className="px-3 py-2 text-center text-emerald-500 font-bold">✓</td>
                <td className="px-3 py-2 text-center text-emerald-500 font-bold">✓</td>
                <td className="px-3 py-2 text-center text-emerald-500 font-bold">✓</td>
                <td className="px-3 py-2 text-center text-emerald-500 font-bold">✓</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

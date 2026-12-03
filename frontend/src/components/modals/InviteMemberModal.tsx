import React, { useState } from 'react';
import { X, UserPlus, Mail, ExternalLink, Copy, Check, FolderKanban } from 'lucide-react';
import { useTenant } from '../../context/TenantContext';
import { useAuth } from '../../context/AuthContext';
import { Role } from '../../types';
import { sanitizeText, INPUT_LIMITS } from '../../utils/helpers';
import { useToast } from '../ui/index';

interface InviteMemberModalProps {
  isOpen: boolean;
  onClose: () => void;
  defaultProjectId?: string;
}

export const InviteMemberModal: React.FC<InviteMemberModalProps> = ({ isOpen, onClose, defaultProjectId }) => {
  const { inviteMember, currentTenant, projects } = useTenant();
  const { currentUser } = useAuth();
  const { addToast } = useToast();

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [selectedProjectId, setSelectedProjectId] = useState<string>(defaultProjectId || projects[0]?.id || 'ALL');
  const [designation, setDesignation] = useState('Full Stack Developer');
  const [department, setDepartment] = useState('Engineering');
  const [role, setRole] = useState<Role>('MEMBER');
  const [sendViaGmail, setSendViaGmail] = useState(true);
  const [copiedLink, setCopiedLink] = useState(false);

  // Sync default project if projects list loads
  React.useEffect(() => {
    if (projects.length > 0 && selectedProjectId === 'ALL') {
      setSelectedProjectId(projects[0].id);
    }
  }, [projects]);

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

  const targetProject = projects.find(p => p.id === selectedProjectId);
  const projectName = targetProject ? targetProject.name : currentTenant.name;
  const appUrl = typeof window !== 'undefined' ? window.location.origin : 'https://sprightly-puppy-108bf6.netlify.app';

  const generateEmailContent = (recipientName: string, recipientEmail: string) => {
    const subject = `Invitation to collaborate on "${projectName}" - ${currentTenant.name}`;
    const body = `Hi ${recipientName || 'Team Member'},

You have been invited by ${currentUser?.name || 'Workspace Administrator'} to join the "${projectName}" project workspace on OmniFlow.

Invitation Details:
• Workspace: ${currentTenant.name}
• Project: ${projectName}
• Role: ${role}
• Designation: ${designation} (${department})
• Invited Email: ${recipientEmail}

You can access the live project workspace and begin collaborating here:
${appUrl}

Best regards,
${currentUser?.name || 'Workspace Lead'}
${currentTenant.name}`;

    return { subject, body };
  };

  const handleOpenGmail = (recipientName: string, recipientEmail: string) => {
    const { subject, body } = generateEmailContent(recipientName, recipientEmail);
    const gmailUrl = `https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(recipientEmail)}&su=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
    window.open(gmailUrl, '_blank', 'noopener,noreferrer');
  };

  const handleCopyInviteText = () => {
    const { subject, body } = generateEmailContent(name, email);
    const fullText = `Subject: ${subject}\n\n${body}`;
    navigator.clipboard.writeText(fullText);
    setCopiedLink(true);
    setTimeout(() => setCopiedLink(false), 2000);
    addToast({ type: 'success', title: 'Copied to clipboard', message: 'Full invitation email text copied.' });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanName = sanitizeText(name, INPUT_LIMITS.NAME);
    const cleanEmail = sanitizeText(email, 100).toLowerCase();
    if (!cleanName || !cleanEmail) return;

    inviteMember({
      name: cleanName,
      email: cleanEmail,
      avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=120&auto=format&fit=crop&q=80',
      role,
      status: 'ACTIVE',
      designation: sanitizeText(designation, 60),
      department: sanitizeText(department, 60)
    });

    if (sendViaGmail) {
      handleOpenGmail(cleanName, cleanEmail);
      addToast({
        type: 'success',
        title: 'Opening Gmail Compose',
        message: `Gmail compose opened with pre-filled invitation for ${cleanEmail}.`
      });
    } else {
      addToast({
        type: 'success',
        title: 'Invitation recorded',
        message: `${cleanName} added to ${projectName}.`
      });
    }

    setName('');
    setEmail('');
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 overflow-y-auto animate-in fade-in"
      role="dialog"
      aria-modal="true"
      aria-label="Invite Member"
      onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}
    >
      <div className="relative w-full max-w-lg bg-white dark:bg-zinc-900 rounded-xl shadow-2xl border border-zinc-200 dark:border-zinc-800 p-5">
        <div className="flex items-center justify-between pb-3 border-b border-zinc-200 dark:border-zinc-800">
          <div>
            <h3 className="text-sm font-semibold text-zinc-900 dark:text-zinc-100 flex items-center gap-1.5">
              <UserPlus className="w-4 h-4 text-indigo-500" />
              Invite Member to Project
            </h3>
            <p className="text-[11px] text-zinc-500 mt-0.5">
              Send an official workspace invitation to their Gmail address
            </p>
          </div>
          <button
            onClick={onClose}
            className="p-1 text-zinc-400 hover:text-zinc-600 dark:hover:text-zinc-200 rounded transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-3.5 space-y-3">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-[10px] font-semibold uppercase text-zinc-400 mb-1">
                Full Name <span className="text-rose-500">*</span>
              </label>
              <input
                type="text"
                required
                placeholder="e.g. Jordan Lee"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full text-xs bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-lg px-3 py-1.5 text-zinc-800 dark:text-zinc-200 focus:outline-none focus:ring-1 focus:ring-indigo-500"
              />
            </div>

            <div>
              <label className="block text-[10px] font-semibold uppercase text-zinc-400 mb-1">
                Gmail Address <span className="text-rose-500">*</span>
              </label>
              <input
                type="email"
                required
                placeholder="colleague@gmail.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full text-xs bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-lg px-3 py-1.5 text-zinc-800 dark:text-zinc-200 focus:outline-none focus:ring-1 focus:ring-indigo-500"
              />
            </div>
          </div>

          <div>
            <label className="block text-[10px] font-semibold uppercase text-zinc-400 mb-1">
              Assign to Project
            </label>
            <div className="relative">
              <select
                value={selectedProjectId}
                onChange={(e) => setSelectedProjectId(e.target.value)}
                className="w-full text-xs bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-lg px-3 py-1.5 text-zinc-800 dark:text-zinc-200 focus:outline-none font-medium"
              >
                {projects.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name} ({p.key})
                  </option>
                ))}
                <option value="ALL">All Workspace Projects</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2.5">
            <div>
              <label className="block text-[10px] font-semibold uppercase text-zinc-400 mb-1">Designation</label>
              <input
                type="text"
                value={designation}
                onChange={(e) => setDesignation(e.target.value)}
                className="w-full text-xs bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-lg px-2.5 py-1.5 text-zinc-800 dark:text-zinc-200 focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-[10px] font-semibold uppercase text-zinc-400 mb-1">Department</label>
              <input
                type="text"
                value={department}
                onChange={(e) => setDepartment(e.target.value)}
                className="w-full text-xs bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-lg px-2.5 py-1.5 text-zinc-800 dark:text-zinc-200 focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label className="block text-[10px] font-semibold uppercase text-zinc-400 mb-1">
              Role (RBAC Permission Tier)
            </label>
            <select
              value={role}
              onChange={(e) => setRole(e.target.value as Role)}
              className="w-full text-xs bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-lg px-2.5 py-1.5 text-zinc-800 dark:text-zinc-200 focus:outline-none font-medium"
            >
              <option value="PROJECT_MANAGER">Project Manager (Full edit & task management)</option>
              <option value="MEMBER">Member (Assigned tasks & updates)</option>
              <option value="VIEWER">Viewer (Read-only access)</option>
              <option value="ORG_ADMIN">Organization Admin</option>
            </select>
          </div>

          {/* Gmail Invitation Delivery Panel */}
          <div className="p-3 bg-indigo-50/60 dark:bg-indigo-950/20 border border-indigo-100 dark:border-indigo-900/40 rounded-lg space-y-2">
            <div className="flex items-center justify-between">
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={sendViaGmail}
                  onChange={(e) => setSendViaGmail(e.target.checked)}
                  className="rounded text-indigo-600 focus:ring-indigo-500 h-3.5 w-3.5"
                />
                <span className="text-xs font-medium text-indigo-950 dark:text-indigo-200 flex items-center gap-1.5">
                  <Mail className="w-3.5 h-3.5 text-indigo-600" />
                  Automatically compose invitation in Gmail
                </span>
              </label>

              {email && (
                <button
                  type="button"
                  onClick={() => handleOpenGmail(name || 'Colleague', email)}
                  className="text-[11px] font-medium text-indigo-600 hover:text-indigo-700 dark:text-indigo-400 flex items-center gap-1 hover:underline"
                >
                  <ExternalLink className="w-3 h-3" />
                  Preview in Gmail
                </button>
              )}
            </div>

            <p className="text-[11px] text-zinc-500 dark:text-zinc-400 leading-relaxed">
              When clicked, Gmail opens directly with a pre-filled subject, workspace details, role assignment, and access link addressed to <strong className="text-zinc-700 dark:text-zinc-200">{email || 'the specified email'}</strong>.
            </p>

            <div className="pt-1 flex items-center justify-between text-[11px] text-zinc-400">
              <span>Delivery: Instant Gmail Web Compose</span>
              <button
                type="button"
                onClick={handleCopyInviteText}
                className="inline-flex items-center gap-1 text-zinc-600 dark:text-zinc-300 hover:text-indigo-600 font-medium"
              >
                {copiedLink ? <Check className="w-3 h-3 text-emerald-500" /> : <Copy className="w-3 h-3" />}
                {copiedLink ? 'Copied to clipboard' : 'Copy invite text'}
              </button>
            </div>
          </div>

          <div className="pt-3 border-t border-zinc-200 dark:border-zinc-800 flex justify-end gap-2">
            <button
              type="button"
              onClick={onClose}
              className="px-3 py-1.5 text-xs font-medium text-zinc-600 dark:text-zinc-400 hover:bg-zinc-100 dark:hover:bg-zinc-800 rounded-lg transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-1.5 text-xs font-medium text-white bg-indigo-600 hover:bg-indigo-700 rounded-lg shadow-2xs transition-colors flex items-center gap-1.5"
            >
              <Mail className="w-3.5 h-3.5" />
              <span>{sendViaGmail ? 'Invite via Gmail' : 'Add Member'}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

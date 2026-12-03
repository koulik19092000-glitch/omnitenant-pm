import React, { useState } from 'react';
import { X, Building2 } from 'lucide-react';
import { useTenant } from '../../context/TenantContext';
import { TenantTier } from '../../types';
import { sanitizeText, INPUT_LIMITS } from '../../utils/helpers';
import { useToast } from '../ui/index';

interface CreateTenantModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const CreateTenantModal: React.FC<CreateTenantModalProps> = ({ isOpen, onClose }) => {
  const { createTenant } = useTenant();
  const { addToast } = useToast();

  const [name, setName] = useState('');
  const [slug, setSlug] = useState('');
  const [domain, setDomain] = useState('');
  const [tier, setTier] = useState<TenantTier>('PRO');
  const [industry, setIndustry] = useState('FinTech & SaaS');
  const [description, setDescription] = useState('');
  const [primaryColor, setPrimaryColor] = useState('#6366f1');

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

  const handleNameChange = (val: string) => {
    setName(val);
    const cleaned = val.toLowerCase().replace(/[^a-z0-9]/g, '-').replace(/-+/g, '-').replace(/^-|-$/g, '');
    setSlug(cleaned);
    setDomain(`${cleaned || 'org'}.saaspm.io`);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanName = sanitizeText(name, INPUT_LIMITS.NAME);
    if (!cleanName) return;

    createTenant({
      name: cleanName,
      slug: sanitizeText(slug, 50) || 'tenant-new',
      domain: sanitizeText(domain, 100) || 'new.saaspm.io',
      tier,
      industry: sanitizeText(industry, 50),
      description: sanitizeText(description, INPUT_LIMITS.DESCRIPTION) || 'Enterprise isolated organization workspace.',
      primaryColor,
      status: 'ACTIVE'
    });

    addToast({ type: 'success', title: 'Organization provisioned', message: `"${cleanName}" is ready.` });
    setName('');
    setDescription('');
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 overflow-y-auto animate-in fade-in"
      role="dialog"
      aria-modal="true"
      aria-label="Provision Organization Workspace"
      onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}
    >
      <div className="relative w-full max-w-lg bg-white dark:bg-zinc-900 rounded-xl shadow-2xl border border-zinc-200 dark:border-zinc-800 p-5">
        <div className="flex items-center justify-between pb-3 border-b border-zinc-200 dark:border-zinc-800">
          <h3 className="text-sm font-semibold text-zinc-900 dark:text-zinc-100 flex items-center gap-1.5">
            <Building2 className="w-4 h-4 text-indigo-500" />
            Provision Organization Workspace
          </h3>
          <button
            onClick={onClose}
            className="p-1 text-zinc-400 hover:text-zinc-600 dark:hover:text-zinc-200 rounded transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-3.5 space-y-3">
          <div>
            <label className="block text-[10px] font-semibold uppercase text-zinc-400 mb-1">
              Organization Name <span className="text-rose-500">*</span>
            </label>
            <input
              type="text"
              required
              placeholder="e.g. Apex Quantum Systems"
              value={name}
              onChange={(e) => handleNameChange(e.target.value)}
              className="w-full text-xs bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-lg px-3 py-1.5 text-zinc-800 dark:text-zinc-200 focus:outline-none"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            <div>
              <label className="block text-[10px] font-semibold uppercase text-zinc-400 mb-1">Slug Identifier</label>
              <input
                type="text"
                value={slug}
                onChange={(e) => setSlug(e.target.value)}
                className="w-full text-xs bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-lg px-2.5 py-1.5 text-zinc-800 dark:text-zinc-200 font-mono focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-[10px] font-semibold uppercase text-zinc-400 mb-1">Subdomain</label>
              <input
                type="text"
                value={domain}
                onChange={(e) => setDomain(e.target.value)}
                className="w-full text-xs bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-lg px-2.5 py-1.5 text-zinc-800 dark:text-zinc-200 font-mono focus:outline-none"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            <div>
              <label className="block text-[10px] font-semibold uppercase text-zinc-400 mb-1">Plan Tier</label>
              <select
                value={tier}
                onChange={(e) => setTier(e.target.value as TenantTier)}
                className="w-full text-xs bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-lg px-2.5 py-1.5 text-zinc-800 dark:text-zinc-200 focus:outline-none"
              >
                <option value="FREE">Starter Free (5 Members • 500MB)</option>
                <option value="PRO">Pro Workspace (30 Members • 2GB)</option>
                <option value="ENTERPRISE">Enterprise Dedicated (100 Members • 10GB)</option>
              </select>
            </div>
            <div>
              <label className="block text-[10px] font-semibold uppercase text-zinc-400 mb-1">Industry</label>
              <input
                type="text"
                value={industry}
                onChange={(e) => setIndustry(e.target.value)}
                className="w-full text-xs bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-lg px-2.5 py-1.5 text-zinc-800 dark:text-zinc-200 focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label className="block text-[10px] font-semibold uppercase text-zinc-400 mb-1">Description</label>
            <textarea
              rows={2}
              placeholder="Brief description..."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full text-xs bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-lg px-3 py-1.5 text-zinc-800 dark:text-zinc-200 focus:outline-none resize-none"
            />
          </div>

          <div>
            <label className="block text-[10px] font-semibold uppercase text-zinc-400 mb-1">Accent</label>
            <div className="flex items-center gap-2">
              <input
                type="color"
                value={primaryColor}
                onChange={(e) => setPrimaryColor(e.target.value)}
                className="w-7 h-7 rounded-md cursor-pointer bg-transparent border-0"
              />
              <span className="text-xs font-mono text-zinc-400">{primaryColor}</span>
            </div>
          </div>

          <div className="pt-3 border-t border-zinc-200 dark:border-zinc-800 flex justify-end gap-2">
            <button
              type="button"
              onClick={onClose}
              className="px-3 py-1.5 text-xs font-medium text-zinc-600 dark:text-zinc-400 hover:bg-zinc-100 rounded-lg"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-1.5 text-xs font-medium text-white bg-indigo-600 hover:bg-indigo-700 rounded-lg shadow-2xs"
            >
              Provision
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

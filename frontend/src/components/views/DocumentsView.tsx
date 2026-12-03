import React, { useState } from 'react';
import {
  FileText,
  Upload,
  Download,
  Trash2,
  Eye,
  Search,
  FileCode,
  X
} from 'lucide-react';
import { useTenant } from '../../context/TenantContext';
import { useAuth } from '../../context/AuthContext';
import { formatDate } from '../../utils/helpers';
import { DocumentItem } from '../../types';
import { useToast } from '../ui/index';

export const DocumentsView: React.FC = () => {
  const { documents, uploadDocument, deleteDocument, currentTenant, projects } = useTenant();
  const { currentUser, canEditTask } = useAuth();
  const { confirm, addToast } = useToast();

  const [activeCategory, setActiveCategory] = useState<string>('ALL');
  const [searchQuery, setSearchQuery] = useState('');
  const [isUploadOpen, setIsUploadOpen] = useState(false);
  const [selectedDoc, setSelectedDoc] = useState<DocumentItem | null>(null);

  // Upload Form State
  const [name, setName] = useState('');
  const [category, setCategory] = useState<DocumentItem['category']>('SPEC');
  const [tagsInput, setTagsInput] = useState('Architecture, SaaS');
  const [content, setContent] = useState('');
  const [projectId, setProjectId] = useState(projects[0]?.id || '');

  // Escape key listener for open modals
  React.useEffect(() => {
    if (!isUploadOpen && !selectedDoc) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setIsUploadOpen(false);
        setSelectedDoc(null);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isUploadOpen, selectedDoc]);

  const categories: { id: string; label: string }[] = [
    { id: 'ALL', label: 'All Documents' },
    { id: 'SPEC', label: 'Specifications' },
    { id: 'REPORT', label: 'Reports & Audits' },
    { id: 'DESIGN', label: 'Design Assets' },
    { id: 'WIKI', label: 'Knowledge Base' },
  ];

  const filteredDocs = documents.filter((doc) => {
    if (activeCategory !== 'ALL' && doc.category !== activeCategory) return false;
    if (searchQuery.trim() !== '') {
      const q = searchQuery.toLowerCase();
      return doc.name.toLowerCase().includes(q) || doc.tags.some(t => t.toLowerCase().includes(q));
    }
    return true;
  });

  const handleUploadSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;

    uploadDocument({
      name: name.trim().endsWith('.pdf') || name.trim().endsWith('.docx') || name.trim().endsWith('.md') ? name.trim() : `${name.trim()}.md`,
      category,
      size: `${(Math.random() * 2 + 0.5).toFixed(1)} MB`,
      updatedBy: currentUser.name,
      projectId: projectId || undefined,
      tags: tagsInput.split(',').map(t => t.trim()).filter(Boolean),
      content: content.trim() || 'Document body content recorded into the multi-tenant secure storage tier.'
    });

    setName('');
    setContent('');
    setIsUploadOpen(false);
  };

  const handleDownload = (doc: DocumentItem) => {
    const element = document.createElement('a');
    const file = new Blob([doc.content || `# ${doc.name}\n\nOrganization: ${currentTenant.name}\nUpdated By: ${doc.updatedBy}\n\n${doc.tags.join(', ')}`], { type: 'text/plain' });
    element.href = URL.createObjectURL(file);
    element.download = doc.name;
    document.body.appendChild(element);
    element.click();
    document.body.removeChild(element);
  };

  return (
    <div className="space-y-4 animate-in fade-in">
      {/* Header & Controls */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-white dark:bg-zinc-900 p-4 rounded-xl border border-zinc-200 dark:border-zinc-800 shadow-2xs">
        <div>
          <h2 className="text-base font-bold text-zinc-900 dark:text-zinc-100 flex items-center gap-2">
            <FileText className="w-4 h-4 text-indigo-500" />
            Documents & Knowledge Hub ({documents.length})
          </h2>
          <p className="text-xs text-zinc-400 mt-0.5">
            Encrypted repository for specifications, architectural records, and sprint reports
          </p>
        </div>

        <div className="flex items-center gap-2">
          <div className="relative">
            <Search className="w-3.5 h-3.5 absolute left-2.5 top-1/2 -translate-y-1/2 text-zinc-400" />
            <input
              type="text"
              placeholder="Search files..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="text-xs pl-7 pr-2.5 py-1 bg-zinc-100 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700/80 rounded-lg text-zinc-800 dark:text-zinc-200 focus:outline-none w-36"
            />
          </div>

          <button
            onClick={() => setIsUploadOpen(true)}
            className="px-3 py-1.5 text-xs font-medium text-white bg-indigo-600 hover:bg-indigo-700 rounded-lg shadow-2xs transition-colors flex items-center gap-1"
          >
            <Upload className="w-3.5 h-3.5" />
            <span>Upload</span>
          </button>
        </div>
      </div>

      {/* Category Filter Pills */}
      <div className="flex items-center gap-1.5 overflow-x-auto pb-0.5">
        {categories.map((c) => (
          <button
            key={c.id}
            onClick={() => setActiveCategory(c.id)}
            className={`px-3 py-1 text-xs font-medium rounded-lg transition-colors whitespace-nowrap ${
              activeCategory === c.id
                ? 'bg-zinc-200 dark:bg-zinc-800 text-zinc-900 dark:text-zinc-100 font-semibold'
                : 'bg-white dark:bg-zinc-900 text-zinc-500 dark:text-zinc-400 border border-zinc-200 dark:border-zinc-800 hover:bg-zinc-50 dark:hover:bg-zinc-800'
            }`}
          >
            {c.label}
          </button>
        ))}
      </div>

      {/* Document Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3.5">
        {filteredDocs.map((doc) => {
          return (
            <div
              key={doc.id}
              className="p-3.5 bg-white dark:bg-zinc-900 rounded-xl border border-zinc-200 dark:border-zinc-800 shadow-2xs hover:border-zinc-400 dark:hover:border-zinc-700 transition-all flex flex-col justify-between group"
            >
              <div>
                <div className="flex items-start justify-between">
                  <div className="p-2 bg-zinc-100 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-300 rounded-lg">
                    <FileCode className="w-4 h-4" />
                  </div>
                  <span className="text-[9px] uppercase font-mono font-medium px-1.5 py-0.2 rounded bg-zinc-100 dark:bg-zinc-800 text-zinc-500 dark:text-zinc-400 border border-zinc-200 dark:border-zinc-700">
                    {doc.category}
                  </span>
                </div>

                <h3 className="text-xs font-medium text-zinc-900 dark:text-zinc-100 mt-2.5 line-clamp-1 group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors">
                  {doc.name}
                </h3>
                <p className="text-[10px] text-zinc-400 mt-0.5">
                  Updated by {doc.updatedBy} • {doc.size}
                </p>

                {doc.tags && (
                  <div className="flex flex-wrap gap-1 mt-2">
                    {doc.tags.map((t, idx) => (
                      <span
                        key={idx}
                        className="text-[9px] font-mono px-1 py-0.2 bg-zinc-100 dark:bg-zinc-800 text-zinc-500 dark:text-zinc-400 rounded"
                      >
                        #{t}
                      </span>
                    ))}
                  </div>
                )}
              </div>

              <div className="mt-3.5 pt-2.5 border-t border-zinc-100 dark:border-zinc-800 flex items-center justify-between">
                <span className="text-[10px] text-zinc-400 font-mono">
                  {formatDate(doc.updatedAt)}
                </span>
                <div className="flex items-center gap-1">
                  <button
                    onClick={() => setSelectedDoc(doc)}
                    className="p-1 text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-200 rounded hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors"
                    title="Preview Document"
                  >
                    <Eye className="w-3.5 h-3.5" />
                  </button>
                  <button
                    onClick={() => handleDownload(doc)}
                    className="p-1 text-zinc-400 hover:text-emerald-600 rounded hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors"
                    title="Download File"
                  >
                    <Download className="w-3.5 h-3.5" />
                  </button>
                  {canEditTask && (
                    <button
                      onClick={async () => {
                        const ok = await confirm('Delete Document', `"${doc.name}" will be permanently deleted.`);
                        if (ok) {
                          deleteDocument(doc.id);
                          addToast({ type: 'success', title: 'Document deleted' });
                        }
                      }}
                      className="p-1 text-zinc-400 hover:text-rose-600 rounded hover:bg-rose-50 dark:hover:bg-rose-950/40 transition-colors"
                      title="Delete document"
                      aria-label={`Delete ${doc.name}`}
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Upload Document Modal */}
      {isUploadOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 animate-in fade-in"
          role="dialog"
          aria-modal="true"
          aria-label="Upload Document"
          onClick={(e) => { if (e.target === e.currentTarget) setIsUploadOpen(false); }}
        >
          <div className="relative w-full max-w-lg bg-white dark:bg-zinc-900 rounded-xl shadow-2xl border border-zinc-200 dark:border-zinc-800 p-5">
            <div className="flex items-center justify-between pb-3 border-b border-zinc-200 dark:border-zinc-800">
              <h3 className="text-sm font-semibold text-zinc-900 dark:text-zinc-100 flex items-center gap-2">
                <Upload className="w-4 h-4 text-indigo-500" />
                Upload Document
              </h3>
              <button onClick={() => setIsUploadOpen(false)} className="p-1 text-zinc-400 hover:text-zinc-600">
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleUploadSubmit} className="mt-3.5 space-y-3">
              <div>
                <label className="block text-[10px] font-semibold uppercase text-zinc-400 mb-1">
                  Document Name <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Multi-Tenant Architecture Blueprint.md"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full text-xs bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-lg px-3 py-1.5 text-zinc-800 dark:text-zinc-200 focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-2.5">
                <div>
                  <label className="block text-[10px] font-semibold uppercase text-zinc-400 mb-1">Category</label>
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value as DocumentItem['category'])}
                    className="w-full text-xs bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-lg px-2 py-1.5 text-zinc-800 dark:text-zinc-200 focus:outline-none"
                  >
                    <option value="SPEC">Specification</option>
                    <option value="REPORT">Report & Audit</option>
                    <option value="DESIGN">Design Asset</option>
                    <option value="WIKI">Knowledge Wiki</option>
                  </select>
                </div>
                <div>
                  <label className="block text-[10px] font-semibold uppercase text-zinc-400 mb-1">Tags (comma-sep)</label>
                  <input
                    type="text"
                    value={tagsInput}
                    onChange={(e) => setTagsInput(e.target.value)}
                    className="w-full text-xs bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-lg px-2 py-1.5 text-zinc-800 dark:text-zinc-200 focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[10px] font-semibold uppercase text-zinc-400 mb-1">
                  Markdown Content
                </label>
                <textarea
                  rows={4}
                  placeholder="Type markdown content..."
                  value={content}
                  onChange={(e) => setContent(e.target.value)}
                  className="w-full text-xs bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-lg px-3 py-1.5 text-zinc-800 dark:text-zinc-200 focus:outline-none resize-none font-mono"
                />
              </div>

              <div className="pt-3 border-t border-zinc-200 dark:border-zinc-800 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setIsUploadOpen(false)}
                  className="px-3 py-1.5 text-xs font-medium text-zinc-600 dark:text-zinc-400 hover:bg-zinc-100 rounded-lg"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-1.5 text-xs font-medium text-white bg-indigo-600 hover:bg-indigo-700 rounded-lg shadow-2xs"
                >
                  Save Document
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Document Preview Modal */}
      {selectedDoc && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 animate-in fade-in"
          role="dialog"
          aria-modal="true"
          aria-label="Document Preview"
          onClick={(e) => { if (e.target === e.currentTarget) setSelectedDoc(null); }}
        >
          <div className="relative w-full max-w-2xl bg-white dark:bg-zinc-900 rounded-xl shadow-2xl border border-zinc-200 dark:border-zinc-800 p-5 max-h-[85vh] flex flex-col">
            <div className="flex items-center justify-between pb-3 border-b border-zinc-200 dark:border-zinc-800">
              <div className="flex items-center space-x-2">
                <FileCode className="w-4 h-4 text-indigo-500" />
                <div>
                  <h3 className="text-xs font-semibold text-zinc-900 dark:text-zinc-100">{selectedDoc.name}</h3>
                  <p className="text-[10px] text-zinc-400">By {selectedDoc.updatedBy} • {selectedDoc.size}</p>
                </div>
              </div>
              <button onClick={() => setSelectedDoc(null)} className="p-1 text-zinc-400 hover:text-zinc-600">
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto my-3 p-3 bg-zinc-50 dark:bg-zinc-950 rounded-lg border border-zinc-200 dark:border-zinc-800 text-xs font-mono text-zinc-800 dark:text-zinc-200 whitespace-pre-wrap leading-relaxed">
              {selectedDoc.content || 'Encrypted content block.'}
            </div>

            <div className="pt-2.5 border-t border-zinc-200 dark:border-zinc-800 flex justify-between items-center text-xs">
              <span className="text-[10px] text-zinc-400 font-mono">Tenant: {currentTenant.name}</span>
              <button
                onClick={() => handleDownload(selectedDoc)}
                className="px-3 py-1.5 text-xs font-medium text-white bg-indigo-600 hover:bg-indigo-700 rounded-lg flex items-center gap-1"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Download</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

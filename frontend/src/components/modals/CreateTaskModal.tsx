import React, { useState } from 'react';
import { X, Plus, Sparkles, CheckSquare, Loader2, Bot } from 'lucide-react';
import { useTenant } from '../../context/TenantContext';
import { useAuth } from '../../context/AuthContext';
import { TaskStatus, Priority, Subtask } from '../../types';
import { sanitizeText, INPUT_LIMITS } from '../../utils/helpers';
import { generateTaskBreakdown } from '../../utils/aiAssistant';
import { useToast } from '../ui/index';

interface CreateTaskModalProps {
  isOpen: boolean;
  onClose: () => void;
  defaultStatus?: TaskStatus;
}

export const CreateTaskModal: React.FC<CreateTaskModalProps> = ({
  isOpen,
  onClose,
  defaultStatus = 'TODO'
}) => {
  const { projects, teamMembers, createTask, selectedProjectId } = useTenant();
  const { currentUser } = useAuth();
  const { addToast } = useToast();

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [projectId, setProjectId] = useState(
    selectedProjectId !== 'ALL' && selectedProjectId ? selectedProjectId : projects[0]?.id || ''
  );
  const [status, setStatus] = useState<TaskStatus>(defaultStatus);
  const [priority, setPriority] = useState<Priority>('MEDIUM');
  const [assigneeId, setAssigneeId] = useState(teamMembers[0]?.id || currentUser.id);
  const [dueDate, setDueDate] = useState(
    new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString().split('T')[0]
  );
  const [estimatedHours, setEstimatedHours] = useState(8);
  const [tagsInput, setTagsInput] = useState('Frontend, Feature');
  const [generatedSubtasks, setGeneratedSubtasks] = useState<{ title: string; estimatedHours: number }[]>([]);
  const [isGeneratingAI, setIsGeneratingAI] = useState(false);

  // Sync projectId and assignee when opening or when projects load
  React.useEffect(() => {
    if (isOpen) {
      if (!projectId || !projects.some(p => p.id === projectId)) {
        const defaultProj = (selectedProjectId !== 'ALL' && selectedProjectId)
          ? selectedProjectId
          : (projects[0]?.id || '');
        setProjectId(defaultProj);
      }
      if (!assigneeId || !teamMembers.some(m => m.id === assigneeId)) {
        setAssigneeId(teamMembers[0]?.id || currentUser.id);
      }
      setStatus(defaultStatus);
      setGeneratedSubtasks([]);
    }
  }, [isOpen, projects, selectedProjectId, teamMembers, defaultStatus, currentUser.id]);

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

  const handleAIBreakdown = () => {
    if (!title.trim()) {
      addToast({
        type: 'warning',
        title: 'Title required for AI Breakdown',
        message: 'Please enter a task title first (e.g. "OAuth login" or "Fix memory leak").'
      });
      return;
    }

    setIsGeneratingAI(true);

    setTimeout(() => {
      const selectedProj = projects.find(p => p.id === projectId);
      const parsedTags = tagsInput.split(',').map(t => t.trim()).filter(Boolean);
      const breakdown = generateTaskBreakdown(title, description, selectedProj?.category, parsedTags);

      setDescription(breakdown.enhancedDescription);
      setPriority(breakdown.suggestedPriority);
      setEstimatedHours(breakdown.suggestedHours);
      setTagsInput(breakdown.suggestedTags.join(', '));
      setGeneratedSubtasks(breakdown.subtasks);

      setIsGeneratingAI(false);
      addToast({
        type: 'success',
        title: 'Task Breakdown Generated',
        message: `Generated ${breakdown.subtasks.length} subtasks, acceptance criteria, and estimates.`
      });
    }, 450);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanTitle = sanitizeText(title, INPUT_LIMITS.TITLE);
    const targetProj = projectId || (selectedProjectId !== 'ALL' && selectedProjectId ? selectedProjectId : projects[0]?.id) || projects[0]?.id;
    if (!cleanTitle || !targetProj) {
      addToast({ type: 'error', title: 'Missing required fields', message: 'Please select a project and provide an issue title.' });
      return;
    }

    const parsedTags = tagsInput
      .split(',')
      .map(t => sanitizeText(t, INPUT_LIMITS.TAG))
      .filter(t => t.length > 0)
      .slice(0, INPUT_LIMITS.TAGS_COUNT);

    const subtasksList: Subtask[] = generatedSubtasks.map((st, idx) => ({
      id: `st-${Date.now()}-${idx}`,
      title: st.title,
      completed: false
    }));

    createTask({
      projectId: targetProj,
      title: cleanTitle,
      description: sanitizeText(description, INPUT_LIMITS.DESCRIPTION),
      status,
      priority,
      assigneeId,
      reporterId: currentUser.id,
      dueDate,
      estimatedHours: Math.max(0, Math.min(200, Number(estimatedHours) || 0)),
      loggedHours: 0,
      tags: parsedTags,
      subtasks: subtasksList,
      attachments: [],
      comments: []
    });

    addToast({
      type: 'success',
      title: 'Issue created',
      message: `"${cleanTitle}" added with ${subtasksList.length} subtasks.`
    });
    setTitle('');
    setDescription('');
    setGeneratedSubtasks([]);
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 overflow-y-auto animate-in fade-in"
      role="dialog"
      aria-modal="true"
      aria-label="Create New Issue"
      onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}
    >
      <div className="relative w-full max-w-lg bg-white dark:bg-zinc-900 rounded-xl shadow-2xl border border-zinc-200 dark:border-zinc-800 p-5">
        <div className="flex items-center justify-between pb-3 border-b border-zinc-200 dark:border-zinc-800">
          <h3 className="text-sm font-semibold text-zinc-900 dark:text-zinc-100 flex items-center gap-1.5">
            <Plus className="w-4 h-4 text-indigo-500" />
            Create New Issue
          </h3>
          <button
            onClick={onClose}
            className="p-1 text-zinc-400 hover:text-zinc-600 dark:hover:text-zinc-200 rounded transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-3.5 space-y-3">
          {/* Project Selector */}
          <div>
            <label className="block text-[10px] font-semibold uppercase text-zinc-400 mb-1">
              Project <span className="text-rose-500">*</span>
            </label>
            <select
              value={projectId || projects[0]?.id || ''}
              onChange={(e) => setProjectId(e.target.value)}
              required
              className="w-full text-xs bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-lg px-2.5 py-1.5 text-zinc-800 dark:text-zinc-200 focus:outline-none"
            >
              {projects.map((p) => (
                <option key={p.id} value={p.id}>
                  [{p.key}] {p.name}
                </option>
              ))}
            </select>
          </div>

          {/* Title with AI Breakdown Button */}
          <div>
            <div className="flex items-center justify-between mb-1">
              <label className="block text-[10px] font-semibold uppercase text-zinc-400">
                Issue Title <span className="text-rose-500">*</span>
              </label>
              <button
                type="button"
                onClick={handleAIBreakdown}
                disabled={isGeneratingAI || !title.trim()}
                className={`inline-flex items-center gap-1 px-2 py-0.5 text-[11px] font-medium rounded-md transition-all ${
                  title.trim()
                    ? 'bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400 border border-indigo-200 dark:border-indigo-800 hover:bg-indigo-100 dark:hover:bg-indigo-900/80 shadow-2xs'
                    : 'bg-zinc-100 dark:bg-zinc-800 text-zinc-400 dark:text-zinc-500 cursor-not-allowed border border-transparent'
                }`}
                title="Automatically generate subtasks, acceptance criteria, and estimates with AI"
              >
                {isGeneratingAI ? (
                  <>
                    <Loader2 className="w-3 h-3 animate-spin text-indigo-500" />
                    AI Analyzing...
                  </>
                ) : (
                  <>
                    <Sparkles className="w-3 h-3 text-indigo-500 dark:text-indigo-400" />
                    Generate with AI
                  </>
                )}
              </button>
            </div>
            <input
              type="text"
              required
              placeholder="e.g. Set up JWT multi-tenant token verification"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full text-xs bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-lg px-3 py-1.5 text-zinc-800 dark:text-zinc-200 focus:outline-none"
            />
          </div>

          {/* Description */}
          <div>
            <label className="block text-[10px] font-semibold uppercase text-zinc-400 mb-1">
              Description & Acceptance Criteria
            </label>
            <textarea
              rows={3}
              placeholder="Describe requirements or let AI generate acceptance criteria..."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full text-xs bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-lg px-3 py-1.5 text-zinc-800 dark:text-zinc-200 focus:outline-none resize-none font-mono text-[11px]"
            />
          </div>

          {/* AI Generated Subtasks Preview (if available) */}
          {generatedSubtasks.length > 0 && (
            <div className="p-2.5 bg-indigo-50/50 dark:bg-indigo-950/20 border border-indigo-200/60 dark:border-indigo-800/50 rounded-lg space-y-1.5">
              <div className="flex items-center justify-between text-[11px] font-semibold text-indigo-900 dark:text-indigo-300">
                <span className="flex items-center gap-1.5">
                  <Bot className="w-3.5 h-3.5 text-indigo-500" />
                  AI Suggested Subtasks ({generatedSubtasks.length})
                </span>
                <span className="text-[10px] font-normal text-indigo-600 dark:text-indigo-400">
                  Will be created with issue
                </span>
              </div>
              <ul className="space-y-1">
                {generatedSubtasks.map((st, idx) => (
                  <li key={idx} className="flex items-center justify-between text-[11px] text-zinc-700 dark:text-zinc-300 bg-white dark:bg-zinc-900 px-2 py-1 rounded border border-zinc-200/60 dark:border-zinc-800">
                    <span className="flex items-center gap-1.5 truncate">
                      <CheckSquare className="w-3 h-3 text-indigo-500 shrink-0" />
                      <span className="truncate">{st.title}</span>
                    </span>
                    <span className="text-[10px] text-zinc-400 shrink-0 font-mono ml-2">
                      {st.estimatedHours}h
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* Status, Priority, Assignee */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
            <div>
              <label className="block text-[10px] font-semibold uppercase text-zinc-400 mb-1">Status</label>
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value as TaskStatus)}
                className="w-full text-xs bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-lg px-2 py-1.5 text-zinc-800 dark:text-zinc-200 focus:outline-none"
              >
                <option value="BACKLOG">Backlog</option>
                <option value="TODO">To Do</option>
                <option value="IN_PROGRESS">In Progress</option>
                <option value="IN_REVIEW">In Review</option>
                <option value="DONE">Done</option>
              </select>
            </div>

            <div>
              <label className="block text-[10px] font-semibold uppercase text-zinc-400 mb-1">Priority</label>
              <select
                value={priority}
                onChange={(e) => setPriority(e.target.value as Priority)}
                className="w-full text-xs bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-lg px-2 py-1.5 text-zinc-800 dark:text-zinc-200 focus:outline-none"
              >
                <option value="LOW">Low</option>
                <option value="MEDIUM">Medium</option>
                <option value="HIGH">High</option>
                <option value="URGENT">Urgent</option>
                <option value="CRITICAL">Critical</option>
              </select>
            </div>

            <div>
              <label className="block text-[10px] font-semibold uppercase text-zinc-400 mb-1">Assignee</label>
              <select
                value={assigneeId}
                onChange={(e) => setAssigneeId(e.target.value)}
                className="w-full text-xs bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-lg px-2 py-1.5 text-zinc-800 dark:text-zinc-200 focus:outline-none"
              >
                {teamMembers.map((m) => (
                  <option key={m.id} value={m.id}>
                    {m.name} ({m.role})
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Due date, estimated hours, tags */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
            <div>
              <label className="block text-[10px] font-semibold uppercase text-zinc-400 mb-1">Due Date</label>
              <input
                type="date"
                value={dueDate}
                onChange={(e) => setDueDate(e.target.value)}
                className="w-full text-xs bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-lg px-2 py-1.5 text-zinc-800 dark:text-zinc-200 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-[10px] font-semibold uppercase text-zinc-400 mb-1">Est. Hours</label>
              <input
                type="number"
                min={1}
                max={200}
                value={estimatedHours}
                onChange={(e) => setEstimatedHours(Number(e.target.value))}
                className="w-full text-xs bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-lg px-2 py-1.5 text-zinc-800 dark:text-zinc-200 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-[10px] font-semibold uppercase text-zinc-400 mb-1">Tags (comma-sep)</label>
              <input
                type="text"
                placeholder="Auth, API, UI"
                value={tagsInput}
                onChange={(e) => setTagsInput(e.target.value)}
                className="w-full text-xs bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-lg px-2 py-1.5 text-zinc-800 dark:text-zinc-200 focus:outline-none"
              />
            </div>
          </div>

          {/* Action buttons */}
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
              className="inline-flex items-center gap-1.5 px-4 py-1.5 text-xs font-medium text-white bg-indigo-600 hover:bg-indigo-700 rounded-lg shadow-2xs transition-colors"
            >
              <Plus className="w-3.5 h-3.5" />
              Create Issue
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

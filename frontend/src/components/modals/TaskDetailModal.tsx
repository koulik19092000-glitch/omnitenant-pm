import React, { useState } from 'react';
import {
  X,
  Calendar,
  Clock,
  Tag,
  CheckSquare,
  MessageSquare,
  Trash2,
  Send,
  Check,
  Sparkles,
  Loader2,
  Bot
} from 'lucide-react';
import { Task, TaskStatus, Priority } from '../../types';
import { useTenant } from '../../context/TenantContext';
import { useAuth } from '../../context/AuthContext';
import {
  formatDate, formatTimeAgo,
  getPriorityBadgeColor,
  sanitizeText, INPUT_LIMITS
} from '../../utils/helpers';
import { generateTaskBreakdown } from '../../utils/aiAssistant';
import { useToast, DeadlineBadge } from '../ui/index';

interface TaskDetailModalProps {
  task: Task | null;
  isOpen: boolean;
  onClose: () => void;
}

export const TaskDetailModal: React.FC<TaskDetailModalProps> = ({ task, isOpen, onClose }) => {
  const {
    projects, teamMembers,
    updateTask, deleteTask, moveTaskStatus,
    addCommentToTask, toggleSubtask, addSubtask
  } = useTenant();
  const { currentUser, canEditTask } = useAuth();
  const { addToast, confirm } = useToast();

  const [commentInput, setCommentInput] = useState('');
  const [newSubtaskInput, setNewSubtaskInput] = useState('');
  const [isGeneratingSubtasks, setIsGeneratingSubtasks] = useState(false);

  // Keyboard Escape listener
  React.useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen || !task) return null;

  const project = projects.find(p => p.id === task.projectId);
  const assignee = teamMembers.find(m => m.id === task.assigneeId);
  const priorityStyle = getPriorityBadgeColor(task.priority);

  const completedSubtasks = task.subtasks.filter(s => s.completed).length;
  const subtaskProgress = task.subtasks.length > 0
    ? Math.round((completedSubtasks / task.subtasks.length) * 100)
    : 0;

  const handleAIBreakdown = () => {
    if (!canEditTask) return;
    setIsGeneratingSubtasks(true);

    setTimeout(() => {
      const breakdown = generateTaskBreakdown(task.title, task.description, project?.category, task.tags);
      
      // Append new subtasks
      const existingTitles = new Set(task.subtasks.map(s => s.title.toLowerCase()));
      const newSubtasksToAdd = breakdown.subtasks.filter(st => !existingTitles.has(st.title.toLowerCase()));

      newSubtasksToAdd.forEach(st => {
        addSubtask(task.id, st.title);
      });

      // Post AI acceptance criteria comment
      const criteriaComment = `🤖 **AI Generated Acceptance Criteria & Scope:**\n` +
        breakdown.acceptanceCriteria.map(c => `• [ ] ${c}`).join('\n') +
        `\n\n**Key Test Cases:**\n` +
        breakdown.testCases.map(tc => `• ${tc}`).join('\n');

      addCommentToTask(task.id, criteriaComment, {
        ...currentUser,
        name: 'AI Smart Assistant',
        avatar: 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=120&auto=format&fit=crop&q=80'
      });

      setIsGeneratingSubtasks(false);
      addToast({
        type: 'success',
        title: 'Subtasks & Criteria Generated',
        message: `Added ${newSubtasksToAdd.length} subtasks and logged acceptance criteria.`
      });
    }, 400);
  };

  const handleAddComment = (e: React.FormEvent) => {
    e.preventDefault();
    const clean = sanitizeText(commentInput, INPUT_LIMITS.COMMENT);
    if (!clean) return;
    addCommentToTask(task.id, clean, currentUser);
    setCommentInput('');
    addToast({ type: 'success', title: 'Comment posted' });
  };

  const handleAddSubtask = (e: React.FormEvent) => {
    e.preventDefault();
    const clean = sanitizeText(newSubtaskInput, INPUT_LIMITS.SUBTASK);
    if (!clean) return;
    addSubtask(task.id, clean);
    setNewSubtaskInput('');
  };

  const handleDelete = async () => {
    const ok = await confirm(
      'Delete Issue',
      `"${task.title}" will be permanently deleted.`
    );
    if (!ok) return;
    deleteTask(task.id);
    addToast({ type: 'success', title: 'Issue deleted' });
    onClose();
  };

  const handleStatusChange = (newStatus: TaskStatus) => {
    moveTaskStatus(task.id, newStatus);
    if (newStatus === 'DONE') {
      addToast({ type: 'success', title: 'Issue completed', message: `"${task.title}" marked as done.` });
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 overflow-y-auto animate-in fade-in"
      role="dialog"
      aria-modal="true"
      aria-labelledby="task-modal-title"
      onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}
    >
      <div className="relative w-full max-w-2xl bg-white dark:bg-zinc-900 rounded-xl shadow-2xl border border-zinc-200 dark:border-zinc-800 p-5 max-h-[90vh] overflow-y-auto">
        {/* Header bar */}
        <div className="flex items-center justify-between pb-3 border-b border-zinc-200 dark:border-zinc-800">
          <div className="flex items-center space-x-2">
            <span className="text-xs font-mono font-bold text-indigo-600 dark:text-indigo-400 bg-indigo-50 dark:bg-indigo-950/60 px-2 py-0.5 rounded border border-indigo-200 dark:border-indigo-800">
              {project ? `${project.key}-${task.id.slice(0, 4)}` : task.id.slice(0, 6)}
            </span>
            <span className="text-zinc-400 text-xs">•</span>
            <span className="text-xs text-zinc-500 dark:text-zinc-400 font-medium">
              {project?.name || 'Project Issue'}
            </span>
          </div>
          <div className="flex items-center space-x-2">
            {canEditTask && (
              <button
                onClick={handleDelete}
                className="p-1 text-zinc-400 hover:text-rose-500 rounded transition-colors"
                title="Delete Issue"
                aria-label="Delete Issue"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            )}
            <button
              onClick={onClose}
              className="p-1 text-zinc-400 hover:text-zinc-600 dark:hover:text-zinc-200 rounded transition-colors"
              aria-label="Close modal"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Modal Body */}
        <div className="mt-4 space-y-4">
          {/* Status & Priority pills */}
          <div>
            <div className="flex items-center space-x-2 flex-wrap gap-y-2 mb-2">
              {/* Status Selector */}
              <select
                value={task.status}
                onChange={e => handleStatusChange(e.target.value as TaskStatus)}
                disabled={!canEditTask}
                aria-label="Task status"
                className="text-xs font-semibold px-2.5 py-1 rounded-md border border-zinc-300 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-800 text-zinc-800 dark:text-zinc-200 focus:outline-none"
              >
                <option value="BACKLOG">Backlog</option>
                <option value="TODO">To Do</option>
                <option value="IN_PROGRESS">In Progress</option>
                <option value="IN_REVIEW">In Review</option>
                <option value="DONE">Done ✓</option>
              </select>

              {/* Priority Selector */}
              <select
                value={task.priority}
                onChange={e => updateTask(task.id, { priority: e.target.value as Priority })}
                disabled={!canEditTask}
                aria-label="Task priority"
                className={`text-[11px] font-mono font-medium px-2 py-1 rounded-md border ${priorityStyle.border} ${priorityStyle.bg} ${priorityStyle.text} focus:outline-none`}
              >
                <option value="LOW">Low</option>
                <option value="MEDIUM">Medium</option>
                <option value="HIGH">High</option>
                <option value="URGENT">Urgent</option>
                <option value="CRITICAL">Critical</option>
              </select>

              <DeadlineBadge dueDate={task.dueDate} />
            </div>

            <h2 id="task-modal-title" className="text-base md:text-lg font-semibold text-zinc-900 dark:text-zinc-100 leading-snug">
              {task.title}
            </h2>
          </div>

          {/* Description */}
          <div>
            <h4 className="text-[10px] font-semibold uppercase tracking-wider text-zinc-400 mb-1.5">Description</h4>
            <div className="p-3 bg-zinc-50 dark:bg-zinc-950 rounded-lg border border-zinc-200 dark:border-zinc-800 text-xs text-zinc-700 dark:text-zinc-300 leading-relaxed whitespace-pre-wrap min-h-[50px]">
              {task.description || <span className="text-zinc-400 italic">No description provided.</span>}
            </div>
          </div>

          {/* Metadata row */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
            {/* Assignee */}
            <div className="p-2.5 bg-zinc-50 dark:bg-zinc-950 rounded-lg border border-zinc-200 dark:border-zinc-800">
              <label htmlFor="task-assignee-select" className="text-[9px] uppercase font-mono font-medium text-zinc-400 block mb-1">
                Assignee
              </label>
              <div className="flex items-center space-x-1.5">
                <img
                  src={assignee?.avatar || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=120&auto=format&fit=crop&q=80'}
                  alt={assignee ? `Avatar of ${assignee.name}` : 'Unassigned'}
                  className="w-5 h-5 rounded-full object-cover flex-shrink-0"
                  crossOrigin="anonymous"
                  loading="lazy"
                />
                <select
                  id="task-assignee-select"
                  value={task.assigneeId || ''}
                  disabled={!canEditTask}
                  onChange={(e) => {
                    const newAssigneeId = e.target.value;
                    updateTask(task.id, { assigneeId: newAssigneeId });
                    const targetMember = teamMembers.find(m => m.id === newAssigneeId);
                    addToast({
                      type: 'success',
                      title: 'Assignee updated',
                      message: `Task assigned to ${targetMember?.name || 'Unassigned'}`
                    });
                  }}
                  className="text-xs font-medium bg-transparent text-zinc-800 dark:text-zinc-200 focus:outline-none w-full cursor-pointer hover:text-indigo-600 dark:hover:text-indigo-400"
                >
                  <option value="" className="bg-white dark:bg-zinc-900 text-zinc-800 dark:text-zinc-200">Unassigned</option>
                  {teamMembers.map((m) => (
                    <option key={m.id} value={m.id} className="bg-white dark:bg-zinc-900 text-zinc-800 dark:text-zinc-200">
                      {m.name} ({m.role.replace('_', ' ')})
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Due Date */}
            <div className="p-2.5 bg-zinc-50 dark:bg-zinc-950 rounded-lg border border-zinc-200 dark:border-zinc-800">
              <label htmlFor="task-due-date" className="text-[9px] uppercase font-mono font-medium text-zinc-400 block mb-1">
                Due Date
              </label>
              <div className="flex items-center space-x-1.5 text-xs font-mono text-zinc-700 dark:text-zinc-300">
                <Calendar className="w-3.5 h-3.5 text-zinc-400 flex-shrink-0" />
                <input
                  id="task-due-date"
                  type="date"
                  value={task.dueDate}
                  disabled={!canEditTask}
                  onChange={(e) => {
                    updateTask(task.id, { dueDate: e.target.value });
                    addToast({ type: 'success', title: 'Due date updated' });
                  }}
                  className="bg-transparent text-xs font-mono text-zinc-800 dark:text-zinc-200 focus:outline-none w-full cursor-pointer"
                />
              </div>
            </div>

            {/* Logged / Est Hours */}
            <div className="p-2.5 bg-zinc-50 dark:bg-zinc-950 rounded-lg border border-zinc-200 dark:border-zinc-800">
              <span className="text-[9px] uppercase font-mono font-medium text-zinc-400 block mb-1">
                Logged / Est. Hours
              </span>
              <div className="flex items-center space-x-1 text-xs font-mono text-zinc-700 dark:text-zinc-300">
                <Clock className="w-3.5 h-3.5 text-zinc-400 flex-shrink-0" />
                <input
                  type="number"
                  min={0}
                  max={200}
                  value={task.loggedHours}
                  disabled={!canEditTask}
                  onChange={(e) => updateTask(task.id, { loggedHours: Number(e.target.value) || 0 })}
                  className="w-10 bg-zinc-100 dark:bg-zinc-800 px-1 py-0.5 rounded text-center text-zinc-800 dark:text-zinc-200 focus:outline-none"
                />
                <span>/</span>
                <input
                  type="number"
                  min={1}
                  max={200}
                  value={task.estimatedHours}
                  disabled={!canEditTask}
                  onChange={(e) => updateTask(task.id, { estimatedHours: Number(e.target.value) || 1 })}
                  className="w-10 bg-zinc-100 dark:bg-zinc-800 px-1 py-0.5 rounded text-center text-zinc-800 dark:text-zinc-200 focus:outline-none"
                />
                <span className="text-zinc-400 text-[10px]">hrs</span>
              </div>
            </div>
          </div>

          {/* Tags */}
          {task.tags && task.tags.length > 0 && (
            <div>
              <h4 className="text-[10px] font-semibold uppercase tracking-wider text-zinc-400 mb-1.5 flex items-center gap-1">
                <Tag className="w-3 h-3" />
                Tags
              </h4>
              <div className="flex flex-wrap gap-1">
                {task.tags.map((tag, idx) => (
                  <span
                    key={`${tag}-${idx}`}
                    className="px-2 py-0.5 text-[10px] font-mono text-zinc-600 dark:text-zinc-300 bg-zinc-100 dark:bg-zinc-800 rounded border border-zinc-200 dark:border-zinc-700"
                  >
                    #{tag}
                  </span>
                ))}
              </div>
            </div>
          )}

          {/* Subtasks with AI Generator Button */}
          <div>
            <div className="flex items-center justify-between mb-1.5">
              <h4 className="text-[10px] font-semibold uppercase tracking-wider text-zinc-400 flex items-center gap-1">
                <CheckSquare className="w-3 h-3" />
                Subtasks ({completedSubtasks}/{task.subtasks.length})
              </h4>
              <div className="flex items-center gap-2">
                {canEditTask && (
                  <button
                    type="button"
                    onClick={handleAIBreakdown}
                    disabled={isGeneratingSubtasks}
                    className="inline-flex items-center gap-1 px-2 py-0.5 text-[10px] font-medium bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400 border border-indigo-200 dark:border-indigo-800 rounded-md hover:bg-indigo-100 dark:hover:bg-indigo-900/80 transition-all shadow-2xs"
                  >
                    {isGeneratingSubtasks ? (
                      <>
                        <Loader2 className="w-3 h-3 animate-spin text-indigo-500" />
                        AI Generating...
                      </>
                    ) : (
                      <>
                        <Sparkles className="w-3 h-3 text-indigo-500" />
                        AI Auto-Breakdown
                      </>
                    )}
                  </button>
                )}
                <span className="text-[10px] font-mono text-zinc-400">{subtaskProgress}%</span>
              </div>
            </div>

            <div className="w-full bg-zinc-200 dark:bg-zinc-800 h-1 rounded-full overflow-hidden mb-2.5">
              <div
                className="h-full bg-emerald-500 rounded-full transition-all duration-300"
                style={{ width: `${subtaskProgress}%` }}
              />
            </div>

            <div className="space-y-1 mb-2.5" role="list" aria-label="Subtasks">
              {task.subtasks.length === 0 ? (
                <div className="p-3 text-center bg-zinc-50 dark:bg-zinc-950 rounded-lg border border-dashed border-zinc-200 dark:border-zinc-800">
                  <p className="text-[11px] text-zinc-400">No subtasks yet.</p>
                  {canEditTask && (
                    <button
                      type="button"
                      onClick={handleAIBreakdown}
                      className="mt-1.5 inline-flex items-center gap-1 text-[11px] text-indigo-600 dark:text-indigo-400 font-medium hover:underline"
                    >
                      <Sparkles className="w-3 h-3" /> Auto-generate subtasks with AI
                    </button>
                  )}
                </div>
              ) : (
                task.subtasks.map(sub => (
                  <div
                    key={sub.id}
                    role="listitem"
                    onClick={() => canEditTask && toggleSubtask(task.id, sub.id)}
                    tabIndex={canEditTask ? 0 : -1}
                    onKeyDown={e => { if (canEditTask && (e.key === 'Enter' || e.key === ' ')) toggleSubtask(task.id, sub.id); }}
                    className="flex items-center space-x-2 p-1.5 rounded text-xs transition-colors hover:bg-zinc-50 dark:hover:bg-zinc-800/60 cursor-pointer"
                  >
                    <div
                      className={`w-3.5 h-3.5 rounded flex items-center justify-center border transition-colors flex-shrink-0 ${
                        sub.completed
                          ? 'bg-emerald-500 border-emerald-500 text-white'
                          : 'border-zinc-300 dark:border-zinc-600'
                      }`}
                    >
                      {sub.completed && <Check className="w-2.5 h-2.5 stroke-[3]" />}
                    </div>
                    <span
                      className={`flex-1 text-zinc-700 dark:text-zinc-300 ${
                        sub.completed ? 'line-through text-zinc-400' : ''
                      }`}
                    >
                      {sub.title}
                    </span>
                  </div>
                ))
              )}
            </div>

            {canEditTask && (
              <form onSubmit={handleAddSubtask} className="flex gap-1.5">
                <input
                  type="text"
                  placeholder="Add a subtask..."
                  value={newSubtaskInput}
                  onChange={e => setNewSubtaskInput(e.target.value.slice(0, INPUT_LIMITS.SUBTASK))}
                  className="flex-1 text-xs px-2.5 py-1 bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-lg focus:outline-none"
                />
                <button
                  type="submit"
                  disabled={!newSubtaskInput.trim()}
                  className="px-2.5 py-1 text-xs font-medium text-white bg-indigo-600 hover:bg-indigo-700 disabled:opacity-40 rounded-lg transition-colors"
                >
                  Add
                </button>
              </form>
            )}
          </div>

          {/* Comments */}
          <div>
            <h4 className="text-[10px] font-semibold uppercase tracking-wider text-zinc-400 mb-2 flex items-center gap-1">
              <MessageSquare className="w-3 h-3" />
              Activity & Comments ({task.comments.length})
            </h4>

            <div className="space-y-2 mb-3">
              {task.comments.length === 0 ? (
                <p className="text-[11px] text-zinc-400 italic">No comments yet.</p>
              ) : (
                task.comments.map(comm => (
                  <div key={comm.id} className="p-2.5 bg-zinc-50 dark:bg-zinc-950 rounded-lg border border-zinc-200 dark:border-zinc-800 text-xs">
                    <div className="flex items-center justify-between mb-1">
                      <div className="flex items-center space-x-1.5">
                        <img
                          src={comm.userAvatar}
                          alt={`Avatar of ${comm.userName}`}
                          className="w-4 h-4 rounded-full object-cover"
                          crossOrigin="anonymous"
                          loading="lazy"
                        />
                        <span className="font-medium text-zinc-900 dark:text-zinc-100 flex items-center gap-1">
                          {comm.userName}
                          {comm.userName.includes('AI') && (
                            <span className="px-1 py-0.2 text-[9px] bg-indigo-100 dark:bg-indigo-900 text-indigo-700 dark:text-indigo-300 rounded font-mono">
                              AI BOT
                            </span>
                          )}
                        </span>
                      </div>
                      <time className="text-[9px] text-zinc-400 font-mono">
                        {formatTimeAgo(comm.createdAt)}
                      </time>
                    </div>
                    <p className="text-zinc-600 dark:text-zinc-300 leading-relaxed whitespace-pre-wrap break-words">
                      {comm.content}
                    </p>
                  </div>
                ))
              )}
            </div>

            <form onSubmit={handleAddComment} className="flex gap-1.5">
              <input
                type="text"
                placeholder="Write a comment or ask AI..."
                value={commentInput}
                onChange={e => setCommentInput(e.target.value.slice(0, INPUT_LIMITS.COMMENT))}
                className="flex-1 text-xs px-3 py-1.5 bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-lg focus:outline-none"
              />
              <button
                type="submit"
                disabled={!commentInput.trim()}
                className="px-3 py-1.5 text-xs font-medium text-white bg-indigo-600 hover:bg-indigo-700 disabled:opacity-40 rounded-lg transition-colors flex items-center gap-1"
              >
                <Send className="w-3 h-3" />
                <span>Send</span>
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
};

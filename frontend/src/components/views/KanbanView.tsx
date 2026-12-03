import React, { useState, useRef, useCallback } from 'react';
import {
  Plus,
  Search,
  CheckSquare,
  MessageSquare,
  Paperclip,
  Upload,
  X,
  FileText,
  FileCode,
  FileImage,
  File as FileIcon,
  Download,
  Trash2
} from 'lucide-react';
import { Task, TaskStatus, Attachment } from '../../types';
import { useTenant } from '../../context/TenantContext';
import { useAuth } from '../../context/AuthContext';
import { getPriorityBadgeColor, sanitizeText, INPUT_LIMITS, generateId } from '../../utils/helpers';
import { useToast, DeadlineBadge } from '../ui/index';

interface KanbanViewProps {
  onSelectTask: (task: Task) => void;
  onOpenCreateTaskWithStatus: (status: TaskStatus) => void;
}

const COLUMNS: { id: TaskStatus; title: string; dot: string }[] = [
  { id: 'BACKLOG', title: 'Backlog', dot: 'bg-zinc-400' },
  { id: 'TODO', title: 'To Do', dot: 'bg-amber-400' },
  { id: 'IN_PROGRESS', title: 'In Progress', dot: 'bg-indigo-600' },
  { id: 'IN_REVIEW', title: 'In Review', dot: 'bg-indigo-400' },
  { id: 'DONE', title: 'Done', dot: 'bg-emerald-500' },
];

export const KanbanView: React.FC<KanbanViewProps> = ({
  onSelectTask,
  onOpenCreateTaskWithStatus
}) => {
  const {
    tasks, projects, teamMembers,
    moveTaskStatus, createTask, updateTask,
    selectedProjectId, setSelectedProjectId
  } = useTenant();
  const { canEditTask, currentUser } = useAuth();
  const { addToast } = useToast();

  const [filterPriority, setFilterPriority] = useState<string>('ALL');
  const [filterAssignee, setFilterAssignee] = useState<string>('ALL');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [draggedTaskId, setDraggedTaskId] = useState<string | null>(null);
  const [quickAddStatus, setQuickAddStatus] = useState<TaskStatus | null>(null);
  const [quickAddTitle, setQuickAddTitle] = useState<string>('');

  // File upload state
  const [attachmentModalTaskId, setAttachmentModalTaskId] = useState<string | null>(null);
  const [columnUploadTarget, setColumnUploadTarget] = useState<TaskStatus | null>(null);
  const [isDraggingFile, setIsDraggingFile] = useState<TaskStatus | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const columnFileInputRef = useRef<HTMLInputElement>(null);
  const uploadTargetTaskId = useRef<string | null>(null);

  // Max file size: 5MB (stored as base64 in IndexedDB)
  const MAX_FILE_SIZE = 5 * 1024 * 1024;

  const getFileIcon = (fileType: string) => {
    if (fileType.startsWith('image/')) return <FileImage className="w-3.5 h-3.5 text-emerald-500" />;
    if (fileType.includes('javascript') || fileType.includes('typescript') || fileType.includes('json') || fileType.includes('html') || fileType.includes('css') || fileType.includes('xml') || fileType.includes('python') || fileType.includes('java'))
      return <FileCode className="w-3.5 h-3.5 text-indigo-500" />;
    if (fileType.includes('pdf') || fileType.includes('document') || fileType.includes('text'))
      return <FileText className="w-3.5 h-3.5 text-amber-500" />;
    return <FileIcon className="w-3.5 h-3.5 text-zinc-400" />;
  };

  const formatFileSize = (bytes: number): string => {
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  };

  const readFileAsDataUrl = (file: File): Promise<string> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result as string);
      reader.onerror = reject;
      reader.readAsDataURL(file);
    });
  };

  const handleFileUpload = useCallback(async (files: FileList | null, taskId: string) => {
    if (!files || files.length === 0) return;

    const task = tasks.find(t => t.id === taskId);
    if (!task) return;

    const newAttachments: Attachment[] = [];

    for (let i = 0; i < files.length; i++) {
      const file = files[i];
      if (file.size > MAX_FILE_SIZE) {
        addToast({ type: 'error', title: 'File too large', message: `"${file.name}" exceeds 5 MB limit.` });
        continue;
      }
      try {
        const dataUrl = await readFileAsDataUrl(file);
        newAttachments.push({
          id: generateId('attach'),
          name: file.name,
          size: formatFileSize(file.size),
          type: file.type || 'application/octet-stream',
          url: dataUrl,
          uploadDate: new Date().toISOString(),
        });
      } catch {
        addToast({ type: 'error', title: 'Upload failed', message: `Could not read "${file.name}".` });
      }
    }

    if (newAttachments.length > 0) {
      updateTask(taskId, {
        attachments: [...(task.attachments || []), ...newAttachments]
      });
      addToast({
        type: 'success',
        title: 'Files uploaded',
        message: `${newAttachments.length} file(s) attached to "${task.title}".`
      });
    }
  }, [tasks, updateTask, addToast]);

  const handleRemoveAttachment = useCallback((taskId: string, attachmentId: string) => {
    const task = tasks.find(t => t.id === taskId);
    if (!task) return;
    updateTask(taskId, {
      attachments: (task.attachments || []).filter(a => a.id !== attachmentId)
    });
    addToast({ type: 'success', title: 'Attachment removed', message: 'File has been removed.' });
  }, [tasks, updateTask, addToast]);

  const handleDownloadAttachment = useCallback((attachment: Attachment) => {
    const link = document.createElement('a');
    link.href = attachment.url;
    link.download = attachment.name;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  }, []);

  const handleCardFileClick = (e: React.MouseEvent, taskId: string) => {
    e.stopPropagation();
    uploadTargetTaskId.current = taskId;
    fileInputRef.current?.click();
  };

  const handleCardFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (uploadTargetTaskId.current) {
      handleFileUpload(e.target.files, uploadTargetTaskId.current);
      e.target.value = '';
    }
  };

  const handleColumnFileDrop = (e: React.DragEvent, colId: TaskStatus) => {
    // Only handle file drops, not task card drags
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0 && !e.dataTransfer.getData('text/plain')) {
      e.preventDefault();
      e.stopPropagation();
      setIsDraggingFile(null);

      const colTasks = filteredTasks.filter(t => t.status === colId);
      if (colTasks.length === 0) {
        addToast({ type: 'error', title: 'No tasks', message: 'Create a task first to attach files.' });
        return;
      }
      // Attach to the first task in the column (most recent)
      handleFileUpload(e.dataTransfer.files, colTasks[0].id);
      return;
    }
    // Fall through to normal task drag-and-drop
    handleDrop(e, colId);
  };

  const handleColumnDragOver = (e: React.DragEvent, colId: TaskStatus) => {
    e.preventDefault();
    if (e.dataTransfer.types.includes('Files')) {
      setIsDraggingFile(colId);
    }
  };

  const handleColumnDragLeave = () => {
    setIsDraggingFile(null);
  };

  // Drag and Drop handlers
  const handleDragStart = (e: React.DragEvent, taskId: string) => {
    e.dataTransfer.setData('text/plain', taskId);
    setDraggedTaskId(taskId);
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
  };

  const handleDrop = (e: React.DragEvent, targetStatus: TaskStatus) => {
    e.preventDefault();
    const taskId = e.dataTransfer.getData('text/plain') || draggedTaskId;
    if (taskId) {
      moveTaskStatus(taskId, targetStatus);
    }
    setDraggedTaskId(null);
  };

  const handleQuickAddSubmit = (status: TaskStatus) => {
    const cleanTitle = sanitizeText(quickAddTitle, INPUT_LIMITS.TITLE);
    if (!cleanTitle) {
      setQuickAddStatus(null);
      return;
    }

    const targetProject = (selectedProjectId !== 'ALL' && selectedProjectId)
      ? selectedProjectId
      : projects[0]?.id;

    if (!targetProject) {
      addToast({ type: 'error', title: 'No project selected', message: 'Please create a project first.' });
      return;
    }

    createTask({
      projectId: targetProject,
      title: cleanTitle,
      description: 'Created via rapid inline task adder.',
      status,
      priority: 'MEDIUM',
      assigneeId: currentUser.id,
      reporterId: currentUser.id,
      dueDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
      estimatedHours: 4,
      loggedHours: 0,
      tags: ['FastTrack'],
      subtasks: [],
      attachments: [],
      comments: []
    });

    addToast({ type: 'success', title: 'Task created', message: `"${cleanTitle}" added to ${status}.` });
    setQuickAddTitle('');
    setQuickAddStatus(null);
  };

  // Filter tasks
  const filteredTasks = tasks.filter((task) => {
    if (filterPriority !== 'ALL' && task.priority !== filterPriority) return false;
    if (filterAssignee !== 'ALL' && task.assigneeId !== filterAssignee) return false;
    if (searchQuery.trim() !== '') {
      const q = searchQuery.toLowerCase();
      const matchTitle = task.title.toLowerCase().includes(q);
      const matchTags = task.tags.some(t => t.toLowerCase().includes(q));
      if (!matchTitle && !matchTags) return false;
    }
    return true;
  });

  return (
    <div className="space-y-4 animate-in fade-in" role="region" aria-label="Interactive Kanban Board">
      {/* Board Controls & Filters */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 bg-white dark:bg-zinc-900 p-3.5 rounded-xl border border-zinc-200 dark:border-zinc-800 shadow-2xs">
        <div className="flex items-center gap-2 flex-wrap">
          {/* Project filter */}
          <select
            value={selectedProjectId}
            onChange={(e) => setSelectedProjectId(e.target.value)}
            className="text-xs font-medium px-2.5 py-1 bg-zinc-100 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700/80 rounded-lg text-zinc-700 dark:text-zinc-300 focus:outline-none"
            aria-label="Filter board by project"
          >
            <option value="ALL">📁 All Projects ({projects.length})</option>
            {projects.map((p) => (
              <option key={p.id} value={p.id}>
                [{p.key}] {p.name}
              </option>
            ))}
          </select>

          {/* Search */}
          <div className="relative">
            <Search className="w-3.5 h-3.5 absolute left-2.5 top-1/2 -translate-y-1/2 text-zinc-400" />
            <input
              type="text"
              placeholder="Filter issues..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="text-xs pl-7 pr-2.5 py-1 bg-zinc-100 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700/80 rounded-lg text-zinc-800 dark:text-zinc-200 focus:outline-none focus:border-zinc-400 dark:focus:border-zinc-600 w-36"
            />
          </div>

          {/* Priority filter */}
          <select
            value={filterPriority}
            onChange={(e) => setFilterPriority(e.target.value)}
            className="text-xs px-2.5 py-1 bg-zinc-100 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700/80 rounded-lg text-zinc-700 dark:text-zinc-300 focus:outline-none"
            aria-label="Filter by priority"
          >
            <option value="ALL">All Priorities</option>
            <option value="LOW">Low</option>
            <option value="MEDIUM">Medium</option>
            <option value="HIGH">High</option>
            <option value="URGENT">Urgent</option>
            <option value="CRITICAL">Critical</option>
          </select>

          {/* Assignee filter */}
          <select
            value={filterAssignee}
            onChange={(e) => setFilterAssignee(e.target.value)}
            className="text-xs px-2.5 py-1 bg-zinc-100 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700/80 rounded-lg text-zinc-700 dark:text-zinc-300 focus:outline-none"
            aria-label="Filter by assignee"
          >
            <option value="ALL">All Assignees</option>
            {teamMembers.map((m) => (
              <option key={m.id} value={m.id}>
                {m.name}
              </option>
            ))}
          </select>

          {(filterPriority !== 'ALL' || filterAssignee !== 'ALL' || searchQuery || selectedProjectId !== 'ALL') && (
            <button
              onClick={() => {
                setFilterPriority('ALL');
                setFilterAssignee('ALL');
                setSearchQuery('');
                setSelectedProjectId('ALL');
              }}
              className="text-xs text-indigo-600 dark:text-indigo-400 hover:underline transition-colors"
            >
              Reset Filters
            </button>
          )}
        </div>

        <div className="flex items-center gap-2">
          <div className="text-[11px] text-zinc-400 font-mono">
            <span>{filteredTasks.length} issues</span>
          </div>
          {canEditTask && (
            <button
              onClick={() => onOpenCreateTaskWithStatus('TODO')}
              className="px-2.5 py-1 text-xs font-medium text-white bg-indigo-600 hover:bg-indigo-700 rounded-lg shadow-2xs transition-colors flex items-center gap-1"
              aria-label="Create new issue"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>New Issue</span>
            </button>
          )}
        </div>
      </div>

      {/* Filter notice if 0 issues match */}
      {filteredTasks.length === 0 && (
        <div className="p-3.5 bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800/80 rounded-xl flex flex-col sm:flex-row items-center justify-between gap-3 text-xs">
          <div>
            <span className="font-semibold text-amber-800 dark:text-amber-300">No issues match current filter</span>
            <p className="text-amber-700 dark:text-amber-400 text-[11px] mt-0.5">
              {selectedProjectId !== 'ALL'
                ? `The selected project currently has 0 tasks. Switch to "All Projects" or create a task.`
                : 'No tasks found. Create a new task or adjust your search/filters.'}
            </p>
          </div>
          <div className="flex items-center gap-2 flex-shrink-0">
            {selectedProjectId !== 'ALL' && (
              <button
                onClick={() => setSelectedProjectId('ALL')}
                className="px-2.5 py-1 font-medium bg-amber-200 dark:bg-amber-900/80 text-amber-900 dark:text-amber-100 rounded-lg hover:bg-amber-300 transition-colors"
              >
                Show All Projects
              </button>
            )}
            <button
              onClick={() => onOpenCreateTaskWithStatus('TODO')}
              className="px-2.5 py-1 font-medium bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors"
            >
              + Create Issue
            </button>
          </div>
        </div>
      )}

      {/* Kanban Board Columns Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-5 gap-3.5 items-start overflow-x-auto pb-4">
        {COLUMNS.map((col) => {
          const colTasks = filteredTasks.filter((t) => t.status === col.id);
          const isQuickAdding = quickAddStatus === col.id;

          return (
            <div
              key={col.id}
              onDragOver={(e) => handleColumnDragOver(e, col.id)}
              onDrop={(e) => handleColumnFileDrop(e, col.id)}
              onDragLeave={handleColumnDragLeave}
              className={`bg-zinc-50/80 dark:bg-zinc-900/60 rounded-xl p-2.5 border min-h-[520px] flex flex-col transition-colors ${
                isDraggingFile === col.id
                  ? 'border-indigo-400 dark:border-indigo-500 bg-indigo-50/40 dark:bg-indigo-950/20'
                  : 'border-zinc-200/80 dark:border-zinc-800/80'
              }`}
            >
              {/* Column Header */}
              <div className="flex items-center justify-between pb-2.5 mb-2.5 border-b border-zinc-200/80 dark:border-zinc-800">
                <div className="flex items-center space-x-2">
                  <div className={`w-2 h-2 rounded-full ${col.dot}`} />
                  <h3 className="text-xs font-medium text-zinc-900 dark:text-zinc-100">
                    {col.title}
                  </h3>
                  <span className="px-1.5 py-0.2 text-[10px] font-mono text-zinc-500 dark:text-zinc-400 bg-zinc-200/60 dark:bg-zinc-800 rounded">
                    {colTasks.length}
                  </span>
                </div>

                {canEditTask && (
                  <div className="flex items-center gap-0.5">
                    <button
                      onClick={() => {
                        const colTasksList = filteredTasks.filter(t => t.status === col.id);
                        if (colTasksList.length === 0) {
                          addToast({ type: 'error', title: 'No tasks', message: 'Create a task first to attach files.' });
                          return;
                        }
                        setColumnUploadTarget(col.id);
                        columnFileInputRef.current?.click();
                      }}
                      className="p-1 text-zinc-400 hover:text-indigo-600 dark:hover:text-indigo-400 hover:bg-zinc-200/60 dark:hover:bg-zinc-800 rounded transition-colors"
                      title={`Upload files to ${col.title}`}
                      aria-label={`Upload files to ${col.title}`}
                    >
                      <Upload className="w-3.5 h-3.5" />
                    </button>
                    <button
                      onClick={() => onOpenCreateTaskWithStatus(col.id)}
                      className="p-1 text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-200 hover:bg-zinc-200/60 dark:hover:bg-zinc-800 rounded transition-colors"
                      title={`Add issue to ${col.title}`}
                      aria-label={`Add issue to ${col.title}`}
                    >
                      <Plus className="w-3.5 h-3.5" />
                    </button>
                  </div>
                )}
              </div>

              {/* Tasks List */}
              <div className="space-y-2 flex-1">
                {colTasks.length === 0 && !isQuickAdding ? (
                  <div className="py-10 border border-dashed border-zinc-200 dark:border-zinc-800 rounded-lg text-center text-xs text-zinc-400 flex flex-col items-center justify-center">
                    <span>No issues</span>
                  </div>
                ) : (
                  colTasks.map((task) => {
                    const project = projects.find((p) => p.id === task.projectId);
                    const assignee = teamMembers.find((m) => m.id === task.assigneeId);
                    const pStyle = getPriorityBadgeColor(task.priority);
                    const completedSubs = task.subtasks.filter((s) => s.completed).length;

                    return (
                      <div
                        key={task.id}
                        draggable={canEditTask}
                        onDragStart={(e) => handleDragStart(e, task.id)}
                        onClick={() => onSelectTask(task)}
                        tabIndex={0}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter' || e.key === ' ') {
                            e.preventDefault();
                            onSelectTask(task);
                          }
                        }}
                        className="p-3 bg-white dark:bg-zinc-900 rounded-lg border border-zinc-200/90 dark:border-zinc-800 shadow-2xs hover:border-zinc-400 dark:hover:border-zinc-700 cursor-grab active:cursor-grabbing transition-all space-y-2 group focus:outline-none"
                        role="button"
                        aria-label={`Task: ${task.title}`}
                      >
                        {/* Project Key & Priority */}
                        <div className="flex items-center justify-between">
                          <span className="text-[9px] font-mono font-semibold text-zinc-400">
                            {project?.key || 'TASK'}
                          </span>
                          <span
                            className={`text-[9px] px-1.5 py-0.2 rounded font-mono font-medium border ${pStyle.border} ${pStyle.bg} ${pStyle.text}`}
                          >
                            {task.priority}
                          </span>
                        </div>

                        {/* Title */}
                        <h4 className="text-xs font-medium text-zinc-900 dark:text-zinc-100 leading-snug group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors line-clamp-2">
                          {task.title}
                        </h4>

                        {/* Tags */}
                        {task.tags && task.tags.length > 0 && (
                          <div className="flex flex-wrap gap-1">
                            {task.tags.slice(0, 2).map((tag, idx) => (
                              <span
                                key={`${tag}-${idx}`}
                                className="px-1.5 py-0.2 text-[9px] font-mono text-zinc-500 dark:text-zinc-400 bg-zinc-100 dark:bg-zinc-800 rounded"
                              >
                                #{tag}
                              </span>
                            ))}
                          </div>
                        )}

                        {/* Footer details */}
                        <div className="pt-1.5 border-t border-zinc-100 dark:border-zinc-800/80 flex items-center justify-between text-zinc-400 text-[10px]">
                          <div className="flex items-center space-x-2">
                            {task.subtasks.length > 0 && (
                              <span className="flex items-center gap-0.5" title="Subtasks">
                                <CheckSquare className="w-3 h-3" />
                                {completedSubs}/{task.subtasks.length}
                              </span>
                            )}
                            {task.comments.length > 0 && (
                              <span className="flex items-center gap-0.5" title="Comments">
                                <MessageSquare className="w-3 h-3" />
                                {task.comments.length}
                              </span>
                            )}
                            {/* Attachment count indicator */}
                            {task.attachments && task.attachments.length > 0 && (
                              <button
                                className="flex items-center gap-0.5 text-indigo-500 hover:text-indigo-700 dark:hover:text-indigo-300 transition-colors"
                                title={`${task.attachments.length} attachment(s) — click to view`}
                                onClick={(e) => {
                                  e.stopPropagation();
                                  setAttachmentModalTaskId(task.id);
                                }}
                              >
                                <Paperclip className="w-3 h-3" />
                                {task.attachments.length}
                              </button>
                            )}
                            {/* Upload button on card */}
                            {canEditTask && (
                              <button
                                className="flex items-center gap-0.5 hover:text-indigo-500 transition-colors"
                                title="Attach file"
                                onClick={(e) => handleCardFileClick(e, task.id)}
                              >
                                <Upload className="w-3 h-3" />
                              </button>
                            )}
                            <DeadlineBadge dueDate={task.dueDate} />
                          </div>

                          {/* Interactive Assignee Quick Reassign */}
                          <div
                            className="flex items-center space-x-1"
                            onClick={(e) => e.stopPropagation()}
                          >
                            <img
                              src={assignee?.avatar || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=120&auto=format&fit=crop&q=80'}
                              alt={assignee ? `Assigned to ${assignee.name}` : 'Unassigned'}
                              title={`Assigned to ${assignee ? assignee.name : 'Unassigned'} (Click to change)`}
                              className="w-4 h-4 rounded-full object-cover ring-1 ring-zinc-300 dark:ring-zinc-700 flex-shrink-0"
                              crossOrigin="anonymous"
                              loading="lazy"
                            />
                            {canEditTask && (
                              <select
                                value={task.assigneeId || ''}
                                onChange={(e) => {
                                  e.stopPropagation();
                                  const newAssigneeId = e.target.value;
                                  updateTask(task.id, { assigneeId: newAssigneeId });
                                  const targetM = teamMembers.find(m => m.id === newAssigneeId);
                                  addToast({
                                    type: 'success',
                                    title: 'Assignee updated',
                                    message: `Task assigned to ${targetM?.name || 'Unassigned'}`
                                  });
                                }}
                                onClick={(e) => e.stopPropagation()}
                                aria-label={`Assignee for task ${task.title}`}
                                className="text-[10px] bg-transparent text-zinc-500 hover:text-zinc-800 dark:hover:text-zinc-200 focus:outline-none cursor-pointer max-w-[70px] truncate"
                              >
                                <option value="" className="bg-white dark:bg-zinc-900 text-zinc-800 dark:text-zinc-200">Unassigned</option>
                                {teamMembers.map((m) => (
                                  <option key={m.id} value={m.id} className="bg-white dark:bg-zinc-900 text-zinc-800 dark:text-zinc-200">
                                    {m.name.split(' ')[0]}
                                  </option>
                                ))}
                              </select>
                            )}
                          </div>
                        </div>
                      </div>
                    );
                  })
                )}

                {/* Inline Rapid Task Adder */}
                {canEditTask && (
                  <div>
                    {isQuickAdding ? (
                      <div className="p-2 bg-white dark:bg-zinc-900 rounded-lg border border-zinc-400 dark:border-zinc-600 space-y-1.5 animate-in fade-in">
                        <input
                          type="text"
                          autoFocus
                          placeholder="Issue title (Press Enter)..."
                          value={quickAddTitle}
                          onChange={(e) => setQuickAddTitle(e.target.value)}
                          onKeyDown={(e) => {
                            if (e.key === 'Enter') handleQuickAddSubmit(col.id);
                            if (e.key === 'Escape') setQuickAddStatus(null);
                          }}
                          className="w-full text-xs bg-transparent border-0 focus:outline-none text-zinc-900 dark:text-zinc-100"
                        />
                        <div className="flex items-center justify-end gap-1.5 pt-1">
                          <button
                            onClick={() => setQuickAddStatus(null)}
                            className="px-2 py-0.5 text-[10px] text-zinc-400 hover:text-zinc-600 rounded"
                          >
                            Cancel
                          </button>
                          <button
                            onClick={() => handleQuickAddSubmit(col.id)}
                            className="px-2 py-0.5 text-[10px] font-medium bg-indigo-600 text-white rounded shadow-2xs hover:bg-indigo-700"
                          >
                            Add
                          </button>
                        </div>
                      </div>
                    ) : (
                      <button
                        onClick={() => {
                          setQuickAddStatus(col.id);
                          setQuickAddTitle('');
                        }}
                        className="w-full py-1 text-[11px] font-medium text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-200 hover:bg-white dark:hover:bg-zinc-900 rounded-lg transition-colors flex items-center justify-center gap-1 border border-dashed border-zinc-200 dark:border-zinc-800"
                      >
                        <Plus className="w-3 h-3" />
                        <span>Add issue</span>
                      </button>
                    )}
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Hidden file inputs */}
      <input
        ref={fileInputRef}
        type="file"
        multiple
        className="hidden"
        onChange={handleCardFileChange}
        accept="*/*"
      />
      <input
        ref={columnFileInputRef}
        type="file"
        multiple
        className="hidden"
        onChange={(e) => {
          if (columnUploadTarget && e.target.files && e.target.files.length > 0) {
            const colTasks = filteredTasks.filter(t => t.status === columnUploadTarget);
            if (colTasks.length > 0) {
              handleFileUpload(e.target.files, colTasks[0].id);
            }
            e.target.value = '';
            setColumnUploadTarget(null);
          }
        }}
        accept="*/*"
      />

      {/* File drag-drop zone overlay for columns */}
      {isDraggingFile && (
        <div className="fixed inset-0 z-10 pointer-events-none" />
      )}

      {/* Attachment Viewer Modal */}
      {attachmentModalTaskId && (() => {
        const modalTask = tasks.find(t => t.id === attachmentModalTaskId);
        if (!modalTask) return null;
        const attachments = modalTask.attachments || [];

        return (
          <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm animate-in fade-in"
            onClick={() => setAttachmentModalTaskId(null)}
          >
            <div
              className="bg-white dark:bg-zinc-900 rounded-xl shadow-xl border border-zinc-200 dark:border-zinc-700 w-full max-w-lg mx-4 max-h-[80vh] flex flex-col"
              onClick={(e) => e.stopPropagation()}
            >
              {/* Modal Header */}
              <div className="flex items-center justify-between p-4 border-b border-zinc-200 dark:border-zinc-800">
                <div className="flex items-center gap-2">
                  <Paperclip className="w-4 h-4 text-indigo-500" />
                  <h3 className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">
                    Attachments — {modalTask.title}
                  </h3>
                  <span className="px-1.5 py-0.5 text-[10px] font-mono bg-zinc-100 dark:bg-zinc-800 text-zinc-500 rounded">
                    {attachments.length}
                  </span>
                </div>
                <button
                  onClick={() => setAttachmentModalTaskId(null)}
                  className="p-1 text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-zinc-800 rounded transition-colors"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {/* Upload area */}
              {canEditTask && (
                <div className="p-3 border-b border-zinc-100 dark:border-zinc-800">
                  <label className="flex items-center justify-center gap-2 py-3 border-2 border-dashed border-zinc-300 dark:border-zinc-700 rounded-lg cursor-pointer hover:border-indigo-400 dark:hover:border-indigo-500 hover:bg-indigo-50/30 dark:hover:bg-indigo-950/20 transition-colors">
                    <Upload className="w-4 h-4 text-zinc-400" />
                    <span className="text-xs text-zinc-500">Click to upload files (max 5 MB each)</span>
                    <input
                      type="file"
                      multiple
                      className="hidden"
                      onChange={(e) => {
                        if (e.target.files) {
                          handleFileUpload(e.target.files, attachmentModalTaskId);
                          e.target.value = '';
                        }
                      }}
                    />
                  </label>
                </div>
              )}

              {/* Attachment list */}
              <div className="flex-1 overflow-y-auto p-3 space-y-2">
                {attachments.length === 0 ? (
                  <div className="py-8 text-center text-xs text-zinc-400">
                    <Paperclip className="w-8 h-8 mx-auto mb-2 opacity-30" />
                    <p>No attachments yet</p>
                    <p className="text-[10px] mt-1">Upload code files, documents, images, or any file</p>
                  </div>
                ) : (
                  attachments.map((att) => (
                    <div
                      key={att.id}
                      className="flex items-center gap-3 p-2.5 bg-zinc-50 dark:bg-zinc-800/60 rounded-lg border border-zinc-200/60 dark:border-zinc-700/60 group hover:border-zinc-300 dark:hover:border-zinc-600 transition-colors"
                    >
                      {/* File type icon */}
                      {getFileIcon(att.type)}

                      {/* File info */}
                      <div className="flex-1 min-w-0">
                        <p className="text-xs font-medium text-zinc-800 dark:text-zinc-200 truncate">{att.name}</p>
                        <p className="text-[10px] text-zinc-400">
                          {att.size} · {new Date(att.uploadDate).toLocaleDateString()}
                        </p>
                      </div>

                      {/* Actions */}
                      <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                        <button
                          onClick={() => handleDownloadAttachment(att)}
                          className="p-1 text-zinc-400 hover:text-indigo-500 rounded transition-colors"
                          title="Download"
                        >
                          <Download className="w-3.5 h-3.5" />
                        </button>
                        {canEditTask && (
                          <button
                            onClick={() => handleRemoveAttachment(attachmentModalTaskId, att.id)}
                            className="p-1 text-zinc-400 hover:text-red-500 rounded transition-colors"
                            title="Remove"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        );
      })()}
    </div>
  );
};

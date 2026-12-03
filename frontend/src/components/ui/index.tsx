import React, { useState, useEffect, useCallback } from 'react';
import {
  X,
  AlertTriangle,
  CheckCircle2,
  Info,
  AlertCircle,
  Search,
  ArrowRight,
  CornerDownLeft,
  Sparkles,
  Bot,
  Zap,
  Plus
} from 'lucide-react';
import { parseNaturalLanguageCommand, AIParsedCommand } from '../../utils/aiAssistant';
import { Priority, TaskStatus } from '../../types';

/* ─────────────────────────────────────────────
   Toast & Notification System
───────────────────────────────────────────── */

export type ToastType = 'success' | 'error' | 'warning' | 'info';

export interface Toast {
  id: string;
  type: ToastType;
  title: string;
  message?: string;
  duration?: number;
}

interface ToastContextType {
  toasts: Toast[];
  addToast: (toast: Omit<Toast, 'id'>) => void;
  removeToast: (id: string) => void;
  confirm: (title: string, message: string) => Promise<boolean>;
}

const ToastContext = React.createContext<ToastContextType | undefined>(undefined);

let resolveConfirm: ((val: boolean) => void) | null = null;

interface ConfirmState {
  isOpen: boolean;
  title: string;
  message: string;
}

export const ToastProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [toasts, setToasts] = useState<Toast[]>([]);
  const [confirmState, setConfirmState] = useState<ConfirmState>({
    isOpen: false,
    title: '',
    message: ''
  });

  const addToast = useCallback((toast: Omit<Toast, 'id'>) => {
    const id = `toast-${Date.now()}-${Math.random().toString(36).slice(2)}`;
    setToasts(prev => [...prev, { ...toast, id }]);
    const duration = toast.duration ?? 4000;
    if (duration > 0) {
      setTimeout(() => {
        setToasts(prev => prev.filter(t => t.id !== id));
      }, duration);
    }
  }, []);

  const removeToast = useCallback((id: string) => {
    setToasts(prev => prev.filter(t => t.id !== id));
  }, []);

  const confirm = useCallback((title: string, message: string): Promise<boolean> => {
    setConfirmState({ isOpen: true, title, message });
    return new Promise(resolve => {
      resolveConfirm = resolve;
    });
  }, []);

  const handleConfirmAction = (result: boolean) => {
    setConfirmState({ isOpen: false, title: '', message: '' });
    if (resolveConfirm) {
      resolveConfirm(result);
      resolveConfirm = null;
    }
  };

  return (
    <ToastContext.Provider value={{ toasts, addToast, removeToast, confirm }}>
      {children}

      {/* Toast Container */}
      <div
        aria-live="polite"
        aria-label="Notifications"
        className="fixed bottom-4 right-4 z-50 flex flex-col gap-2 max-w-sm w-full pointer-events-none"
      >
        {toasts.map(toast => (
          <ToastItem key={toast.id} toast={toast} onClose={() => removeToast(toast.id)} />
        ))}
      </div>

      {/* Confirmation Modal */}
      {confirmState.isOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 animate-in fade-in"
          role="dialog"
          aria-modal="true"
        >
          <div className="w-full max-w-sm bg-white dark:bg-zinc-900 rounded-xl shadow-2xl border border-zinc-200 dark:border-zinc-800 p-5 space-y-4">
            <div>
              <h3 className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">
                {confirmState.title}
              </h3>
              <p className="text-xs text-zinc-600 dark:text-zinc-400 mt-1">
                {confirmState.message}
              </p>
            </div>
            <div className="flex justify-end gap-2 pt-2 border-t border-zinc-100 dark:border-zinc-800">
              <button
                onClick={() => handleConfirmAction(false)}
                className="px-3 py-1.5 text-xs font-medium text-zinc-600 dark:text-zinc-400 hover:bg-zinc-100 dark:hover:bg-zinc-800 rounded-lg transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={() => handleConfirmAction(true)}
                className="px-3 py-1.5 text-xs font-medium text-white bg-rose-600 hover:bg-rose-700 rounded-lg transition-colors"
              >
                Confirm
              </button>
            </div>
          </div>
        </div>
      )}
    </ToastContext.Provider>
  );
};

export const useToast = () => {
  const context = React.useContext(ToastContext);
  if (!context) throw new Error('useToast must be used within ToastProvider');
  return context;
};

const ToastItem: React.FC<{ toast: Toast; onClose: () => void }> = ({ toast, onClose }) => {
  const icons = {
    success: <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />,
    error: <AlertCircle className="w-4 h-4 text-rose-500 shrink-0 mt-0.5" />,
    warning: <AlertTriangle className="w-4 h-4 text-amber-500 shrink-0 mt-0.5" />,
    info: <Info className="w-4 h-4 text-indigo-500 shrink-0 mt-0.5" />
  };

  const borders = {
    success: 'border-emerald-500/20 dark:border-emerald-500/20',
    error: 'border-rose-500/20 dark:border-rose-500/20',
    warning: 'border-amber-500/20 dark:border-amber-500/20',
    info: 'border-indigo-500/20 dark:border-indigo-500/20'
  };

  return (
    <div
      role="alert"
      className={`pointer-events-auto p-3.5 bg-white dark:bg-zinc-900 rounded-xl shadow-lg border ${borders[toast.type]} flex items-start gap-3 animate-in slide-in-from-bottom-3 duration-150`}
    >
      {icons[toast.type]}
      <div className="flex-1 min-w-0">
        <p className="text-xs font-semibold text-zinc-900 dark:text-zinc-100 leading-none">
          {toast.title}
        </p>
        {toast.message && (
          <p className="text-[11px] text-zinc-500 dark:text-zinc-400 mt-1 leading-snug">
            {toast.message}
          </p>
        )}
      </div>
      <button
        onClick={onClose}
        className="p-1 text-zinc-400 hover:text-zinc-600 dark:hover:text-zinc-200 rounded transition-colors"
        aria-label="Dismiss notification"
      >
        <X className="w-3.5 h-3.5" />
      </button>
    </div>
  );
};

/* ─────────────────────────────────────────────
   Modern Raycast-Style Command Palette (with AI Natural Language)
───────────────────────────────────────────── */

export interface CommandItem {
  id: string;
  category: string;
  label: string;
  description?: string;
  icon?: React.ReactNode;
  shortcut?: string;
  action: () => void;
}

export interface AICommandContext {
  onAICreateTask?: (title: string, priority?: Priority, tags?: string[]) => void;
  onAIFilterKanban?: (priority?: string, assigneeId?: string, query?: string) => void;
  onAINavigate?: (view: any) => void;
  onAICreateProject?: (name: string) => void;
  projects?: any[];
  teamMembers?: any[];
  tasks?: any[];
  currentTenantName?: string;
}

interface CommandPaletteProps {
  isOpen: boolean;
  onClose: () => void;
  commands: CommandItem[];
  aiContext?: AICommandContext;
}

export const CommandPalette: React.FC<CommandPaletteProps> = ({
  isOpen,
  onClose,
  commands,
  aiContext
}) => {
  const [query, setQuery] = useState('');
  const [selectedIndex, setSelectedIndex] = useState(0);

  // Standard filtering
  const baseFiltered = commands.filter(cmd => {
    const q = query.toLowerCase();
    return (
      cmd.label.toLowerCase().includes(q) ||
      (cmd.description && cmd.description.toLowerCase().includes(q)) ||
      cmd.category.toLowerCase().includes(q)
    );
  });

  // AI Natural Language Parsing
  let aiDynamicCommands: CommandItem[] = [];
  if (query.trim().length >= 3 && aiContext) {
    const parsed = parseNaturalLanguageCommand(query, {
      projects: aiContext.projects || [],
      teamMembers: aiContext.teamMembers || [],
      tasks: aiContext.tasks || [],
      currentTenantName: aiContext.currentTenantName || 'Workspace'
    });

    if (parsed.confidence >= 0.7 && parsed.intent !== 'UNKNOWN') {
      aiDynamicCommands.push({
        id: 'ai-natural-cmd',
        category: 'Suggested Action',
        label: parsed.summary,
        description:
          parsed.intent === 'CREATE_TASK'
            ? `Auto-create issue with ${parsed.data?.priority} priority & tags: [${parsed.data?.tags?.join(', ')}]`
            : parsed.intent === 'FILTER_TASKS'
            ? `Filter Kanban board for matched criteria`
            : parsed.intent === 'NAVIGATE'
            ? `Jump directly to ${parsed.data?.view} view`
            : parsed.intent === 'CREATE_PROJECT'
            ? `Create new project portfolio "${parsed.data?.projectName}"`
            : 'View smart AI health analysis & answers',
        icon: <Sparkles className="w-4 h-4 text-amber-500" />,
        action: () => {
          if (parsed.intent === 'CREATE_TASK' && parsed.data?.taskTitle) {
            aiContext.onAICreateTask?.(parsed.data.taskTitle, parsed.data.priority, parsed.data.tags);
          } else if (parsed.intent === 'FILTER_TASKS') {
            aiContext.onAIFilterKanban?.(parsed.data?.filterPriority, parsed.data?.filterAssignee, parsed.data?.filterQuery);
          } else if (parsed.intent === 'NAVIGATE' && parsed.data?.view) {
            aiContext.onAINavigate?.(parsed.data.view);
          } else if (parsed.intent === 'CREATE_PROJECT' && parsed.data?.projectName) {
            aiContext.onAICreateProject?.(parsed.data.projectName);
          } else if (parsed.intent === 'AI_QUERY') {
            aiContext.onAINavigate?.('analytics');
          }
        }
      });
    }
  }

  const allVisibleCommands = [...aiDynamicCommands, ...baseFiltered];

  useEffect(() => {
    setSelectedIndex(0);
  }, [query]);

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      } else if (e.key === 'ArrowDown') {
        e.preventDefault();
        setSelectedIndex(prev => (prev + 1) % Math.max(1, allVisibleCommands.length));
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        setSelectedIndex(prev => (prev - 1 + allVisibleCommands.length) % Math.max(1, allVisibleCommands.length));
      } else if (e.key === 'Enter') {
        e.preventDefault();
        if (allVisibleCommands[selectedIndex]) {
          allVisibleCommands[selectedIndex].action();
          onClose();
        }
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, allVisibleCommands, selectedIndex, onClose]);

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center p-4 pt-[15vh] bg-black/50 animate-in fade-in duration-100"
      role="dialog"
      aria-modal="true"
      aria-label="Command Palette"
      onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}
    >
      <div className="w-full max-w-xl bg-white dark:bg-zinc-900 rounded-2xl shadow-2xl border border-zinc-200 dark:border-zinc-800 overflow-hidden flex flex-col">
        {/* Search Input with AI indicator */}
        <div className="flex items-center px-4 py-3 border-b border-zinc-200 dark:border-zinc-800">
          <Search className="w-4 h-4 text-zinc-400 mr-3 flex-shrink-0" />
          <input
            type="text"
            autoFocus
            placeholder="Type a command or search with natural AI queries (e.g. 'create bug fix auth', 'show high priority tasks')..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="w-full text-sm bg-transparent text-zinc-900 dark:text-zinc-100 placeholder-zinc-400 focus:outline-none"
          />
          <kbd className="hidden sm:inline-block px-1.5 py-0.5 text-[10px] font-mono text-zinc-400 bg-zinc-100 dark:bg-zinc-800 rounded border border-zinc-200 dark:border-zinc-700">
            ESC
          </kbd>
        </div>

        {/* Command list */}
        <div className="max-h-[340px] overflow-y-auto p-2 space-y-1">
          {allVisibleCommands.length === 0 ? (
            <div className="p-6 text-center text-xs text-zinc-400 space-y-1">
              <Bot className="w-6 h-6 text-zinc-300 dark:text-zinc-700 mx-auto" />
              <p>No matching commands found.</p>
              <p className="text-[10px] text-zinc-400">
                Try natural queries like: <strong className="text-zinc-600 dark:text-zinc-300">"create bug: Fix UI crash"</strong> or <strong className="text-zinc-600 dark:text-zinc-300">"open budget"</strong>
              </p>
            </div>
          ) : (
            allVisibleCommands.map((cmd, idx) => {
              const isSelected = idx === selectedIndex;
              const isAICommand = cmd.id === 'ai-natural-cmd';
              return (
                <button
                  key={cmd.id}
                  onClick={() => {
                    cmd.action();
                    onClose();
                  }}
                  onMouseEnter={() => setSelectedIndex(idx)}
                  className={`w-full flex items-center justify-between px-3 py-2 rounded-xl text-left transition-colors text-xs ${
                    isSelected
                      ? 'bg-indigo-600 text-white shadow-2xs'
                      : isAICommand
                      ? 'bg-indigo-50 dark:bg-indigo-950/40 text-indigo-900 dark:text-indigo-200 border border-indigo-200 dark:border-indigo-800'
                      : 'text-zinc-700 dark:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-zinc-800'
                  }`}
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <div className={isSelected ? 'text-white' : isAICommand ? 'text-amber-500' : 'text-zinc-400'}>
                      {cmd.icon}
                    </div>
                    <div className="truncate">
                      <span className="font-semibold">{cmd.label}</span>
                      {cmd.description && (
                        <span className={`ml-2 text-[11px] truncate ${
                          isSelected ? 'text-indigo-100' : isAICommand ? 'text-indigo-600 dark:text-indigo-300' : 'text-zinc-400'
                        }`}>
                          {cmd.description}
                        </span>
                      )}
                    </div>
                  </div>
                  <div className="flex items-center gap-1.5 flex-shrink-0">
                    <span className={`text-[9px] font-mono uppercase px-1.5 py-0.5 rounded ${
                      isSelected
                        ? 'bg-black/20 text-white'
                        : isAICommand
                        ? 'bg-indigo-200 dark:bg-indigo-900 text-indigo-800 dark:text-indigo-200'
                        : 'bg-zinc-100 dark:bg-zinc-800 text-zinc-400'
                    }`}>
                      {cmd.category}
                    </span>
                    {isSelected && <CornerDownLeft className="w-3.5 h-3.5 text-white ml-1" />}
                  </div>
                </button>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
};

/* ─────────────────────────────────────────────
   Progress Ring & Metric Indicators
───────────────────────────────────────────── */

interface ProgressRingProps {
  progress?: number;
  value?: number;
  size?: number;
  strokeWidth?: number;
  color?: string;
  className?: string;
  children?: React.ReactNode;
}

export const ProgressRing: React.FC<ProgressRingProps> = ({
  progress,
  value,
  size = 40,
  strokeWidth = 4,
  color,
  className = 'text-indigo-600',
  children
}) => {
  const currentVal = value ?? progress ?? 0;
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (currentVal / 100) * circumference;

  return (
    <div className="relative inline-flex items-center justify-center" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="transform -rotate-90">
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          stroke="currentColor"
          strokeWidth={strokeWidth}
          fill="transparent"
          className="text-zinc-200 dark:text-zinc-800"
        />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          stroke={color || 'currentColor'}
          strokeWidth={strokeWidth}
          fill="transparent"
          strokeDasharray={circumference}
          strokeDashoffset={strokeDashoffset}
          strokeLinecap="round"
          className={`${!color ? className : ''} transition-all duration-500 ease-out`}
        />
      </svg>
      {children && (
        <div className="absolute inset-0 flex items-center justify-center">
          {children}
        </div>
      )}
    </div>
  );
};

/* ─────────────────────────────────────────────
   Deadline Badge
───────────────────────────────────────────── */

export const DeadlineBadge: React.FC<{ dueDate: string }> = ({ dueDate }) => {
  const due = new Date(dueDate).getTime();
  const now = Date.now();
  const diffDays = Math.ceil((due - now) / (1000 * 60 * 60 * 24));

  if (diffDays < 0) {
    return (
      <span className="px-2 py-0.5 text-[10px] font-mono font-medium rounded bg-rose-500/10 text-rose-600 dark:text-rose-400 border border-rose-500/20">
        Overdue ({Math.abs(diffDays)}d)
      </span>
    );
  }
  if (diffDays <= 2) {
    return (
      <span className="px-2 py-0.5 text-[10px] font-mono font-medium rounded bg-amber-500/10 text-amber-600 dark:text-amber-400 border border-amber-500/20">
        Due soon ({diffDays}d)
      </span>
    );
  }
  return (
    <span className="px-2 py-0.5 text-[10px] font-mono font-medium rounded bg-zinc-100 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-400 border border-zinc-200 dark:border-zinc-700">
      {diffDays}d left
    </span>
  );
};

/* ─────────────────────────────────────────────
   Segmented Progress Bar
───────────────────────────────────────────── */

export const SegmentedProgressBar: React.FC<{ progress: number; segments?: number }> = ({
  progress,
  segments = 12
}) => {
  const filled = Math.round((progress / 100) * segments);
  return (
    <div className="flex gap-0.5 items-center w-full">
      {Array.from({ length: segments }).map((_, i) => (
        <div
          key={i}
          className={`h-1.5 flex-1 rounded-xs transition-all ${
            i < filled ? 'bg-indigo-600 dark:bg-indigo-500' : 'bg-zinc-200 dark:bg-zinc-800'
          }`}
        />
      ))}
    </div>
  );
};

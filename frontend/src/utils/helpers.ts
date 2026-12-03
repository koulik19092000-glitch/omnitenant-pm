import confetti from 'canvas-confetti';
import { Priority, TaskStatus } from '../types';

export const generateId = (prefix: string = 'id'): string => {
  return `${prefix}-${Math.random().toString(36).substring(2, 9)}-${Date.now().toString(36)}`;
};

/** Max length constants for input sanitization */
export const INPUT_LIMITS = {
  TITLE: 200,
  DESCRIPTION: 2000,
  COMMENT: 1000,
  TAG: 30,
  TAGS_COUNT: 10,
  NAME: 100,
  SUBTASK: 200,
  DOCUMENT_NAME: 250,
  SEARCH: 100,
};

/**
 * Sanitize a plain-text string:
 * - Trim whitespace
 * - Strip leading/trailing HTML tags (defence-in-depth, React already escapes)
 * - Enforce a max length
 */
export const sanitizeText = (input: string, maxLen: number = INPUT_LIMITS.TITLE): string => {
  if (typeof input !== 'string') return '';
  return input
    .trim()
    .replace(/<[^>]*>/g, '')
    .slice(0, maxLen);
};

/**
 * Safely revoke an object URL after use (prevents memory leaks).
 */
export const safeRevokeObjectURL = (url: string) => {
  try {
    URL.revokeObjectURL(url);
  } catch {
    // no-op
  }
};

/**
 * Safely parses a JSON string with fallback, catching malformed/tampered payloads.
 */
export const safeParseJSON = <T>(jsonString: string | null, fallback: T): T => {
  if (!jsonString) return fallback;
  try {
    const parsed = JSON.parse(jsonString);
    return (parsed !== null && parsed !== undefined) ? parsed : fallback;
  } catch {
    return fallback;
  }
};

export const formatDate = (dateString?: string): string => {
  if (!dateString) return 'No date';
  try {
    const d = new Date(dateString);
    if (isNaN(d.getTime())) return dateString;
    return d.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric'
    });
  } catch {
    return dateString;
  }
};

export const formatTimeAgo = (dateString: string): string => {
  try {
    const d = new Date(dateString);
    const now = new Date();
    const diffInSeconds = Math.floor((now.getTime() - d.getTime()) / 1000);

    if (diffInSeconds < 60) return 'Just now';
    if (diffInSeconds < 3600) return `${Math.floor(diffInSeconds / 60)}m ago`;
    if (diffInSeconds < 86400) return `${Math.floor(diffInSeconds / 3600)}h ago`;
    if (diffInSeconds < 604800) return `${Math.floor(diffInSeconds / 86400)}d ago`;
    return formatDate(dateString);
  } catch {
    return dateString;
  }
};

export const isOverdue = (dueDate: string): boolean => {
  if (!dueDate) return false;
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  return new Date(dueDate) < today;
};

export const isDueToday = (dueDate: string): boolean => {
  if (!dueDate) return false;
  const today = new Date();
  const due = new Date(dueDate);
  return (
    today.getFullYear() === due.getFullYear() &&
    today.getMonth() === due.getMonth() &&
    today.getDate() === due.getDate()
  );
};

export const getPriorityBadgeColor = (priority: Priority): { bg: string; text: string; border: string } => {
  switch (priority) {
    case 'URGENT':
    case 'CRITICAL':
      return { bg: 'bg-rose-500/10', text: 'text-rose-600 dark:text-rose-400', border: 'border-rose-500/20' };
    case 'HIGH':
      return { bg: 'bg-amber-500/10', text: 'text-amber-600 dark:text-amber-400', border: 'border-amber-500/20' };
    case 'MEDIUM':
      return { bg: 'bg-indigo-500/10', text: 'text-indigo-600 dark:text-indigo-400', border: 'border-indigo-500/20' };
    case 'LOW':
    default:
      return { bg: 'bg-zinc-100 dark:bg-zinc-800', text: 'text-zinc-600 dark:text-zinc-400', border: 'border-zinc-200 dark:border-zinc-700' };
  }
};

export const getStatusBadgeColor = (status: TaskStatus): { bg: string; text: string; dot: string } => {
  switch (status) {
    case 'DONE':
      return { bg: 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20', text: 'Done', dot: 'bg-emerald-500' };
    case 'IN_REVIEW':
      return { bg: 'bg-indigo-500/10 text-indigo-500 dark:text-indigo-300 border border-indigo-500/20', text: 'In Review', dot: 'bg-indigo-400' };
    case 'IN_PROGRESS':
      return { bg: 'bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 border border-indigo-500/20', text: 'In Progress', dot: 'bg-indigo-500' };
    case 'TODO':
      return { bg: 'bg-amber-500/10 text-amber-600 dark:text-amber-400 border border-amber-500/20', text: 'To Do', dot: 'bg-amber-500' };
    case 'BACKLOG':
    default:
      return { bg: 'bg-zinc-100 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-400 border border-zinc-200 dark:border-zinc-700', text: 'Backlog', dot: 'bg-zinc-400' };
  }
};

export const triggerConfetti = () => {
  try {
    confetti({
      particleCount: 60,
      spread: 60,
      origin: { y: 0.6 }
    });
  } catch (err) {
    console.log('Confetti effect:', err);
  }
};

export const exportToCSV = (filename: string, rows: object[]) => {
  if (!rows || !rows.length) return;
  const separator = ',';
  const keys = Object.keys(rows[0]);
  const csvContent =
    keys.join(separator) +
    '\n' +
    rows.map(row => {
      const record = row as Record<string, unknown>;
      return keys.map(k => {
        const val = record[k];
        let cellStr = val === null || val === undefined
          ? ''
          : typeof val === 'object'
            ? JSON.stringify(val).replace(/"/g, '""')
            : String(val).replace(/"/g, '""');
        if (cellStr.search(/("|,|\n)/g) >= 0) {
          cellStr = `"${cellStr}"`;
        }
        return cellStr;
      }).join(separator);
    }).join('\n');

  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.setAttribute('href', url);
  link.setAttribute('download', `${filename}.csv`);
  link.style.visibility = 'hidden';
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  setTimeout(() => safeRevokeObjectURL(url), 1000);
};

export const exportToJSON = (filename: string, data: unknown) => {
  const dataStr = JSON.stringify(data, null, 2);
  const blob = new Blob([dataStr], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.setAttribute('href', url);
  link.setAttribute('download', `${filename}.json`);
  link.style.visibility = 'hidden';
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  setTimeout(() => safeRevokeObjectURL(url), 1000);
};

/** Friendly label for view names used in breadcrumbs */
export const VIEW_LABELS: Record<string, string> = {
  landing: 'Overview',
  dashboard: 'Dashboard',
  kanban: 'Kanban Board',
  projects: 'Projects',
  timeline: 'Timeline',
  financials: 'Financials & Budget',
  documents: 'Documents',
  team: 'Team & RBAC',
  analytics: 'Analytics',
  superadmin: 'SuperAdmin Hub',
  settings: 'Settings',
};

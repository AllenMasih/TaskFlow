import { format, formatDistanceToNow, isPast, isToday, parseISO } from 'date-fns';

export function formatDate(date) {
  if (!date) return '—';
  return format(parseISO(date), 'MMM d, yyyy');
}

export function formatRelative(date) {
  if (!date) return '';
  return formatDistanceToNow(parseISO(date), { addSuffix: true });
}

export function isOverdue(date, status) {
  if (!date || status === 'DONE') return false;
  const d = parseISO(date);
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  return isPast(d) && !isToday(d);
}

export const STATUS_LABELS = {
  TODO: 'To Do',
  IN_PROGRESS: 'In Progress',
  DONE: 'Done',
};

export const PRIORITY_LABELS = {
  LOW: 'Low',
  MEDIUM: 'Medium',
  HIGH: 'High',
  URGENT: 'Urgent',
};

export const STATUS_COLORS = {
  TODO: 'bg-slate-500/20 text-slate-300 border-slate-500/30',
  IN_PROGRESS: 'bg-amber-500/20 text-amber-300 border-amber-500/30',
  DONE: 'bg-emerald-500/20 text-emerald-300 border-emerald-500/30',
};

export const PRIORITY_COLORS = {
  LOW: 'text-slate-400',
  MEDIUM: 'text-blue-400',
  HIGH: 'text-orange-400',
  URGENT: 'text-rose-400',
};

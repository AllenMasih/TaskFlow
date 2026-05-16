import { Calendar, User } from 'lucide-react';
import { Link } from 'react-router-dom';
import { formatDate, isOverdue } from '../utils/format.js';
import { PriorityBadge, StatusBadge } from './TaskBadge.jsx';

export default function TaskCard({ task, showProject }) {
  const overdue = isOverdue(task.dueDate, task.status);

  return (
    <Link
      to={showProject ? `/projects/${task.project?.id || task.projectId}` : '#'}
      className="glass block rounded-xl p-4 transition hover:border-brand-500/40 hover:bg-surface-overlay/50"
    >
      <div className="flex items-start justify-between gap-3">
        <h3 className="font-medium text-white line-clamp-1">{task.title}</h3>
        <StatusBadge status={task.status} />
      </div>
      {showProject && task.project && (
        <p className="mt-1 text-xs text-brand-300">{task.project.name}</p>
      )}
      <div className="mt-3 flex flex-wrap items-center gap-3 text-xs text-muted">
        <PriorityBadge priority={task.priority} />
        {task.assignee && (
          <span className="flex items-center gap-1">
            <User className="h-3 w-3" />
            {task.assignee.name}
          </span>
        )}
        {task.dueDate && (
          <span className={`flex items-center gap-1 ${overdue ? 'text-rose-400' : ''}`}>
            <Calendar className="h-3 w-3" />
            {formatDate(task.dueDate)}
            {overdue && ' · Overdue'}
          </span>
        )}
      </div>
    </Link>
  );
}

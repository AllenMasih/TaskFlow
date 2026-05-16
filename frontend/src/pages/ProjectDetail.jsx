import {
  ArrowLeft,
  Calendar,
  Plus,
  Shield,
  Trash2,
  UserPlus,
  Users,
} from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import toast from 'react-hot-toast';
import { projectsApi } from '../api/index.js';
import Modal from '../components/Modal.jsx';
import { PriorityBadge, StatusBadge } from '../components/TaskBadge.jsx';
import { formatDate, isOverdue, PRIORITY_LABELS, STATUS_LABELS } from '../utils/format.js';

const STATUSES = ['TODO', 'IN_PROGRESS', 'DONE'];
const PRIORITIES = ['LOW', 'MEDIUM', 'HIGH', 'URGENT'];

export default function ProjectDetail() {
  const { id } = useParams();
  const [project, setProject] = useState(null);
  const [tasks, setTasks] = useState([]);
  const [members, setMembers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('');
  const [taskModal, setTaskModal] = useState(false);
  const [memberModal, setMemberModal] = useState(false);
  const [editingTask, setEditingTask] = useState(null);

  const load = useCallback(async () => {
    try {
      const [proj, taskData, memberData] = await Promise.all([
        projectsApi.get(id),
        projectsApi.tasks.list(id, filter ? { status: filter } : {}),
        projectsApi.members.list(id),
      ]);
      setProject(proj.project);
      setTasks(taskData.tasks);
      setMembers(memberData.members);
    } catch (err) {
      toast.error(err.message);
    } finally {
      setLoading(false);
    }
  }, [id, filter]);

  useEffect(() => {
    load();
  }, [load]);

  const isAdmin = project?.myRole === 'ADMIN';

  const handleDeleteProject = async () => {
    if (!confirm('Delete this project and all its tasks?')) return;
    try {
      await projectsApi.remove(id);
      toast.success('Project deleted');
      window.location.href = '/projects';
    } catch (err) {
      toast.error(err.message);
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center py-24">
        <div className="h-10 w-10 animate-spin rounded-full border-2 border-brand-500 border-t-transparent" />
      </div>
    );
  }

  if (!project) {
    return <p className="text-muted">Project not found</p>;
  }

  return (
    <div className="space-y-8">
      <div>
        <Link to="/projects" className="btn-ghost inline-flex -ml-2 mb-4">
          <ArrowLeft className="h-4 w-4" />
          Projects
        </Link>
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-2xl font-bold">{project.name}</h1>
              <span className="rounded-lg bg-brand-600/20 px-2 py-0.5 text-xs font-medium text-brand-300">
                {project.myRole}
              </span>
            </div>
            {project.description && <p className="mt-2 text-muted max-w-2xl">{project.description}</p>}
          </div>
          <div className="flex gap-2">
            <button type="button" className="btn-primary" onClick={() => { setEditingTask(null); setTaskModal(true); }}>
              <Plus className="h-4 w-4" />
              Add task
            </button>
            {isAdmin && (
              <>
                <button type="button" className="btn-secondary" onClick={() => setMemberModal(true)}>
                  <UserPlus className="h-4 w-4" />
                  Add member
                </button>
                <button type="button" className="btn-secondary text-rose-400" onClick={handleDeleteProject}>
                  <Trash2 className="h-4 w-4" />
                </button>
              </>
            )}
          </div>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-4">
        <aside className="glass rounded-2xl p-5 lg:col-span-1 h-fit">
          <h2 className="mb-4 flex items-center gap-2 font-semibold">
            <Users className="h-4 w-4" />
            Team ({members.length})
          </h2>
          <ul className="space-y-2">
            {members.map((m) => (
              <li key={m.id} className="flex items-center justify-between rounded-lg bg-surface-overlay/50 px-3 py-2 text-sm">
                <div>
                  <p className="font-medium">{m.user.name}</p>
                  <p className="text-xs text-muted">{m.user.email}</p>
                </div>
                <span className="flex items-center gap-1 text-xs text-muted">
                  {m.role === 'ADMIN' && <Shield className="h-3 w-3 text-brand-400" />}
                  {m.role}
                </span>
              </li>
            ))}
          </ul>
        </aside>

        <div className="lg:col-span-3 space-y-4">
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => setFilter('')}
              className={`rounded-lg px-3 py-1.5 text-sm ${!filter ? 'bg-brand-600 text-white' : 'bg-surface-overlay text-muted'}`}
            >
              All
            </button>
            {STATUSES.map((s) => (
              <button
                key={s}
                type="button"
                onClick={() => setFilter(s)}
                className={`rounded-lg px-3 py-1.5 text-sm ${filter === s ? 'bg-brand-600 text-white' : 'bg-surface-overlay text-muted'}`}
              >
                {STATUS_LABELS[s]}
              </button>
            ))}
          </div>

          <div className="space-y-3">
            {tasks.length === 0 ? (
              <p className="text-muted text-sm py-8 text-center glass rounded-xl">No tasks match this filter</p>
            ) : (
              tasks.map((task) => (
                <div
                  key={task.id}
                  className="glass rounded-xl p-4 flex flex-wrap items-start justify-between gap-3 cursor-pointer hover:border-brand-500/30"
                  onClick={() => { setEditingTask(task); setTaskModal(true); }}
                  onKeyDown={(e) => e.key === 'Enter' && (setEditingTask(task), setTaskModal(true))}
                  role="button"
                  tabIndex={0}
                >
                  <div>
                    <h3 className="font-medium">{task.title}</h3>
                    {task.description && <p className="mt-1 text-sm text-muted line-clamp-2">{task.description}</p>}
                    <div className="mt-2 flex flex-wrap gap-3 text-xs text-muted">
                      {task.assignee && <span>→ {task.assignee.name}</span>}
                      {task.dueDate && (
                        <span className={`flex items-center gap-1 ${isOverdue(task.dueDate, task.status) ? 'text-rose-400' : ''}`}>
                          <Calendar className="h-3 w-3" />
                          {formatDate(task.dueDate)}
                        </span>
                      )}
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <PriorityBadge priority={task.priority} />
                    <StatusBadge status={task.status} />
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      {taskModal && (
        <TaskFormModal
          projectId={id}
          members={members}
          task={editingTask}
          isAdmin={isAdmin}
          onClose={() => setTaskModal(false)}
          onSaved={() => { setTaskModal(false); load(); }}
        />
      )}

      {memberModal && (
        <MemberFormModal
          projectId={id}
          onClose={() => setMemberModal(false)}
          onSaved={() => { setMemberModal(false); load(); }}
        />
      )}
    </div>
  );
}

function TaskFormModal({ projectId, members, task, isAdmin, onClose, onSaved }) {
  const [form, setForm] = useState({
    title: task?.title || '',
    description: task?.description || '',
    status: task?.status || 'TODO',
    priority: task?.priority || 'MEDIUM',
    dueDate: task?.dueDate ? task.dueDate.slice(0, 10) : '',
    assigneeId: task?.assigneeId || '',
  });
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    const payload = {
      ...form,
      dueDate: form.dueDate || null,
      assigneeId: form.assigneeId || null,
    };
    try {
      if (task) {
        await projectsApi.tasks.update(projectId, task.id, payload);
        toast.success('Task updated');
      } else {
        await projectsApi.tasks.create(projectId, payload);
        toast.success('Task created');
      }
      onSaved();
    } catch (err) {
      toast.error(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async () => {
    if (!confirm('Delete this task?')) return;
    try {
      await projectsApi.tasks.remove(projectId, task.id);
      toast.success('Task deleted');
      onSaved();
    } catch (err) {
      toast.error(err.message);
    }
  };

  return (
    <Modal title={task ? 'Edit task' : 'New task'} onClose={onClose} wide>
      <form onSubmit={handleSubmit} className="space-y-4">
        <input
          className="input-field"
          placeholder="Task title"
          value={form.title}
          onChange={(e) => setForm({ ...form, title: e.target.value })}
          required
        />
        <textarea
          className="input-field min-h-[80px]"
          placeholder="Description"
          value={form.description}
          onChange={(e) => setForm({ ...form, description: e.target.value })}
        />
        <div className="grid grid-cols-2 gap-3">
          <select className="input-field" value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })}>
            {STATUSES.map((s) => (
              <option key={s} value={s}>{STATUS_LABELS[s]}</option>
            ))}
          </select>
          <select className="input-field" value={form.priority} onChange={(e) => setForm({ ...form, priority: e.target.value })}>
            {PRIORITIES.map((p) => (
              <option key={p} value={p}>{PRIORITY_LABELS[p]}</option>
            ))}
          </select>
        </div>
        <input
          type="date"
          className="input-field"
          value={form.dueDate}
          onChange={(e) => setForm({ ...form, dueDate: e.target.value })}
        />
        <select
          className="input-field"
          value={form.assigneeId}
          onChange={(e) => setForm({ ...form, assigneeId: e.target.value })}
          disabled={!isAdmin && task && task.createdById !== task.assigneeId}
        >
          <option value="">Unassigned</option>
          {members.map((m) => (
            <option key={m.userId} value={m.userId}>{m.user.name}</option>
          ))}
        </select>
        <div className="flex gap-2 pt-2">
          <button type="submit" className="btn-primary flex-1" disabled={loading}>
            {loading ? 'Saving...' : 'Save'}
          </button>
          {task && (
            <button type="button" className="btn-secondary text-rose-400" onClick={handleDelete}>
              Delete
            </button>
          )}
        </div>
      </form>
    </Modal>
  );
}

function MemberFormModal({ projectId, onClose, onSaved }) {
  const [form, setForm] = useState({ email: '', role: 'MEMBER' });
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await projectsApi.members.add(projectId, form);
      toast.success('Member added');
      onSaved();
    } catch (err) {
      toast.error(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal title="Invite team member" onClose={onClose}>
      <form onSubmit={handleSubmit} className="space-y-4">
        <p className="text-sm text-muted">User must already have a TaskFlow account.</p>
        <input
          type="email"
          className="input-field"
          placeholder="colleague@company.com"
          value={form.email}
          onChange={(e) => setForm({ ...form, email: e.target.value })}
          required
        />
        <select className="input-field" value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value })}>
          <option value="MEMBER">Member</option>
          <option value="ADMIN">Admin</option>
        </select>
        <button type="submit" className="btn-primary w-full" disabled={loading}>
          {loading ? 'Adding...' : 'Add member'}
        </button>
      </form>
    </Modal>
  );
}

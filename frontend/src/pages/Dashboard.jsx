import { AlertCircle, CheckCircle2, Clock, ListTodo } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import { dashboardApi } from '../api/index.js';
import StatCard from '../components/StatCard.jsx';
import TaskCard from '../components/TaskCard.jsx';

export default function Dashboard() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    dashboardApi
      .get()
      .then(setData)
      .catch((err) => toast.error(err.message))
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center py-24">
        <div className="h-10 w-10 animate-spin rounded-full border-2 border-brand-500 border-t-transparent" />
      </div>
    );
  }

  const { stats, recentTasks, overdueTasks, projects } = data;

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold">Dashboard</h1>
        <p className="text-muted">Overview of your tasks and projects</p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Total tasks" value={stats.totalTasks} icon={ListTodo} />
        <StatCard label="Assigned to me" value={stats.myTasks} icon={CheckCircle2} accent="emerald" />
        <StatCard label="Overdue" value={stats.overdue} icon={AlertCircle} accent="rose" />
        <StatCard label="Due today" value={stats.dueToday} icon={Clock} accent="amber" />
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="glass rounded-2xl p-5 lg:col-span-1">
          <h2 className="mb-4 font-semibold">By status</h2>
          <div className="space-y-3">
            {['TODO', 'IN_PROGRESS', 'DONE'].map((status) => {
              const count = stats.byStatus[status] || 0;
              const total = stats.totalTasks || 1;
              const pct = Math.round((count / total) * 100);
              const colors = {
                TODO: 'bg-slate-500',
                IN_PROGRESS: 'bg-amber-500',
                DONE: 'bg-emerald-500',
              };
              const labels = { TODO: 'To Do', IN_PROGRESS: 'In Progress', DONE: 'Done' };
              return (
                <div key={status}>
                  <div className="mb-1 flex justify-between text-sm">
                    <span className="text-muted">{labels[status]}</span>
                    <span>{count}</span>
                  </div>
                  <div className="h-2 overflow-hidden rounded-full bg-surface-overlay">
                    <div
                      className={`h-full rounded-full transition-all ${colors[status]}`}
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div className="space-y-6 lg:col-span-2">
          {overdueTasks.length > 0 && (
            <section>
              <h2 className="mb-3 flex items-center gap-2 font-semibold text-rose-300">
                <AlertCircle className="h-4 w-4" />
                Overdue tasks
              </h2>
              <div className="grid gap-3 sm:grid-cols-2">
                {overdueTasks.map((task) => (
                  <TaskCard key={task.id} task={task} showProject />
                ))}
              </div>
            </section>
          )}

          <section>
            <h2 className="mb-3 font-semibold">Recent activity</h2>
            {recentTasks.length === 0 ? (
              <p className="text-muted text-sm">No tasks yet. Create a project to get started.</p>
            ) : (
              <div className="grid gap-3 sm:grid-cols-2">
                {recentTasks.map((task) => (
                  <TaskCard key={task.id} task={task} showProject />
                ))}
              </div>
            )}
          </section>
        </div>
      </div>

      <section>
        <div className="mb-4 flex items-center justify-between">
          <h2 className="font-semibold">Your projects</h2>
          <Link to="/projects" className="text-sm text-brand-400 hover:text-brand-300">
            View all
          </Link>
        </div>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {projects.map((p) => (
            <Link
              key={p.id}
              to={`/projects/${p.id}`}
              className="glass rounded-xl p-4 transition hover:border-brand-500/40"
            >
              <h3 className="font-medium">{p.name}</h3>
              <p className="mt-1 text-xs text-muted">
                {p._count.tasks} tasks · {p._count.members} members
              </p>
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}

import { FolderKanban, Plus, Shield, Users } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import { projectsApi } from '../api/index.js';

export default function Projects() {
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    projectsApi
      .list()
      .then((d) => setProjects(d.projects))
      .catch((err) => toast.error(err.message))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold">Projects</h1>
          <p className="text-muted">All teams you belong to</p>
        </div>
        <Link to="/projects/new" className="btn-primary">
          <Plus className="h-4 w-4" />
          New project
        </Link>
      </div>

      {loading ? (
        <div className="flex justify-center py-16">
          <div className="h-10 w-10 animate-spin rounded-full border-2 border-brand-500 border-t-transparent" />
        </div>
      ) : projects.length === 0 ? (
        <div className="glass rounded-2xl p-12 text-center">
          <FolderKanban className="mx-auto h-12 w-12 text-muted" />
          <p className="mt-4 text-muted">No projects yet. Create your first one!</p>
          <Link to="/projects/new" className="btn-primary mt-6 inline-flex">
            Create project
          </Link>
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {projects.map((p) => (
            <Link
              key={p.id}
              to={`/projects/${p.id}`}
              className="glass group rounded-2xl p-5 transition hover:border-brand-500/50 hover:shadow-lg hover:shadow-brand-600/5"
            >
              <div className="flex items-start justify-between">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand-600/20 text-brand-300">
                  <FolderKanban className="h-5 w-5" />
                </div>
                <span
                  className={`flex items-center gap-1 rounded-lg px-2 py-0.5 text-xs font-medium ${
                    p.myRole === 'ADMIN'
                      ? 'bg-brand-600/20 text-brand-300'
                      : 'bg-surface-overlay text-muted'
                  }`}
                >
                  {p.myRole === 'ADMIN' ? <Shield className="h-3 w-3" /> : <Users className="h-3 w-3" />}
                  {p.myRole}
                </span>
              </div>
              <h3 className="mt-4 font-semibold group-hover:text-brand-300 transition">{p.name}</h3>
              {p.description && (
                <p className="mt-1 text-sm text-muted line-clamp-2">{p.description}</p>
              )}
              <p className="mt-4 text-xs text-muted">{p._count?.tasks ?? 0} tasks</p>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}

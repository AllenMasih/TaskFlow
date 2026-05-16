import {
  FolderKanban,
  LayoutDashboard,
  LogOut,
  Menu,
  Plus,
  X,
} from 'lucide-react';
import { useState } from 'react';
import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';

const nav = [
  { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/projects', label: 'Projects', icon: FolderKanban },
];

export default function Layout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const NavItems = () =>
    nav.map(({ to, label, icon: Icon }) => (
      <NavLink
        key={to}
        to={to}
        onClick={() => setMobileOpen(false)}
        className={({ isActive }) =>
          `flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition ${
            isActive
              ? 'bg-brand-600/20 text-brand-300'
              : 'text-muted hover:bg-surface-overlay hover:text-white'
          }`
        }
      >
        <Icon className="h-4 w-4" />
        {label}
      </NavLink>
    ));

  return (
    <div className="flex min-h-screen">
      <aside className="hidden w-64 flex-col border-r border-border glass lg:flex">
        <div className="flex h-16 items-center gap-2 border-b border-border px-5">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-brand-600">
            <FolderKanban className="h-5 w-5 text-white" />
          </div>
          <span className="text-lg font-bold tracking-tight">TaskFlow</span>
        </div>
        <nav className="flex flex-1 flex-col gap-1 p-4">
          <NavItems />
          <Link
            to="/projects/new"
            className="mt-4 flex items-center justify-center gap-2 rounded-xl border border-dashed border-brand-500/40 py-2.5 text-sm font-medium text-brand-300 transition hover:border-brand-500 hover:bg-brand-600/10"
          >
            <Plus className="h-4 w-4" />
            New Project
          </Link>
        </nav>
        <div className="border-t border-border p-4">
          <div className="mb-3 truncate text-sm font-medium">{user?.name}</div>
          <p className="truncate text-xs text-muted">{user?.email}</p>
          <button type="button" onClick={handleLogout} className="btn-ghost mt-3 w-full justify-start">
            <LogOut className="h-4 w-4" />
            Sign out
          </button>
        </div>
      </aside>

      <div className="flex flex-1 flex-col">
        <header className="flex h-16 items-center justify-between border-b border-border glass px-4 lg:px-8">
          <button type="button" className="btn-ghost lg:hidden" onClick={() => setMobileOpen(true)}>
            <Menu className="h-5 w-5" />
          </button>
          <div className="lg:hidden flex items-center gap-2">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-brand-600">
              <FolderKanban className="h-4 w-4" />
            </div>
            <span className="font-bold">TaskFlow</span>
          </div>
          <div className="hidden lg:block" />
          <div className="flex items-center gap-3">
            <span className="hidden text-sm text-muted sm:block">{user?.name}</span>
            <div className="flex h-9 w-9 items-center justify-center rounded-full bg-brand-600/30 text-sm font-semibold text-brand-200">
              {user?.name?.charAt(0)?.toUpperCase()}
            </div>
          </div>
        </header>

        <main className="flex-1 overflow-auto p-4 lg:p-8">
          <Outlet />
        </main>
      </div>

      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div className="absolute inset-0 bg-black/60" onClick={() => setMobileOpen(false)} />
          <aside className="absolute left-0 top-0 flex h-full w-72 flex-col glass">
            <div className="flex h-16 items-center justify-between border-b border-border px-4">
              <span className="font-bold">TaskFlow</span>
              <button type="button" className="btn-ghost" onClick={() => setMobileOpen(false)}>
                <X className="h-5 w-5" />
              </button>
            </div>
            <nav className="flex flex-1 flex-col gap-1 p-4">
              <NavItems />
            </nav>
            <div className="border-t border-border p-4">
              <button type="button" onClick={handleLogout} className="btn-secondary w-full">
                Sign out
              </button>
            </div>
          </aside>
        </div>
      )}
    </div>
  );
}

import { LayoutDashboard, ListChecks, Users, FolderKanban, UserRound, X } from 'lucide-react';
import { NavLink } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';

const links = [
  { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/projects', label: 'Projects', icon: FolderKanban },
  { to: '/tasks', label: 'Tasks', icon: ListChecks },
  { to: '/team', label: 'Team', icon: Users, admin: true },
  { to: '/profile', label: 'Profile', icon: UserRound }
];

const Sidebar = ({ open, onClose }) => {
  const { isAdmin } = useAuth();
  const visibleLinks = links.filter((link) => !link.admin || isAdmin);

  return (
    <>
      <div className={`fixed inset-0 z-30 bg-slate-900/40 lg:hidden ${open ? 'block' : 'hidden'}`} onClick={onClose} />
      <aside className={`fixed inset-y-0 left-0 z-40 flex w-72 flex-col border-r border-white/70 bg-white/85 p-5 shadow-soft backdrop-blur-xl transition lg:translate-x-0 ${open ? 'translate-x-0' : '-translate-x-full'}`}>
        <div className="mb-8 flex items-center justify-between">
          <div>
            <p className="text-xl font-bold text-slate-950">TeamFlow</p>
            <p className="text-xs font-medium text-slate-500">Task operations hub</p>
          </div>
          <button className="rounded-lg p-2 hover:bg-slate-100 lg:hidden" onClick={onClose} aria-label="Close sidebar">
            <X size={20} />
          </button>
        </div>
        <nav className="space-y-2">
          {visibleLinks.map(({ to, label, icon: Icon }) => (
            <NavLink
              key={to}
              to={to}
              onClick={onClose}
              className={({ isActive }) =>
                `flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-semibold transition ${isActive ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-200' : 'text-slate-600 hover:bg-slate-100 hover:text-slate-950'}`
              }
            >
              <Icon size={18} />
              {label}
            </NavLink>
          ))}
        </nav>
        <div className="mt-auto rounded-lg border border-indigo-100 bg-indigo-50 p-4 text-sm text-indigo-900">
          <p className="font-semibold">Workspace health</p>
          <p className="mt-1 text-indigo-700">Projects, assignments, and deadlines stay connected in one dashboard.</p>
        </div>
      </aside>
    </>
  );
};

export default Sidebar;

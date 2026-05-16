import { LogOut, Menu, Search } from 'lucide-react';
import { useAuth } from '../context/AuthContext.jsx';

const Navbar = ({ onMenu }) => {
  const { user, logout } = useAuth();

  return (
    <header className="sticky top-0 z-20 border-b border-white/70 bg-white/75 backdrop-blur-xl">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-4 sm:px-6 lg:px-8">
        <button className="rounded-lg p-2 hover:bg-slate-100 lg:hidden" onClick={onMenu} aria-label="Open sidebar">
          <Menu size={22} />
        </button>
        <div className="hidden min-w-0 flex-1 items-center gap-2 rounded-lg border border-slate-200 bg-white px-3 py-2 text-slate-400 md:flex">
          <Search size={17} />
          <span className="text-sm">Search inside each workspace view</span>
        </div>
        <div className="ml-auto flex items-center gap-3">
          <div className="text-right">
            <p className="text-sm font-semibold text-slate-900">{user?.name}</p>
            <p className="text-xs text-slate-500">{user?.role}</p>
          </div>
          <div className="grid h-10 w-10 place-items-center rounded-lg bg-gradient-to-br from-indigo-600 to-cyan-500 text-sm font-bold text-white">
            {user?.name?.charAt(0)}
          </div>
          <button className="rounded-lg p-2 text-slate-500 transition hover:bg-rose-50 hover:text-rose-600" onClick={logout} aria-label="Logout">
            <LogOut size={20} />
          </button>
        </div>
      </div>
    </header>
  );
};

export default Navbar;

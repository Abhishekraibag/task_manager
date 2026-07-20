import { NavLink } from 'react-router-dom';
import { FiGrid, FiCheckSquare, FiUser, FiUsers, FiBarChart2, FiLogOut, FiX } from 'react-icons/fi';
import { useAuth } from '../context/AuthContext';
import { motion } from 'framer-motion';

const navItems = [
  { to: '/dashboard', label: 'Dashboard', icon: FiGrid },
  { to: '/tasks', label: 'Tasks', icon: FiCheckSquare },
  { to: '/profile', label: 'Profile', icon: FiUser },
];

const adminItems = [
  { to: '/admin/users', label: 'Users', icon: FiUsers },
  { to: '/admin/analytics', label: 'Analytics', icon: FiBarChart2 },
];

const Sidebar = ({ open, onClose }) => {
  const { user, isAdmin, logout } = useAuth();

  const linkClass = ({ isActive }) =>
    `flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors ${
      isActive
        ? 'bg-primary-50 dark:bg-primary-900/40 text-primary-700 dark:text-primary-300'
        : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
    }`;

  const content = (
    <div className="flex h-full flex-col">
      <div className="flex items-center justify-between px-4 py-4 lg:hidden">
        <span className="font-bold text-slate-800 dark:text-white">Menu</span>
        <button onClick={onClose} className="p-2 text-slate-500">
          <FiX className="h-5 w-5" />
        </button>
      </div>

      <nav className="flex-1 space-y-1 px-3 py-2">
        {navItems.map((item) => (
          <NavLink key={item.to} to={item.to} className={linkClass} onClick={onClose}>
            <item.icon className="h-5 w-5" />
            {item.label}
          </NavLink>
        ))}

        {isAdmin && (
          <>
            <p className="px-3 pt-5 pb-2 text-xs font-semibold uppercase tracking-wider text-slate-400">
              Admin
            </p>
            {adminItems.map((item) => (
              <NavLink key={item.to} to={item.to} className={linkClass} onClick={onClose}>
                <item.icon className="h-5 w-5" />
                {item.label}
              </NavLink>
            ))}
          </>
        )}
      </nav>

      <div className="border-t border-slate-100 dark:border-slate-800 p-3">
        <div className="mb-2 px-3 text-xs text-slate-400 truncate">{user?.email}</div>
        <button
          onClick={logout}
          className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors"
        >
          <FiLogOut className="h-5 w-5" />
          Logout
        </button>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop sidebar */}
      <aside className="hidden lg:block w-64 shrink-0 border-r border-slate-200/60 dark:border-slate-700/60 bg-white/50 dark:bg-slate-900/50">
        {content}
      </aside>

      {/* Mobile sidebar */}
      {open && (
        <div className="fixed inset-0 z-40 lg:hidden">
          <div className="absolute inset-0 bg-black/40" onClick={onClose} />
          <motion.div
            initial={{ x: -280 }}
            animate={{ x: 0 }}
            exit={{ x: -280 }}
            transition={{ type: 'tween', duration: 0.2 }}
            className="absolute left-0 top-0 h-full w-72 bg-white dark:bg-slate-900 shadow-xl"
          >
            {content}
          </motion.div>
        </div>
      )}
    </>
  );
};

export default Sidebar;

import { NavLink, useLocation } from 'react-router-dom';
import {
  LayoutDashboard,
  ArrowLeftRight,
  BarChart3,
  Wallet,
  PiggyBank,
  RefreshCw,
  Target,
  Settings,
  LogOut,
  X,
  TrendingUp,
  Sparkles,
  ChevronRight,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

const navItems = [
  { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/transactions', label: 'Transactions', icon: ArrowLeftRight },
  { to: '/analytics', label: 'Analytics', icon: BarChart3 },
  { to: '/accounts', label: 'Accounts', icon: Wallet },
  { to: '/budgets', label: 'Budgets', icon: PiggyBank },
  { to: '/recurring', label: 'Recurring', icon: RefreshCw },
  { to: '/goals', label: 'Savings Goals', icon: Target },
  { to: '/settings', label: 'Settings', icon: Settings },
];

export default function Sidebar({ open, onClose }) {
  const location = useLocation();
  const { logout, user } = useAuth();

  return (
    <>
      {/* Mobile sidebar */}
      <aside
        className={`
          fixed inset-y-0 left-0 z-50 w-72 bg-cream-50 dark:bg-navy-850
          border-r border-cream-200 dark:border-navy-750
          transform transition-transform duration-300 ease-in-out shadow-2xl lg:hidden
          ${open ? 'translate-x-0' : '-translate-x-full'}
        `}
      >
        <SidebarContent
          location={location}
          onLogout={logout}
          onClose={onClose}
          user={user}
          isMobile
        />
      </aside>

      {/* Desktop sidebar */}
      <aside
        className="
          hidden lg:fixed lg:inset-y-0 lg:left-0 lg:z-30 lg:flex lg:w-72
          lg:flex-col bg-cream-50 dark:bg-navy-850
          border-r border-cream-200 dark:border-navy-750 transition-colors duration-300
        "
      >
        <SidebarContent location={location} onLogout={logout} user={user} />
      </aside>
    </>
  );
}

function SidebarContent({ location, onLogout, onClose, user, isMobile }) {
  const initials = user?.name
    ? user.name
        .split(' ')
        .map((n) => n[0])
        .join('')
        .toUpperCase()
        .slice(0, 2)
    : 'EF';

  return (
    <div className="flex flex-col h-full select-none">
      {/* Brand Header */}
      <div className="flex items-center justify-between h-20 px-6 border-b border-cream-200 dark:border-navy-750">
        <NavLink to="/dashboard" className="flex items-center gap-3 group">
          <div className="relative flex items-center justify-center w-11 h-11 rounded-2xl bg-gradient-to-tr from-brand-600 via-brand-500 to-brand-400 text-white shadow-pill-orange group-hover:scale-105 transition-transform duration-300">
            <TrendingUp className="w-6 h-6 stroke-[2.5]" />
            <span className="absolute -top-1 -right-1 w-3 h-3 bg-white dark:bg-navy-900 rounded-full flex items-center justify-center">
              <span className="w-1.5 h-1.5 rounded-full bg-brand-500" />
            </span>
          </div>
          <div>
            <div className="text-xl font-extrabold font-display tracking-tight text-slate-900 dark:text-cream-50">
              Expense<span className="text-brand-500">Flow</span>
            </div>
            <div className="text-[10px] tracking-widest font-semibold uppercase text-brand-600 dark:text-brand-400">
              Fintech Platform
            </div>
          </div>
        </NavLink>

        {isMobile && (
          <button
            onClick={onClose}
            className="p-2 rounded-full text-slate-400 hover:text-slate-700 dark:hover:text-cream-100 hover:bg-cream-200 dark:hover:bg-navy-750 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        )}
      </div>

      {/* Navigation Links */}
      <nav className="flex-1 px-4 py-6 space-y-1.5 overflow-y-auto">
        <div className="px-3 mb-2 text-[10px] font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500">
          Navigation
        </div>

        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive =
            location.pathname === item.to ||
            (item.to === '/dashboard' && location.pathname === '/') ||
            (item.to !== '/dashboard' && location.pathname.startsWith(item.to + '/'));

          return (
            <NavLink
              key={item.to}
              to={item.to}
              onClick={isMobile ? onClose : undefined}
              className={`
                group flex items-center justify-between px-3.5 py-2.5 rounded-xl font-medium text-sm
                transition-all duration-200 relative overflow-hidden
                ${
                  isActive
                    ? 'bg-gradient-to-r from-brand-500 to-brand-600 text-white shadow-pill-orange font-semibold'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-cream-50 hover:bg-cream-200/70 dark:hover:bg-navy-750/70 hover:translate-x-1'
                }
              `}
            >
              <div className="flex items-center gap-3 relative z-10">
                <Icon
                  className={`w-5 h-5 transition-transform duration-200 group-hover:scale-110 group-hover:-rotate-3 ${
                    isActive ? 'text-white' : 'text-slate-400 group-hover:text-brand-500'
                  }`}
                />
                <span className="font-display tracking-tight">{item.label}</span>
              </div>

              {isActive ? (
                <span className="relative flex h-2 w-2 z-10">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-white opacity-75" />
                  <span className="relative inline-flex rounded-full h-2 w-2 bg-white" />
                </span>
              ) : (
                <ChevronRight className="w-4 h-4 opacity-0 group-hover:opacity-70 group-hover:translate-x-0.5 transition-all" />
              )}
            </NavLink>
          );
        })}
      </nav>

      {/* Bottom User Card & Logout */}
      <div className="p-4 border-t border-cream-200 dark:border-navy-750">
        <div className="p-3.5 rounded-2xl bg-white dark:bg-navy-800 border border-cream-200 dark:border-navy-700/60 shadow-sm flex items-center justify-between">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-10 h-10 rounded-full bg-gradient-to-tr from-brand-500 to-brand-peach text-white flex items-center justify-center font-bold text-sm shadow-inner shrink-0">
              {initials}
            </div>
            <div className="min-w-0">
              <div className="text-xs font-bold font-display text-slate-900 dark:text-cream-50 truncate">
                {user?.name || 'Authorized User'}
              </div>
              <div className="text-[11px] text-slate-400 truncate flex items-center gap-1.5">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                Active Session
              </div>
            </div>
          </div>

          <button
            onClick={onLogout}
            title="Sign out"
            className="p-2 rounded-xl text-slate-400 hover:text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950/30 transition-colors"
          >
            <LogOut className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
}

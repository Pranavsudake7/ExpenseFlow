import { useLocation } from 'react-router-dom';
import { Menu, Sun, Moon, Bell, Sparkles } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useTheme } from '../../context/ThemeContext';

const routeTitles = {
  '/dashboard': { title: 'Financial Command Center', subtitle: 'Overview & telemetry' },
  '/transactions': { title: 'Ledger & Transactions', subtitle: 'Real-time record stream' },
  '/analytics': { title: 'Deep Analytics & Insights', subtitle: 'Spending trends & performance' },
  '/accounts': { title: 'Account Architecture', subtitle: 'Multi-account asset breakdown' },
  '/budgets': { title: 'Dynamic Budgets', subtitle: 'Thresholds & limits' },
  '/recurring': { title: 'Recurring Obligations', subtitle: 'Automated subscriptions' },
  '/goals': { title: 'Target Savings Goals', subtitle: 'Milestone tracking' },
  '/settings': { title: 'Preferences & System', subtitle: 'Configuration & security' },
};

function getPageMeta(pathname) {
  if (routeTitles[pathname]) return routeTitles[pathname];
  const match = Object.keys(routeTitles).find((route) =>
    pathname.startsWith(route + '/')
  );
  return match ? routeTitles[match] : { title: 'ExpenseFlow', subtitle: 'Intelligent Finance' };
}

export default function Header({ onMenuClick, onOpenAI }) {
  const location = useLocation();
  const { user } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const pageMeta = getPageMeta(location.pathname);

  const initials = user?.name
    ? user.name
        .split(' ')
        .map((n) => n[0])
        .join('')
        .toUpperCase()
        .slice(0, 2)
    : 'EF';

  return (
    <header className="sticky top-0 z-20 bg-cream-100/80 dark:bg-navy-900/80 backdrop-blur-xl border-b border-cream-200/80 dark:border-navy-750 transition-colors duration-300">
      <div className="flex items-center justify-between gap-2 h-16 sm:h-20 px-4 md:px-8 max-w-7xl mx-auto">
        {/* Left: Mobile menu toggle + Title */}
        <div className="flex items-center gap-2.5 sm:gap-3 min-w-0 flex-1">
          <button
            onClick={onMenuClick}
            className="lg:hidden p-2 sm:p-2.5 rounded-xl bg-white dark:bg-navy-800 border border-cream-200 dark:border-navy-700 text-slate-700 dark:text-cream-100 shadow-sm transition-colors shrink-0"
            aria-label="Open sidebar"
          >
            <Menu className="w-5 h-5" />
          </button>

          <div className="min-w-0 flex-1">
            <h1 className="text-base sm:text-lg md:text-xl font-extrabold font-display text-slate-900 dark:text-cream-50 tracking-tight truncate">
              {pageMeta.title}
            </h1>
            <p className="hidden sm:block text-xs text-slate-400 dark:text-slate-500 font-medium truncate">
              {pageMeta.subtitle}
            </p>
          </div>
        </div>

        {/* Right: AI Copilot Pill + Currency Indicator + Theme toggle + User Profile Pill */}
        <div className="flex items-center gap-1.5 sm:gap-3 shrink-0">
          {/* FlowAI Copilot Pill Button */}
          <button
            type="button"
            onClick={onOpenAI}
            className="flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-full bg-gradient-to-r from-brand-500/15 via-amber-500/10 to-brand-500/15 hover:from-brand-500/25 hover:to-amber-500/25 border border-brand-500/30 text-brand-600 dark:text-brand-400 text-[11px] sm:text-xs font-bold transition-all active:scale-95 shadow-sm group whitespace-nowrap"
            title="Open FlowAI Voice & Financial Copilot"
          >
            <Sparkles className="w-3.5 h-3.5 text-brand-500 group-hover:rotate-12 transition-transform shrink-0" />
            <span className="hidden sm:inline">FlowAI</span>
            <span>Copilot</span>
          </button>

          {/* Currency Pill */}
          <div className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-cream-50 dark:bg-navy-800 border border-cream-200 dark:border-navy-700 text-xs font-semibold text-slate-700 dark:text-cream-100 shadow-sm">
            <span className="w-2 h-2 rounded-full bg-emerald-500" />
            <span>₹ INR Native</span>
          </div>

          {/* Theme Toggle Pill Button */}
          <button
            onClick={toggleTheme}
            className="p-2.5 rounded-full bg-cream-50 dark:bg-navy-800 border border-cream-200 dark:border-navy-700 text-slate-600 dark:text-cream-100 hover:text-brand-500 dark:hover:text-brand-400 shadow-sm transition-all duration-200 active:scale-95"
            aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
            title={theme === 'dark' ? 'Switch to warm light theme' : 'Switch to deep navy theme'}
          >
            {theme === 'dark' ? (
              <Sun className="w-4 h-4 text-brand-400" />
            ) : (
              <Moon className="w-4 h-4 text-slate-700" />
            )}
          </button>

          {/* User Profile Pill */}
          <div className="flex items-center gap-2.5 pl-2 sm:pl-3 border-l border-cream-300 dark:border-navy-750">
            <div className="w-9 h-9 rounded-full bg-gradient-to-tr from-brand-500 to-brand-peach text-white flex items-center justify-center font-bold text-xs shadow-pill-orange">
              {initials}
            </div>
            <div className="hidden md:block">
              <span className="block text-xs font-bold font-display text-slate-900 dark:text-cream-50 max-w-[130px] truncate leading-tight">
                {user?.name || 'User'}
              </span>
              <span className="block text-[10px] text-brand-600 dark:text-brand-400 font-semibold leading-tight">
                PRO FINTECH
              </span>
            </div>
          </div>
        </div>
      </div>
    </header>
  );
}

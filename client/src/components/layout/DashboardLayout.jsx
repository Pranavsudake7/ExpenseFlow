import { useState } from 'react';
import { Outlet, NavLink, useLocation } from 'react-router-dom';
import { motion } from 'framer-motion';
import Sidebar from './Sidebar';
import Header from './Header';
import AICopilotDrawer from '../ai/AICopilotDrawer';
import {
  Sparkles,
  Mic,
  LayoutDashboard,
  ArrowLeftRight,
  BarChart3,
  PiggyBank,
  Wallet,
} from 'lucide-react';

const MOBILE_NAV_ITEMS = [
  { to: '/', label: 'Home', icon: LayoutDashboard, end: true },
  { to: '/transactions', label: 'Ledger', icon: ArrowLeftRight },
  { to: '/analytics', label: 'Analytics', icon: BarChart3 },
  { to: '/budgets', label: 'Budgets', icon: PiggyBank },
  { to: '/accounts', label: 'Accounts', icon: Wallet },
];

export default function DashboardLayout() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [isAIOpen, setIsAIOpen] = useState(false);
  const location = useLocation();

  return (
    <div className="min-h-screen bg-cream-100 dark:bg-navy-900 text-slate-900 dark:text-cream-50 transition-colors duration-300 overflow-x-hidden">
      {/* Mobile sidebar overlay */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-40 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        >
          <div className="fixed inset-0 bg-navy-950/60 backdrop-blur-sm transition-opacity" />
        </div>
      )}

      {/* Sidebar */}
      <Sidebar open={sidebarOpen} onClose={() => setSidebarOpen(false)} />

      {/* Main content */}
      <div className="lg:pl-72 min-h-screen flex flex-col min-w-0">
        <Header
          onMenuClick={() => setSidebarOpen(true)}
          onOpenAI={() => setIsAIOpen(true)}
        />
        <main className="flex-1 p-4 pb-32 md:p-6 md:pb-32 lg:p-8 lg:pb-8 max-w-7xl mx-auto w-full min-w-0">
          <motion.div
            key={location.pathname}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
          >
            <Outlet />
          </motion.div>
        </main>
      </div>

      {/* Floating AI Copilot Launcher Pill */}
      <motion.button
        type="button"
        onClick={() => setIsAIOpen(true)}
        whileHover={{ scale: 1.05, y: -2 }}
        whileTap={{ scale: 0.95 }}
        className="fixed bottom-20 right-3.5 lg:bottom-5 lg:right-5 z-40 flex items-center gap-2 px-3.5 py-2 lg:px-4 lg:py-2.5 rounded-full bg-gradient-to-r from-[#FF7417] via-[#F4511E] to-amber-500 text-white font-display font-bold text-xs shadow-pill-orange hover:shadow-glow-orange-lg transition-shadow duration-300 group"
        title="Open FlowAI Voice & Financial Assistant"
        aria-label="Open FlowAI Financial Assistant"
      >
        <span className="relative flex h-2.5 w-2.5">
          <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-amber-300 opacity-75" />
          <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-white" />
        </span>
        <Sparkles className="w-3.5 h-3.5 text-amber-200 group-hover:rotate-12 transition-transform" />
        <span>Ask FlowAI</span>
        <Mic className="w-3.5 h-3.5 text-white/90" />
      </motion.button>

      {/* Mobile Native-Style Bottom Quick Navigation Bar */}
      <nav
        aria-label="Mobile quick navigation"
        className="lg:hidden fixed bottom-0 left-0 right-0 z-30 bg-white/90 dark:bg-navy-900/95 backdrop-blur-xl border-t border-cream-200/90 dark:border-navy-750 px-2 py-1.5 shadow-[0_-8px_30px_rgba(0,0,0,0.06)]"
      >
        <div className="grid grid-cols-5 gap-1 max-w-md mx-auto">
          {MOBILE_NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                className={({ isActive }) =>
                  `flex flex-col items-center justify-center py-1.5 rounded-xl text-[10px] font-bold transition-all ${
                    isActive
                      ? 'text-brand-600 dark:text-brand-400 bg-brand-500/10'
                      : 'text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-cream-100'
                  }`
                }
              >
                <Icon className="w-4 h-4 mb-0.5 stroke-[2.2]" />
                <span className="truncate">{item.label}</span>
              </NavLink>
            );
          })}
        </div>
      </nav>

      {/* Slide-over AI Copilot Drawer */}
      <AICopilotDrawer isOpen={isAIOpen} onClose={() => setIsAIOpen(false)} />
    </div>
  );
}

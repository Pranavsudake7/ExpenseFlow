import { motion } from 'framer-motion';
import { TrendingUp, TrendingDown } from 'lucide-react';
import AnimatedCounter from './AnimatedCounter';

const colorThemes = {
  primary: {
    iconGradient: 'from-[#FF7417] to-[#F4511E] text-white shadow-pill-orange',
    borderAccent: 'border-brand-200/80 dark:border-navy-700/70',
    glow: 'bg-[#FF7417]/10',
  },
  income: {
    iconGradient: 'from-[#16A36A] to-emerald-600 text-white shadow-sm',
    borderAccent: 'border-emerald-200/70 dark:border-emerald-900/40',
    glow: 'bg-[#16A36A]/10',
  },
  expense: {
    iconGradient: 'from-[#E94B4B] to-rose-600 text-white shadow-sm',
    borderAccent: 'border-rose-200/70 dark:border-rose-900/40',
    glow: 'bg-[#E94B4B]/10',
  },
  purple: {
    iconGradient: 'from-[#8067D8] to-indigo-600 text-white shadow-sm',
    borderAccent: 'border-purple-200/70 dark:border-purple-900/40',
    glow: 'bg-[#8067D8]/10',
  },
  blue: {
    iconGradient: 'from-[#4389E8] to-blue-600 text-white shadow-sm',
    borderAccent: 'border-blue-200/70 dark:border-blue-900/40',
    glow: 'bg-[#4389E8]/10',
  },
  warning: {
    iconGradient: 'from-amber-500 to-[#FF7417] text-white shadow-sm',
    borderAccent: 'border-amber-200/70 dark:border-amber-900/40',
    glow: 'bg-amber-500/10',
  },
};

export default function StatsCard({
  title,
  value,
  numericValue = null,
  icon: Icon,
  trend,
  trendValue,
  color = 'primary',
  subtitle,
  featured = false,
  badge = null,
}) {
  const theme = colorThemes[color] || colorThemes.primary;
  const isPositive = trend === 'up';

  return (
    <motion.div
      whileHover={{ y: -4, transition: { duration: 0.2 } }}
      className={`rounded-3xl p-5 sm:p-6 relative overflow-hidden group transition-shadow duration-300 border ${
        featured
          ? 'bg-gradient-to-br from-[#17233B] via-[#131D33] to-[#0F172A] text-white border-[#273A63] shadow-3d-dark'
          : `bg-white dark:bg-navy-850 ${theme.borderAccent} shadow-3d-subtle hover:shadow-3d-elevated`
      }`}
    >
      {/* Holographic Sheen on Hover */}
      <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 dark:via-white/5 to-transparent -translate-x-full group-hover:translate-x-full transition-transform duration-1000 pointer-events-none" />
      {/* Ambient background glow */}
      <div
        className={`absolute -right-8 -top-8 w-32 h-32 rounded-full blur-2xl transition-all duration-300 pointer-events-none ${
          featured ? 'bg-[#FF7417]/20 group-hover:bg-[#FF7417]/30' : theme.glow
        }`}
      />

      <div className="flex items-start justify-between mb-4 relative z-10">
        <div
          className={`w-11 h-11 sm:w-12 sm:h-12 rounded-2xl bg-gradient-to-tr ${theme.iconGradient} flex items-center justify-center transition-transform duration-300 group-hover:scale-110 group-hover:-rotate-3`}
        >
          {Icon && <Icon className="w-5 h-5 sm:w-6 sm:h-6 stroke-[2.2]" />}
        </div>

        {badge ? (
          <span
            className={`inline-flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-full border ${
              featured
                ? 'bg-[#FF7417]/20 text-[#FFA766] border-[#FF7417]/35'
                : 'bg-cream-200/70 dark:bg-navy-800 text-slate-600 dark:text-slate-300 border-cream-300 dark:border-navy-700'
            }`}
          >
            {badge}
          </span>
        ) : trend && trendValue ? (
          <div
            className={`inline-flex items-center gap-1 text-xs font-bold px-2.5 py-1 rounded-full ${
              isPositive
                ? 'bg-[#16A36A]/10 text-[#16A36A] border border-[#16A36A]/25'
                : 'bg-[#E94B4B]/10 text-[#E94B4B] border border-[#E94B4B]/25'
            }`}
          >
            {isPositive ? (
              <TrendingUp className="w-3.5 h-3.5" />
            ) : (
              <TrendingDown className="w-3.5 h-3.5" />
            )}
            <span>{trendValue}</span>
          </div>
        ) : null}
      </div>

      <div className="relative z-10">
        <p
          className={`text-xs font-semibold uppercase tracking-wider mb-1 ${
            featured ? 'text-slate-300' : 'text-slate-500 dark:text-slate-400'
          }`}
        >
          {title}
        </p>
        <p
          className={`text-2xl sm:text-3xl font-extrabold font-display tracking-tight truncate ${
            featured ? 'text-white' : 'text-[#17233B] dark:text-cream-50'
          }`}
        >
          {numericValue !== null ? <AnimatedCounter value={numericValue} /> : value}
        </p>
        {subtitle && (
          <p
            className={`mt-1 text-xs ${
              featured ? 'text-slate-400' : 'text-slate-400 dark:text-slate-500'
            }`}
          >
            {subtitle}
          </p>
        )}
      </div>
    </motion.div>
  );
}

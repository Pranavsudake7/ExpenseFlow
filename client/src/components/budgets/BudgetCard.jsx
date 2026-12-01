import React, { useState } from 'react';
import {
  Pencil,
  Trash2,
  AlertTriangle,
  CheckCircle2,
  XCircle,
  Sparkles,
  Utensils,
  HeartPulse,
  Zap,
  Home,
  ShoppingBag,
  Car,
  Film,
  GraduationCap,
  Shield,
  Tag,
  TrendingUp,
} from 'lucide-react';
import { formatCurrency } from '../../utils/helpers';

const CATEGORY_META = {
  food: { icon: Utensils, gradient: 'from-amber-500 to-orange-500', glow: 'shadow-amber-500/20' },
  health: { icon: HeartPulse, gradient: 'from-rose-500 to-pink-500', glow: 'shadow-rose-500/20' },
  bills: { icon: Zap, gradient: 'from-blue-500 to-cyan-500', glow: 'shadow-blue-500/20' },
  utilities: { icon: Zap, gradient: 'from-cyan-500 to-blue-500', glow: 'shadow-cyan-500/20' },
  housing: { icon: Home, gradient: 'from-indigo-500 to-violet-500', glow: 'shadow-indigo-500/20' },
  shopping: { icon: ShoppingBag, gradient: 'from-purple-500 to-fuchsia-500', glow: 'shadow-purple-500/20' },
  transportation: { icon: Car, gradient: 'from-emerald-500 to-teal-500', glow: 'shadow-emerald-500/20' },
  travel: { icon: Car, gradient: 'from-emerald-500 to-teal-500', glow: 'shadow-emerald-500/20' },
  entertainment: { icon: Film, gradient: 'from-pink-500 to-rose-500', glow: 'shadow-pink-500/20' },
  education: { icon: GraduationCap, gradient: 'from-blue-600 to-indigo-600', glow: 'shadow-blue-600/20' },
  overall: { icon: Shield, gradient: 'from-brand-500 to-brand-600', glow: 'shadow-brand-500/25' },
};

const WARNING_CONFIG = {
  safe: {
    barGradient: 'from-emerald-400 to-teal-500',
    barGlow: 'shadow-emerald-500/30',
    badge: 'bg-emerald-500/10 border-emerald-500/30 text-emerald-600 dark:text-emerald-400',
    beacon: 'bg-emerald-400',
    icon: CheckCircle2,
    label: 'On Track',
  },
  warning: {
    barGradient: 'from-amber-400 to-amber-500',
    barGlow: 'shadow-amber-500/30',
    badge: 'bg-amber-500/10 border-amber-500/30 text-amber-600 dark:text-amber-400',
    beacon: 'bg-amber-400',
    icon: AlertTriangle,
    label: 'Approaching Limit',
  },
  danger: {
    barGradient: 'from-orange-500 to-brand-500',
    barGlow: 'shadow-brand-500/40',
    badge: 'bg-brand-500/10 border-brand-500/30 text-brand-500',
    beacon: 'bg-brand-500',
    icon: AlertTriangle,
    label: 'Critical Threshold',
  },
  exceeded: {
    barGradient: 'from-rose-500 to-red-600',
    barGlow: 'shadow-rose-500/40',
    badge: 'bg-rose-500/10 border-rose-500/30 text-rose-500',
    beacon: 'bg-rose-500',
    icon: XCircle,
    label: 'Limit Exceeded',
  },
};

const getCategoryMeta = (category) => {
  const key = (category || '').toLowerCase();
  return CATEGORY_META[key] || { icon: Tag, gradient: 'from-slate-500 to-slate-700', glow: 'shadow-slate-500/20' };
};

const getWarningConfig = (level) => {
  return WARNING_CONFIG[level] || WARNING_CONFIG.safe;
};

const MONTHS = ['', 'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

export default function BudgetCard({ budget, onEdit, onDelete }) {
  const {
    category,
    amount,
    spent = 0,
    remaining = 0,
    percentage = 0,
    warningLevel = 'safe',
    month,
    year,
  } = budget;

  const [tilt, setTilt] = useState({ x: 0, y: 0 });
  const meta = getCategoryMeta(category);
  const config = getWarningConfig(warningLevel);
  const CategoryIcon = meta.icon;
  const WarningIcon = config.icon;
  const clampedPercent = Math.min(percentage, 100);

  const handleMouseMove = (e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    const centerX = rect.width / 2;
    const centerY = rect.height / 2;
    const rotateX = ((y - centerY) / centerY) * -5;
    const rotateY = ((x - centerX) / centerX) * 6;
    setTilt({ x: rotateX, y: rotateY });
  };

  const handleMouseLeave = () => {
    setTilt({ x: 0, y: 0 });
  };

  const isMaster = category === 'overall';

  return (
    <div
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      style={{
        transform: `perspective(1000px) rotateX(${tilt.x}deg) rotateY(${tilt.y}deg)`,
        transition: 'transform 0.15s ease-out, box-shadow 0.25s ease',
      }}
      className={`relative rounded-3xl p-6 transition-all duration-300 group overflow-hidden border ${
        isMaster
          ? 'bg-gradient-to-br from-cream-50 via-white to-orange-50/40 dark:from-navy-850 dark:via-navy-900 dark:to-navy-800 border-brand-500/30 shadow-3d hover:shadow-glow-orange-lg'
          : 'bg-white/90 dark:bg-navy-850/90 border-cream-200/90 dark:border-navy-700/80 shadow-3d hover:shadow-3d-hover'
      }`}
    >
      {/* Top Ambient Glow Orb */}
      <div
        className={`absolute -top-12 -right-12 w-32 h-32 rounded-full blur-2xl opacity-15 pointer-events-none bg-gradient-to-br ${meta.gradient}`}
      />

      {/* Header Bar */}
      <div className="flex items-start justify-between mb-5 relative z-10">
        <div className="flex items-center gap-3">
          {/* Animated 3D Category Icon Orb */}
          <div
            className={`w-12 h-12 rounded-2xl bg-gradient-to-tr ${meta.gradient} text-white shadow-md flex items-center justify-center transform group-hover:scale-105 group-hover:rotate-3 transition-transform duration-300`}
          >
            <CategoryIcon className="w-6 h-6" />
          </div>

          <div>
            <div className="flex items-center gap-2">
              <h3 className="text-base font-extrabold font-display text-slate-900 dark:text-cream-50 capitalize tracking-tight">
                {isMaster ? 'Master Monthly Budget' : category?.replace(/_/g, ' ')}
              </h3>
              {isMaster && (
                <span className="glass-pill border-brand-500/30 text-brand-600 dark:text-brand-400 text-[10px] font-bold">
                  Master Cap
                </span>
              )}
            </div>
            <p className="text-xs text-slate-400 dark:text-slate-400 mt-0.5 font-mono">
              {MONTHS[month]} {year}
            </p>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex items-center gap-1 opacity-90 sm:opacity-0 sm:group-hover:opacity-100 transition-opacity">
          <button
            onClick={() => onEdit(budget)}
            className="p-2 text-slate-400 hover:text-brand-500 hover:bg-brand-500/10 rounded-xl transition-colors"
            title="Edit Cap"
            aria-label="Edit budget"
          >
            <Pencil className="w-4 h-4" />
          </button>
          <button
            onClick={() => onDelete(budget._id)}
            className="p-2 text-slate-400 hover:text-rose-500 hover:bg-rose-500/10 rounded-xl transition-colors"
            title="Delete Budget"
            aria-label="Delete budget"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* 3D Glass Metrics Strip */}
      <div className="grid grid-cols-3 gap-2.5 p-3.5 rounded-2xl bg-cream-50/80 dark:bg-navy-900/80 border border-cream-200/80 dark:border-navy-750/70 mb-5 relative z-10 backdrop-blur-sm">
        <div className="space-y-0.5">
          <span className="text-[10px] uppercase font-bold tracking-wider text-slate-400 block">
            Cap Limit
          </span>
          <span className="text-xs sm:text-sm font-extrabold font-display text-slate-900 dark:text-cream-50 block truncate">
            {formatCurrency(amount)}
          </span>
        </div>

        <div className="space-y-0.5 border-l border-cream-200 dark:border-navy-700/60 pl-2.5">
          <span className="text-[10px] uppercase font-bold tracking-wider text-slate-400 block">
            Consumed
          </span>
          <span className="text-xs sm:text-sm font-extrabold font-display text-slate-900 dark:text-cream-50 block truncate">
            {formatCurrency(spent)}
          </span>
        </div>

        <div className="space-y-0.5 border-l border-cream-200 dark:border-navy-700/60 pl-2.5">
          <span className="text-[10px] uppercase font-bold tracking-wider text-slate-400 block">
            Remaining
          </span>
          <span
            className={`text-xs sm:text-sm font-extrabold font-display block truncate ${
              remaining >= 0 ? 'text-emerald-600 dark:text-emerald-400' : 'text-rose-500'
            }`}
          >
            {formatCurrency(Math.abs(remaining))}
          </span>
        </div>
      </div>

      {/* 3D Capsule Progress Bar with Animated Holographic Sheen */}
      <div className="space-y-2 relative z-10">
        <div className="flex items-center justify-between text-xs font-semibold">
          <span className="text-slate-600 dark:text-slate-300 font-display">
            <span className="font-extrabold text-slate-900 dark:text-cream-50">{percentage.toFixed(1)}%</span> utilized
          </span>
          {percentage > 100 ? (
            <span className="text-rose-500 font-extrabold text-[11px] animate-pulse">
              +{(percentage - 100).toFixed(1)}% Over Limit
            </span>
          ) : (
            <span className="text-slate-400 text-[11px] font-mono">
              {(100 - clampedPercent).toFixed(1)}% buffer left
            </span>
          )}
        </div>

        {/* 3D Glass Tube Bar */}
        <div className="w-full bg-cream-200/90 dark:bg-navy-950/80 rounded-full h-3.5 p-0.5 shadow-inner overflow-hidden relative border border-cream-300/40 dark:border-navy-750">
          <div
            className={`h-full rounded-full bg-gradient-to-r ${config.barGradient} transition-all duration-700 ease-out relative overflow-hidden shadow-sm`}
            style={{ width: `${clampedPercent}%` }}
          >
            {/* Holographic Shimmer Streak */}
            <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/30 to-transparent -translate-x-full group-hover:translate-x-full transition-transform duration-1000 ease-in-out pointer-events-none" />
          </div>
        </div>
      </div>

      {/* Dynamic Status Beacon Badge */}
      <div className="mt-4 pt-3 border-t border-cream-200/60 dark:border-navy-750/50 flex items-center justify-between relative z-10">
        <div
          className={`inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-bold border transition-colors ${config.badge}`}
        >
          {/* Pulsing Beacon Dot */}
          <span className="relative flex h-2 w-2">
            <span
              className={`animate-ping absolute inline-flex h-full w-full rounded-full opacity-75 ${config.beacon}`}
            />
            <span className={`relative inline-flex rounded-full h-2 w-2 ${config.beacon}`} />
          </span>
          <span>{config.label}</span>
        </div>

        <span className="text-[11px] text-slate-400 font-mono">
          {spent > amount ? `Over by ${formatCurrency(spent - amount)}` : `${formatCurrency(remaining)} safe`}
        </span>
      </div>
    </div>
  );
}

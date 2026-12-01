import { useState, useRef } from 'react';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from 'recharts';
import { formatCurrency, getCategoryIcon } from '../../utils/helpers';
import { CHART_COLORS } from '../../utils/constants';
import {
  Sparkles,
  PieChart as PieIcon,
  Layers,
  TrendingDown,
  ShieldCheck,
  Eye,
  Activity,
  ArrowUpRight,
} from 'lucide-react';

const CATEGORY_THEMES = {
  food: {
    color: '#FF6B35',
    gradient: 'from-orange-500 to-amber-400',
    glow: 'rgba(255, 107, 53, 0.45)',
    bgLight: 'bg-orange-500/10 text-orange-600 dark:text-orange-400',
  },
  health: {
    color: '#10B981',
    gradient: 'from-emerald-500 to-teal-400',
    glow: 'rgba(16, 185, 129, 0.45)',
    bgLight: 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400',
  },
  bills: {
    color: '#F43F5E',
    gradient: 'from-rose-500 to-pink-400',
    glow: 'rgba(244, 63, 94, 0.45)',
    bgLight: 'bg-rose-500/10 text-rose-600 dark:text-rose-400',
  },
  travel: {
    color: '#06B6D4',
    gradient: 'from-cyan-500 to-sky-400',
    glow: 'rgba(6, 182, 212, 0.45)',
    bgLight: 'bg-cyan-500/10 text-cyan-600 dark:text-cyan-400',
  },
  shopping: {
    color: '#EC4899',
    gradient: 'from-pink-500 to-rose-400',
    glow: 'rgba(236, 72, 153, 0.45)',
    bgLight: 'bg-pink-500/10 text-pink-600 dark:text-pink-400',
  },
  rent: {
    color: '#3B82F6',
    gradient: 'from-blue-500 to-indigo-400',
    glow: 'rgba(59, 130, 246, 0.45)',
    bgLight: 'bg-blue-500/10 text-blue-600 dark:text-blue-400',
  },
  entertainment: {
    color: '#8B5CF6',
    gradient: 'from-purple-500 to-violet-400',
    glow: 'rgba(139, 92, 246, 0.45)',
    bgLight: 'bg-purple-500/10 text-purple-600 dark:text-purple-400',
  },
  education: {
    color: '#14B8A6',
    gradient: 'from-teal-500 to-emerald-400',
    glow: 'rgba(20, 184, 166, 0.45)',
    bgLight: 'bg-teal-500/10 text-teal-600 dark:text-teal-400',
  },
  subscription: {
    color: '#FF4400',
    gradient: 'from-brand-600 to-amber-500',
    glow: 'rgba(255, 68, 0, 0.45)',
    bgLight: 'bg-brand-500/10 text-brand-600 dark:text-brand-400',
  },
  other: {
    color: '#64748B',
    gradient: 'from-slate-500 to-slate-400',
    glow: 'rgba(100, 116, 139, 0.45)',
    bgLight: 'bg-slate-500/10 text-slate-600 dark:text-slate-400',
  },
};

const getTheme = (category = '') => {
  const key = category?.toLowerCase();
  return CATEGORY_THEMES[key] || {
    color: '#FF7847',
    gradient: 'from-brand-500 to-amber-400',
    glow: 'rgba(255, 120, 71, 0.45)',
    bgLight: 'bg-brand-500/10 text-brand-600 dark:text-brand-400',
  };
};

export default function CategoryBreakdown3D({ categories = [] }) {
  const [activeHoverIndex, setActiveHoverIndex] = useState(null);
  const [viewMode, setViewMode] = useState('donut'); // 'donut' or 'matrix'
  const [cardTilt, setCardTilt] = useState({ x: 0, y: 0 });
  const containerRef = useRef(null);

  const handleMouseMove = (e) => {
    if (!containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    const centerX = rect.width / 2;
    const centerY = rect.height / 2;
    const rotateX = ((y - centerY) / centerY) * -4;
    const rotateY = ((x - centerX) / centerX) * 4;
    setCardTilt({ x: rotateX, y: rotateY });
  };

  const handleMouseLeave = () => {
    setCardTilt({ x: 0, y: 0 });
    setActiveHoverIndex(null);
  };

  if (!categories || categories.length === 0) {
    return (
      <div className="card-3d p-6 relative overflow-hidden">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h2 className="text-base font-bold font-display text-slate-900 dark:text-cream-50">
              Category Breakdown (Expenses)
            </h2>
            <p className="text-xs text-slate-400">Proportional category outflow</p>
          </div>
          <PieIcon className="w-5 h-5 text-brand-500" />
        </div>
        <div className="h-64 flex flex-col items-center justify-center text-center p-6">
          <div className="w-14 h-14 rounded-3xl bg-brand-500/10 text-brand-500 flex items-center justify-center mb-3">
            <PieIcon className="w-7 h-7" />
          </div>
          <p className="text-xs font-bold font-display text-slate-800 dark:text-cream-100">
            No category expense telemetry recorded
          </p>
          <p className="text-[11px] text-slate-400 mt-1 max-w-xs">
            Add transactions to view animated 3D channels, visual proportions, and outflow density.
          </p>
        </div>
      </div>
    );
  }

  const totalAmount = categories.reduce((sum, item) => sum + (item.amount || item.total || 0), 0);

  const enrichedData = categories.map((item, index) => {
    const rawCategory = item.category || 'Other';
    const amount = item.amount !== undefined ? item.amount : (item.total || 0);
    const percentage = item.percentage !== undefined
      ? Number(item.percentage)
      : (totalAmount > 0 ? (amount / totalAmount) * 100 : 0);
    const theme = getTheme(rawCategory);

    return {
      name: rawCategory,
      value: amount,
      count: item.count || 1,
      percentage,
      theme,
      color: theme.color,
    };
  });

  const topCategory = enrichedData[0];
  const activeItem = activeHoverIndex !== null ? enrichedData[activeHoverIndex] : null;
  const ActiveIcon = activeItem ? getCategoryIcon(activeItem.name) : (topCategory ? getCategoryIcon(topCategory.name) : TrendingDown);

  return (
    <div
      ref={containerRef}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      style={{
        transform: `perspective(1000px) rotateX(${cardTilt.x}deg) rotateY(${cardTilt.y}deg)`,
        transition: 'transform 0.15s ease-out',
      }}
      className="card-3d p-6 relative select-none preserve-3d overflow-hidden group border border-cream-200/90 dark:border-navy-700/80 shadow-3d-subtle dark:shadow-3d-dark"
    >
      {/* 3D Ambient Holographic Aura */}
      <div
        className="absolute -top-24 -right-24 w-64 h-64 rounded-full blur-[80px] pointer-events-none transition-all duration-500 opacity-20 dark:opacity-30"
        style={{
          backgroundColor: activeItem ? activeItem.theme.color : (topCategory ? topCategory.theme.color : '#FF4400'),
        }}
      />

      {/* Header with Title and Mode Switcher */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-4 relative z-10">
        <div>
          <div className="flex items-center gap-2">
            <h2 className="text-base sm:text-lg font-bold font-display text-slate-900 dark:text-cream-50">
              Category Breakdown (Expenses)
            </h2>
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-brand-500/15 text-brand-600 dark:text-brand-400 text-[10px] font-bold font-mono border border-brand-500/20">
              <span className="w-1.5 h-1.5 rounded-full bg-brand-500 animate-pulse" />
              3D ANIMATIC
            </span>
          </div>
          <p className="text-xs text-slate-400 mt-0.5">
            {viewMode === 'donut' ? 'Interactive 3D orbit distribution' : 'Layered 3D depth matrix bars'}
          </p>
        </div>

        {/* View Switcher Controls */}
        <div className="inline-flex p-1 rounded-full bg-cream-200/60 dark:bg-navy-850 border border-cream-300/60 dark:border-navy-700 shadow-sm shrink-0">
          <button
            type="button"
            onClick={() => setViewMode('donut')}
            className={`px-3 py-1 rounded-full text-xs font-bold transition-all duration-200 flex items-center gap-1.5 ${
              viewMode === 'donut'
                ? 'bg-gradient-to-r from-brand-500 to-brand-600 text-white shadow-pill-orange'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-cream-50'
            }`}
          >
            <PieIcon className="w-3.5 h-3.5" />
            <span>3D Donut</span>
          </button>
          <button
            type="button"
            onClick={() => setViewMode('matrix')}
            className={`px-3 py-1 rounded-full text-xs font-bold transition-all duration-200 flex items-center gap-1.5 ${
              viewMode === 'matrix'
                ? 'bg-gradient-to-r from-brand-500 to-brand-600 text-white shadow-pill-orange'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-cream-50'
            }`}
          >
            <Layers className="w-3.5 h-3.5" />
            <span>3D Matrix</span>
          </button>
        </div>
      </div>

      {/* Top Outflow Highlight Badge */}
      {topCategory && (
        <div className="mb-5 p-3 rounded-2xl bg-gradient-to-r from-cream-100 via-cream-50 to-cream-100 dark:from-navy-850 dark:via-navy-800 dark:to-navy-850 border border-cream-300/70 dark:border-navy-700/60 flex items-center justify-between shadow-sm relative z-10">
          <div className="flex items-center gap-2.5">
            <div
              className="w-7 h-7 rounded-xl flex items-center justify-center text-white shadow-sm"
              style={{ backgroundColor: topCategory.color }}
            >
              <Sparkles className="w-4 h-4" />
            </div>
            <div>
              <span className="text-[10px] uppercase font-bold text-slate-400 tracking-wider block">
                Dominant Outflow Channel
              </span>
              <span className="text-xs font-bold text-slate-900 dark:text-cream-50 capitalize">
                {topCategory.name.replace(/_/g, ' ')}
              </span>
            </div>
          </div>
          <div className="text-right">
            <span className="text-xs sm:text-sm font-extrabold font-display text-brand-600 dark:text-brand-400 block">
              {formatCurrency(topCategory.value)}
            </span>
            <span className="text-[10px] text-slate-400 font-medium">
              {topCategory.percentage.toFixed(1)}% of total
            </span>
          </div>
        </div>
      )}

      {/* 3D DONUT VIEW */}
      {viewMode === 'donut' ? (
        <div className="grid grid-cols-1 sm:grid-cols-12 gap-6 items-center relative z-10">
          {/* Left: 3D Donut Ring with Center Holographic Orb */}
          <div className="sm:col-span-6 relative flex items-center justify-center h-64 sm:h-72">
            {/* Center Animated 3D Floating HUD Orb */}
            <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none z-10 transition-all duration-300">
              <div
                className="w-28 h-28 rounded-full bg-white/90 dark:bg-navy-900/95 backdrop-blur-md border border-cream-200 dark:border-navy-700/90 shadow-2xl flex flex-col items-center justify-center p-2 text-center transform transition-transform duration-300 group-hover:scale-105"
                style={{
                  boxShadow: activeItem
                    ? `0 10px 25px -5px ${activeItem.theme.glow}`
                    : '0 10px 25px -5px rgba(255, 68, 0, 0.25)',
                }}
              >
                <div
                  className="w-7 h-7 rounded-xl flex items-center justify-center text-white mb-1 shadow-sm transition-colors duration-200"
                  style={{
                    backgroundColor: activeItem ? activeItem.theme.color : (topCategory ? topCategory.theme.color : '#FF4400'),
                  }}
                >
                  <ActiveIcon className="w-3.5 h-3.5" />
                </div>
                <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 truncate max-w-[90px]">
                  {activeItem ? activeItem.name.replace(/_/g, ' ') : 'Total Outflow'}
                </span>
                <span className="text-xs sm:text-sm font-extrabold font-display text-slate-900 dark:text-cream-50 tracking-tight truncate max-w-[95px]">
                  {activeItem ? formatCurrency(activeItem.value) : formatCurrency(totalAmount)}
                </span>
                <span className="text-[9px] font-bold text-brand-600 dark:text-brand-400">
                  {activeItem ? `${activeItem.percentage.toFixed(1)}% Share` : `${enrichedData.length} Channels`}
                </span>
              </div>
            </div>

            {/* Recharts SVG Pie with 3D Slice Elevation */}
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={enrichedData}
                  cx="50%"
                  cy="50%"
                  innerRadius={68}
                  outerRadius={92}
                  paddingAngle={5}
                  dataKey="value"
                  strokeWidth={0}
                  onMouseEnter={(_, index) => setActiveHoverIndex(index)}
                  onMouseLeave={() => setActiveHoverIndex(null)}
                >
                  {enrichedData.map((entry, index) => {
                    const isHovered = activeHoverIndex === index;
                    return (
                      <Cell
                        key={`cell-${index}`}
                        fill={entry.color}
                        style={{
                          filter: isHovered
                            ? `drop-shadow(0px 0px 10px ${entry.theme.glow})`
                            : 'drop-shadow(0px 2px 4px rgba(0,0,0,0.15))',
                          transform: isHovered ? 'scale(1.06)' : 'scale(1)',
                          transformOrigin: 'center center',
                          transition: 'all 0.2s cubic-bezier(0.34, 1.56, 0.64, 1)',
                          cursor: 'pointer',
                        }}
                      />
                    );
                  })}
                </Pie>
              </PieChart>
            </ResponsiveContainer>
          </div>

          {/* Right: Interactive 3D Depth Category Bars */}
          <div className="sm:col-span-6 space-y-2.5 max-h-72 overflow-y-auto pr-1 scrollbar-none">
            {enrichedData.map((item, index) => {
              const CategoryIcon = getCategoryIcon(item.name);
              const isHovered = activeHoverIndex === index;

              return (
                <div
                  key={item.name}
                  onMouseEnter={() => setActiveHoverIndex(index)}
                  onMouseLeave={() => setActiveHoverIndex(null)}
                  style={{
                    transform: isHovered ? 'translateZ(10px) translateY(-2px)' : 'none',
                    boxShadow: isHovered ? `0 8px 20px -4px ${item.theme.glow}` : undefined,
                  }}
                  className={`p-3 rounded-2xl border transition-all duration-200 cursor-pointer ${
                    isHovered
                      ? 'bg-white dark:bg-navy-800 border-brand-500/40'
                      : 'bg-cream-50/70 dark:bg-navy-850/60 hover:bg-white dark:hover:bg-navy-800 border-cream-200/80 dark:border-navy-700/60'
                  }`}
                >
                  <div className="flex items-center justify-between mb-1.5">
                    <div className="flex items-center gap-2.5 truncate">
                      <div
                        className={`w-7 h-7 rounded-xl flex items-center justify-center shrink-0 transition-transform ${
                          isHovered ? 'scale-110' : ''
                        }`}
                        style={{
                          backgroundColor: `${item.color}20`,
                          color: item.color,
                        }}
                      >
                        <CategoryIcon className="w-3.5 h-3.5" />
                      </div>
                      <div className="truncate">
                        <span className="text-xs font-bold text-slate-800 dark:text-cream-50 capitalize truncate block">
                          {item.name.replace(/_/g, ' ')}
                        </span>
                        <span className="text-[10px] text-slate-400">
                          {item.count} {item.count === 1 ? 'entry' : 'entries'}
                        </span>
                      </div>
                    </div>

                    <div className="text-right shrink-0">
                      <span className="text-xs font-extrabold font-display text-slate-900 dark:text-cream-50 block">
                        {formatCurrency(item.value)}
                      </span>
                      <span
                        className="text-[10px] font-bold px-1.5 py-0.5 rounded-full inline-block font-mono"
                        style={{
                          backgroundColor: `${item.color}15`,
                          color: item.color,
                        }}
                      >
                        {item.percentage.toFixed(1)}%
                      </span>
                    </div>
                  </div>

                  {/* 3D Glass Layered Progress Capsule */}
                  <div className="relative w-full h-2 rounded-full bg-cream-200/80 dark:bg-navy-900 overflow-hidden shadow-inner">
                    <div
                      className="h-full rounded-full transition-all duration-500 relative"
                      style={{
                        width: `${Math.min(100, Math.max(3, item.percentage))}%`,
                        backgroundColor: item.color,
                      }}
                    >
                      {/* Shimmering highlight sheen */}
                      <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/30 to-transparent animate-pulse" />
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      ) : (
        /* 3D MATRIX DEPTH VIEW */
        <div className="space-y-3 relative z-10 py-1">
          {enrichedData.map((item, index) => {
            const CategoryIcon = getCategoryIcon(item.name);
            const isHovered = activeHoverIndex === index;

            return (
              <div
                key={item.name}
                onMouseEnter={() => setActiveHoverIndex(index)}
                onMouseLeave={() => setActiveHoverIndex(null)}
                style={{
                  transform: isHovered ? 'translateY(-2px)' : 'none',
                }}
                className={`p-3.5 rounded-2xl border transition-all duration-200 ${
                  isHovered
                    ? 'bg-white dark:bg-navy-800 border-brand-500/40 shadow-lg'
                    : 'bg-cream-50 dark:bg-navy-850/60 border-cream-200/70 dark:border-navy-700/60'
                }`}
              >
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-3">
                    <div
                      className="w-8 h-8 rounded-xl flex items-center justify-center text-white shadow-sm"
                      style={{ backgroundColor: item.color }}
                    >
                      <CategoryIcon className="w-4 h-4" />
                    </div>
                    <div>
                      <span className="text-xs font-bold text-slate-800 dark:text-cream-50 capitalize block">
                        {item.name.replace(/_/g, ' ')}
                      </span>
                      <span className="text-[10px] text-slate-400">
                        {item.count} transaction records
                      </span>
                    </div>
                  </div>

                  <div className="text-right">
                    <span className="text-sm font-extrabold font-display text-slate-900 dark:text-cream-50 block">
                      {formatCurrency(item.value)}
                    </span>
                    <span className="text-[11px] font-bold text-brand-600 dark:text-brand-400">
                      {item.percentage.toFixed(1)}% of total outflows
                    </span>
                  </div>
                </div>

                {/* 3D Depth Progress Bar */}
                <div className="relative w-full h-3 rounded-full bg-cream-200 dark:bg-navy-900 overflow-hidden shadow-inner p-0.5">
                  <div
                    className="h-full rounded-full transition-all duration-500 relative"
                    style={{
                      width: `${Math.min(100, Math.max(2, item.percentage))}%`,
                      backgroundColor: item.color,
                      boxShadow: `0 0 10px ${item.theme.glow}`,
                    }}
                  >
                    <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/35 to-transparent animate-pulse" />
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

import { useState } from 'react';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip, Sector } from 'recharts';
import { CHART_COLORS } from '../../utils/constants';
import { formatCurrency, getCategoryIcon } from '../../utils/helpers';
import { Sparkles, PieChart as PieIcon, BarChart3, TrendingUp, Layers } from 'lucide-react';

const CATEGORY_COLORS_MAP = {
  food: '#FF6B35',
  rent: '#3B82F6',
  travel: '#06B6D4',
  shopping: '#EC4899',
  bills: '#F43F5E',
  entertainment: '#8B5CF6',
  health: '#10B981',
  education: '#14B8A6',
  subscription: '#FF4400',
  salary: '#10B981',
  freelance: '#3B82F6',
  business: '#8B5CF6',
  investment: '#F59E0B',
  gift: '#EC4899',
  other: '#94A3B8',
};

const CustomTooltip = ({ active, payload }) => {
  if (!active || !payload || !payload.length) return null;
  const { name, value, payload: data } = payload[0];
  const CategoryIcon = getCategoryIcon(name);

  return (
    <div className="bg-cream-50 dark:bg-navy-900 border border-cream-200 dark:border-navy-700 rounded-2xl shadow-3d-elevated p-3.5 min-w-[160px]">
      <div className="flex items-center gap-2 mb-1.5">
        <div className="w-6 h-6 rounded-lg bg-brand-500/10 text-brand-500 flex items-center justify-center">
          <CategoryIcon className="w-3.5 h-3.5" />
        </div>
        <span className="text-xs font-bold font-display uppercase tracking-wider text-slate-700 dark:text-cream-50 capitalize">
          {name?.replace(/_/g, ' ')}
        </span>
      </div>
      <p className="text-base font-extrabold font-display text-slate-900 dark:text-cream-50">
        {formatCurrency(value)}
      </p>
      {data.percentage !== undefined && (
        <div className="mt-1 flex items-center justify-between text-[11px] text-slate-400 font-medium">
          <span>Share</span>
          <span className="text-brand-600 dark:text-brand-400 font-bold">{data.percentage.toFixed(1)}%</span>
        </div>
      )}
    </div>
  );
};

export default function CategoryChart({ data = [] }) {
  const [activeHoverIndex, setActiveHoverIndex] = useState(null);
  const [viewMode, setViewMode] = useState('donut'); // 'donut' or 'matrix'
  const [cardTilt, setCardTilt] = useState({ x: 0, y: 0 });

  const handleMouseMove = (e) => {
    const card = e.currentTarget;
    const rect = card.getBoundingClientRect();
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

  if (!data.length) {
    return (
      <div className="card-3d p-6">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h3 className="text-base font-bold font-display text-slate-900 dark:text-cream-50">
              Allocation Matrix
            </h3>
            <p className="text-xs text-slate-400">Expense distribution</p>
          </div>
        </div>
        <div className="h-[280px] flex flex-col items-center justify-center text-center p-6">
          <div className="w-14 h-14 rounded-3xl bg-brand-500/10 text-brand-500 flex items-center justify-center mb-3">
            <PieIcon className="w-7 h-7" />
          </div>
          <p className="text-xs font-bold font-display text-slate-800 dark:text-cream-100">
            No allocation records
          </p>
          <p className="text-[11px] text-slate-400 mt-1 max-w-xs">
            Add transactions to see visual category distributions, proportions, and outflow channels.
          </p>
        </div>
      </div>
    );
  }

  const totalAmount = data.reduce((sum, item) => sum + (item.total ?? item.amount ?? 0), 0);

  const chartData = data.map((item, index) => {
    const val = item.total ?? item.amount ?? 0;
    const rawColor =
      CATEGORY_COLORS_MAP[item.category?.toLowerCase()] ||
      CHART_COLORS[index % CHART_COLORS.length];
    return {
      name: item.category,
      value: val,
      percentage: item.percentage || (totalAmount > 0 ? (val / totalAmount) * 100 : 0),
      color: rawColor,
    };
  });

  const topCategory = chartData[0];
  const activeItem = activeHoverIndex !== null ? chartData[activeHoverIndex] : null;

  return (
    <div
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      style={{
        transform: `perspective(1000px) rotateX(${cardTilt.x}deg) rotateY(${cardTilt.y}deg)`,
        transition: 'transform 0.15s ease-out',
      }}
      className="card-3d p-6 relative select-none preserve-3d h-full flex flex-col justify-between"
    >
      {/* Header */}
      <div className="flex items-center justify-between mb-3">
        <div>
          <div className="flex items-center gap-2">
            <h3 className="text-base font-bold font-display text-slate-900 dark:text-cream-50">
              Allocation Matrix
            </h3>
            <span className="glass-pill border-brand-500/30 text-brand-600 dark:text-brand-400 text-[10px]">
              {chartData.length} Channels
            </span>
          </div>
          <p className="text-xs text-slate-400 mt-0.5">Categorized outflow distribution</p>
        </div>

        {/* View Mode Toggle Pill */}
        <div className="inline-flex p-1 rounded-full bg-cream-200/60 dark:bg-navy-850 border border-cream-300/60 dark:border-navy-700 shadow-sm">
          <button
            onClick={() => setViewMode('donut')}
            className={`p-1.5 rounded-full transition-all duration-200 ${viewMode === 'donut'
              ? 'bg-gradient-to-r from-brand-500 to-brand-600 text-white shadow-pill-orange'
              : 'text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-cream-50'
              }`}
            title="Donut Orbit View"
          >
            <PieIcon className="w-3.5 h-3.5" />
          </button>
          <button
            onClick={() => setViewMode('matrix')}
            className={`p-1.5 rounded-full transition-all duration-200 ${viewMode === 'matrix'
              ? 'bg-gradient-to-r from-brand-500 to-brand-600 text-white shadow-pill-orange'
              : 'text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-cream-50'
              }`}
            title="Matrix Bars View"
          >
            <Layers className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Top Expense Quick Banner */}
      {topCategory && (
        <div className="mb-4 p-2.5 px-3.5 rounded-xl bg-gradient-to-r from-brand-500/10 via-brand-500/5 to-transparent border border-brand-500/20 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Sparkles className="w-3.5 h-3.5 text-brand-500 shrink-0" />
            <span className="text-xs font-semibold text-slate-700 dark:text-cream-100">
              Top Outflow: <span className="font-bold text-brand-600 dark:text-brand-400 capitalize">{topCategory.name?.replace(/_/g, ' ')}</span>
            </span>
          </div>
          <span className="text-xs font-mono font-bold text-slate-800 dark:text-cream-50">
            {topCategory.percentage?.toFixed(1)}% ({formatCurrency(topCategory.value)})
          </span>
        </div>
      )}

      {/* DONUT VIEW MODE */}
      {viewMode === 'donut' ? (
        <div className="relative">
          <div className="relative w-full h-[210px] flex items-center justify-center">
            {/* Center Dynamic HUD Badge */}
            <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none z-10">
              <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 truncate max-w-[110px]">
                {activeItem ? activeItem.name?.replace(/_/g, ' ') : 'Total Outflow'}
              </span>
              <span className="text-base sm:text-lg font-extrabold font-display text-slate-900 dark:text-cream-50 tracking-tight">
                {activeItem ? formatCurrency(activeItem.value) : formatCurrency(totalAmount)}
              </span>
              <span className="text-[10px] font-semibold text-brand-600 dark:text-brand-400">
                {activeItem ? `${activeItem.percentage.toFixed(1)}% Share` : `${chartData.length} Categories`}
              </span>
            </div>

            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={chartData}
                  cx="50%"
                  cy="50%"
                  innerRadius={62}
                  outerRadius={84}
                  paddingAngle={4}
                  dataKey="value"
                  strokeWidth={0}
                  onMouseEnter={(_, index) => setActiveHoverIndex(index)}
                  onMouseLeave={() => setActiveHoverIndex(null)}
                >
                  {chartData.map((entry, index) => (
                    <Cell
                      key={`cell-${index}`}
                      fill={entry.color}
                      style={{
                        filter:
                          activeHoverIndex === index
                            ? 'drop-shadow(0px 0px 8px rgba(255, 68, 0, 0.6))'
                            : 'none',
                        transform: activeHoverIndex === index ? 'scale(1.04)' : 'scale(1)',
                        transformOrigin: 'center center',
                        transition: 'all 0.2s ease-out',
                      }}
                    />
                  ))}
                </Pie>
                <Tooltip content={<CustomTooltip />} />
              </PieChart>
            </ResponsiveContainer>
          </div>

          {/* Interactive Category Legend Rows */}
          <div className="mt-3 space-y-2 max-h-[170px] overflow-y-auto pr-1">
            {chartData.slice(0, 6).map((item, index) => {
              const CategoryIcon = getCategoryIcon(item.name);
              const isHovered = activeHoverIndex === index;

              return (
                <div
                  key={item.name}
                  onMouseEnter={() => setActiveHoverIndex(index)}
                  onMouseLeave={() => setActiveHoverIndex(null)}
                  className={`p-2 rounded-xl transition-all duration-200 cursor-pointer ${isHovered
                    ? 'bg-cream-200/80 dark:bg-navy-750 scale-[1.02] shadow-sm'
                    : 'hover:bg-cream-100/60 dark:hover:bg-navy-800/60'
                    }`}
                >
                  <div className="flex items-center justify-between text-xs mb-1">
                    <div className="flex items-center gap-2.5 min-w-0">
                      <div
                        className="w-7 h-7 rounded-lg flex items-center justify-center shrink-0 shadow-sm text-white"
                        style={{ backgroundColor: item.color }}
                      >
                        <CategoryIcon className="w-3.5 h-3.5" />
                      </div>
                      <span className="font-bold font-display text-slate-800 dark:text-cream-100 capitalize truncate">
                        {item.name?.replace(/_/g, ' ')}
                      </span>
                    </div>

                    <div className="flex items-center gap-2.5 shrink-0 pl-2">
                      <span className="text-[11px] font-mono text-slate-400 font-semibold">
                        {item.percentage?.toFixed(1)}%
                      </span>
                      <span className="font-extrabold font-display text-slate-900 dark:text-cream-50">
                        {formatCurrency(item.value)}
                      </span>
                    </div>
                  </div>

                  {/* Micro Progress Bar */}
                  <div className="w-full bg-cream-200/60 dark:bg-navy-700/60 rounded-full h-1.5 overflow-hidden">
                    <div
                      className="h-full rounded-full transition-all duration-500"
                      style={{
                        width: `${Math.min(item.percentage, 100)}%`,
                        backgroundColor: item.color,
                      }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      ) : (
        /* MATRIX BARS VIEW MODE */
        <div className="space-y-3 max-h-[380px] overflow-y-auto pr-1 pt-1">
          {chartData.map((item, index) => {
            const CategoryIcon = getCategoryIcon(item.name);
            return (
              <div
                key={item.name}
                className="p-3 rounded-2xl bg-white/70 dark:bg-navy-850/80 border border-cream-200 dark:border-navy-750/70 hover:border-brand-500/30 transition-all duration-200"
              >
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-3">
                    <div
                      className="w-8 h-8 rounded-xl flex items-center justify-center text-white shrink-0 shadow-sm"
                      style={{ backgroundColor: item.color }}
                    >
                      <CategoryIcon className="w-4 h-4" />
                    </div>
                    <div>
                      <p className="text-xs font-bold font-display text-slate-900 dark:text-cream-50 capitalize">
                        {item.name?.replace(/_/g, ' ')}
                      </p>
                      <p className="text-[10px] text-slate-400">{item.percentage?.toFixed(1)}% of total spend</p>
                    </div>
                  </div>

                  <p className="text-xs font-extrabold font-display text-slate-900 dark:text-cream-50">
                    {formatCurrency(item.value)}
                  </p>
                </div>

                {/* Progress Track */}
                <div className="w-full bg-cream-200/80 dark:bg-navy-750 rounded-full h-2 overflow-hidden p-0.5">
                  <div
                    className="h-full rounded-full transition-all duration-500"
                    style={{
                      width: `${Math.min(item.percentage, 100)}%`,
                      backgroundColor: item.color,
                    }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

import { useState, useEffect } from 'react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from 'recharts';
import { formatCurrency } from '../../utils/helpers';
import { analyticsService } from '../../services/analyticsService';
import { Calendar, ChevronDown, Sparkles, BarChart2, Loader2 } from 'lucide-react';

const CustomTooltip = ({ active, payload, label, mode }) => {
  if (!active || !payload || !payload.length) return null;

  let title = label;
  if (mode === 'daily') {
    title = `Date: ${label}`;
  } else if (label && typeof label === 'string' && label.includes('-')) {
    const [y, m] = label.split('-');
    title = new Date(Number(y), Number(m) - 1, 1).toLocaleDateString('en-IN', { month: 'long', year: 'numeric' });
  }

  return (
    <div className="bg-cream-50 dark:bg-navy-800 border border-cream-200 dark:border-navy-700 rounded-2xl shadow-3d-elevated p-3.5 min-w-[180px]">
      <p className="text-xs font-bold font-display uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-2">
        {title}
      </p>
      {payload.map((entry, index) => (
        <div key={index} className="flex items-center justify-between gap-4 text-xs py-1">
          <div className="flex items-center gap-2">
            <span
              className="w-2.5 h-2.5 rounded-full"
              style={{ backgroundColor: entry.color }}
            />
            <span className="text-slate-600 dark:text-cream-100 font-medium capitalize">{entry.name}</span>
          </div>
          <span className="font-extrabold font-display text-slate-900 dark:text-cream-50">
            {formatCurrency(entry.value)}
          </span>
        </div>
      ))}
      {payload.length >= 2 && (
        <div className="mt-2 pt-2 border-t border-cream-200 dark:border-navy-700/60 flex items-center justify-between text-xs">
          <span className="text-slate-400 font-medium">Daily Net</span>
          <span
            className={`font-extrabold font-display ${
              (payload[0]?.value || 0) - (payload[1]?.value || 0) >= 0
                ? 'text-emerald-600 dark:text-emerald-400'
                : 'text-rose-500'
            }`}
          >
            {formatCurrency((payload[0]?.value || 0) - (payload[1]?.value || 0))}
          </span>
        </div>
      )}
    </div>
  );
};

const CustomLegend = ({ payload }) => {
  if (!payload) return null;

  return (
    <div className="flex flex-wrap items-center justify-center gap-4 sm:gap-6 mt-3 pt-2.5 border-t border-cream-100 dark:border-navy-750">
      {payload.map((entry, index) => (
        <div key={index} className="flex items-center gap-2 text-xs font-semibold whitespace-nowrap">
          <span
            className="w-2.5 h-2.5 rounded-full shrink-0"
            style={{ backgroundColor: entry.color }}
          />
          <span className="text-slate-600 dark:text-slate-300 capitalize">{entry.value}</span>
        </div>
      ))}
    </div>
  );
};

const generateMonthOptions = () => {
  const options = [];
  const now = new Date();
  for (let i = 0; i < 12; i++) {
    const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
    options.push({
      month: d.getMonth() + 1,
      year: d.getFullYear(),
      label: d.toLocaleDateString('en-IN', { month: 'long', year: 'numeric' }),
    });
  }
  return options;
};

const IncomeExpenseChart = ({ data = [] }) => {
  const monthOptions = generateMonthOptions();
  const currentMonth = new Date().getMonth() + 1;
  const currentYear = new Date().getFullYear();

  const [viewMode, setViewMode] = useState('daily'); // 'daily' (dates of selected month) or 'monthly'
  const [selectedMonth, setSelectedMonth] = useState(currentMonth);
  const [selectedYear, setSelectedYear] = useState(currentYear);
  const [dailyData, setDailyData] = useState([]);
  const [loadingDaily, setLoadingDaily] = useState(false);

  useEffect(() => {
    if (viewMode === 'daily') {
      const fetchDailyTrends = async () => {
        try {
          setLoadingDaily(true);
          const res = await analyticsService.getTrends({
            groupBy: 'day',
            month: selectedMonth,
            year: selectedYear,
          });
          if (res.data?.data) {
            setDailyData(res.data.data);
          }
        } catch (err) {
          console.error('Failed to load daily trends:', err);
        } finally {
          setLoadingDaily(false);
        }
      };

      fetchDailyTrends();
    }
  }, [viewMode, selectedMonth, selectedYear]);

  const activeChartData = viewMode === 'daily' ? dailyData : data;
  const xAxisKey = viewMode === 'daily' ? 'label' : 'month';

  const totalIncomeInView = activeChartData.reduce((sum, d) => sum + (d.income || 0), 0);
  const totalExpenseInView = activeChartData.reduce((sum, d) => sum + (d.expense || 0), 0);

  return (
    <div className="card-3d p-4 sm:p-6 relative overflow-hidden lg:h-full lg:flex lg:flex-col lg:justify-between min-w-0">
      {/* Header with Title and Mode Toggles */}
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-3 sm:gap-4 mb-4 sm:mb-5">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <h3 className="text-base sm:text-lg font-bold font-display text-slate-900 dark:text-cream-50">
              Cash Flow Dynamics
            </h3>
            <span className="glass-pill border-brand-500/30 text-brand-600 dark:text-brand-400 text-[10px] whitespace-nowrap shrink-0">
              {viewMode === 'daily' ? 'Daily Timeline' : 'Monthly Overview'}
            </span>
          </div>
          <p className="text-xs text-slate-400 mt-1">
            {viewMode === 'daily'
              ? `Daily breakdown for ${
                  monthOptions.find((m) => m.month === selectedMonth && m.year === selectedYear)?.label || 'Selected Month'
                }`
              : 'Multi-month comparative cash flow trends'}
          </p>
        </div>

        {/* View Switcher & Month Dropdown */}
        <div className="flex flex-wrap items-center gap-2">
          {viewMode === 'daily' && (
            <div className="relative">
              <select
                value={`${selectedMonth}-${selectedYear}`}
                onChange={(e) => {
                  const [m, y] = e.target.value.split('-').map(Number);
                  setSelectedMonth(m);
                  setSelectedYear(y);
                }}
                className="pl-3 pr-7 py-1.5 rounded-full bg-cream-50 dark:bg-navy-850 border border-cream-300 dark:border-navy-700 text-xs font-bold text-slate-800 dark:text-cream-100 shadow-sm focus:outline-none focus:ring-2 focus:ring-brand-500/30 appearance-none cursor-pointer"
              >
                {monthOptions.map((opt) => (
                  <option key={`${opt.month}-${opt.year}`} value={`${opt.month}-${opt.year}`}>
                    {opt.label}
                  </option>
                ))}
              </select>
              <ChevronDown className="w-3.5 h-3.5 absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none text-slate-400" />
            </div>
          )}

          <div className="inline-flex p-1 rounded-full bg-cream-200/60 dark:bg-navy-850 border border-cream-300/60 dark:border-navy-700 shadow-sm shrink-0">
            <button
              type="button"
              onClick={() => setViewMode('daily')}
              className={`px-3 py-1 text-xs font-bold rounded-full transition-all duration-200 whitespace-nowrap ${
                viewMode === 'daily'
                  ? 'bg-gradient-to-r from-brand-500 to-brand-600 text-white shadow-pill-orange'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-cream-50'
              }`}
            >
              Daily Dates
            </button>
            <button
              type="button"
              onClick={() => setViewMode('monthly')}
              className={`px-3 py-1 text-xs font-bold rounded-full transition-all duration-200 whitespace-nowrap ${
                viewMode === 'monthly'
                  ? 'bg-gradient-to-r from-brand-500 to-brand-600 text-white shadow-pill-orange'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-cream-50'
              }`}
            >
              Monthly
            </button>
          </div>
        </div>
      </div>

      {/* Mini summary strip of the active view */}
      <div className="flex flex-wrap items-center gap-x-5 gap-y-1.5 mb-4 pb-3 border-b border-cream-200/60 dark:border-navy-750/60 text-xs">
        <div className="flex items-center gap-1.5 whitespace-nowrap">
          <span className="w-2 h-2 rounded-full bg-emerald-500 shrink-0" />
          <span className="text-slate-400 font-medium">Inflow:</span>
          <span className="font-extrabold font-display text-emerald-600 dark:text-emerald-400">
            {formatCurrency(totalIncomeInView)}
          </span>
        </div>
        <div className="flex items-center gap-1.5 whitespace-nowrap">
          <span className="w-2 h-2 rounded-full bg-brand-500 shrink-0" />
          <span className="text-slate-400 font-medium">Outflow:</span>
          <span className="font-extrabold font-display text-brand-600 dark:text-brand-400">
            {formatCurrency(totalExpenseInView)}
          </span>
        </div>
      </div>

      {/* Chart Section */}
      {loadingDaily ? (
        <div className="h-[260px] sm:h-[290px] flex items-center justify-center">
          <div className="flex items-center gap-2 text-xs font-bold text-brand-500">
            <Loader2 className="w-5 h-5 animate-spin" />
            <span>Loading date breakdown...</span>
          </div>
        </div>
      ) : activeChartData.length === 0 ? (
        <div className="h-[260px] sm:h-[290px] flex items-center justify-center">
          <p className="text-xs text-slate-400">No date-by-date telemetry recorded for this timeframe</p>
        </div>
      ) : (
        <div className="w-full overflow-x-auto pb-1">
          <div className="min-w-[480px] sm:min-w-0 w-full h-[260px] sm:h-[340px]">
            <ResponsiveContainer width="100%" height="100%" minHeight={260}>
              <BarChart
                data={activeChartData}
                margin={{ top: 10, right: 8, left: 0, bottom: 5 }}
                barGap={viewMode === 'daily' ? 2 : 6}
              >
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(148, 163, 184, 0.15)" vertical={false} />
              <XAxis
                dataKey={xAxisKey}
                axisLine={false}
                tickLine={false}
                tick={{ fontSize: 10, fill: '#94a3b8' }}
                tickMargin={8}
                minTickGap={22}
                interval="preserveStartEnd"
                tickFormatter={(val) => {
                  if (viewMode === 'monthly' && val && typeof val === 'string' && val.includes('-')) {
                    const [y, m] = val.split('-');
                    return new Date(Number(y), Number(m) - 1, 1).toLocaleDateString('en-IN', { month: 'short' });
                  }
                  return val;
                }}
              />
              <YAxis
                width={44}
                axisLine={false}
                tickLine={false}
                tick={{ fontSize: 10, fill: '#94a3b8' }}
                tickFormatter={(val) => `₹${val >= 1000 ? `${(val / 1000).toFixed(0)}k` : val}`}
              />
              <Tooltip
                content={<CustomTooltip mode={viewMode} />}
                cursor={{ fill: 'rgba(255, 68, 0, 0.05)' }}
              />
              <Legend content={<CustomLegend />} />
                <Bar
                  dataKey="income"
                  name="Income (Inflow)"
                  fill="#10b981"
                  radius={[6, 6, 0, 0]}
                  maxBarSize={viewMode === 'daily' ? 16 : 32}
                />
                <Bar
                  dataKey="expense"
                  name="Expense (Outflow)"
                  fill="#ff4400"
                  radius={[6, 6, 0, 0]}
                  maxBarSize={viewMode === 'daily' ? 16 : 32}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      )}
    </div>
  );
};

export default IncomeExpenseChart;

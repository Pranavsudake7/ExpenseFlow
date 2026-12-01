import React, { useState, useEffect, useCallback } from 'react';
import { analyticsService } from '../services/analyticsService';
import { DATE_RANGES, CHART_COLORS } from '../utils/constants';
import { getDateRange, formatCurrency } from '../utils/helpers';
import StatsCard from '../components/common/StatsCard';
import CategoryBreakdown3D from '../components/analytics/CategoryBreakdown3D';
import { TrendingUp, TrendingDown, IndianRupee, Wallet, BarChart3, PieChart as PieIcon, LineChart as LineIcon } from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  LineChart,
  Line,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  Tooltip,
  Legend,
  CartesianGrid,
} from 'recharts';

export default function AnalyticsPage() {
  const [selectedRange, setSelectedRange] = useState('all');
  const [loading, setLoading] = useState(true);
  const [summary, setSummary] = useState({
    totalIncome: 0,
    totalExpenses: 0,
    netSavings: 0,
    transactionCount: 0,
  });
  const [trends, setTrends] = useState([]);
  const [categories, setCategories] = useState([]);
  const [accountBreakdown, setAccountBreakdown] = useState([]);

  const formatMonthTick = (val) => {
    if (!val || typeof val !== 'string') return val;
    if (val.includes('-')) {
      const [y, m] = val.split('-');
      return new Date(Number(y), Number(m) - 1, 1).toLocaleDateString('en-IN', { month: 'short' });
    }
    return val;
  };

  const formatMonthTooltip = (label) => {
    if (!label || typeof label !== 'string') return label;
    if (label.includes('-')) {
      const [y, m] = label.split('-');
      return new Date(Number(y), Number(m) - 1, 1).toLocaleDateString('en-IN', { month: 'long', year: 'numeric' });
    }
    return label;
  };

  const fetchAnalytics = useCallback(async () => {
    try {
      setLoading(true);
      const { startDate, endDate } = getDateRange(selectedRange);

      const [sumRes, trendRes, catRes, accRes] = await Promise.all([
        analyticsService.getSummary(startDate ? { startDate, endDate } : undefined),
        analyticsService.getTrends(startDate ? { startDate, endDate } : undefined),
        analyticsService.getCategories(startDate ? { startDate, endDate } : undefined),
        analyticsService.getAccounts(),
      ]);

      if (sumRes.data?.data) setSummary(sumRes.data.data);
      if (trendRes.data?.data) setTrends(trendRes.data.data);
      if (catRes.data?.data) setCategories(catRes.data.data);
      if (accRes.data?.data) setAccountBreakdown(accRes.data.data);
    } catch (err) {
      console.error('Error fetching analytics:', err);
    } finally {
      setLoading(false);
    }
  }, [selectedRange]);

  useEffect(() => {
    fetchAnalytics();
  }, [fetchAnalytics]);

  return (
    <div className="space-y-8 pb-12">
      {/* Header and Time Filters */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="glass-pill border-brand-500/30 text-brand-600 dark:text-brand-400">
              Intelligence Engine
            </span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold font-display text-slate-900 dark:text-cream-50 tracking-tight">
            Financial Analytics
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400">
            Deep dive into multi-month income, outflows, category velocity, and savings rate.
          </p>
        </div>

        {/* Date Range Selector Pills */}
        <div className="flex flex-wrap gap-1.5 p-1.5 rounded-2xl sm:rounded-full bg-cream-50 dark:bg-navy-850 border border-cream-200 dark:border-navy-750 shadow-sm max-w-full">
          {DATE_RANGES.map((r) => (
            <button
              key={r.value}
              onClick={() => setSelectedRange(r.value)}
              className={`px-3 sm:px-4 py-1.5 text-xs font-bold rounded-full transition-all duration-200 whitespace-nowrap ${
                selectedRange === r.value
                  ? 'bg-gradient-to-r from-brand-500 to-brand-600 text-white shadow-pill-orange'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-cream-50'
              }`}
            >
              {r.label}
            </button>
          ))}
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
        <StatsCard
          title="Period Inflow"
          value={formatCurrency(summary.totalIncome)}
          icon={TrendingUp}
          color="income"
          subtitle="Total earned during period"
        />
        <StatsCard
          title="Period Outflow"
          value={formatCurrency(summary.totalExpenses)}
          icon={TrendingDown}
          color="expense"
          subtitle="Total spent during period"
        />
        <StatsCard
          title="Net Surplus"
          value={formatCurrency(summary.netSavings)}
          icon={IndianRupee}
          color={summary.netSavings >= 0 ? 'income' : 'warning'}
          subtitle={summary.netSavings >= 0 ? 'Positive liquidity saved' : 'Deficit spending detected'}
        />
        <StatsCard
          title="Transactions Logged"
          value={summary.transactionCount}
          icon={Wallet}
          color="primary"
          subtitle="Processed entries"
        />
      </div>

      {/* Row 1: Income vs Expense Comparison & Spending Trends */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Income vs Expenses Bar Chart */}
        <div className="card-3d p-6">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-base font-bold font-display text-slate-900 dark:text-cream-50">
                Inflow vs Outflow Dynamics
              </h2>
              <p className="text-xs text-slate-400">Monthly gross comparison</p>
            </div>
            <BarChart3 className="w-5 h-5 text-brand-500" />
          </div>

          {trends.length === 0 ? (
            <div className="h-64 flex items-center justify-center text-slate-400 text-xs">
              No trend data recorded for this timeframe
            </div>
          ) : (
            <div className="h-72">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={trends} margin={{ top: 10, right: 10, left: -10, bottom: 0 }} barGap={6}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(148, 163, 184, 0.15)" vertical={false} />
                  <XAxis
                    dataKey="month"
                    stroke="#94a3b8"
                    fontSize={11}
                    axisLine={false}
                    tickLine={false}
                    tickFormatter={formatMonthTick}
                  />
                  <YAxis
                    stroke="#94a3b8"
                    fontSize={11}
                    axisLine={false}
                    tickLine={false}
                    tickFormatter={(val) => `₹${val >= 1000 ? `${(val / 1000).toFixed(0)}k` : val}`}
                  />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#0a0e17',
                      borderColor: '#1f2a47',
                      borderRadius: '16px',
                      color: '#fffdf9',
                      boxShadow: '0 10px 25px -5px rgba(0,0,0,0.5)',
                    }}
                    labelFormatter={formatMonthTooltip}
                    formatter={(val) => [formatCurrency(val)]}
                  />
                  <Legend />
                  <Bar dataKey="income" name="Income" fill="#10b981" radius={[6, 6, 0, 0]} maxBarSize={30} />
                  <Bar dataKey="expense" name="Expense" fill="#ff4400" radius={[6, 6, 0, 0]} maxBarSize={30} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>

        {/* Spending Trends Line Chart */}
        <div className="card-3d p-6">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-base font-bold font-display text-slate-900 dark:text-cream-50">
                Expenditure & Net Trends
              </h2>
              <p className="text-xs text-slate-400">Trajectory over time</p>
            </div>
            <LineIcon className="w-5 h-5 text-brand-orange" />
          </div>

          {trends.length === 0 ? (
            <div className="h-64 flex items-center justify-center text-slate-400 text-xs">
              No trend data recorded for this timeframe
            </div>
          ) : (
            <div className="h-72">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={trends} margin={{ top: 10, right: 10, left: -10, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(148, 163, 184, 0.15)" vertical={false} />
                  <XAxis
                    dataKey="month"
                    stroke="#94a3b8"
                    fontSize={11}
                    axisLine={false}
                    tickLine={false}
                    tickFormatter={formatMonthTick}
                  />
                  <YAxis
                    stroke="#94a3b8"
                    fontSize={11}
                    axisLine={false}
                    tickLine={false}
                    tickFormatter={(val) => `₹${val >= 1000 ? `${(val / 1000).toFixed(0)}k` : val}`}
                  />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#0a0e17',
                      borderColor: '#1f2a47',
                      borderRadius: '16px',
                      color: '#fffdf9',
                      boxShadow: '0 10px 25px -5px rgba(0,0,0,0.5)',
                    }}
                    labelFormatter={formatMonthTooltip}
                    formatter={(val) => [formatCurrency(val)]}
                  />
                  <Legend />
                  <Line
                    type="monotone"
                    dataKey="expense"
                    name="Expenses"
                    stroke="#ff4400"
                    strokeWidth={3}
                    dot={{ r: 4, fill: '#ff4400' }}
                  />
                  <Line
                    type="monotone"
                    dataKey="net"
                    name="Net Retained"
                    stroke="#10b981"
                    strokeWidth={3}
                    dot={{ r: 4, fill: '#10b981' }}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>
      </div>

      {/* Row 2: Category Breakdown 3D Animatic & Account Breakdown */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Category Breakdown 3D Animatic */}
        <CategoryBreakdown3D categories={categories} />

        {/* Account Distribution */}
        <div className="card-3d p-6">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-base font-bold font-display text-slate-900 dark:text-cream-50">
                Account Distribution
              </h2>
              <p className="text-xs text-slate-400">Balance distribution across assets</p>
            </div>
            <Wallet className="w-5 h-5 text-brand-orange" />
          </div>

          {accountBreakdown.length === 0 ? (
            <div className="h-64 flex items-center justify-center text-slate-400 text-xs">
              No accounts registered
            </div>
          ) : (
            <div className="space-y-3 max-h-64 overflow-y-auto pr-1">
              {accountBreakdown.map((acc, index) => (
                <div
                  key={acc.name || index}
                  className="p-3.5 rounded-xl bg-white/70 dark:bg-navy-800/80 border border-cream-200 dark:border-navy-700/60 flex items-center justify-between"
                >
                  <div className="flex items-center gap-3">
                    <span
                      className="w-3 h-3 rounded-full shrink-0"
                      style={{ backgroundColor: CHART_COLORS[index % CHART_COLORS.length] }}
                    />
                    <div>
                      <p className="text-xs font-bold font-display text-slate-900 dark:text-cream-50">
                        {acc.name}
                      </p>
                      <p className="text-[10px] text-slate-400 uppercase tracking-wider">{acc.type}</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="text-xs font-extrabold font-display text-slate-900 dark:text-cream-50">
                      {formatCurrency(acc.balance || 0)}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

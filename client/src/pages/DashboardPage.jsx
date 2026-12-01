import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useAuth } from '../context/AuthContext';
import { analyticsService } from '../services/analyticsService';
import { transactionService } from '../services/transactionService';
import { accountService } from '../services/accountService';
import { budgetService } from '../services/budgetService';
import { goalService } from '../services/goalService';
import { categoryService } from '../services/categoryService';
import StatsCard from '../components/common/StatsCard';
import Modal from '../components/common/Modal';
import TransactionForm from '../components/transactions/TransactionForm';
import RecentTransactions from '../components/dashboard/RecentTransactions';
import IncomeExpenseChart from '../components/dashboard/IncomeExpenseChart';
import CategoryChart from '../components/dashboard/CategoryChart';
import AccountOverview from '../components/dashboard/AccountOverview';
import CreditCard3D from '../components/dashboard/CreditCard3D';
import AnimatedCounter from '../components/common/AnimatedCounter';
import {
  Wallet,
  TrendingUp,
  TrendingDown,
  Target,
  Plus,
  Sparkles,
  Calendar,
  ArrowRight,
  ShieldAlert,
  Coins,
  CreditCard,
  ShieldCheck,
} from 'lucide-react';
import { formatCurrency } from '../utils/helpers';
import toast from 'react-hot-toast';

export default function DashboardPage() {
  const { user } = useAuth();
  const [loading, setLoading] = useState(true);
  const [summary, setSummary] = useState({
    totalBalance: 0,
    totalIncome: 0,
    totalExpenses: 0,
    netSavings: 0,
  });
  const [recentTransactions, setRecentTransactions] = useState([]);
  const [trends, setTrends] = useState([]);
  const [categories, setCategories] = useState([]);
  const [accounts, setAccounts] = useState([]);
  const [budgets, setBudgets] = useState([]);
  const [budgetWarnings, setBudgetWarnings] = useState([]);
  const [goals, setGoals] = useState([]);
  const [customCategories, setCustomCategories] = useState([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      const now = new Date();
      const currentMonth = now.getMonth() + 1;
      const currentYear = now.getFullYear();

      const results = await Promise.allSettled([
        analyticsService.getSummary(),
        transactionService.getAll({ limit: 8 }),
        analyticsService.getTrends(),
        analyticsService.getCategories(),
        accountService.getAll(),
        budgetService.getProgress({ month: currentMonth, year: currentYear }),
        goalService.getAll(),
        categoryService.getAll(),
      ]);

      const [summaryRes, transRes, trendsRes, catRes, accRes, budgetRes, goalRes, customCatRes] = results;

      if (summaryRes.status === 'fulfilled' && summaryRes.value?.data?.data) {
        setSummary(summaryRes.value.data.data);
      }
      if (transRes.status === 'fulfilled' && transRes.value?.data?.data) {
        setRecentTransactions(transRes.value.data.data);
      }
      if (trendsRes.status === 'fulfilled' && trendsRes.value?.data?.data) {
        setTrends(trendsRes.value.data.data);
      }
      if (catRes.status === 'fulfilled' && catRes.value?.data?.data) {
        setCategories(catRes.value.data.data);
      }
      if (accRes.status === 'fulfilled' && accRes.value?.data?.data) {
        setAccounts(accRes.value.data.data);
      }
      if (budgetRes.status === 'fulfilled' && budgetRes.value?.data?.data) {
        const budgetList = budgetRes.value.data.data;
        setBudgets(budgetList);
        const warnings = budgetList.filter(
          (b) => b.percentage >= 75 || b.spent > b.amount
        );
        setBudgetWarnings(warnings);
      }
      if (goalRes.status === 'fulfilled' && goalRes.value?.data?.data) {
        setGoals(goalRes.value.data.data);
      }
      if (customCatRes.status === 'fulfilled' && customCatRes.value?.data?.data) {
        setCustomCategories(customCatRes.value.data.data);
      }
    } catch (err) {
      console.error('Error fetching dashboard data:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const handleCreateTransaction = async (formData) => {
    try {
      setSubmitting(true);
      await transactionService.create(formData);
      toast.success('Transaction logged successfully');
      setIsModalOpen(false);
      fetchDashboardData();
    } catch (err) {
      const msg = err.response?.data?.message || 'Failed to create transaction';
      toast.error(msg);
    } finally {
      setSubmitting(false);
    }
  };

  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return 'Good morning';
    if (hour < 17) return 'Good afternoon';
    return 'Good evening';
  };

  const formattedDate = new Intl.DateTimeFormat('en-IN', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }).format(new Date());

  const liveTotalBalance =
    accounts.length > 0
      ? accounts.reduce((sum, acc) => sum + (acc.balance || 0), 0)
      : (summary.totalBalance ?? summary.netSavings ?? 0);

  const liveLiquidBalance =
    accounts.length > 0
      ? accounts.filter((acc) => acc.type !== 'credit_card').reduce((sum, acc) => sum + (acc.balance || 0), 0)
      : (summary.liquidBalance ?? liveTotalBalance);

  const liveBankLiquidity =
    accounts.length > 0
      ? accounts
          .filter((acc) => ['bank', 'bank_account', 'savings', 'investment'].includes(acc.type))
          .reduce((sum, acc) => sum + (acc.balance || 0), 0)
      : (summary.bankLiquidity ?? 0);

  const liveCashLiquidity =
    accounts.length > 0
      ? accounts
          .filter((acc) => ['cash', 'wallet', 'other'].includes(acc.type))
          .reduce((sum, acc) => sum + (acc.balance || 0), 0)
      : (summary.cashLiquidity ?? 0);

  const savingsRate =
    summary.totalIncome > 0
      ? Math.max(0, Math.round(((summary.totalIncome - summary.totalExpenses) / summary.totalIncome) * 100))
      : 0;

  const overallBudget = budgets.find((b) => b.category === 'overall');
  const remainingBudget = overallBudget
    ? overallBudget.remaining ?? Math.max(0, (overallBudget.amount || 0) - (overallBudget.spent || 0))
    : budgets.reduce(
        (sum, b) => sum + (b.remaining ?? Math.max(0, (b.amount || 0) - (b.spent || 0))),
        0
      );
  const monthlyBudgetTotal = overallBudget
    ? overallBudget.amount || 0
    : budgets.reduce((sum, b) => sum + (b.amount || 0), 0);
  const monthlyBudgetSpent = overallBudget
    ? overallBudget.spent || 0
    : budgets.reduce((sum, b) => sum + (b.spent || 0), 0);
  const budgetUsedPct =
    monthlyBudgetTotal > 0 ? Math.round((monthlyBudgetSpent / monthlyBudgetTotal) * 100) : 0;

  const firstName = user?.name ? user.name.split(' ')[0] : '';

  return (
    <div className="space-y-8 pb-12">
      {/* ============================================================== */}
      {/* 1. HERO SECTION: Classy Warm-Orange Editorial 3D Showcase     */}
      {/* ============================================================== */}
      <motion.section
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
        className="relative rounded-3xl overflow-hidden bg-gradient-to-br from-[#FFFDF9] via-[#FFF6EE] to-[#FFEAD8] dark:from-[#121C30] dark:via-[#17233B] dark:to-[#211A2E] text-slate-900 dark:text-white border border-[#FF7417]/20 dark:border-white/10 shadow-[0_24px_60px_-20px_rgba(244,81,30,0.18)] dark:shadow-[0_24px_60px_-20px_rgba(0,0,0,0.6)] p-6 sm:p-8 xl:p-10"
      >
        {/* Subtle Editorial Dot Grid & Warm Ambient Orange Glows */}
        <div
          className="absolute inset-0 opacity-[0.06] dark:opacity-[0.08] pointer-events-none"
          style={{
            backgroundImage: 'radial-gradient(#F4511E 1px, transparent 1px)',
            backgroundSize: '24px 24px',
          }}
        />
        <div className="absolute -top-28 -right-24 w-[28rem] h-[28rem] bg-[#FF7417]/20 dark:bg-[#FF7417]/25 rounded-full blur-[110px] pointer-events-none" />
        <div className="absolute -bottom-28 left-1/4 w-80 h-80 bg-amber-400/15 dark:bg-[#F4511E]/15 rounded-full blur-[95px] pointer-events-none" />

        {/* Floating 3D Financial Illustrations (Desktop / Tablet) */}
        <motion.div
          animate={{ y: [-6, 6, -6], rotate: [0, 6, 0] }}
          transition={{ repeat: Infinity, duration: 5, ease: 'easeInOut' }}
          className="hidden lg:flex absolute top-6 right-[36%] z-10 w-12 h-12 rounded-2xl bg-white/80 dark:bg-white/10 backdrop-blur-md border border-[#FF7417]/20 dark:border-white/15 items-center justify-center shadow-lg pointer-events-none"
        >
          <Coins className="w-6 h-6 text-[#FF7417]" />
        </motion.div>

        <motion.div
          animate={{ y: [5, -7, 5], rotate: [0, -5, 0] }}
          transition={{ repeat: Infinity, duration: 6, ease: 'easeInOut' }}
          className="hidden lg:flex absolute bottom-6 right-[39%] z-10 px-3.5 py-2 rounded-2xl bg-white/85 dark:bg-navy-900/75 backdrop-blur-md border border-[#FF7417]/15 dark:border-white/15 items-center gap-2 shadow-lg pointer-events-none"
        >
          <ShieldCheck className="w-4 h-4 text-[#16A36A]" />
          <span className="text-[11px] font-bold tracking-wide text-slate-800 dark:text-white/95">
            Live Ledger Sync
          </span>
        </motion.div>

        <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          {/* Left Column: Welcome Copy, Date, Balance & Primary CTA */}
          <div className="lg:col-span-7 space-y-5">
            <div className="flex flex-wrap items-center gap-2.5">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#FF7417]/10 dark:bg-[#FF7417]/20 border border-[#FF7417]/25 text-xs font-bold tracking-wide text-[#F4511E] dark:text-[#FF9E5E] shadow-sm">
                <Sparkles className="w-3.5 h-3.5 text-[#FF7417]" />
                <span>ExpenseFlow Command Center</span>
              </span>
              <span className="text-xs font-medium text-slate-500 dark:text-slate-300 flex items-center gap-1.5">
                <Calendar className="w-3.5 h-3.5 text-[#FF7417]" />
                <span>{formattedDate}</span>
              </span>
            </div>

            <div>
              <h2 className="text-3xl sm:text-4xl xl:text-5xl font-extrabold font-display tracking-tight text-navy-900 dark:text-white leading-tight">
                Welcome back
                {firstName ? (
                  <>
                    ,{' '}
                    <span className="bg-gradient-to-r from-[#FF7417] to-[#F4511E] bg-clip-text text-transparent">
                      {firstName}
                    </span>
                  </>
                ) : (
                  '!'
                )}
                {firstName ? '!' : ''}
              </h2>
              <p className="mt-2 text-sm sm:text-base text-slate-600 dark:text-slate-300 font-sans max-w-xl">
                Take control of your finances with ExpenseFlow.
              </p>
            </div>

            {/* Quick Metrics Strip inside Hero */}
            <div className="flex flex-wrap items-center gap-4 pt-1">
              <div className="px-4 py-3 rounded-2xl bg-white/80 dark:bg-white/[0.06] backdrop-blur-md border border-[#FF7417]/15 dark:border-white/10 shadow-sm">
                <span className="text-[10px] uppercase tracking-wider text-slate-500 dark:text-slate-400 font-bold block">
                  Net Portfolio Worth
                </span>
                <span className="text-2xl sm:text-3xl font-extrabold font-display text-navy-900 dark:text-white tracking-tight">
                  <AnimatedCounter value={liveTotalBalance} />
                </span>
              </div>

              <div className="px-4 py-3 rounded-2xl bg-white/70 dark:bg-white/[0.06] backdrop-blur-md border border-slate-200/80 dark:border-white/10 shadow-sm">
                <span className="text-[10px] uppercase tracking-wider text-slate-500 dark:text-slate-400 font-bold block">
                  Savings Rate
                </span>
                <div className="flex items-baseline gap-1.5">
                  <span className="text-2xl font-extrabold font-display text-[#16A36A] dark:text-emerald-400 tracking-tight">
                    {savingsRate}%
                  </span>
                  <span className="text-xs text-slate-500 dark:text-slate-400">retained</span>
                </div>
              </div>
            </div>

            {/* Action Button */}
            <div className="flex flex-wrap items-center gap-3 pt-1">
              <motion.button
                type="button"
                onClick={() => setIsModalOpen(true)}
                whileHover={{ scale: 1.03, y: -2 }}
                whileTap={{ scale: 0.97 }}
                className="inline-flex items-center gap-2 px-6 py-3 rounded-2xl bg-gradient-to-r from-[#FF7417] to-[#F4511E] hover:from-[#F4511E] hover:to-[#E04312] text-white font-display font-bold text-sm shadow-[0_12px_28px_-6px_rgba(244,81,30,0.45)] transition-all"
              >
                <Plus className="w-4 h-4 text-white" />
                <span>Add Transaction</span>
              </motion.button>
            </div>
          </div>

          {/* Right Column: 3D Interactive Floating Card Visual */}
          <div className="lg:col-span-5 flex justify-center lg:justify-end">
            <CreditCard3D
              balance={liveLiquidBalance}
              userName={user?.name || 'ExpenseFlow Member'}
              accountNumber={accounts[0]?._id ? accounts[0]._id.slice(-4) : '8842'}
              accountsCount={accounts.length}
              loading={loading}
              bankLiquidity={liveBankLiquidity}
              cashLiquidity={liveCashLiquidity}
            />
          </div>
        </div>
      </motion.section>

      {/* ============================================================== */}
      {/* 2. CRITICAL BUDGET WARNINGS (if any threshold >= 75%)         */}
      {/* ============================================================== */}
      {budgetWarnings.length > 0 && (
        <div className="p-4 sm:p-5 rounded-2xl bg-amber-500/10 dark:bg-amber-500/15 border border-amber-500/30 text-amber-900 dark:text-amber-200 shadow-sm flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-amber-500 text-white flex items-center justify-center shrink-0 shadow-sm">
              <ShieldAlert className="w-5 h-5" />
            </div>
            <div>
              <p className="text-sm font-bold font-display">
                Budget Threshold Warning: {budgetWarnings.length} category{budgetWarnings.length > 1 ? 'ies' : ''} near or exceeding limits!
              </p>
              <p className="text-xs text-amber-700 dark:text-amber-300 mt-0.5">
                {budgetWarnings.map((b) => `${b.category} (${b.percentage?.toFixed(0)}%)`).join(', ')}
              </p>
            </div>
          </div>
          <a
            href="/budgets"
            className="text-xs font-bold text-amber-700 dark:text-amber-300 hover:text-amber-900 dark:hover:text-amber-100 flex items-center gap-1 shrink-0"
          >
            Review Budgets
            <ArrowRight className="w-3.5 h-3.5" />
          </a>
        </div>
      )}

      {/* ============================================================== */}
      {/* 3. CORE METRIC STATS CARDS (Actual Backend Data + Counters)    */}
      {/* ============================================================== */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35, delay: 0.05 }}
        >
          <StatsCard
            title="Total Balance"
            value={formatCurrency(liveTotalBalance)}
            numericValue={liveTotalBalance}
            icon={Wallet}
            featured={true}
            badge={`${accounts.length} Account${accounts.length === 1 ? '' : 's'}`}
            subtitle="Consolidated across accounts"
          />
        </motion.div>
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35, delay: 0.12 }}
        >
          <StatsCard
            title="Total Income"
            value={formatCurrency(summary.totalIncome)}
            numericValue={summary.totalIncome}
            icon={TrendingUp}
            color="income"
            badge="Credits"
            subtitle="Total recorded inflows"
          />
        </motion.div>
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35, delay: 0.19 }}
        >
          <StatsCard
            title="Total Expenses"
            value={formatCurrency(summary.totalExpenses)}
            numericValue={summary.totalExpenses}
            icon={TrendingDown}
            color="expense"
            badge="Debits"
            subtitle="Total recorded outflows"
          />
        </motion.div>
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35, delay: 0.26 }}
        >
          <StatsCard
            title="Remaining Budget"
            value={formatCurrency(remainingBudget)}
            numericValue={remainingBudget}
            icon={Target}
            color="purple"
            badge={budgets.length > 0 ? `${budgetUsedPct}% Used` : 'No Cap Set'}
            subtitle={
              budgets.length > 0
                ? `of ${formatCurrency(monthlyBudgetTotal)} monthly budget`
                : 'Set a budget to track'
            }
          />
        </motion.div>
      </div>

      {/* ============================================================== */}
      {/* 4. ANALYTICS CHARTS GRID                                       */}
      {/* ============================================================== */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-8">
          <IncomeExpenseChart data={trends} />
        </div>
        <div className="lg:col-span-4">
          <CategoryChart data={categories} />
        </div>
      </div>

      {/* ============================================================== */}
      {/* 5. ACCOUNTS, SAVINGS GOALS & RECENT LEDGER ACTIVITY            */}
      {/* ============================================================== */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-4 space-y-6">
          <AccountOverview accounts={accounts} />

          {/* Savings Goals Progress Card */}
          <div className="card-3d p-6">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h3 className="text-base font-bold font-display text-slate-900 dark:text-cream-50">
                  Savings Goals
                </h3>
                <p className="text-xs text-slate-400 dark:text-slate-500">
                  Live target progress
                </p>
              </div>
              <Link
                to="/goals"
                className="inline-flex items-center gap-1 text-xs font-bold text-[#FF7417] hover:text-[#F4511E] transition-colors"
              >
                Manage
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>

            {goals.length === 0 ? (
              <div className="text-center py-6">
                <div className="w-11 h-11 rounded-2xl bg-[#8067D8]/10 text-[#8067D8] flex items-center justify-center mx-auto mb-2.5">
                  <Target className="w-5 h-5" />
                </div>
                <p className="text-sm font-semibold text-slate-700 dark:text-cream-100">
                  No savings goals yet
                </p>
                <Link
                  to="/goals"
                  className="inline-block mt-2 text-xs font-bold text-[#FF7417] hover:underline"
                >
                  Create your first goal →
                </Link>
              </div>
            ) : (
              <div className="space-y-4">
                {goals.slice(0, 3).map((goal) => {
                  const target = goal.targetAmount || 1;
                  const current = goal.currentAmount || 0;
                  const pct = Math.min(100, Math.round((current / target) * 100));
                  return (
                    <div key={goal._id} className="space-y-1.5">
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-bold text-slate-800 dark:text-cream-100 truncate pr-2">
                          {goal.name}
                        </span>
                        <span className="font-semibold text-[#8067D8] shrink-0">
                          {pct}%
                        </span>
                      </div>
                      <div className="h-2 w-full rounded-full bg-cream-200 dark:bg-navy-750 overflow-hidden">
                        <motion.div
                          initial={{ width: 0 }}
                          animate={{ width: `${pct}%` }}
                          transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
                          className="h-full rounded-full bg-gradient-to-r from-[#8067D8] to-[#4389E8]"
                        />
                      </div>
                      <div className="flex items-center justify-between text-[11px] text-slate-400">
                        <span>{formatCurrency(current)} saved</span>
                        <span>Goal: {formatCurrency(goal.targetAmount || 0)}</span>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
        <div className="lg:col-span-8">
          <RecentTransactions transactions={recentTransactions} loading={loading} />
        </div>
      </div>

      {/* ============================================================== */}
      {/* MODAL: ADD TRANSACTION                                         */}
      {/* ============================================================== */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title="Log New Transaction"
      >
        <TransactionForm
          accounts={accounts}
          customCategories={customCategories}
          onSubmit={handleCreateTransaction}
          onCancel={() => setIsModalOpen(false)}
          loading={submitting}
        />
      </Modal>
    </div>
  );
}

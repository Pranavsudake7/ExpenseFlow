import React, { useState } from 'react';
import {
  Search,
  Filter,
  X,
  ChevronDown,
  ChevronUp,
  Calendar,
  RotateCcw,
  Tag,
  Wallet,
  ArrowDownLeft,
  ArrowUpRight,
  SlidersHorizontal,
} from 'lucide-react';
import { EXPENSE_CATEGORIES, INCOME_CATEGORIES } from '../../utils/constants';

export default function TransactionFilters({
  filters = {},
  onFilterChange,
  accounts = [],
  categories: propCategories,
}) {
  const [showDateRange, setShowDateRange] = useState(
    Boolean(filters.startDate || filters.endDate)
  );

  const handleChange = (key, value) => {
    const updated = { ...filters, [key]: value };
    if (key === 'type') {
      updated.category = '';
    }
    onFilterChange(updated);
  };

  const clearFilters = () => {
    onFilterChange({
      search: '',
      type: '',
      category: '',
      account: '',
      startDate: '',
      endDate: '',
      minAmount: '',
      maxAmount: '',
    });
  };

  const hasActiveFilters = Object.entries(filters).some(
    ([k, v]) => !['page', 'limit'].includes(k) && v !== '' && v !== undefined && v !== null
  );

  const rawCategories =
    propCategories ||
    (filters.type === 'income'
      ? INCOME_CATEGORIES
      : filters.type === 'expense'
      ? EXPENSE_CATEGORIES
      : [...EXPENSE_CATEGORIES, ...INCOME_CATEGORIES]);

  const uniqueCategories = rawCategories.map((c) =>
    typeof c === 'object'
      ? { value: c.name || c.value, label: c.name || c.label }
      : { value: c, label: c }
  );

  return (
    <div className="card-3d p-4 sm:p-5 space-y-4 bg-white/95 dark:bg-navy-850/95 border border-cream-200/90 dark:border-navy-700/80 shadow-3d">
      {/* Decorative Filter Bar Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-cream-200/60 dark:border-navy-750/60">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-xl bg-brand-500/10 text-brand-600 dark:text-brand-400 flex items-center justify-center">
            <SlidersHorizontal className="w-4 h-4" />
          </div>
          <span className="text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-cream-100">
            Ledger Query & Filter
          </span>
          {hasActiveFilters && (
            <span className="px-2 py-0.5 rounded-full bg-brand-500/10 text-brand-600 dark:text-brand-400 text-[10px] font-bold font-mono">
              Active Filters
            </span>
          )}
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setShowDateRange((prev) => !prev)}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold border transition-colors ${
              showDateRange || filters.startDate || filters.endDate
                ? 'bg-brand-500/10 border-brand-500/30 text-brand-600 dark:text-brand-400'
                : 'bg-cream-100 dark:bg-navy-800 border-cream-200 dark:border-navy-700 text-slate-600 dark:text-slate-300 hover:bg-cream-200 dark:hover:bg-navy-750'
            }`}
          >
            <Calendar className="w-3.5 h-3.5" />
            <span>Date Range</span>
            {showDateRange ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
          </button>

          {hasActiveFilters && (
            <button
              type="button"
              onClick={clearFilters}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-rose-300 dark:border-rose-900/60 bg-rose-50 dark:bg-rose-950/30 text-rose-600 dark:text-rose-400 text-xs font-bold hover:bg-rose-100 dark:hover:bg-rose-900/40 transition-colors"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Reset</span>
            </button>
          )}
        </div>
      </div>

      {/* Primary Query Controls */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-3.5 items-end">
        {/* Search Field */}
        <div className="md:col-span-5">
          <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1.5">
            Search Ledger
          </label>
          <div className="relative">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <input
              type="text"
              placeholder="Search by notes or category..."
              value={filters.search || ''}
              onChange={(e) => handleChange('search', e.target.value)}
              className="w-full pl-10 pr-9 py-2.5 bg-cream-50/60 dark:bg-navy-900/60 border border-cream-200 dark:border-navy-700 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-brand-500/25 focus:border-brand-500 text-slate-900 dark:text-cream-50 placeholder-slate-400 transition-all"
            />
            {filters.search && (
              <button
                type="button"
                onClick={() => handleChange('search', '')}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 dark:hover:text-cream-100"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        </div>

        {/* Decorative Flow Type Segmented Switcher */}
        <div className="md:col-span-3">
          <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1.5">
            Flow Direction
          </label>
          <div className="grid grid-cols-3 p-1 rounded-xl bg-cream-100 dark:bg-navy-900 border border-cream-200 dark:border-navy-750 text-xs font-bold">
            <button
              type="button"
              onClick={() => handleChange('type', '')}
              className={`py-1.5 rounded-lg transition-all text-center ${
                !filters.type
                  ? 'bg-white dark:bg-navy-800 text-brand-600 dark:text-brand-400 shadow-sm'
                  : 'text-slate-500 hover:text-slate-800 dark:hover:text-cream-100'
              }`}
            >
              All
            </button>
            <button
              type="button"
              onClick={() => handleChange('type', 'income')}
              className={`py-1.5 rounded-lg transition-all text-center flex items-center justify-center gap-1 ${
                filters.type === 'income'
                  ? 'bg-emerald-500 text-white shadow-sm'
                  : 'text-slate-500 hover:text-emerald-600 dark:hover:text-emerald-400'
              }`}
            >
              <ArrowDownLeft className="w-3 h-3 stroke-[2.5]" />
              <span>In</span>
            </button>
            <button
              type="button"
              onClick={() => handleChange('type', 'expense')}
              className={`py-1.5 rounded-lg transition-all text-center flex items-center justify-center gap-1 ${
                filters.type === 'expense'
                  ? 'bg-rose-500 text-white shadow-sm'
                  : 'text-slate-500 hover:text-rose-600 dark:hover:text-rose-400'
              }`}
            >
              <ArrowUpRight className="w-3 h-3 stroke-[2.5]" />
              <span>Out</span>
            </button>
          </div>
        </div>

        {/* Category Dropdown */}
        <div className="md:col-span-2">
          <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1.5">
            Category
          </label>
          <div className="relative">
            <select
              value={filters.category || ''}
              onChange={(e) => handleChange('category', e.target.value)}
              className="w-full px-3 py-2.5 bg-cream-50/60 dark:bg-navy-900/60 border border-cream-200 dark:border-navy-700 rounded-xl text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-brand-500/25 focus:border-brand-500 text-slate-900 dark:text-cream-50 capitalize transition-all"
            >
              <option value="">All Categories</option>
              {uniqueCategories.map((cat, idx) => (
                <option key={`${cat.value}-${idx}`} value={cat.value}>
                  {cat.label}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Account Dropdown */}
        <div className="md:col-span-2">
          <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1.5">
            Account
          </label>
          <div className="relative">
            <select
              value={filters.account || ''}
              onChange={(e) => handleChange('account', e.target.value)}
              className="w-full px-3 py-2.5 bg-cream-50/60 dark:bg-navy-900/60 border border-cream-200 dark:border-navy-700 rounded-xl text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-brand-500/25 focus:border-brand-500 text-slate-900 dark:text-cream-50 transition-all"
            >
              <option value="">All Accounts</option>
              {accounts.map((acc) => (
                <option key={acc._id} value={acc._id}>
                  {acc.name}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Expandable Custom Date Range Selector */}
      {showDateRange && (
        <div className="pt-3 border-t border-cream-200/60 dark:border-navy-750/60 grid grid-cols-1 sm:grid-cols-2 gap-3.5">
          <div>
            <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1">
              Start Date
            </label>
            <input
              type="date"
              value={filters.startDate || ''}
              onChange={(e) => handleChange('startDate', e.target.value)}
              className="w-full px-3.5 py-2 bg-cream-50/60 dark:bg-navy-900/60 border border-cream-200 dark:border-navy-700 rounded-xl text-xs sm:text-sm text-slate-900 dark:text-cream-50 focus:outline-none focus:ring-2 focus:ring-brand-500/25 focus:border-brand-500"
            />
          </div>
          <div>
            <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1">
              End Date
            </label>
            <input
              type="date"
              value={filters.endDate || ''}
              onChange={(e) => handleChange('endDate', e.target.value)}
              className="w-full px-3.5 py-2 bg-cream-50/60 dark:bg-navy-900/60 border border-cream-200 dark:border-navy-700 rounded-xl text-xs sm:text-sm text-slate-900 dark:text-cream-50 focus:outline-none focus:ring-2 focus:ring-brand-500/25 focus:border-brand-500"
            />
          </div>
        </div>
      )}
    </div>
  );
}

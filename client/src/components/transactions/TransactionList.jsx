import React from 'react';
import {
  Pencil,
  Trash2,
  ArrowUpRight,
  ArrowDownLeft,
  Receipt,
  Tag,
  FileText,
  Calendar,
  Wallet,
  Coins,
  Utensils,
  Plane,
  ShoppingBag,
  Home,
  Film,
  HeartPulse,
  GraduationCap,
  Tv,
  IndianRupee,
  Briefcase,
  Gift,
  MoreHorizontal,
} from 'lucide-react';
import { formatCurrency, formatDate } from '../../utils/helpers';
import { TableRowSkeleton } from '../common/LoadingSkeleton';
import EmptyState from '../common/EmptyState';

// Category theme dictionary for decorative styling
const CATEGORY_STYLES = {
  food: { icon: Utensils, bg: 'bg-amber-500/10 dark:bg-amber-500/20', text: 'text-amber-600 dark:text-amber-400', border: 'border-amber-500/25' },
  health: { icon: HeartPulse, bg: 'bg-rose-500/10 dark:bg-rose-500/20', text: 'text-rose-600 dark:text-rose-400', border: 'border-rose-500/25' },
  bills: { icon: Receipt, bg: 'bg-blue-500/10 dark:bg-blue-500/20', text: 'text-blue-600 dark:text-blue-400', border: 'border-blue-500/25' },
  utilities: { icon: Receipt, bg: 'bg-cyan-500/10 dark:bg-cyan-500/20', text: 'text-cyan-600 dark:text-cyan-400', border: 'border-cyan-500/25' },
  rent: { icon: Home, bg: 'bg-indigo-500/10 dark:bg-indigo-500/20', text: 'text-indigo-600 dark:text-indigo-400', border: 'border-indigo-500/25' },
  shopping: { icon: ShoppingBag, bg: 'bg-purple-500/10 dark:bg-purple-500/20', text: 'text-purple-600 dark:text-purple-400', border: 'border-purple-500/25' },
  travel: { icon: Plane, bg: 'bg-teal-500/10 dark:bg-teal-500/20', text: 'text-teal-600 dark:text-teal-400', border: 'border-teal-500/25' },
  entertainment: { icon: Film, bg: 'bg-pink-500/10 dark:bg-pink-500/20', text: 'text-pink-600 dark:text-pink-400', border: 'border-pink-500/25' },
  education: { icon: GraduationCap, bg: 'bg-sky-500/10 dark:bg-sky-500/20', text: 'text-sky-600 dark:text-sky-400', border: 'border-sky-500/25' },
  subscription: { icon: Tv, bg: 'bg-violet-500/10 dark:bg-violet-500/20', text: 'text-violet-600 dark:text-violet-400', border: 'border-violet-500/25' },
  salary: { icon: IndianRupee, bg: 'bg-emerald-500/10 dark:bg-emerald-500/20', text: 'text-emerald-600 dark:text-emerald-400', border: 'border-emerald-500/25' },
  freelance: { icon: Briefcase, bg: 'bg-emerald-500/10 dark:bg-emerald-500/20', text: 'text-emerald-600 dark:text-emerald-400', border: 'border-emerald-500/25' },
  business: { icon: Briefcase, bg: 'bg-emerald-500/10 dark:bg-emerald-500/20', text: 'text-emerald-600 dark:text-emerald-400', border: 'border-emerald-500/25' },
  gift: { icon: Gift, bg: 'bg-orange-500/10 dark:bg-orange-500/20', text: 'text-orange-600 dark:text-orange-400', border: 'border-orange-500/25' },
};

const getCategoryStyle = (category, isIncome) => {
  const key = (category || '').toLowerCase();
  if (CATEGORY_STYLES[key]) return CATEGORY_STYLES[key];
  if (isIncome) {
    return { icon: ArrowDownLeft, bg: 'bg-emerald-500/10 dark:bg-emerald-500/20', text: 'text-emerald-600 dark:text-emerald-400', border: 'border-emerald-500/25' };
  }
  return { icon: ArrowUpRight, bg: 'bg-rose-500/10 dark:bg-rose-500/20', text: 'text-rose-600 dark:text-rose-400', border: 'border-rose-500/25' };
};

const TransactionRow = ({ transaction, onEdit, onDelete }) => {
  const isIncome = transaction.type === 'income';
  const style = getCategoryStyle(transaction.category, isIncome);
  const IconComponent = style.icon;

  return (
    <tr className="hover:bg-cream-100/50 dark:hover:bg-navy-800/60 transition-colors border-b border-cream-200/60 dark:border-navy-750/60 group">
      {/* Category with Decorative Emblem */}
      <td className="px-5 py-4 whitespace-nowrap">
        <div className="flex items-center gap-3">
          <div
            className={`w-10 h-10 rounded-2xl border flex items-center justify-center shrink-0 transition-transform duration-200 group-hover:scale-105 ${style.bg} ${style.text} ${style.border}`}
          >
            <IconComponent className="w-5 h-5 stroke-[2.2]" />
          </div>
          <div>
            <span className="text-sm font-bold font-display text-slate-900 dark:text-cream-50 capitalize block leading-snug">
              {transaction.category?.replace(/_/g, ' ')}
            </span>
            <span className="text-[11px] text-slate-400 font-mono block lg:hidden">
              {transaction.account?.name || 'General'}
            </span>
          </div>
        </div>
      </td>

      {/* Description / Note */}
      <td className="px-5 py-4">
        <span
          className={`text-sm block max-w-[260px] truncate ${
            transaction.note ? 'text-slate-700 dark:text-slate-300 font-medium' : 'text-slate-400 italic'
          }`}
          title={transaction.note || ''}
        >
          {transaction.note || '—'}
        </span>
      </td>

      {/* Date */}
      <td className="px-5 py-4 whitespace-nowrap text-xs font-semibold text-slate-500 dark:text-slate-400 font-mono">
        {formatDate(transaction.date)}
      </td>

      {/* Account Badge */}
      <td className="px-5 py-4 whitespace-nowrap">
        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-cream-100/90 dark:bg-navy-800 border border-cream-300/70 dark:border-navy-700 text-xs font-semibold text-slate-700 dark:text-slate-300">
          <span className="w-1.5 h-1.5 rounded-full bg-brand-500" />
          <span>{transaction.account?.name || 'Account'}</span>
        </span>
      </td>

      {/* Amount with High-Contrast Typography */}
      <td className="px-5 py-4 whitespace-nowrap text-right">
        <span
          className={`text-sm sm:text-base font-extrabold font-display tracking-tight ${
            isIncome ? 'text-emerald-600 dark:text-emerald-400' : 'text-rose-600 dark:text-rose-400'
          }`}
        >
          {isIncome ? '+' : '-'}{formatCurrency(transaction.amount)}
        </span>
      </td>

      {/* Action Buttons */}
      <td className="px-5 py-4 whitespace-nowrap text-right">
        <div className="flex items-center justify-end gap-1">
          <button
            type="button"
            onClick={() => onEdit(transaction)}
            className="p-2 text-slate-400 hover:text-brand-500 hover:bg-brand-500/10 rounded-xl transition-colors"
            title="Edit"
            aria-label="Edit transaction"
          >
            <Pencil className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => onDelete(transaction._id)}
            className="p-2 text-slate-400 hover:text-rose-500 hover:bg-rose-500/10 rounded-xl transition-colors"
            title="Delete"
            aria-label="Delete transaction"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        </div>
      </td>
    </tr>
  );
};

const TransactionCard = ({ transaction, onEdit, onDelete }) => {
  const isIncome = transaction.type === 'income';
  const style = getCategoryStyle(transaction.category, isIncome);
  const IconComponent = style.icon;

  return (
    <div
      className={`card-3d p-4 border-l-4 transition-all ${
        isIncome ? 'border-l-emerald-500' : 'border-l-rose-500'
      }`}
    >
      <div className="flex items-start justify-between">
        <div className="flex items-center gap-3">
          <div
            className={`w-11 h-11 rounded-2xl border flex items-center justify-center shrink-0 ${style.bg} ${style.text} ${style.border}`}
          >
            <IconComponent className="w-5 h-5 stroke-[2.2]" />
          </div>
          <div>
            <p className="text-sm font-bold font-display text-slate-900 dark:text-cream-50 capitalize">
              {transaction.category?.replace(/_/g, ' ')}
            </p>
            <p className="text-xs text-slate-400 mt-0.5">{transaction.account?.name || 'General'}</p>
          </div>
        </div>
        <span
          className={`text-sm sm:text-base font-extrabold font-display ${
            isIncome ? 'text-emerald-600 dark:text-emerald-400' : 'text-rose-600 dark:text-rose-400'
          }`}
        >
          {isIncome ? '+' : '-'}{formatCurrency(transaction.amount)}
        </span>
      </div>

      {transaction.note && (
        <p className="text-xs text-slate-600 dark:text-slate-300 mt-2.5 truncate">{transaction.note}</p>
      )}

      <div className="flex items-center justify-between mt-3 pt-3 border-t border-cream-200/60 dark:border-navy-750/60">
        <span className="text-[11px] font-mono text-slate-400 font-semibold">{formatDate(transaction.date)}</span>
        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={() => onEdit(transaction)}
            className="p-1.5 text-slate-400 hover:text-brand-500 hover:bg-brand-500/10 rounded-lg transition-colors"
            title="Edit"
            aria-label="Edit transaction"
          >
            <Pencil className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => onDelete(transaction._id)}
            className="p-1.5 text-slate-400 hover:text-rose-500 hover:bg-rose-500/10 rounded-lg transition-colors"
            title="Delete"
            aria-label="Delete transaction"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
};

export default function TransactionList({
  transactions = [],
  onEdit,
  onDelete,
  loading = false,
}) {
  if (loading) {
    return (
      <div className="card-3d overflow-hidden">
        <div className="hidden md:block">
          <table className="w-full">
            <tbody className="divide-y divide-cream-100 dark:divide-navy-750">
              {Array.from({ length: 5 }).map((_, i) => (
                <TableRowSkeleton key={i} columns={6} />
              ))}
            </tbody>
          </table>
        </div>
        <div className="md:hidden space-y-3 p-4">
          {Array.from({ length: 3 }).map((_, i) => (
            <div key={i} className="h-24 bg-cream-200/50 dark:bg-navy-750/50 rounded-2xl animate-pulse" />
          ))}
        </div>
      </div>
    );
  }

  if (!transactions.length) {
    return (
      <div className="card-3d p-12 text-center bg-white/90 dark:bg-navy-850/90 border border-cream-200/90 dark:border-navy-700/80">
        <EmptyState
          icon={Receipt}
          title="No transactions found"
          description="Try adjusting your filter parameters or record a new transaction to populate the ledger."
        />
      </div>
    );
  }

  return (
    <div>
      {/* Desktop Table View */}
      <div className="hidden md:block card-3d overflow-hidden bg-white/95 dark:bg-navy-850/95 border border-cream-200/90 dark:border-navy-700/80 shadow-3d">
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr className="border-b border-cream-200/90 dark:border-navy-750 bg-gradient-to-r from-cream-100/90 via-cream-50 to-cream-100/90 dark:from-navy-800 dark:via-navy-850 dark:to-navy-800 text-[10px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                <th className="px-5 py-3.5 flex items-center gap-1.5">
                  <Tag className="w-3 h-3 text-slate-400" />
                  <span>Category</span>
                </th>
                <th className="px-5 py-3.5">
                  <span className="flex items-center gap-1.5">
                    <FileText className="w-3 h-3 text-slate-400" />
                    <span>Description</span>
                  </span>
                </th>
                <th className="px-5 py-3.5">
                  <span className="flex items-center gap-1.5">
                    <Calendar className="w-3 h-3 text-slate-400" />
                    <span>Date</span>
                  </span>
                </th>
                <th className="px-5 py-3.5">
                  <span className="flex items-center gap-1.5">
                    <Wallet className="w-3 h-3 text-slate-400" />
                    <span>Account</span>
                  </span>
                </th>
                <th className="px-5 py-3.5 text-right">
                  <span className="flex items-center justify-end gap-1.5">
                    <Coins className="w-3 h-3 text-slate-400" />
                    <span>Amount</span>
                  </span>
                </th>
                <th className="px-5 py-3.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {transactions.map((transaction) => (
                <TransactionRow
                  key={transaction._id}
                  transaction={transaction}
                  onEdit={onEdit}
                  onDelete={onDelete}
                />
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Mobile Card List View */}
      <div className="md:hidden space-y-3">
        {transactions.map((transaction) => (
          <TransactionCard
            key={transaction._id}
            transaction={transaction}
            onEdit={onEdit}
            onDelete={onDelete}
          />
        ))}
      </div>
    </div>
  );
}

import {
  Pencil,
  Trash2,
  ArrowUpRight,
  ArrowDownRight,
  RefreshCw,
  Calendar,
  Wallet,
  Clock,
} from 'lucide-react';
import { formatCurrency, formatDate } from '../../utils/helpers';

const FREQUENCY_LABELS = {
  daily: 'Daily',
  weekly: 'Weekly',
  biweekly: 'Bi-Weekly',
  monthly: 'Monthly',
  quarterly: 'Quarterly',
  yearly: 'Yearly',
};

const RecurringCard = ({ recurring, onEdit, onDelete }) => {
  const {
    type,
    amount,
    category,
    frequency,
    account,
    note,
    nextDate,
    startDate,
    endDate,
    isActive = true,
  } = recurring;

  const isIncome = type === 'income';

  return (
    <div
      className={`card-interactive p-6 relative overflow-hidden group ${
        isActive ? '' : 'opacity-60'
      }`}
    >
      {/* Header */}
      <div className="flex items-start justify-between mb-4">
        <div className="flex items-center gap-3.5">
          <span
            className={`inline-flex items-center justify-center w-11 h-11 rounded-2xl border ${
              isIncome
                ? 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/20'
                : 'bg-rose-500/10 text-rose-600 dark:text-rose-400 border-rose-500/20'
            }`}
          >
            {isIncome ? (
              <ArrowUpRight className="w-5 h-5 stroke-[2.5]" />
            ) : (
              <ArrowDownRight className="w-5 h-5 stroke-[2.5]" />
            )}
          </span>

          <div>
            <div className="flex items-center gap-2">
              <span
                className={`text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full ${
                  isIncome
                    ? 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400'
                    : 'bg-rose-500/15 text-rose-600 dark:text-rose-400'
                }`}
              >
                {isIncome ? 'Credit' : 'Debit'}
              </span>
              <span className="glass-pill border-brand-500/30 text-brand-600 dark:text-brand-400 text-[10px] flex items-center gap-1">
                <RefreshCw className="w-3 h-3 animate-spin-slow" />
                {FREQUENCY_LABELS[frequency] || frequency}
              </span>
            </div>
            <h3 className="text-base font-bold font-display text-slate-900 dark:text-cream-50 capitalize mt-1.5">
              {category?.replace(/_/g, ' ')}
            </h3>
          </div>
        </div>

        <div className="flex items-center gap-1 opacity-80 sm:opacity-0 sm:group-hover:opacity-100 transition-opacity">
          <button
            onClick={() => onEdit(recurring)}
            className="p-2 text-slate-400 hover:text-brand-500 hover:bg-brand-500/10 rounded-xl transition-colors"
            title="Edit"
          >
            <Pencil className="w-4 h-4" />
          </button>
          <button
            onClick={() => onDelete(recurring._id)}
            className="p-2 text-slate-400 hover:text-rose-500 hover:bg-rose-500/10 rounded-xl transition-colors"
            title="Delete"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Amount Display */}
      <div className="mb-4">
        <p
          className={`text-2xl font-extrabold font-display tracking-tight ${
            isIncome ? 'text-emerald-600 dark:text-emerald-400' : 'text-rose-600 dark:text-rose-400'
          }`}
        >
          {isIncome ? '+' : '-'}{formatCurrency(amount)}
        </p>
      </div>

      {/* Metadata strip */}
      <div className="space-y-2 p-3 rounded-2xl bg-white/70 dark:bg-navy-850/80 border border-cream-200 dark:border-navy-700/60 text-xs">
        <div className="flex items-center justify-between text-slate-500 dark:text-slate-400">
          <div className="flex items-center gap-1.5">
            <Wallet className="w-3.5 h-3.5 text-slate-400" />
            <span>Account:</span>
          </div>
          <span className="font-semibold text-slate-800 dark:text-cream-100">
            {account?.name || 'Main Account'}
          </span>
        </div>

        {nextDate && (
          <div className="flex items-center justify-between text-slate-500 dark:text-slate-400">
            <div className="flex items-center gap-1.5">
              <Clock className="w-3.5 h-3.5 text-brand-500" />
              <span>Next Run:</span>
            </div>
            <span className="font-mono font-medium text-slate-800 dark:text-cream-100">
              {formatDate(nextDate)}
            </span>
          </div>
        )}
      </div>

      {note && (
        <p className="text-xs text-slate-400 mt-3 truncate">{note}</p>
      )}
    </div>
  );
};

export default RecurringCard;

import { Link } from 'react-router-dom';
import { ArrowUpRight, ArrowDownRight, ArrowRight, Receipt, Clock } from 'lucide-react';
import { formatCurrency, getRelativeDate, getCategoryIcon } from '../../utils/helpers';

const SkeletonItem = () => (
  <div className="flex items-center gap-4 p-4 animate-pulse">
    <div className="w-11 h-11 bg-cream-200 dark:bg-navy-750 rounded-2xl" />
    <div className="flex-1 space-y-2">
      <div className="h-4 bg-cream-200 dark:bg-navy-750 rounded w-28" />
      <div className="h-3 bg-cream-100 dark:bg-navy-800 rounded w-36" />
    </div>
    <div className="h-4 bg-cream-200 dark:bg-navy-750 rounded w-20" />
  </div>
);

const RecentTransactions = ({ transactions = [], loading = false }) => {
  if (loading) {
    return (
      <div className="card-3d overflow-hidden">
        <div className="px-6 py-4 border-b border-cream-200 dark:border-navy-750">
          <h3 className="text-base font-bold font-display text-slate-900 dark:text-cream-50">
            Recent Activity
          </h3>
        </div>
        <div className="divide-y divide-cream-100 dark:divide-navy-750/50">
          {Array.from({ length: 5 }).map((_, i) => (
            <SkeletonItem key={i} />
          ))}
        </div>
      </div>
    );
  }

  if (!transactions.length) {
    return (
      <div className="card-3d overflow-hidden">
        <div className="px-6 py-4 border-b border-cream-200 dark:border-navy-750 flex items-center justify-between">
          <h3 className="text-base font-bold font-display text-slate-900 dark:text-cream-50">
            Recent Activity
          </h3>
        </div>
        <div className="p-10 text-center">
          <div className="w-14 h-14 bg-brand-500/10 text-brand-500 rounded-3xl flex items-center justify-center mx-auto mb-3 shadow-inner">
            <Receipt className="w-7 h-7" />
          </div>
          <p className="text-sm font-semibold text-slate-800 dark:text-cream-100">
            No recent activity recorded
          </p>
          <p className="text-xs text-slate-400 mt-1">
            Add an expense or income entry to see your ledger stream in real-time.
          </p>
        </div>
      </div>
    );
  }

  const displayTransactions = transactions.slice(0, 8);

  return (
    <div className="card-3d overflow-hidden h-full flex flex-col">
      <div className="px-6 py-4 border-b border-cream-200 dark:border-navy-750 flex items-center justify-between">
        <div>
          <h3 className="text-base font-bold font-display text-slate-900 dark:text-cream-50">
            Recent Transactions
          </h3>
          <p className="text-xs text-slate-400 dark:text-slate-500">Live transaction stream</p>
        </div>
        <Link
          to="/transactions"
          className="inline-flex items-center gap-1.5 text-xs font-bold text-brand-600 dark:text-brand-400 hover:text-brand-700 dark:hover:text-brand-300 transition-colors"
        >
          View Full Ledger
          <ArrowRight className="w-3.5 h-3.5" />
        </Link>
      </div>

      <div className="divide-y divide-cream-200/50 dark:divide-navy-750/60">
        {displayTransactions.map((txn) => {
          const isIncome = txn.type === 'income';
          const CategoryIcon = getCategoryIcon(txn.category);

          return (
            <div
              key={txn._id}
              className="flex items-center justify-between p-4 px-6 hover:bg-cream-100/60 dark:hover:bg-navy-750/40 transition-colors group"
            >
              <div className="flex items-center gap-3.5 min-w-0">
                <div
                  className={`w-11 h-11 rounded-2xl flex items-center justify-center shrink-0 transition-transform duration-200 group-hover:scale-105 ${
                    isIncome
                      ? 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20'
                      : 'bg-rose-500/10 text-rose-600 dark:text-rose-400 border border-rose-500/20'
                  }`}
                >
                  {CategoryIcon ? (
                    <CategoryIcon className="w-5 h-5" />
                  ) : isIncome ? (
                    <ArrowUpRight className="w-5 h-5 stroke-[2.5]" />
                  ) : (
                    <ArrowDownRight className="w-5 h-5 stroke-[2.5]" />
                  )}
                </div>

                <div className="min-w-0">
                  <p className="text-sm font-bold font-display text-slate-900 dark:text-cream-50 capitalize truncate">
                    {txn.category?.replace(/_/g, ' ')}
                  </p>
                  <p className="text-xs text-slate-400 truncate flex items-center gap-1.5 mt-0.5">
                    <Clock className="w-3 h-3 text-slate-400" />
                    <span>{getRelativeDate(txn.date)}</span>
                    {txn.note && (
                      <>
                        <span>•</span>
                        <span className="truncate">{txn.note}</span>
                      </>
                    )}
                  </p>
                </div>
              </div>

              <div className="text-right shrink-0 pl-4">
                <p
                  className={`text-sm font-extrabold font-display ${
                    isIncome ? 'text-emerald-600 dark:text-emerald-400' : 'text-rose-600 dark:text-rose-400'
                  }`}
                >
                  {isIncome ? '+' : '-'}{formatCurrency(txn.amount)}
                </p>
                {txn.account && (
                  <span className="text-[10px] uppercase tracking-wider text-slate-400 block mt-0.5">
                    {txn.account.name || 'Main Account'}
                  </span>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default RecentTransactions;

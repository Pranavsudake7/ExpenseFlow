import { Pencil, Trash2, PlusCircle, Target, Calendar, TrendingUp, Sparkles, CheckCircle2 } from 'lucide-react';
import { formatCurrency, formatDate } from '../../utils/helpers';

const GoalCard = ({ goal, onEdit, onDelete, onAddFunds }) => {
  const {
    name,
    targetAmount = 0,
    currentAmount = 0,
    progress = 0,
    remaining = 0,
    targetDate,
    daysLeft,
    description,
  } = goal;

  const percentage = Math.min(progress, 100);
  const isCompleted = progress >= 100;

  const getProgressColor = () => {
    if (isCompleted) return 'bg-emerald-500';
    if (progress >= 75) return 'bg-brand-500';
    if (progress >= 50) return 'bg-brand-orange';
    if (progress >= 25) return 'bg-amber-500';
    return 'bg-slate-400';
  };

  return (
    <div className="card-interactive p-6 relative overflow-hidden group">
      {/* Header */}
      <div className="flex items-start justify-between mb-4">
        <div className="flex items-center gap-3.5">
          <span
            className={`inline-flex items-center justify-center w-11 h-11 rounded-2xl border ${
              isCompleted
                ? 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/20'
                : 'bg-brand-500/10 text-brand-600 dark:text-brand-400 border-brand-500/20'
            }`}
          >
            {isCompleted ? <CheckCircle2 className="w-5 h-5" /> : <Target className="w-5 h-5 stroke-[2.2]" />}
          </span>
          <div>
            <h3 className="text-base font-bold font-display text-slate-900 dark:text-cream-50 leading-tight">
              {name}
            </h3>
            {description && (
              <p className="text-xs text-slate-400 mt-0.5 line-clamp-1">{description}</p>
            )}
          </div>
        </div>

        <div className="flex items-center gap-1 opacity-80 sm:opacity-0 sm:group-hover:opacity-100 transition-opacity">
          <button
            onClick={() => onEdit(goal)}
            className="p-2 text-slate-400 hover:text-brand-500 hover:bg-brand-500/10 rounded-xl transition-colors"
            title="Edit"
          >
            <Pencil className="w-4 h-4" />
          </button>
          <button
            onClick={() => onDelete(goal._id)}
            className="p-2 text-slate-400 hover:text-rose-500 hover:bg-rose-500/10 rounded-xl transition-colors"
            title="Delete"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Progress Bar */}
      <div className="mb-4">
        <div className="flex items-center justify-between mb-1.5 text-xs font-semibold">
          <span className="text-slate-400">Target Progress</span>
          <span className={`font-bold font-display ${isCompleted ? 'text-emerald-600 dark:text-emerald-400' : 'text-brand-600 dark:text-brand-400'}`}>
            {progress.toFixed(1)}%
          </span>
        </div>
        <div className="w-full bg-cream-200/80 dark:bg-navy-700/80 rounded-full h-3 overflow-hidden p-0.5">
          <div
            className={`h-full rounded-full transition-all duration-700 ${getProgressColor()}`}
            style={{ width: `${percentage}%` }}
          />
        </div>
      </div>

      {/* Amounts Grid */}
      <div className="grid grid-cols-2 gap-2.5 p-3.5 rounded-2xl bg-white/70 dark:bg-navy-850/80 border border-cream-200 dark:border-navy-700/60 mb-4">
        <div>
          <p className="text-[10px] uppercase font-semibold text-slate-400 tracking-wider">Accumulated</p>
          <p className="text-sm font-extrabold font-display text-slate-900 dark:text-cream-50 mt-0.5">
            {formatCurrency(currentAmount)}
          </p>
        </div>
        <div>
          <p className="text-[10px] uppercase font-semibold text-slate-400 tracking-wider">Target Objective</p>
          <p className="text-sm font-extrabold font-display text-slate-900 dark:text-cream-50 mt-0.5">
            {formatCurrency(targetAmount)}
          </p>
        </div>
      </div>

      {/* Remaining & Deadline */}
      <div className="flex items-center justify-between text-xs mb-4">
        <div>
          <span className="text-slate-400">Remaining: </span>
          <span className="font-bold font-display text-slate-900 dark:text-cream-50">
            {formatCurrency(Math.max(remaining, 0))}
          </span>
        </div>
        {targetDate && (
          <div className="flex items-center gap-1 text-slate-400">
            <Calendar className="w-3.5 h-3.5" />
            <span className="font-mono text-[11px]">{formatDate(targetDate)}</span>
          </div>
        )}
      </div>

      {/* Days Left badge */}
      {daysLeft !== undefined && daysLeft !== null && (
        <div className="mb-4">
          <span
            className={`inline-block text-[10px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-full ${
              daysLeft <= 0
                ? 'bg-rose-500/10 text-rose-500 border border-rose-500/20'
                : daysLeft <= 30
                ? 'bg-amber-500/10 text-amber-500 border border-amber-500/20'
                : 'glass-pill border-brand-500/30 text-brand-600 dark:text-brand-400'
            }`}
          >
            {daysLeft <= 0 ? 'Target Passed' : `${daysLeft} days remaining`}
          </span>
        </div>
      )}

      {/* Add Funds Button */}
      {!isCompleted ? (
        <button
          onClick={() => onAddFunds(goal)}
          className="w-full flex items-center justify-center gap-2 py-2.5 px-4 rounded-full bg-cream-200/80 dark:bg-navy-750 hover:bg-brand-500 hover:text-white dark:hover:bg-brand-500 text-slate-800 dark:text-cream-100 font-semibold text-xs transition-all duration-200 active:scale-95"
        >
          <PlusCircle className="w-4 h-4" />
          Deposit Funds
        </button>
      ) : (
        <div className="text-center py-2">
          <span className="inline-flex items-center gap-1.5 text-xs font-bold text-emerald-500">
            <Sparkles className="w-4 h-4" />
            Milestone Reached! 🎉
          </span>
        </div>
      )}
    </div>
  );
};

export default GoalCard;

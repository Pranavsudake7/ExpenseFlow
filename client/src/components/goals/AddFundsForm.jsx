import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { IndianRupee, Loader2, Target, PlusCircle } from 'lucide-react';
import { formatCurrency } from '../../utils/helpers';

const AddFundsForm = ({ onSubmit, goal, onCancel, loading = false }) => {
  const remainingAmount = Math.max((goal?.targetAmount || 0) - (goal?.currentAmount || 0), 0);

  const addFundsSchema = z.object({
    amount: z.coerce
      .number({ required_error: 'Amount is required', invalid_type_error: 'Enter a valid amount' })
      .positive('Amount must be positive')
      .max(remainingAmount || Infinity, `Amount cannot exceed remaining ${formatCurrency(remainingAmount)}`),
  });

  const {
    register,
    handleSubmit,
    reset,
    setValue,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(addFundsSchema),
    defaultValues: { amount: '' },
  });

  const handleFormSubmit = async (data) => {
    await onSubmit({ amount: Number(data.amount), goalId: goal?._id });
    reset({ amount: '' });
  };

  const setPresetAmount = (val) => {
    setValue('amount', Math.min(val, remainingAmount), { shouldValidate: true });
  };

  return (
    <form onSubmit={handleSubmit(handleFormSubmit)} className="space-y-5" noValidate>
      {/* Goal Summary Card */}
      <div className="rounded-2xl border border-brand-500/20 bg-gradient-to-br from-brand-500/10 via-cream-50 to-cream-100 dark:from-navy-800 dark:via-navy-850 dark:to-navy-900 p-4">
        <div className="flex items-center gap-3 mb-3">
          <div className="w-10 h-10 rounded-xl bg-brand-500/20 text-brand-600 dark:text-brand-400 flex items-center justify-center font-bold">
            <Target className="w-5 h-5 stroke-[2.5]" />
          </div>
          <div>
            <h4 className="text-sm font-display font-bold text-slate-900 dark:text-cream-50">{goal?.name || 'Goal'}</h4>
            <p className="text-xs text-slate-500 dark:text-slate-400">Allocate savings towards your target</p>
          </div>
        </div>
        <div className="grid grid-cols-3 gap-2 pt-2 border-t border-brand-500/15 text-center">
          <div className="p-2 rounded-xl bg-white/70 dark:bg-navy-800/70">
            <p className="text-[10px] uppercase font-semibold text-slate-400">Target</p>
            <p className="text-xs font-display font-bold text-slate-800 dark:text-cream-50">{formatCurrency(goal?.targetAmount || 0)}</p>
          </div>
          <div className="p-2 rounded-xl bg-white/70 dark:bg-navy-800/70">
            <p className="text-[10px] uppercase font-semibold text-slate-400">Saved</p>
            <p className="text-xs font-display font-bold text-emerald-600 dark:text-emerald-400">{formatCurrency(goal?.currentAmount || 0)}</p>
          </div>
          <div className="p-2 rounded-xl bg-white/70 dark:bg-navy-800/70">
            <p className="text-[10px] uppercase font-semibold text-slate-400">Remaining</p>
            <p className="text-xs font-display font-bold text-brand-600 dark:text-brand-400">{formatCurrency(remainingAmount)}</p>
          </div>
        </div>
      </div>

      {/* Amount Input */}
      <div>
        <label htmlFor="fundAmount" className="block text-xs font-semibold uppercase tracking-wider text-slate-700 dark:text-slate-300 mb-1.5">
          Deposit Amount (in ₹ Rupees)
        </label>
        <div className="relative">
          <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-brand-600 dark:text-brand-400 font-bold text-sm">
            <IndianRupee className="w-4 h-4 stroke-[2.5]" />
          </div>
          <input
            id="fundAmount"
            type="number"
            step="0.01"
            placeholder="0.00"
            {...register('amount', { valueAsNumber: true })}
            className={`w-full pl-10 pr-14 py-2.5 rounded-xl border bg-white dark:bg-navy-850 text-slate-900 dark:text-cream-50 text-sm font-display font-semibold transition-all focus:outline-none focus:ring-2 placeholder:text-slate-400 ${errors.amount
                ? 'border-rose-500 focus:ring-rose-500/20'
                : 'border-cream-200 dark:border-navy-700 focus:border-brand-500 focus:ring-brand-500/20'
              }`}
          />
          <div className="absolute inset-y-0 right-0 pr-3.5 flex items-center pointer-events-none text-xs font-mono font-bold text-slate-400">
            INR (₹)
          </div>
        </div>
        {errors.amount && <p className="mt-1 text-xs text-rose-500 font-medium">{errors.amount.message}</p>}
        <p className="mt-1 text-xs text-slate-400">
          Max allocation needed: <span className="font-semibold text-slate-600 dark:text-slate-300">{formatCurrency(remainingAmount)}</span>
        </p>
      </div>

      {/* Quick Amount Buttons */}
      <div>
        <span className="block text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-2">
          Quick Preset Amounts
        </span>
        <div className="flex flex-wrap gap-2">
          {[500, 1000, 2500, 5000, 10000]
            .filter((val) => val <= remainingAmount || val === 500)
            .map((val) => (
              <button
                key={val}
                type="button"
                onClick={() => setPresetAmount(val)}
                className="px-3.5 py-1.5 rounded-full border border-cream-200 dark:border-navy-700 bg-white dark:bg-navy-800 hover:border-brand-500 hover:text-brand-600 dark:hover:text-brand-400 text-xs font-semibold text-slate-700 dark:text-slate-300 transition-all active:scale-95 shadow-sm"
              >
                +₹{val.toLocaleString('en-IN')}
              </button>
            ))}
          {remainingAmount > 0 && (
            <button
              type="button"
              onClick={() => setPresetAmount(remainingAmount)}
              className="px-3.5 py-1.5 rounded-full border border-brand-500/30 bg-brand-500/10 hover:bg-brand-500/20 text-brand-600 dark:text-brand-400 text-xs font-bold transition-all active:scale-95"
            >
              Complete Goal ({formatCurrency(remainingAmount)})
            </button>
          )}
        </div>
      </div>

      {/* Actions */}
      <div className="flex gap-3 pt-2">
        <button
          type="submit"
          disabled={loading}
          className="flex-1 flex items-center justify-center gap-2 px-6 py-3 rounded-full bg-gradient-to-r from-brand-500 to-brand-600 hover:from-brand-600 hover:to-brand-700 text-white font-display font-bold text-sm shadow-pill-orange hover:shadow-glow-orange-lg disabled:opacity-50 transition-all duration-200 active:scale-95"
        >
          {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <PlusCircle className="w-4 h-4" />}
          Deposit Funds
        </button>
        {onCancel && (
          <button
            type="button"
            onClick={onCancel}
            className="px-5 py-3 rounded-full border border-cream-200 dark:border-navy-700 bg-cream-50 dark:bg-navy-800 text-slate-700 dark:text-cream-100 hover:bg-cream-200 dark:hover:bg-navy-700 font-medium text-sm transition-all active:scale-95"
          >
            Cancel
          </button>
        )}
      </div>
    </form>
  );
};

export default AddFundsForm;

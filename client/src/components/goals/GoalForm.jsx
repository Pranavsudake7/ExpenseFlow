import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Target, IndianRupee, Calendar, FileText, Loader2 } from 'lucide-react';

const goalSchema = z.object({
  name: z.string().min(1, 'Goal name is required').max(100, 'Name must be 100 characters or less'),
  targetAmount: z.coerce
    .number({ required_error: 'Target amount is required', invalid_type_error: 'Enter a valid amount' })
    .positive('Target amount must be positive'),
  targetDate: z.string().optional().or(z.literal('')),
  description: z.string().max(500, 'Description must be 500 characters or less').optional().or(z.literal('')),
});

const GoalForm = ({ onSubmit, initialData = null, onCancel, loading = false }) => {
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(goalSchema),
    defaultValues: initialData
      ? {
          name: initialData.name || '',
          targetAmount: initialData.targetAmount || '',
          targetDate: initialData.targetDate ? new Date(initialData.targetDate).toISOString().split('T')[0] : '',
          description: initialData.description || '',
        }
      : {
          name: '',
          targetAmount: '',
          targetDate: '',
          description: '',
        },
  });

  const handleFormSubmit = async (data) => {
    await onSubmit({
      ...data,
      targetAmount: Number(data.targetAmount),
    });
    if (!initialData) {
      reset({ name: '', targetAmount: '', targetDate: '', description: '' });
    }
  };

  return (
    <form onSubmit={handleSubmit(handleFormSubmit)} className="space-y-5" noValidate>
      {/* Goal Name */}
      <div>
        <label htmlFor="name" className="block text-xs font-semibold uppercase tracking-wider text-slate-700 dark:text-slate-300 mb-1.5">
          Goal Objective / Title
        </label>
        <div className="relative">
          <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
            <Target className="w-4 h-4" />
          </div>
          <input
            id="name"
            type="text"
            placeholder="e.g. New Macbook Pro, Emergency Fund, Bali Vacation"
            {...register('name')}
            className={`w-full pl-10 pr-4 py-2.5 rounded-xl border bg-white dark:bg-navy-850 text-slate-900 dark:text-cream-50 text-sm transition-all focus:outline-none focus:ring-2 ${
              errors.name
                ? 'border-rose-500 focus:ring-rose-500/20'
                : 'border-cream-200 dark:border-navy-700 focus:border-brand-500 focus:ring-brand-500/20'
            }`}
          />
        </div>
        {errors.name && <p className="mt-1 text-xs text-rose-500 font-medium">{errors.name.message}</p>}
      </div>

      {/* Target Amount in INR (₹) */}
      <div>
        <label htmlFor="targetAmount" className="block text-xs font-semibold uppercase tracking-wider text-slate-700 dark:text-slate-300 mb-1.5">
          Target Goal Amount (in ₹ Rupees)
        </label>
        <div className="relative">
          <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-brand-600 dark:text-brand-400 font-bold text-sm">
            <IndianRupee className="w-4 h-4 stroke-[2.5]" />
          </div>
          <input
            id="targetAmount"
            type="number"
            step="0.01"
            placeholder="0.00"
            {...register('targetAmount', { valueAsNumber: true })}
            className={`w-full pl-10 pr-14 py-2.5 rounded-xl border bg-white dark:bg-navy-850 text-slate-900 dark:text-cream-50 text-sm font-display font-semibold transition-all focus:outline-none focus:ring-2 placeholder:text-slate-400 ${
              errors.targetAmount
                ? 'border-rose-500 focus:ring-rose-500/20'
                : 'border-cream-200 dark:border-navy-700 focus:border-brand-500 focus:ring-brand-500/20'
            }`}
          />
          <div className="absolute inset-y-0 right-0 pr-3.5 flex items-center pointer-events-none text-xs font-mono font-bold text-slate-400">
            INR (₹)
          </div>
        </div>
        {errors.targetAmount && <p className="mt-1 text-xs text-rose-500 font-medium">{errors.targetAmount.message}</p>}
      </div>

      {/* Target Date */}
      <div>
        <label htmlFor="targetDate" className="block text-xs font-semibold uppercase tracking-wider text-slate-700 dark:text-slate-300 mb-1.5">
          Target Date <span className="text-slate-400 font-normal lowercase">(optional)</span>
        </label>
        <div className="relative">
          <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
            <Calendar className="w-4 h-4" />
          </div>
          <input
            id="targetDate"
            type="date"
            {...register('targetDate')}
            className={`w-full pl-10 pr-4 py-2.5 rounded-xl border bg-white dark:bg-navy-850 text-slate-900 dark:text-cream-50 text-sm transition-all focus:outline-none focus:ring-2 ${
              errors.targetDate
                ? 'border-rose-500 focus:ring-rose-500/20'
                : 'border-cream-200 dark:border-navy-700 focus:border-brand-500 focus:ring-brand-500/20'
            }`}
          />
        </div>
        {errors.targetDate && <p className="mt-1 text-xs text-rose-500 font-medium">{errors.targetDate.message}</p>}
      </div>

      {/* Description */}
      <div>
        <label htmlFor="description" className="block text-xs font-semibold uppercase tracking-wider text-slate-700 dark:text-slate-300 mb-1.5">
          Goal Memo / Strategy <span className="text-slate-400 font-normal lowercase">(optional)</span>
        </label>
        <div className="relative">
          <div className="absolute top-3 left-3.5 pointer-events-none text-slate-400">
            <FileText className="w-4 h-4" />
          </div>
          <textarea
            id="description"
            rows={2}
            placeholder="Describe motivation, savings strategy, or checkpoints..."
            {...register('description')}
            className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-cream-200 dark:border-navy-700 bg-white dark:bg-navy-850 text-slate-900 dark:text-cream-50 text-sm transition-all focus:outline-none focus:ring-2 focus:border-brand-500 focus:ring-brand-500/20 resize-none placeholder:text-slate-400"
          />
        </div>
        {errors.description && <p className="mt-1 text-xs text-rose-500 font-medium">{errors.description.message}</p>}
      </div>

      {/* Actions */}
      <div className="flex gap-3 pt-2">
        <button
          type="submit"
          disabled={loading}
          className="flex-1 flex items-center justify-center gap-2 px-6 py-3 rounded-full bg-gradient-to-r from-brand-500 to-brand-600 hover:from-brand-600 hover:to-brand-700 text-white font-display font-bold text-sm shadow-pill-orange hover:shadow-glow-orange-lg disabled:opacity-50 transition-all duration-200 active:scale-95"
        >
          {loading && <Loader2 className="w-4 h-4 animate-spin" />}
          {initialData ? 'Update Goal' : 'Create Savings Goal'}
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

export default GoalForm;

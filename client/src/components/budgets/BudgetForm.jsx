import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { IndianRupee, Calendar, Tag, Loader2, Sparkles } from 'lucide-react';
import { EXPENSE_CATEGORIES } from '../../utils/constants';

const budgetSchema = z.object({
  category: z.string().min(1, 'Category is required'),
  amount: z.coerce
    .number({ required_error: 'Budget amount is required', invalid_type_error: 'Enter a valid number' })
    .positive('Amount must be positive'),
  month: z.coerce
    .number({ required_error: 'Month is required', invalid_type_error: 'Select a month' })
    .min(1, 'Select a valid month')
    .max(12, 'Select a valid month'),
  year: z.coerce
    .number({ required_error: 'Year is required', invalid_type_error: 'Enter a valid year' })
    .min(2020, 'Year must be 2020 or later')
    .max(2100, 'Year must be 2100 or earlier'),
});

const MONTHS = [
  { value: 1, label: 'January' },
  { value: 2, label: 'February' },
  { value: 3, label: 'March' },
  { value: 4, label: 'April' },
  { value: 5, label: 'May' },
  { value: 6, label: 'June' },
  { value: 7, label: 'July' },
  { value: 8, label: 'August' },
  { value: 9, label: 'September' },
  { value: 10, label: 'October' },
  { value: 11, label: 'November' },
  { value: 12, label: 'December' },
];

const BudgetForm = ({ onSubmit, initialData = null, categories = [], onCancel, loading = false }) => {
  const currentDate = new Date();
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(budgetSchema),
    defaultValues: initialData
      ? {
          category: initialData.category || '',
          amount: initialData.amount || '',
          month: initialData.month || currentDate.getMonth() + 1,
          year: initialData.year || currentDate.getFullYear(),
        }
      : {
          category: '',
          amount: '',
          month: currentDate.getMonth() + 1,
          year: currentDate.getFullYear(),
        },
  });

  const handleFormSubmit = async (data) => {
    await onSubmit({
      ...data,
      amount: Number(data.amount),
      month: Number(data.month),
      year: Number(data.year),
    });
    if (!initialData) {
      reset({
        category: '',
        amount: '',
        month: currentDate.getMonth() + 1,
        year: currentDate.getFullYear(),
      });
    }
  };

  return (
    <form onSubmit={handleSubmit(handleFormSubmit)} className="space-y-5" noValidate>
      {/* Category */}
      <div>
        <label htmlFor="category" className="block text-xs font-semibold uppercase tracking-wider text-slate-700 dark:text-slate-300 mb-1.5">
          Budget Category
        </label>
        <div className="relative">
          <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
            <Tag className="w-4 h-4" />
          </div>
          <select
            id="category"
            {...register('category')}
            className={`w-full pl-10 pr-8 py-2.5 rounded-xl border bg-white dark:bg-navy-850 text-slate-900 dark:text-cream-50 text-sm transition-all focus:outline-none focus:ring-2 capitalize ${
              errors.category
                ? 'border-rose-500 focus:ring-rose-500/20'
                : 'border-cream-200 dark:border-navy-700 focus:border-brand-500 focus:ring-brand-500/20'
            }`}
          >
            <option value="">Select target category</option>
            <option value="overall">✨ Overall Budget (All Expenses)</option>
            {(categories.length > 0 ? categories : EXPENSE_CATEGORIES).map((cat, idx) => {
              const val = typeof cat === 'object' ? (cat.name || cat.value) : cat;
              const lbl = typeof cat === 'object' ? (cat.name || cat.label) : cat;
              if (!val) return null;
              return (
                <option key={`${val}-${idx}`} value={val}>
                  {lbl}
                </option>
              );
            })}
          </select>
        </div>
        {errors.category && <p className="mt-1 text-xs text-rose-500 font-medium">{errors.category.message}</p>}
      </div>

      {/* Budget Amount in INR */}
      <div>
        <label htmlFor="amount" className="block text-xs font-semibold uppercase tracking-wider text-slate-700 dark:text-slate-300 mb-1.5">
          Spending Cap / Limit (in ₹ Rupees)
        </label>
        <div className="relative">
          <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-brand-600 dark:text-brand-400 font-bold text-sm">
            <IndianRupee className="w-4 h-4 stroke-[2.5]" />
          </div>
          <input
            id="amount"
            type="number"
            step="0.01"
            placeholder="0.00"
            {...register('amount', { valueAsNumber: true })}
            className={`w-full pl-10 pr-14 py-2.5 rounded-xl border bg-white dark:bg-navy-850 text-slate-900 dark:text-cream-50 text-sm font-display font-semibold transition-all focus:outline-none focus:ring-2 placeholder:text-slate-400 ${
              errors.amount
                ? 'border-rose-500 focus:ring-rose-500/20'
                : 'border-cream-200 dark:border-navy-700 focus:border-brand-500 focus:ring-brand-500/20'
            }`}
          />
          <div className="absolute inset-y-0 right-0 pr-3.5 flex items-center pointer-events-none text-xs font-mono font-bold text-slate-400">
            INR (₹)
          </div>
        </div>
        {errors.amount && <p className="mt-1 text-xs text-rose-500 font-medium">{errors.amount.message}</p>}
      </div>

      {/* Month & Year */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label htmlFor="month" className="block text-xs font-semibold uppercase tracking-wider text-slate-700 dark:text-slate-300 mb-1.5">
            Target Month
          </label>
          <div className="relative">
            <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
              <Calendar className="w-4 h-4" />
            </div>
            <select
              id="month"
              {...register('month', { valueAsNumber: true })}
              className={`w-full pl-10 pr-8 py-2.5 rounded-xl border bg-white dark:bg-navy-850 text-slate-900 dark:text-cream-50 text-sm transition-all focus:outline-none focus:ring-2 ${
                errors.month
                  ? 'border-rose-500 focus:ring-rose-500/20'
                  : 'border-cream-200 dark:border-navy-700 focus:border-brand-500 focus:ring-brand-500/20'
              }`}
            >
              {MONTHS.map((m) => (
                <option key={m.value} value={m.value}>
                  {m.label}
                </option>
              ))}
            </select>
          </div>
          {errors.month && <p className="mt-1 text-xs text-rose-500 font-medium">{errors.month.message}</p>}
        </div>

        <div>
          <label htmlFor="year" className="block text-xs font-semibold uppercase tracking-wider text-slate-700 dark:text-slate-300 mb-1.5">
            Year
          </label>
          <input
            id="year"
            type="number"
            {...register('year', { valueAsNumber: true })}
            className={`w-full px-4 py-2.5 rounded-xl border bg-white dark:bg-navy-850 text-slate-900 dark:text-cream-50 text-sm font-display font-medium transition-all focus:outline-none focus:ring-2 ${
              errors.year
                ? 'border-rose-500 focus:ring-rose-500/20'
                : 'border-cream-200 dark:border-navy-700 focus:border-brand-500 focus:ring-brand-500/20'
            }`}
          />
          {errors.year && <p className="mt-1 text-xs text-rose-500 font-medium">{errors.year.message}</p>}
        </div>
      </div>

      {/* Actions */}
      <div className="flex gap-3 pt-2">
        <button
          type="submit"
          disabled={loading}
          className="flex-1 flex items-center justify-center gap-2 px-6 py-3 rounded-full bg-gradient-to-r from-brand-500 to-brand-600 hover:from-brand-600 hover:to-brand-700 text-white font-display font-bold text-sm shadow-pill-orange hover:shadow-glow-orange-lg disabled:opacity-50 transition-all duration-200 active:scale-95"
        >
          {loading && <Loader2 className="w-4 h-4 animate-spin" />}
          {initialData ? 'Update Budget Cap' : 'Set Budget Cap'}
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

export default BudgetForm;

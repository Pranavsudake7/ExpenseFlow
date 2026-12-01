import { useEffect } from 'react';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import {
  IndianRupee,
  Calendar,
  FileText,
  Tag,
  Wallet,
  ArrowUpRight,
  ArrowDownRight,
  RefreshCw,
  Loader2,
} from 'lucide-react';
import { EXPENSE_CATEGORIES, INCOME_CATEGORIES } from '../../utils/constants';

const FREQUENCY_OPTIONS = [
  { value: 'daily', label: 'Daily (Every 24h)' },
  { value: 'weekly', label: 'Weekly (Every 7 days)' },
  { value: 'biweekly', label: 'Bi-Weekly (Every 14 days)' },
  { value: 'monthly', label: 'Monthly (Every Month)' },
  { value: 'quarterly', label: 'Quarterly (Every 3 Months)' },
  { value: 'yearly', label: 'Yearly (Annual Recurring)' },
];

const recurringSchema = z.object({
  type: z.enum(['income', 'expense'], { required_error: 'Select transaction type' }),
  amount: z.coerce
    .number({ required_error: 'Amount is required', invalid_type_error: 'Enter a valid amount' })
    .positive('Amount must be positive'),
  category: z.string().min(1, 'Category is required'),
  account: z.string().optional().or(z.literal('')),
  note: z.string().max(500, 'Note must be 500 characters or less').optional().or(z.literal('')),
  frequency: z.string().min(1, 'Frequency is required'),
  startDate: z.string().min(1, 'Start date is required'),
  endDate: z.string().optional().or(z.literal('')),
});

const RecurringForm = ({ onSubmit, initialData = null, accounts = [], onCancel, loading = false }) => {
  const defaultAccountId =
    initialData?.account?._id ||
    initialData?.account ||
    (accounts.length > 0 ? accounts[0]._id : '');

  const defaultCategory =
    initialData?.category ||
    (initialData?.type === 'income' ? 'Salary' : 'Food');

  const {
    register,
    handleSubmit,
    control,
    watch,
    reset,
    setValue,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(recurringSchema),
    defaultValues: initialData
      ? {
          type: initialData.type || 'expense',
          amount: initialData.amount || '',
          category: defaultCategory,
          account: defaultAccountId,
          note: initialData.note || '',
          frequency: initialData.frequency || 'monthly',
          startDate: initialData.startDate
            ? new Date(initialData.startDate).toISOString().split('T')[0]
            : new Date().toISOString().split('T')[0],
          endDate: initialData.endDate ? new Date(initialData.endDate).toISOString().split('T')[0] : '',
        }
      : {
          type: 'expense',
          amount: '',
          category: 'Food',
          account: defaultAccountId,
          note: '',
          frequency: 'monthly',
          startDate: new Date().toISOString().split('T')[0],
          endDate: '',
        },
  });

  const selectedType = watch('type') || 'expense';
  const categories = selectedType === 'income' ? INCOME_CATEGORIES : EXPENSE_CATEGORIES;

  // When flow type toggles, preselect standard category if current is invalid
  useEffect(() => {
    if (!initialData) {
      const currentCat = watch('category');
      const validCategories = selectedType === 'income' ? INCOME_CATEGORIES : EXPENSE_CATEGORIES;
      const isCurrentValid = validCategories.some(
        (c) => (typeof c === 'object' ? c.value : c) === currentCat
      );

      if (!isCurrentValid) {
        setValue('category', selectedType === 'income' ? 'Salary' : 'Food', {
          shouldValidate: true,
        });
      }
    }
  }, [selectedType, setValue, initialData, watch]);

  // When accounts load and no account is picked, select first account
  useEffect(() => {
    if (accounts.length > 0 && !watch('account') && !initialData) {
      setValue('account', accounts[0]._id, { shouldValidate: true });
    }
  }, [accounts, setValue, watch, initialData]);

  const handleFormSubmit = async (formData) => {
    const fallbackCategory = formData.type === 'income' ? 'Salary' : 'Food';
    const submissionData = {
      type: formData.type || 'expense',
      amount: Number(formData.amount),
      category: formData.category || fallbackCategory,
      account: formData.account || (accounts.length > 0 ? accounts[0]._id : undefined),
      note: formData.note || '',
      frequency: formData.frequency || 'monthly',
      startDate: formData.startDate ? new Date(formData.startDate).toISOString() : new Date().toISOString(),
      endDate: formData.endDate ? new Date(formData.endDate).toISOString() : undefined,
    };

    await onSubmit(submissionData);

    if (!initialData) {
      reset({
        type: 'expense',
        amount: '',
        category: 'Food',
        account: accounts.length > 0 ? accounts[0]._id : '',
        note: '',
        frequency: 'monthly',
        startDate: new Date().toISOString().split('T')[0],
        endDate: '',
      });
    }
  };

  return (
    <form onSubmit={handleSubmit(handleFormSubmit)} className="space-y-5" noValidate>
      {/* Type Toggle */}
      <div>
        <label className="block text-xs font-semibold uppercase tracking-wider text-slate-700 dark:text-slate-300 mb-2">
          Recurring Flow Type
        </label>
        <div className="grid grid-cols-2 gap-3">
          <Controller
            name="type"
            control={control}
            render={({ field }) => (
              <>
                <button
                  type="button"
                  onClick={() => field.onChange('income')}
                  className={`flex items-center justify-center gap-2 px-4 py-3 rounded-2xl border-2 font-display text-sm font-bold transition-all duration-200 active:scale-95 ${
                    field.value === 'income'
                      ? 'border-emerald-500 bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 shadow-sm'
                      : 'border-cream-300 dark:border-navy-700 bg-white dark:bg-navy-800 text-slate-500 dark:text-slate-400 hover:border-slate-300'
                  }`}
                >
                  <ArrowUpRight className="w-4 h-4 stroke-[2.5]" />
                  Income / Credit
                </button>
                <button
                  type="button"
                  onClick={() => field.onChange('expense')}
                  className={`flex items-center justify-center gap-2 px-4 py-3 rounded-2xl border-2 font-display text-sm font-bold transition-all duration-200 active:scale-95 ${
                    field.value === 'expense'
                      ? 'border-brand-500 bg-brand-500/15 text-brand-600 dark:text-brand-400 shadow-sm'
                      : 'border-cream-300 dark:border-navy-700 bg-white dark:bg-navy-800 text-slate-500 dark:text-slate-400 hover:border-slate-300'
                  }`}
                >
                  <ArrowDownRight className="w-4 h-4 stroke-[2.5]" />
                  Expense / Debit
                </button>
              </>
            )}
          />
        </div>
        {errors.type && <p className="mt-1 text-xs text-rose-500 font-medium">{errors.type.message}</p>}
      </div>

      {/* Amount in INR */}
      <div>
        <label htmlFor="recurAmount" className="block text-xs font-semibold uppercase tracking-wider text-slate-700 dark:text-slate-300 mb-1.5">
          Recurring Amount (in ₹ Rupees)
        </label>
        <div className="relative">
          <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-brand-600 dark:text-brand-400 font-bold text-sm">
            <IndianRupee className="w-4 h-4 stroke-[2.5]" />
          </div>
          <input
            id="recurAmount"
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

      {/* Category */}
      <div>
        <label htmlFor="recurCategory" className="block text-xs font-semibold uppercase tracking-wider text-slate-700 dark:text-slate-300 mb-1.5">
          Category
        </label>
        <div className="relative">
          <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
            <Tag className="w-4 h-4" />
          </div>
          <select
            id="recurCategory"
            {...register('category')}
            className={`w-full pl-10 pr-8 py-2.5 rounded-xl border bg-white dark:bg-navy-850 text-slate-900 dark:text-cream-50 text-sm transition-all focus:outline-none focus:ring-2 capitalize ${
              errors.category
                ? 'border-rose-500 focus:ring-rose-500/20'
                : 'border-cream-200 dark:border-navy-700 focus:border-brand-500 focus:ring-brand-500/20'
            }`}
          >
            {categories.map((cat) => {
              const val = typeof cat === 'object' ? cat.value : cat;
              const lbl = typeof cat === 'object' ? cat.label : cat;
              return (
                <option key={val} value={val}>
                  {lbl}
                </option>
              );
            })}
          </select>
        </div>
        {errors.category && <p className="mt-1 text-xs text-rose-500 font-medium">{errors.category.message}</p>}
      </div>

      {/* Account (Optional / Auto-selected) */}
      <div>
        <div className="flex justify-between items-center mb-1.5">
          <label htmlFor="recurAccount" className="block text-xs font-semibold uppercase tracking-wider text-slate-700 dark:text-slate-300">
            Payment Account
          </label>
          <span className="text-[10px] text-slate-400 font-medium">
            (Auto-assigned to Primary / Cash)
          </span>
        </div>
        <div className="relative">
          <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
            <Wallet className="w-4 h-4" />
          </div>
          <select
            id="recurAccount"
            {...register('account')}
            className="w-full pl-10 pr-8 py-2.5 rounded-xl border border-cream-200 dark:border-navy-700 bg-white dark:bg-navy-850 text-slate-900 dark:text-cream-50 text-sm transition-all focus:outline-none focus:ring-2 focus:border-brand-500 focus:ring-brand-500/20"
          >
            {accounts.length === 0 ? (
              <option value="">Cash Reserve (Default Auto-Assigned)</option>
            ) : (
              accounts.map((acc) => (
                <option key={acc._id} value={acc._id}>
                  {acc.name} ({acc.type?.replace('_', ' ')})
                </option>
              ))
            )}
          </select>
        </div>
      </div>

      {/* Frequency */}
      <div>
        <label htmlFor="frequency" className="block text-xs font-semibold uppercase tracking-wider text-slate-700 dark:text-slate-300 mb-1.5">
          Recurring Interval
        </label>
        <div className="relative">
          <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
            <RefreshCw className="w-4 h-4" />
          </div>
          <select
            id="frequency"
            {...register('frequency')}
            className={`w-full pl-10 pr-8 py-2.5 rounded-xl border bg-white dark:bg-navy-850 text-slate-900 dark:text-cream-50 text-sm transition-all focus:outline-none focus:ring-2 ${
              errors.frequency
                ? 'border-rose-500 focus:ring-rose-500/20'
                : 'border-cream-200 dark:border-navy-700 focus:border-brand-500 focus:ring-brand-500/20'
            }`}
          >
            {FREQUENCY_OPTIONS.map((freq) => (
              <option key={freq.value} value={freq.value}>
                {freq.label}
              </option>
            ))}
          </select>
        </div>
        {errors.frequency && <p className="mt-1 text-xs text-rose-500 font-medium">{errors.frequency.message}</p>}
      </div>

      {/* Date Range: Start Date & End Date */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label htmlFor="startDate" className="block text-xs font-semibold uppercase tracking-wider text-slate-700 dark:text-slate-300 mb-1.5">
            First Schedule Date
          </label>
          <div className="relative">
            <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
              <Calendar className="w-4 h-4" />
            </div>
            <input
              id="startDate"
              type="date"
              {...register('startDate')}
              className={`w-full pl-10 pr-4 py-2.5 rounded-xl border bg-white dark:bg-navy-850 text-slate-900 dark:text-cream-50 text-sm transition-all focus:outline-none focus:ring-2 ${
                errors.startDate
                  ? 'border-rose-500 focus:ring-rose-500/20'
                  : 'border-cream-200 dark:border-navy-700 focus:border-brand-500 focus:ring-brand-500/20'
              }`}
            />
          </div>
          {errors.startDate && <p className="mt-1 text-xs text-rose-500 font-medium">{errors.startDate.message}</p>}
        </div>

        <div>
          <label htmlFor="endDate" className="block text-xs font-semibold uppercase tracking-wider text-slate-700 dark:text-slate-300 mb-1.5">
            End Date <span className="text-slate-400 font-normal lowercase">(optional)</span>
          </label>
          <div className="relative">
            <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
              <Calendar className="w-4 h-4" />
            </div>
            <input
              id="endDate"
              type="date"
              {...register('endDate')}
              className={`w-full pl-10 pr-4 py-2.5 rounded-xl border bg-white dark:bg-navy-850 text-slate-900 dark:text-cream-50 text-sm transition-all focus:outline-none focus:ring-2 ${
                errors.endDate
                  ? 'border-rose-500 focus:ring-rose-500/20'
                  : 'border-cream-200 dark:border-navy-700 focus:border-brand-500 focus:ring-brand-500/20'
              }`}
            />
          </div>
          {errors.endDate && <p className="mt-1 text-xs text-rose-500 font-medium">{errors.endDate.message}</p>}
        </div>
      </div>

      {/* Note / Memo */}
      <div>
        <label htmlFor="recurNote" className="block text-xs font-semibold uppercase tracking-wider text-slate-700 dark:text-slate-300 mb-1.5">
          Description / Note <span className="text-slate-400 font-normal lowercase">(optional)</span>
        </label>
        <div className="relative">
          <div className="absolute top-3 left-3.5 pointer-events-none text-slate-400">
            <FileText className="w-4 h-4" />
          </div>
          <textarea
            id="recurNote"
            rows={2}
            placeholder="e.g. Netflix Premium, House Rent, Internet Bill..."
            {...register('note')}
            className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-cream-200 dark:border-navy-700 bg-white dark:bg-navy-850 text-slate-900 dark:text-cream-50 text-sm transition-all focus:outline-none focus:ring-2 focus:border-brand-500 focus:ring-brand-500/20 resize-none placeholder:text-slate-400"
          />
        </div>
        {errors.note && <p className="mt-1 text-xs text-rose-500 font-medium">{errors.note.message}</p>}
      </div>

      {/* Action Buttons */}
      <div className="flex gap-3 pt-2">
        <button
          type="submit"
          disabled={loading}
          className="flex-1 flex items-center justify-center gap-2 px-6 py-3 rounded-full bg-gradient-to-r from-brand-500 to-brand-600 hover:from-brand-600 hover:to-brand-700 text-white font-display font-bold text-sm shadow-pill-orange hover:shadow-glow-orange-lg disabled:opacity-50 transition-all duration-200 active:scale-95"
        >
          {loading && <Loader2 className="w-4 h-4 animate-spin" />}
          {initialData ? 'Update Recurring Schedule' : 'Create Recurring Schedule'}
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

export default RecurringForm;

import { useEffect } from 'react';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { IndianRupee, Calendar, FileText, Tag, Wallet, ArrowUpRight, ArrowDownRight, Loader2, Paperclip, RefreshCw } from 'lucide-react';
import { EXPENSE_CATEGORIES, INCOME_CATEGORIES } from '../../utils/constants';

const transactionSchema = z.object({
  type: z.enum(['income', 'expense'], { required_error: 'Select transaction type' }),
  amount: z.coerce
    .number({ required_error: 'Amount is required', invalid_type_error: 'Enter a valid amount' })
    .positive('Amount must be positive'),
  category: z.string().min(1, 'Category is required'),
  account: z.string().optional().or(z.literal('')),
  date: z.string().min(1, 'Date is required'),
  note: z.string().max(500, 'Note must be 500 characters or less').optional().or(z.literal('')),
  attachment: z
    .string()
    .trim()
    .url('Enter a valid URL (e.g. https://...)')
    .optional()
    .or(z.literal('')),
  isRecurring: z.boolean().optional().default(false),
});

const getLocalDateString = (d = new Date()) => {
  const date = new Date(d);
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
};

const TransactionForm = ({
  onSubmit,
  initialData = null,
  accounts = [],
  customCategories = [],
  onCancel,
  loading = false,
}) => {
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
    resolver: zodResolver(transactionSchema),
    defaultValues: initialData
      ? {
          type: initialData.type || 'expense',
          amount: initialData.amount || '',
          category: defaultCategory,
          account: defaultAccountId,
          date: initialData.date ? getLocalDateString(initialData.date) : getLocalDateString(),
          note: initialData.note || '',
          attachment: initialData.attachment || '',
          isRecurring: Boolean(initialData.isRecurring),
        }
      : {
          type: 'expense',
          amount: '',
          category: 'Food',
          account: defaultAccountId,
          date: getLocalDateString(),
          note: '',
          attachment: '',
          isRecurring: false,
        },
  });

  const selectedType = watch('type') || 'expense';
  const baseCategories = selectedType === 'income' ? INCOME_CATEGORIES : EXPENSE_CATEGORIES;
  const userCustomForType = (customCategories || [])
    .filter((c) => !c.type || c.type === selectedType)
    .map((c) => c.name || c.value || c)
    .filter(Boolean);
  const categories = [...baseCategories];
  userCustomForType.forEach((name) => {
    if (!categories.some((b) => (typeof b === 'object' ? b.value : b).toLowerCase() === String(name).toLowerCase())) {
      categories.push(name);
    }
  });

  // When type changes and it's a new transaction, set a sensible default category if empty or mismatched
  useEffect(() => {
    if (!initialData) {
      const currentCat = watch('category');
      const isCurrentValid = categories.some(
        (c) => (typeof c === 'object' ? c.value : c) === currentCat
      );

      if (!isCurrentValid) {
        setValue('category', selectedType === 'income' ? 'Salary' : 'Food', {
          shouldValidate: true,
        });
      }
    }
  }, [selectedType, setValue, initialData, watch, customCategories]);

  // When accounts load and no account is selected yet, default to the first account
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
      date: formData.date
        ? new Date(`${formData.date}T12:00:00`).toISOString()
        : new Date().toISOString(),
      note: formData.note || '',
      isRecurring: Boolean(formData.isRecurring),
    };
    if (formData.attachment && formData.attachment.trim()) {
      submissionData.attachment = formData.attachment.trim();
    }

    await onSubmit(submissionData);

    if (!initialData) {
      reset({
        type: 'expense',
        amount: '',
        category: 'Food',
        account: accounts.length > 0 ? accounts[0]._id : '',
        date: getLocalDateString(),
        note: '',
      });
    }
  };

  return (
    <form onSubmit={handleSubmit(handleFormSubmit)} className="space-y-5" noValidate>
      {/* Transaction Type Selector (Credit vs Debit) */}
      <div>
        <label className="block text-xs font-semibold uppercase tracking-wider text-slate-700 dark:text-slate-300 mb-2">
          Flow Type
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
                  Income (Credit)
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
                  Expense (Debit)
                </button>
              </>
            )}
          />
        </div>
        {errors.type && <p className="mt-1 text-xs text-rose-500 font-medium">{errors.type.message}</p>}
      </div>

      {/* Amount in INR (₹) */}
      <div>
        <label htmlFor="amount" className="block text-xs font-semibold uppercase tracking-wider text-slate-700 dark:text-slate-300 mb-1.5">
          Amount (in ₹ Rupees)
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

      {/* Category Dropdown */}
      <div>
        <label htmlFor="category" className="block text-xs font-semibold uppercase tracking-wider text-slate-700 dark:text-slate-300 mb-1.5">
          Category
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
          <label htmlFor="account" className="block text-xs font-semibold uppercase tracking-wider text-slate-700 dark:text-slate-300">
            Account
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
            id="account"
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

      {/* Date Picker */}
      <div>
        <label htmlFor="date" className="block text-xs font-semibold uppercase tracking-wider text-slate-700 dark:text-slate-300 mb-1.5">
          Date
        </label>
        <div className="relative">
          <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
            <Calendar className="w-4 h-4" />
          </div>
          <input
            id="date"
            type="date"
            {...register('date')}
            className={`w-full pl-10 pr-4 py-2.5 rounded-xl border bg-white dark:bg-navy-850 text-slate-900 dark:text-cream-50 text-sm transition-all focus:outline-none focus:ring-2 ${
              errors.date
                ? 'border-rose-500 focus:ring-rose-500/20'
                : 'border-cream-200 dark:border-navy-700 focus:border-brand-500 focus:ring-brand-500/20'
            }`}
          />
        </div>
        {errors.date && <p className="mt-1 text-xs text-rose-500 font-medium">{errors.date.message}</p>}
      </div>

      {/* Note / Memo */}
      <div>
        <label htmlFor="note" className="block text-xs font-semibold uppercase tracking-wider text-slate-700 dark:text-slate-300 mb-1.5">
          Description / Note <span className="text-slate-400 font-normal lowercase">(optional)</span>
        </label>
        <div className="relative">
          <div className="absolute top-3 left-3.5 pointer-events-none text-slate-400">
            <FileText className="w-4 h-4" />
          </div>
          <textarea
            id="note"
            rows={3}
            placeholder="Add a remark, merchant, or tag..."
            {...register('note')}
            className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-cream-200 dark:border-navy-700 bg-white dark:bg-navy-850 text-slate-900 dark:text-cream-50 text-sm transition-all focus:outline-none focus:ring-2 focus:border-brand-500 focus:ring-brand-500/20 resize-none placeholder:text-slate-400"
          />
        </div>
        {errors.note && <p className="mt-1 text-xs text-rose-500 font-medium">{errors.note.message}</p>}
      </div>

      {/* Optional Attachment URL & Recurring Toggle */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <div>
          <label htmlFor="attachment" className="block text-xs font-semibold uppercase tracking-wider text-slate-700 dark:text-slate-300 mb-1.5">
            Receipt / Attachment <span className="text-slate-400 font-normal lowercase">(optional)</span>
          </label>
          <div className="relative">
            <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
              <Paperclip className="w-4 h-4" />
            </div>
            <input
              id="attachment"
              type="url"
              placeholder="https://receipt-link..."
              {...register('attachment')}
              className={`w-full pl-10 pr-3 py-2.5 rounded-xl border bg-white dark:bg-navy-850 text-slate-900 dark:text-cream-50 text-sm transition-all focus:outline-none focus:ring-2 ${
                errors.attachment
                  ? 'border-rose-500 focus:ring-rose-500/20'
                  : 'border-cream-200 dark:border-navy-700 focus:border-brand-500 focus:ring-brand-500/20'
              }`}
            />
          </div>
          {errors.attachment && (
            <p className="mt-1 text-xs text-rose-500 font-medium">{errors.attachment.message}</p>
          )}
        </div>

        <div className="flex flex-col justify-end">
          <label className="flex items-center justify-between gap-2 px-3.5 py-2.5 rounded-xl border border-cream-200 dark:border-navy-700 bg-white dark:bg-navy-850 cursor-pointer hover:border-brand-500/40 transition-colors">
            <span className="flex items-center gap-2 text-xs font-semibold text-slate-700 dark:text-cream-100">
              <RefreshCw className="w-4 h-4 text-brand-500" />
              Recurring Entry
            </span>
            <input
              type="checkbox"
              {...register('isRecurring')}
              className="w-4 h-4 accent-[#FF7417] rounded cursor-pointer"
            />
          </label>
        </div>
      </div>

      {/* Action Buttons */}
      <div className="flex gap-3 pt-2">
        <button
          type="submit"
          disabled={loading}
          className="flex-1 flex items-center justify-center gap-2 px-6 py-3 rounded-full bg-gradient-to-r from-brand-500 to-brand-600 hover:from-brand-600 hover:to-brand-700 text-white font-display font-bold text-sm shadow-pill-orange hover:shadow-glow-orange-lg disabled:opacity-50 transition-all duration-200 active:scale-95"
        >
          {loading && <Loader2 className="w-4 h-4 animate-spin" />}
          {initialData ? 'Update Transaction' : 'Add Transaction'}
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

export default TransactionForm;

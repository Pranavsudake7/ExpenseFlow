import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Wallet, FileText, IndianRupee, Loader2, Landmark } from 'lucide-react';

const accountSchema = z.object({
  name: z.string().min(1, 'Account name is required').max(50, 'Name must be 50 characters or less'),
  type: z.string().min(1, 'Account type is required'),
  balance: z.coerce
    .number({ required_error: 'Initial balance is required', invalid_type_error: 'Enter a valid number' })
    .min(0, 'Balance cannot be negative'),
  description: z.string().max(200, 'Description must be 200 characters or less').optional().or(z.literal('')),
});

const ACCOUNT_TYPES = [
  { value: 'bank', label: 'Bank Account (Savings / Current)' },
  { value: 'cash', label: 'Cash In Hand' },
  { value: 'credit_card', label: 'Credit Card' },
  { value: 'savings', label: 'High-Yield Savings' },
  { value: 'investment', label: 'Investment Portfolio / Demat' },
  { value: 'wallet', label: 'Digital Wallet (UPI / Paytm)' },
  { value: 'other', label: 'Other Asset' },
];

const AccountForm = ({ onSubmit, initialData = null, onCancel, loading = false }) => {
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(accountSchema),
    defaultValues: initialData
      ? {
          name: initialData.name || '',
          type: initialData.type || 'bank',
          balance: initialData.balance ?? 0,
          description: initialData.description || '',
        }
      : {
          name: '',
          type: 'bank',
          balance: 0,
          description: '',
        },
  });

  const handleFormSubmit = async (data) => {
    await onSubmit({
      ...data,
      balance: Number(data.balance),
    });
    if (!initialData) {
      reset({ name: '', type: 'bank', balance: 0, description: '' });
    }
  };

  return (
    <form onSubmit={handleSubmit(handleFormSubmit)} className="space-y-5" noValidate>
      {/* Account Name */}
      <div>
        <label htmlFor="name" className="block text-xs font-semibold uppercase tracking-wider text-slate-700 dark:text-slate-300 mb-1.5">
          Account Title / Institution
        </label>
        <div className="relative">
          <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
            <Landmark className="w-4 h-4" />
          </div>
          <input
            id="name"
            type="text"
            placeholder="e.g. HDFC Salary, ICICI Savings, Cash Wallet"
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

      {/* Account Type */}
      <div>
        <label htmlFor="type" className="block text-xs font-semibold uppercase tracking-wider text-slate-700 dark:text-slate-300 mb-1.5">
          Account Category
        </label>
        <div className="relative">
          <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
            <Wallet className="w-4 h-4" />
          </div>
          <select
            id="type"
            {...register('type')}
            className={`w-full pl-10 pr-8 py-2.5 rounded-xl border bg-white dark:bg-navy-850 text-slate-900 dark:text-cream-50 text-sm transition-all focus:outline-none focus:ring-2 ${
              errors.type
                ? 'border-rose-500 focus:ring-rose-500/20'
                : 'border-cream-200 dark:border-navy-700 focus:border-brand-500 focus:ring-brand-500/20'
            }`}
          >
            {ACCOUNT_TYPES.map((t) => (
              <option key={t.value} value={t.value}>
                {t.label}
              </option>
            ))}
          </select>
        </div>
        {errors.type && <p className="mt-1 text-xs text-rose-500 font-medium">{errors.type.message}</p>}
      </div>

      {/* Initial Balance in INR (₹) */}
      <div>
        <label htmlFor="balance" className="block text-xs font-semibold uppercase tracking-wider text-slate-700 dark:text-slate-300 mb-1.5">
          Starting Balance (in ₹ Rupees)
        </label>
        <div className="relative">
          <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-brand-600 dark:text-brand-400 font-bold text-sm">
            <IndianRupee className="w-4 h-4 stroke-[2.5]" />
          </div>
          <input
            id="balance"
            type="number"
            step="0.01"
            placeholder="0.00"
            {...register('balance', { valueAsNumber: true })}
            className={`w-full pl-10 pr-14 py-2.5 rounded-xl border bg-white dark:bg-navy-850 text-slate-900 dark:text-cream-50 text-sm font-display font-semibold transition-all focus:outline-none focus:ring-2 placeholder:text-slate-400 ${
              errors.balance
                ? 'border-rose-500 focus:ring-rose-500/20'
                : 'border-cream-200 dark:border-navy-700 focus:border-brand-500 focus:ring-brand-500/20'
            }`}
          />
          <div className="absolute inset-y-0 right-0 pr-3.5 flex items-center pointer-events-none text-xs font-mono font-bold text-slate-400">
            INR (₹)
          </div>
        </div>
        {errors.balance && <p className="mt-1 text-xs text-rose-500 font-medium">{errors.balance.message}</p>}
      </div>

      {/* Description */}
      <div>
        <label htmlFor="description" className="block text-xs font-semibold uppercase tracking-wider text-slate-700 dark:text-slate-300 mb-1.5">
          Account Note <span className="text-slate-400 font-normal lowercase">(optional)</span>
        </label>
        <div className="relative">
          <div className="absolute top-3 left-3.5 pointer-events-none text-slate-400">
            <FileText className="w-4 h-4" />
          </div>
          <textarea
            id="description"
            rows={2}
            placeholder="Add account notes, branch details, or identifiers..."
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
          {initialData ? 'Update Account' : 'Create Account'}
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

export default AccountForm;

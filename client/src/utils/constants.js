export const EXPENSE_CATEGORIES = [
  'Food',
  'Travel',
  'Shopping',
  'Bills',
  'Rent',
  'Entertainment',
  'Health',
  'Education',
  'Subscription',
  'Other',
];

export const INCOME_CATEGORIES = [
  'Salary',
  'Freelance',
  'Business',
  'Investment',
  'Gift',
  'Other',
];

export const ACCOUNT_TYPES = [
  { value: 'cash', label: 'Cash' },
  { value: 'bank_account', label: 'Bank Account' },
  { value: 'credit_card', label: 'Credit Card' },
  { value: 'wallet', label: 'Wallet' },
  { value: 'savings', label: 'Savings' },
];

export const FREQUENCIES = [
  { value: 'daily', label: 'Daily' },
  { value: 'weekly', label: 'Weekly' },
  { value: 'monthly', label: 'Monthly' },
  { value: 'yearly', label: 'Yearly' },
];

export const BUDGET_WARNING_THRESHOLDS = {
  SAFE: 50,
  MODERATE: 75,
  WARNING: 90,
  DANGER: 100,
};

export const CHART_COLORS = [
  '#FF4400', // Vibrant Brand Orange
  '#FF7847', // Peach Orange
  '#10B981', // Emerald Success
  '#F59E0B', // Amber
  '#3B82F6', // Tech Blue
  '#8B5CF6', // Purple
  '#EC4899', // Rose Pink
  '#14B8A6', // Teal
  '#FF9800', // Warm Gold
  '#6366F1', // Indigo
];

export const DATE_RANGES = [
  { value: 'all', label: 'All Time' },
  { value: 'month', label: 'This Month (Dec)' },
  { value: '3months', label: 'Last 3 Months' },
  { value: 'year', label: 'This Year' },
  { value: 'week', label: 'This Week' },
];

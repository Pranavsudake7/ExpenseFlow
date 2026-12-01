import {
  Utensils,
  Plane,
  ShoppingBag,
  Receipt,
  Home,
  Film,
  HeartPulse,
  GraduationCap,
  Tv,
  Briefcase,
  IndianRupee,
  Gift,
  TrendingUp,
  MoreHorizontal,
  Wallet,
  Building,
  CreditCard,
  PiggyBank,
} from 'lucide-react';

export const formatCurrency = (amount, currency = '₹') => {
  const num = Number(amount) || 0;
  return `${currency}${num.toLocaleString('en-IN', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
};

export const formatDate = (dateString) => {
  if (!dateString) return '';
  const date = new Date(dateString);
  return new Intl.DateTimeFormat('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  }).format(date);
};

export const getLocalDateString = (d = new Date()) => {
  const date = typeof d === 'string' ? new Date(d) : d;
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
};

export const getDateRange = (period) => {
  const now = new Date();
  const year = now.getFullYear();
  const month = now.getMonth();
  const day = now.getDate();

  const pad = (n) => String(n).padStart(2, '0');

  if (period === 'all') {
    return { startDate: null, endDate: null };
  }

  let startYear = year;
  let startMonth = month;
  let startDay = 1;

  switch (period) {
    case 'week': {
      const d = new Date(year, month, day - 7);
      startYear = d.getFullYear();
      startMonth = d.getMonth();
      startDay = d.getDate();
      break;
    }
    case 'month':
      startYear = year;
      startMonth = month;
      startDay = 1;
      break;
    case '3months': {
      const d = new Date(year, month - 2, 1);
      startYear = d.getFullYear();
      startMonth = d.getMonth();
      startDay = 1;
      break;
    }
    case 'year':
      startYear = year;
      startMonth = 0;
      startDay = 1;
      break;
    default:
      startYear = year;
      startMonth = month;
      startDay = 1;
  }

  return {
    startDate: `${startYear}-${pad(startMonth + 1)}-${pad(startDay)}`,
    endDate: `${year}-${pad(month + 1)}-${pad(day)}`,
  };
};

export const classNames = (...classes) => {
  return classes.filter(Boolean).join(' ');
};

export const truncateText = (text, maxLength = 30) => {
  if (!text) return '';
  return text.length > maxLength ? `${text.substring(0, maxLength)}...` : text;
};

export const downloadBlob = (blob, filename = 'download.csv') => {
  const fileBlob =
    blob instanceof Blob
      ? blob
      : new Blob([blob], { type: 'text/csv;charset=utf-8;' });
  const url = window.URL.createObjectURL(fileBlob);
  const link = document.createElement('a');
  link.href = url;
  link.setAttribute('download', filename);
  document.body.appendChild(link);
  link.click();
  link.parentNode.removeChild(link);
  setTimeout(() => window.URL.revokeObjectURL(url), 1000);
};

export const getCategoryIcon = (category) => {
  const map = {
    food: Utensils,
    travel: Plane,
    shopping: ShoppingBag,
    bills: Receipt,
    rent: Home,
    entertainment: Film,
    health: HeartPulse,
    education: GraduationCap,
    subscription: Tv,
    salary: IndianRupee,
    freelance: Briefcase,
    business: Briefcase,
    investment: TrendingUp,
    gift: Gift,
  };
  return map[category?.toLowerCase()] || MoreHorizontal;
};

export const getAccountTypeIcon = (type) => {
  const map = {
    cash: Wallet,
    bank_account: Building,
    credit_card: CreditCard,
    wallet: Wallet,
    savings: PiggyBank,
  };
  return map[type] || Wallet;
};


export const getRelativeDate = (dateString) => {
  if (!dateString) return '';
  const date = new Date(dateString);
  const now = new Date();
  const diffInDays = Math.floor((now - date) / (1000 * 60 * 60 * 24));
  if (diffInDays === 0) return 'Today';
  if (diffInDays === 1) return 'Yesterday';
  if (diffInDays < 7 && diffInDays > 1) return `${diffInDays} days ago`;
  return formatDate(dateString);
};

import React from 'react';

export default function Button({
  children,
  type = 'button',
  variant = 'primary',
  size = 'md',
  loading = false,
  disabled = false,
  onClick,
  className = '',
  icon: Icon,
  pill = true,
  ...props
}) {
  const roundedClass = pill ? 'rounded-full' : 'rounded-xl';
  const baseClasses = `inline-flex items-center justify-center font-medium ${roundedClass} transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-offset-2 dark:focus:ring-offset-navy-900 disabled:opacity-50 disabled:cursor-not-allowed select-none active:scale-[0.98]`;

  const variants = {
    primary:
      'bg-gradient-to-r from-brand-500 to-brand-600 hover:from-brand-600 hover:to-brand-700 text-white shadow-pill-orange hover:shadow-glow-orange-lg focus:ring-brand-500',
    secondary:
      'bg-cream-50 hover:bg-cream-200 dark:bg-navy-800 dark:hover:bg-navy-750 text-slate-800 dark:text-cream-100 border border-cream-200 dark:border-navy-700 shadow-sm focus:ring-slate-400',
    danger:
      'bg-rose-600 hover:bg-rose-700 text-white shadow-sm focus:ring-rose-500',
    outline:
      'border border-cream-300 dark:border-navy-700 hover:border-brand-500 hover:text-brand-500 dark:hover:text-brand-400 text-slate-700 dark:text-slate-300 bg-transparent focus:ring-brand-500',
    ghost:
      'hover:bg-brand-500/10 text-slate-600 dark:text-slate-300 hover:text-brand-500 dark:hover:text-brand-400 focus:ring-brand-500',
    accent:
      'bg-navy-900 text-cream-50 hover:bg-navy-800 dark:bg-cream-50 dark:text-navy-900 dark:hover:bg-cream-100 shadow-3d-subtle',
  };

  const sizes = {
    sm: 'px-3.5 py-1.5 text-xs',
    md: 'px-5 py-2.5 text-sm',
    lg: 'px-6 py-3 text-base font-semibold',
  };

  return (
    <button
      type={type}
      disabled={disabled || loading}
      onClick={onClick}
      className={`${baseClasses} ${variants[variant] || variants.primary} ${
        sizes[size] || sizes.md
      } ${className}`}
      {...props}
    >
      {loading ? (
        <span className="flex items-center gap-2">
          <svg className="animate-spin h-4 w-4 text-current" viewBox="0 0 24 24" fill="none">
            <circle
              className="opacity-25"
              cx="12"
              cy="12"
              r="10"
              stroke="currentColor"
              strokeWidth="4"
            />
            <path
              className="opacity-75"
              fill="currentColor"
              d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"
            />
          </svg>
          Loading...
        </span>
      ) : (
        <>
          {Icon && <Icon className="w-4 h-4 mr-2 shrink-0" />}
          {children}
        </>
      )}
    </button>
  );
}

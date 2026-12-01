import { ChevronDown } from 'lucide-react';

export default function FilterDropdown({
  label,
  options = [],
  value,
  onChange,
  includeAll = true,
}) {
  return (
    <div className="flex flex-col gap-1.5">
      {label && (
        <label className="text-xs font-medium text-slate-500 dark:text-slate-400 uppercase tracking-wider">
          {label}
        </label>
      )}
      <div className="relative">
        <select
          value={value || ''}
          onChange={(e) => onChange(e.target.value)}
          className="
            w-full appearance-none pl-3 pr-9 py-2.5 text-sm rounded-lg
            bg-white dark:bg-slate-800
            border border-slate-300 dark:border-slate-600
            text-slate-800 dark:text-slate-200
            focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500
            transition-colors cursor-pointer
          "
        >
          {includeAll && <option value="">All</option>}
          {options.map((opt) => (
            <option key={opt.value} value={opt.value}>
              {opt.label}
            </option>
          ))}
        </select>
        <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 pointer-events-none" />
      </div>
    </div>
  );
}

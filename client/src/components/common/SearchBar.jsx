import { useState, useEffect } from 'react';
import { Search, X } from 'lucide-react';

export default function SearchBar({
  value: externalValue,
  onChange,
  placeholder = 'Search…',
}) {
  const [internalValue, setInternalValue] = useState(externalValue || '');

  // Sync when external value changes
  useEffect(() => {
    if (externalValue !== undefined) {
      setInternalValue(externalValue);
    }
  }, [externalValue]);

  // Debounced onChange (300ms)
  useEffect(() => {
    const timer = setTimeout(() => {
      if (onChange) onChange(internalValue);
    }, 300);
    return () => clearTimeout(timer);
  }, [internalValue]); // eslint-disable-line react-hooks/exhaustive-deps

  const handleClear = () => {
    setInternalValue('');
    if (onChange) onChange('');
  };

  return (
    <div className="relative w-full max-w-sm">
      <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 pointer-events-none" />
      <input
        type="text"
        value={internalValue}
        onChange={(e) => setInternalValue(e.target.value)}
        placeholder={placeholder}
        className="
          w-full pl-9 pr-9 py-2.5 text-sm rounded-lg
          bg-white dark:bg-slate-800
          border border-slate-300 dark:border-slate-600
          text-slate-800 dark:text-slate-200
          placeholder:text-slate-400 dark:placeholder:text-slate-500
          focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500
          transition-colors
        "
      />
      {internalValue && (
        <button
          onClick={handleClear}
          className="absolute right-2 top-1/2 -translate-y-1/2 p-1 rounded text-slate-400 hover:text-slate-600 dark:hover:text-slate-300 transition-colors"
          aria-label="Clear search"
        >
          <X className="w-4 h-4" />
        </button>
      )}
    </div>
  );
}

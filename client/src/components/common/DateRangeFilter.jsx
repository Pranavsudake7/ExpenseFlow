export default function DateRangeFilter({
  startDate,
  endDate,
  onStartDateChange,
  onEndDateChange,
}) {
  return (
    <div className="flex flex-col sm:flex-row items-start sm:items-end gap-3">
      {/* From */}
      <div className="flex flex-col gap-1.5 w-full sm:w-auto">
        <label className="text-xs font-medium text-slate-500 dark:text-slate-400 uppercase tracking-wider">
          From
        </label>
        <input
          type="date"
          value={startDate || ''}
          onChange={(e) => onStartDateChange(e.target.value)}
          className="
            w-full sm:w-auto px-3 py-2.5 text-sm rounded-lg
            bg-white dark:bg-slate-800
            border border-slate-300 dark:border-slate-600
            text-slate-800 dark:text-slate-200
            focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500
            transition-colors
          "
        />
      </div>

      {/* To */}
      <div className="flex flex-col gap-1.5 w-full sm:w-auto">
        <label className="text-xs font-medium text-slate-500 dark:text-slate-400 uppercase tracking-wider">
          To
        </label>
        <input
          type="date"
          value={endDate || ''}
          onChange={(e) => onEndDateChange(e.target.value)}
          min={startDate || undefined}
          className="
            w-full sm:w-auto px-3 py-2.5 text-sm rounded-lg
            bg-white dark:bg-slate-800
            border border-slate-300 dark:border-slate-600
            text-slate-800 dark:text-slate-200
            focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500
            transition-colors
          "
        />
      </div>
    </div>
  );
}

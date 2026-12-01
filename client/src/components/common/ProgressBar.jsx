const sizeClasses = {
  sm: 'h-1.5',
  md: 'h-2.5',
  lg: 'h-4',
};

function getDefaultColor(value) {
  if (value >= 90) return 'bg-red-500';
  if (value >= 75) return 'bg-amber-500';
  return 'bg-emerald-500';
}

export default function ProgressBar({
  value = 0,
  color,
  size = 'md',
  showLabel = false,
}) {
  const clampedValue = Math.min(100, Math.max(0, value));
  const barColor = color || getDefaultColor(clampedValue);
  const heightClass = sizeClasses[size] || sizeClasses.md;

  return (
    <div className="w-full">
      {showLabel && (
        <div className="flex items-center justify-between mb-1.5">
          <span className="text-xs font-medium text-slate-600 dark:text-slate-400">
            Progress
          </span>
          <span className="text-xs font-semibold text-slate-700 dark:text-slate-300">
            {Math.round(clampedValue)}%
          </span>
        </div>
      )}
      <div
        className={`w-full ${heightClass} bg-slate-200 dark:bg-slate-700 rounded-full overflow-hidden`}
      >
        <div
          className={`${heightClass} ${barColor} rounded-full transition-all duration-500 ease-out`}
          style={{ width: `${clampedValue}%` }}
        />
      </div>
    </div>
  );
}

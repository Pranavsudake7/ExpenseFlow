function Shimmer() {
  return (
    <div className="absolute inset-0 -translate-x-full animate-[shimmer_2s_infinite] bg-gradient-to-r from-transparent via-white/20 to-transparent" />
  );
}

function SkeletonBlock({ className = '' }) {
  return (
    <div
      className={`relative overflow-hidden rounded bg-slate-200 dark:bg-slate-700 ${className}`}
    >
      <Shimmer />
    </div>
  );
}

export function CardSkeleton() {
  return (
    <div className="bg-white dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 p-6 space-y-4">
      <div className="flex items-center gap-3">
        <SkeletonBlock className="w-10 h-10 rounded-full" />
        <div className="flex-1 space-y-2">
          <SkeletonBlock className="h-4 w-1/3" />
          <SkeletonBlock className="h-3 w-1/2" />
        </div>
      </div>
      <SkeletonBlock className="h-8 w-2/5" />
      <SkeletonBlock className="h-3 w-1/4" />
    </div>
  );
}

export function TableRowSkeleton({ columns = 5 }) {
  return (
    <tr className="border-b border-slate-100 dark:border-slate-700">
      {Array.from({ length: columns }).map((_, i) => (
        <td key={i} className="px-4 py-3">
          <SkeletonBlock
            className={`h-4 ${i === 0 ? 'w-32' : i === columns - 1 ? 'w-16' : 'w-24'}`}
          />
        </td>
      ))}
    </tr>
  );
}

export function ChartSkeleton() {
  return (
    <div className="bg-white dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 p-6">
      <div className="space-y-3 mb-6">
        <SkeletonBlock className="h-5 w-1/4" />
        <SkeletonBlock className="h-3 w-1/3" />
      </div>
      <div className="flex items-end gap-2 h-48">
        {[40, 65, 50, 80, 55, 70, 45, 90, 60, 75, 50, 85].map((h, i) => (
          <div key={i} className="flex-1 flex flex-col justify-end">
            <SkeletonBlock className="rounded-t" style={{ height: `${h}%` }} />
          </div>
        ))}
      </div>
    </div>
  );
}

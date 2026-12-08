import React from 'react';

export function CourseCardSkeletonGrid({ count = 6 }: { count?: number }) {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5" aria-busy="true" aria-label="Loading courses">
      {Array.from({ length: count }).map((_, idx) => (
        <div
          key={idx}
          className="rounded-2xl border border-slate-200/80 dark:border-slate-800/80 bg-white/80 dark:bg-slate-900/75 p-5 animate-pulse"
        >
          <div className="flex items-center justify-between">
            <div className="h-3.5 w-24 rounded bg-slate-200 dark:bg-slate-800" />
            <div className="h-3.5 w-16 rounded bg-slate-200 dark:bg-slate-800" />
          </div>
          <div className="mt-3 h-5 w-3/4 rounded bg-slate-200 dark:bg-slate-800" />
          <div className="mt-2 h-3.5 w-1/2 rounded bg-slate-200 dark:bg-slate-800" />
          <div className="mt-4 space-y-2">
            <div className="h-3 w-full rounded bg-slate-200 dark:bg-slate-800" />
            <div className="h-3 w-5/6 rounded bg-slate-200 dark:bg-slate-800" />
          </div>
          <div className="mt-5 pt-4 border-t border-slate-100 dark:border-slate-800/80">
            <div className="h-2 w-full rounded-full bg-slate-200 dark:bg-slate-800" />
            <div className="mt-4 flex items-center justify-between">
              <div className="h-4 w-24 rounded bg-slate-200 dark:bg-slate-800" />
              <div className="h-9 w-28 rounded-lg bg-slate-200 dark:bg-slate-800" />
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}

export function TableRowsSkeleton({ rows = 5, columns = 5 }: { rows?: number; columns?: number }) {
  return (
    <div className="rounded-2xl border border-slate-200/80 dark:border-slate-800/80 bg-white/85 dark:bg-slate-900/80 overflow-hidden animate-pulse" aria-busy="true">
      <div className="border-b border-slate-200 dark:border-slate-800 px-5 py-3.5 flex gap-6">
        {Array.from({ length: columns }).map((_, idx) => (
          <div key={idx} className="h-3.5 flex-1 rounded bg-slate-200 dark:bg-slate-800" />
        ))}
      </div>
      <div className="divide-y divide-slate-100 dark:divide-slate-800/80">
        {Array.from({ length: rows }).map((_, rowIdx) => (
          <div key={rowIdx} className="px-5 py-4 flex items-center gap-6">
            {Array.from({ length: columns }).map((__, colIdx) => (
              <div key={colIdx} className="h-4 flex-1 rounded bg-slate-200/80 dark:bg-slate-800/80" />
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}

export function DashboardOverviewSkeleton() {
  return (
    <div className="space-y-6 animate-pulse" aria-busy="true" aria-label="Loading dashboard">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {Array.from({ length: 4 }).map((_, idx) => (
          <div
            key={idx}
            className="rounded-2xl border border-slate-200/80 dark:border-slate-800/80 bg-white/80 dark:bg-slate-900/75 p-5"
          >
            <div className="h-3.5 w-24 rounded bg-slate-200 dark:bg-slate-800" />
            <div className="mt-3 h-8 w-16 rounded bg-slate-200 dark:bg-slate-800" />
            <div className="mt-2 h-3 w-32 rounded bg-slate-200 dark:bg-slate-800" />
          </div>
        ))}
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <div className="h-72 rounded-2xl border border-slate-200/80 dark:border-slate-800/80 bg-white/80 dark:bg-slate-900/75 p-5" />
        <div className="h-72 rounded-2xl border border-slate-200/80 dark:border-slate-800/80 bg-white/80 dark:bg-slate-900/75 p-5" />
      </div>
    </div>
  );
}

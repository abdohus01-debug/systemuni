import React from 'react';

interface SeatAvailabilityBarProps {
  enrolledCount: number;
  capacity: number;
  compact?: boolean;
}

export function SeatAvailabilityBar({
  enrolledCount,
  capacity,
  compact = false,
}: SeatAvailabilityBarProps) {
  const safeCapacity = Math.max(1, capacity);
  const ratio = Math.min(1, enrolledCount / safeCapacity);
  const percentage = Math.round(ratio * 100);
  const seatsLeft = Math.max(0, capacity - enrolledCount);
  const isFull = seatsLeft === 0;
  const isAlmostFull = !isFull && ratio >= 0.75;

  const barColorClass = isFull
    ? 'bg-rose-500 dark:bg-rose-400'
    : isAlmostFull
    ? 'bg-amber-500 dark:bg-amber-400'
    : 'bg-linear-to-r from-indigo-600 to-violet-600 dark:from-indigo-500 dark:to-violet-500';

  const statusTextClass = isFull
    ? 'text-rose-600 dark:text-rose-400 font-semibold'
    : isAlmostFull
    ? 'text-amber-600 dark:text-amber-400 font-medium'
    : 'text-emerald-600 dark:text-emerald-400 font-medium';

  const statusLabel = isFull
    ? 'Full'
    : seatsLeft === 1
    ? '1 seat left'
    : `${seatsLeft} open`;

  return (
    <div className="w-full">
      <div className="flex items-center justify-between gap-2 text-xs">
        <span className="font-mono tabular-nums text-slate-700 dark:text-slate-300">
          {enrolledCount} / {capacity} seats
        </span>
        <span className={`tabular-nums ${statusTextClass}`}>{statusLabel}</span>
      </div>
      <div
        className={`mt-1.5 w-full overflow-hidden rounded-full bg-slate-200/80 dark:bg-slate-800 ${
          compact ? 'h-1.5' : 'h-2'
        }`}
        role="progressbar"
        aria-valuenow={percentage}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-label={`${enrolledCount} of ${capacity} seats filled`}
      >
        <div
          className={`h-full rounded-full transition-all duration-300 ${barColorClass}`}
          style={{ width: `${percentage}%` }}
        />
      </div>
    </div>
  );
}

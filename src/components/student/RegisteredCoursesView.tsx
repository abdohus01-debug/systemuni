import React from 'react';
import { BookOpen, CalendarClock, MapPin, Trash2, User } from 'lucide-react';
import type { Course, Registration } from '../../types/domain';
import { formatDaysShort, formatTime12h } from '../../utils/schedule';
import { SeatAvailabilityBar } from './SeatAvailabilityBar';

interface RegisteredCoursesViewProps {
  items: Array<{ course: Course; registration: Registration }>;
  onRequestDrop: (course: Course) => void;
  onBrowseCatalog: () => void;
}

export function RegisteredCoursesView({
  items,
  onRequestDrop,
  onBrowseCatalog,
}: RegisteredCoursesViewProps) {
  const totalCredits = items.reduce((acc, item) => acc + item.course.credits, 0);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h2 className="font-display text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
            My Registered Courses
          </h2>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
            Review your active Fall 2026 enrollments, credit load, and classroom assignments.
          </p>
        </div>

        <div className="flex items-center gap-5 rounded-xl border border-slate-200/80 dark:border-slate-800 bg-white/80 dark:bg-slate-900/75 px-4 py-2.5 text-xs shrink-0">
          <div>
            <span className="text-slate-500 dark:text-slate-400">Registered</span>
            <p className="font-mono tabular-nums text-sm font-semibold text-slate-900 dark:text-white">
              {items.length} courses
            </p>
          </div>
          <div className="h-7 w-px bg-slate-200 dark:bg-slate-800" />
          <div>
            <span className="text-slate-500 dark:text-slate-400">Total Credits</span>
            <p className="font-mono tabular-nums text-sm font-semibold text-indigo-600 dark:text-indigo-400">
              {totalCredits} cr
            </p>
          </div>
        </div>
      </div>

      {items.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-300 dark:border-slate-700 bg-white/60 dark:bg-slate-900/50 py-14 px-6 text-center">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400">
            <BookOpen className="h-6 w-6" />
          </div>
          <h3 className="mt-4 font-display text-base font-semibold text-slate-900 dark:text-white">
            No registered courses yet
          </h3>
          <p className="mt-1.5 text-sm text-slate-600 dark:text-slate-400 max-w-md mx-auto">
            Your Fall 2026 schedule is currently empty. Browse the course catalog to add classes to your timetable.
          </p>
          <button
            type="button"
            onClick={onBrowseCatalog}
            className="mt-5 inline-flex items-center gap-2 rounded-xl bg-linear-to-r from-indigo-600 to-violet-600 hover:from-indigo-700 hover:to-violet-700 px-5 py-2.5 text-sm font-medium text-white shadow-xs transition-colors"
          >
            Browse Course Catalog
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {items.map(({ course, registration }) => (
            <div
              key={registration.id}
              className="rounded-2xl border border-slate-200/90 dark:border-slate-800/90 bg-white/85 dark:bg-slate-900/80 backdrop-blur-md p-5 flex flex-col justify-between gap-4"
            >
              <div>
                <div className="flex items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400">
                  <div className="flex items-center gap-2">
                    <span className="font-mono font-semibold text-indigo-600 dark:text-indigo-400">
                      {course.code}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span className="tabular-nums">{course.credits} Credits</span>
                  </div>
                  <span className="font-mono tabular-nums text-[11px]">
                    Added {new Date(registration.registeredAt).toLocaleDateString()}
                  </span>
                </div>

                <h3 className="mt-2 font-display text-lg font-semibold text-slate-900 dark:text-white">
                  {course.title}
                </h3>

                <div className="mt-2 grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs text-slate-600 dark:text-slate-300">
                  <div className="flex items-center gap-1.5">
                    <User className="h-3.5 w-3.5 text-slate-400 shrink-0" />
                    <span className="truncate">{course.instructor}</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <MapPin className="h-3.5 w-3.5 text-slate-400 shrink-0" />
                    <span className="truncate">{course.room}</span>
                  </div>
                  <div className="sm:col-span-2 flex items-center gap-1.5">
                    <CalendarClock className="h-3.5 w-3.5 text-indigo-500 dark:text-indigo-400 shrink-0" />
                    <span className="font-medium">{formatDaysShort(course.days)}</span>
                    <span aria-hidden="true" className="text-slate-400">
                      ·
                    </span>
                    <span className="font-mono tabular-nums">
                      {formatTime12h(course.startTime)} – {formatTime12h(course.endTime)}
                    </span>
                  </div>
                </div>
              </div>

              <div className="pt-3.5 border-t border-slate-100 dark:border-slate-800/80 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="flex-1 max-w-xs">
                  <SeatAvailabilityBar
                    enrolledCount={course.enrolledCount}
                    capacity={course.capacity}
                    compact
                  />
                </div>
                <button
                  type="button"
                  onClick={() => onRequestDrop(course)}
                  className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-rose-200 dark:border-rose-900/70 bg-rose-50/70 dark:bg-rose-950/30 hover:bg-rose-100 dark:hover:bg-rose-950/60 px-3.5 py-2 text-xs font-semibold text-rose-700 dark:text-rose-300 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  <span>Drop Course</span>
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

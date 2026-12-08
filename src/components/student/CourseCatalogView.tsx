import React, { useMemo, useState } from 'react';
import {
  AlertCircle,
  BookOpen,
  CalendarClock,
  Check,
  MapPin,
  Search,
  User,
  X,
} from 'lucide-react';
import type { Course, DayOfWeek } from '../../types/domain';
import {
  DAYS_OF_WEEK,
  findScheduleConflict,
  formatDaysShort,
  formatTime12h,
} from '../../utils/schedule';
import { SeatAvailabilityBar } from './SeatAvailabilityBar';

interface CourseCatalogViewProps {
  courses: Course[];
  registeredCourses: Course[];
  onRegister: (course: Course) => void;
  onRequestDrop: (course: Course) => void;
}

type AvailabilityFilter = 'all' | 'open' | 'full';

export function CourseCatalogView({
  courses,
  registeredCourses,
  onRegister,
  onRequestDrop,
}: CourseCatalogViewProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [availability, setAvailability] = useState<AvailabilityFilter>('all');
  const [creditFilter, setCreditFilter] = useState<number | 'all'>('all');
  const [dayFilter, setDayFilter] = useState<DayOfWeek | 'all'>('all');

  const registeredIds = useMemo(
    () => new Set(registeredCourses.map((c) => c.id)),
    [registeredCourses]
  );

  const totalCredits = useMemo(
    () => registeredCourses.reduce((sum, c) => sum + c.credits, 0),
    [registeredCourses]
  );

  const uniqueCredits = useMemo(
    () => Array.from(new Set(courses.map((c) => c.credits))).sort((a, b) => a - b),
    [courses]
  );

  const filteredCourses = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return courses.filter((course) => {
      if (q) {
        const matchesQuery =
          course.code.toLowerCase().includes(q) ||
          course.title.toLowerCase().includes(q) ||
          course.instructor.toLowerCase().includes(q);
        if (!matchesQuery) return false;
      }

      if (availability === 'open' && course.enrolledCount >= course.capacity) {
        return false;
      }
      if (availability === 'full' && course.enrolledCount < course.capacity) {
        return false;
      }

      if (creditFilter !== 'all' && course.credits !== creditFilter) {
        return false;
      }

      if (dayFilter !== 'all' && !course.days.includes(dayFilter)) {
        return false;
      }

      return true;
    });
  }, [courses, searchQuery, availability, creditFilter, dayFilter]);

  const hasActiveFilters =
    searchQuery.trim() !== '' ||
    availability !== 'all' ||
    creditFilter !== 'all' ||
    dayFilter !== 'all';

  const clearFilters = () => {
    setSearchQuery('');
    setAvailability('all');
    setCreditFilter('all');
    setDayFilter('all');
  };

  return (
    <div className="space-y-6">
      {/* Summary Header Strip */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h2 className="font-display text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
            Fall 2026 Course Catalog
          </h2>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
            Search open sections by title, course code, or instructor. Schedule conflicts are verified automatically.
          </p>
        </div>

        <div className="flex items-center gap-5 rounded-xl border border-slate-200/80 dark:border-slate-800 bg-white/80 dark:bg-slate-900/75 px-4 py-2.5 text-xs shrink-0">
          <div>
            <span className="text-slate-500 dark:text-slate-400">Enrolled</span>
            <p className="font-mono tabular-nums text-sm font-semibold text-slate-900 dark:text-white">
              {registeredCourses.length} courses
            </p>
          </div>
          <div className="h-7 w-px bg-slate-200 dark:bg-slate-800" />
          <div>
            <span className="text-slate-500 dark:text-slate-400">Credit Load</span>
            <p className="font-mono tabular-nums text-sm font-semibold text-indigo-600 dark:text-indigo-400">
              {totalCredits} credits
            </p>
          </div>
        </div>
      </div>

      {/* Search & Filter Toolbar */}
      <div className="rounded-2xl border border-slate-200/80 dark:border-slate-800/80 bg-white/85 dark:bg-slate-900/80 backdrop-blur-md p-4 space-y-3.5">
        <div className="flex flex-col lg:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search by course name, code (e.g. CS 101), or instructor..."
              aria-label="Search courses"
              className="w-full rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/60 pl-10 pr-4 py-2.5 text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500/40 focus:border-indigo-500"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            {/* Segmented Availability Control */}
            <div className="inline-flex p-1 rounded-xl bg-slate-100 dark:bg-slate-800/80 border border-slate-200/70 dark:border-slate-700/60">
              {(['all', 'open', 'full'] as AvailabilityFilter[]).map((opt) => (
                <button
                  key={opt}
                  type="button"
                  onClick={() => setAvailability(opt)}
                  className={`px-3 py-1.5 text-xs font-medium rounded-lg transition-colors whitespace-nowrap ${
                    availability === opt
                      ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-xs'
                      : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
                  }`}
                >
                  {opt === 'all' ? 'All Seats' : opt === 'open' ? 'Open Only' : 'Full'}
                </button>
              ))}
            </div>

            <select
              aria-label="Filter by credit hours"
              value={creditFilter}
              onChange={(e) =>
                setCreditFilter(e.target.value === 'all' ? 'all' : Number(e.target.value))
              }
              className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 px-3 py-2 text-xs font-medium text-slate-700 dark:text-slate-300 focus:outline-none focus:ring-2 focus:ring-indigo-500/40"
            >
              <option value="all">All Credits</option>
              {uniqueCredits.map((cr) => (
                <option key={cr} value={cr}>
                  {cr} Credits
                </option>
              ))}
            </select>

            <select
              aria-label="Filter by meeting day"
              value={dayFilter}
              onChange={(e) => setDayFilter(e.target.value as DayOfWeek | 'all')}
              className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 px-3 py-2 text-xs font-medium text-slate-700 dark:text-slate-300 focus:outline-none focus:ring-2 focus:ring-indigo-500/40"
            >
              <option value="all">All Days</option>
              {DAYS_OF_WEEK.map((d) => (
                <option key={d} value={d}>
                  Meets {d}
                </option>
              ))}
            </select>

            {hasActiveFilters && (
              <button
                type="button"
                onClick={clearFilters}
                className="inline-flex items-center gap-1 rounded-xl border border-slate-200 dark:border-slate-700 px-3 py-2 text-xs font-medium text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors whitespace-nowrap"
              >
                <X className="h-3.5 w-3.5" />
                <span>Clear</span>
              </button>
            )}
          </div>
        </div>

        <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
          <span className="tabular-nums">
            Showing {filteredCourses.length} of {courses.length} courses
          </span>
        </div>
      </div>

      {/* Empty State */}
      {filteredCourses.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-300 dark:border-slate-700 bg-white/60 dark:bg-slate-900/50 py-14 px-6 text-center">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400">
            <BookOpen className="h-6 w-6" />
          </div>
          <h3 className="mt-4 font-display text-base font-semibold text-slate-900 dark:text-white">
            No matching courses found
          </h3>
          <p className="mt-1.5 text-sm text-slate-600 dark:text-slate-400 max-w-md mx-auto">
            Try adjusting your search keywords, credit filter, or day filter to view available sections.
          </p>
          {hasActiveFilters && (
            <button
              type="button"
              onClick={clearFilters}
              className="mt-5 inline-flex items-center gap-2 rounded-xl bg-linear-to-r from-indigo-600 to-violet-600 hover:from-indigo-700 hover:to-violet-700 px-4 py-2 text-sm font-medium text-white transition-colors"
            >
              Reset All Filters
            </button>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
          {filteredCourses.map((course) => {
            const isRegistered = registeredIds.has(course.id);
            const isFull = course.enrolledCount >= course.capacity;
            const conflict = isRegistered
              ? null
              : findScheduleConflict(course, registeredCourses);

            return (
              <article
                key={course.id}
                className="flex flex-col justify-between rounded-2xl border border-slate-200/90 dark:border-slate-800/90 bg-white/85 dark:bg-slate-900/80 backdrop-blur-md p-5 transition-colors hover:border-indigo-300/80 dark:hover:border-indigo-700/70"
              >
                <div>
                  {/* Clean Unboxed Metadata Line */}
                  <div className="flex items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400">
                    <div className="flex items-center gap-2 min-w-0 truncate">
                      <span className="font-mono font-semibold text-indigo-600 dark:text-indigo-400">
                        {course.code}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span className="tabular-nums">{course.credits} Credits</span>
                    </div>
                    {isRegistered && (
                      <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-600 dark:text-emerald-400 whitespace-nowrap shrink-0">
                        <Check className="h-3.5 w-3.5" />
                        <span>Registered</span>
                      </span>
                    )}
                  </div>

                  <h3 className="mt-2 font-display text-lg font-semibold text-slate-900 dark:text-white leading-snug">
                    {course.title}
                  </h3>

                  <div className="mt-1.5 flex items-center gap-1.5 text-xs font-medium text-slate-600 dark:text-slate-300">
                    <User className="h-3.5 w-3.5 text-slate-400 shrink-0" />
                    <span className="truncate">{course.instructor}</span>
                  </div>

                  <p className="mt-3 text-sm text-slate-600 dark:text-slate-400 leading-relaxed line-clamp-3">
                    {course.description}
                  </p>
                </div>

                <div className="mt-5 pt-4 border-t border-slate-100 dark:border-slate-800/80 space-y-3.5">
                  {/* Schedule & Location */}
                  <div className="space-y-1.5 text-xs text-slate-600 dark:text-slate-300">
                    <div className="flex items-center gap-2">
                      <CalendarClock className="h-3.5 w-3.5 text-indigo-500 dark:text-indigo-400 shrink-0" />
                      <span className="font-medium">{formatDaysShort(course.days)}</span>
                      <span aria-hidden="true" className="text-slate-400">
                        ·
                      </span>
                      <span className="font-mono tabular-nums text-slate-700 dark:text-slate-200">
                        {formatTime12h(course.startTime)} – {formatTime12h(course.endTime)}
                      </span>
                    </div>
                    <div className="flex items-center gap-2 text-slate-500 dark:text-slate-400">
                      <MapPin className="h-3.5 w-3.5 text-slate-400 shrink-0" />
                      <span className="truncate">{course.room}</span>
                    </div>
                  </div>

                  {/* Seat Progress Bar */}
                  <SeatAvailabilityBar
                    enrolledCount={course.enrolledCount}
                    capacity={course.capacity}
                  />

                  {/* Conflict Notice (if applicable) */}
                  {conflict && (
                    <div className="flex items-start gap-2 rounded-xl bg-amber-50/90 dark:bg-amber-950/40 border border-amber-200/80 dark:border-amber-900/60 px-3 py-2 text-xs text-amber-800 dark:text-amber-300">
                      <AlertCircle className="h-3.5 w-3.5 shrink-0 mt-0.5" />
                      <span>
                        Conflicts with <strong className="font-mono">{conflict.conflictingCourse.code}</strong> on{' '}
                        {conflict.overlappingDays.join(', ')}
                      </span>
                    </div>
                  )}

                  {/* Action Button */}
                  <div className="pt-0.5">
                    {isRegistered ? (
                      <button
                        type="button"
                        onClick={() => onRequestDrop(course)}
                        className="w-full py-2 px-4 rounded-xl border border-rose-200 dark:border-rose-900/70 bg-rose-50/70 dark:bg-rose-950/30 hover:bg-rose-100 dark:hover:bg-rose-950/60 text-xs font-semibold text-rose-700 dark:text-rose-300 transition-colors cursor-pointer"
                      >
                        Drop Course
                      </button>
                    ) : isFull ? (
                      <button
                        type="button"
                        onClick={() => onRegister(course)}
                        className="w-full py-2 px-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-100 dark:bg-slate-800/70 text-xs font-semibold text-slate-500 dark:text-slate-400 cursor-not-allowed"
                        aria-disabled="true"
                      >
                        Section Full ({course.enrolledCount}/{course.capacity})
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() => onRegister(course)}
                        className={`w-full py-2 px-4 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
                          conflict
                            ? 'border border-amber-300 dark:border-amber-800 bg-amber-50 dark:bg-amber-950/40 text-amber-800 dark:text-amber-300 hover:bg-amber-100 dark:hover:bg-amber-950/60'
                            : 'bg-linear-to-r from-indigo-600 to-violet-600 hover:from-indigo-700 hover:to-violet-700 text-white shadow-xs shadow-indigo-600/15'
                        }`}
                      >
                        {conflict ? 'Schedule Conflict — View Details' : 'Register Course'}
                      </button>
                    )}
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}

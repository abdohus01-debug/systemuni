import React, { useMemo } from 'react';
import { CalendarDays, Clock, MapPin, User } from 'lucide-react';
import type { Course, DayOfWeek } from '../../types/domain';
import {
  DAY_FULL_LABELS,
  DAYS_OF_WEEK,
  formatTime12h,
  timeToMinutes,
} from '../../utils/schedule';

interface WeeklyTimetableViewProps {
  registeredCourses: Course[];
  onBrowseCatalog: () => void;
}

const COURSE_PALETTES = [
  {
    bg: 'bg-indigo-50/95 dark:bg-indigo-950/70',
    border: 'border-indigo-200 dark:border-indigo-800',
    code: 'text-indigo-700 dark:text-indigo-300',
    dot: 'bg-indigo-600 dark:bg-indigo-400',
  },
  {
    bg: 'bg-violet-50/95 dark:bg-violet-950/70',
    border: 'border-violet-200 dark:border-violet-800',
    code: 'text-violet-700 dark:text-violet-300',
    dot: 'bg-violet-600 dark:bg-violet-400',
  },
  {
    bg: 'bg-sky-50/95 dark:bg-sky-950/70',
    border: 'border-sky-200 dark:border-sky-800',
    code: 'text-sky-700 dark:text-sky-300',
    dot: 'bg-sky-600 dark:bg-sky-400',
  },
  {
    bg: 'bg-emerald-50/95 dark:bg-emerald-950/70',
    border: 'border-emerald-200 dark:border-emerald-800',
    code: 'text-emerald-700 dark:text-emerald-300',
    dot: 'bg-emerald-600 dark:bg-emerald-400',
  },
  {
    bg: 'bg-amber-50/95 dark:bg-amber-950/70',
    border: 'border-amber-200 dark:border-amber-800',
    code: 'text-amber-700 dark:text-amber-300',
    dot: 'bg-amber-600 dark:bg-amber-400',
  },
  {
    bg: 'bg-rose-50/95 dark:bg-rose-950/70',
    border: 'border-rose-200 dark:border-rose-800',
    code: 'text-rose-700 dark:text-rose-300',
    dot: 'bg-rose-600 dark:bg-rose-400',
  },
];

const HOUR_HEIGHT_PX = 64;

export function WeeklyTimetableView({
  registeredCourses,
  onBrowseCatalog,
}: WeeklyTimetableViewProps) {
  const { startHour, endHour } = useMemo(() => {
    if (registeredCourses.length === 0) {
      return { startHour: 8, endHour: 18 };
    }
    let minM = 8 * 60;
    let maxM = 18 * 60;
    for (const c of registeredCourses) {
      const s = timeToMinutes(c.startTime);
      const e = timeToMinutes(c.endTime);
      if (s >= 0) minM = Math.min(minM, Math.floor(s / 60) * 60);
      if (e >= 0) maxM = Math.max(maxM, Math.ceil(e / 60) * 60);
    }
    return {
      startHour: Math.max(7, Math.floor(minM / 60)),
      endHour: Math.min(22, Math.ceil(maxM / 60)),
    };
  }, [registeredCourses]);

  const hours = useMemo(() => {
    const arr: number[] = [];
    for (let h = startHour; h <= endHour; h += 1) {
      arr.push(h);
    }
    return arr;
  }, [startHour, endHour]);

  const paletteByCourseId = useMemo(() => {
    const map = new Map<string, (typeof COURSE_PALETTES)[number]>();
    registeredCourses.forEach((c, idx) => {
      map.set(c.id, COURSE_PALETTES[idx % COURSE_PALETTES.length]);
    });
    return map;
  }, [registeredCourses]);

  const gridTotalHeight = (endHour - startHour) * HOUR_HEIGHT_PX;

  const formatGridHour = (h: number) => {
    const suffix = h >= 12 ? 'PM' : 'AM';
    const hr12 = h % 12 === 0 ? 12 : h % 12;
    return `${hr12}:00 ${suffix}`;
  };

  if (registeredCourses.length === 0) {
    return (
      <div className="space-y-6">
        <div>
          <h2 className="font-display text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
            Weekly Timetable
          </h2>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
            Visual Monday–Friday grid of your registered courses.
          </p>
        </div>

        <div className="rounded-2xl border border-dashed border-slate-300 dark:border-slate-700 bg-white/60 dark:bg-slate-900/50 py-14 px-6 text-center">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400">
            <CalendarDays className="h-6 w-6" />
          </div>
          <h3 className="mt-4 font-display text-base font-semibold text-slate-900 dark:text-white">
            Your timetable is empty
          </h3>
          <p className="mt-1.5 text-sm text-slate-600 dark:text-slate-400 max-w-md mx-auto">
            Register for courses in the catalog to populate your weekly lecture calendar.
          </p>
          <button
            type="button"
            onClick={onBrowseCatalog}
            className="mt-5 inline-flex items-center gap-2 rounded-xl bg-linear-to-r from-indigo-600 to-violet-600 hover:from-indigo-700 hover:to-violet-700 px-5 py-2.5 text-sm font-medium text-white shadow-xs transition-colors"
          >
            Browse Course Catalog
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h2 className="font-display text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
            Weekly Timetable
          </h2>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
            Color-coded lecture schedule across Monday through Friday.
          </p>
        </div>

        {/* Course Color Legend */}
        <div className="flex flex-wrap items-center gap-3 text-xs">
          {registeredCourses.map((course) => {
            const pal = paletteByCourseId.get(course.id) ?? COURSE_PALETTES[0];
            return (
              <div
                key={course.id}
                className="inline-flex items-center gap-1.5 text-slate-700 dark:text-slate-300"
              >
                <span className={`h-2.5 w-2.5 rounded-xs ${pal.dot}`} />
                <span className="font-mono font-medium">{course.code}</span>
              </div>
            );
          })}
        </div>
      </div>

      {/* Desktop / Tablet Proportional Grid (with horizontal scroll fallback) */}
      <div className="hidden md:block rounded-2xl border border-slate-200/90 dark:border-slate-800/90 bg-white/85 dark:bg-slate-900/80 backdrop-blur-md overflow-hidden">
        <div className="overflow-x-auto">
          <div className="min-w-[780px]">
            {/* Day Column Headers */}
            <div className="grid grid-cols-[84px_repeat(5,minmax(0,1fr))] border-b border-slate-200 dark:border-slate-800 bg-slate-50/80 dark:bg-slate-950/60">
              <div className="px-3 py-3 text-xs font-medium text-slate-500 dark:text-slate-400">
                Time
              </div>
              {DAYS_OF_WEEK.map((day) => (
                <div
                  key={day}
                  className="px-3 py-3 text-xs font-semibold text-slate-800 dark:text-slate-200 border-l border-slate-200/80 dark:border-slate-800/80"
                >
                  {DAY_FULL_LABELS[day]}
                </div>
              ))}
            </div>

            {/* Proportional Time Canvas */}
            <div
              className="relative grid grid-cols-[84px_repeat(5,minmax(0,1fr))]"
              style={{ height: `${gridTotalHeight}px` }}
            >
              {/* Left Hour Axis */}
              <div className="relative bg-slate-50/40 dark:bg-slate-950/30">
                {hours.slice(0, -1).map((hr, idx) => (
                  <div
                    key={hr}
                    style={{ top: `${idx * HOUR_HEIGHT_PX}px`, height: `${HOUR_HEIGHT_PX}px` }}
                    className="absolute inset-x-0 px-2.5 pt-1 text-[11px] font-mono tabular-nums text-slate-500 dark:text-slate-400 border-b border-slate-100 dark:border-slate-800/70"
                  >
                    {formatGridHour(hr)}
                  </div>
                ))}
              </div>

              {/* Day Columns */}
              {DAYS_OF_WEEK.map((day: DayOfWeek) => {
                const dayCourses = registeredCourses.filter((c) => c.days.includes(day));
                return (
                  <div
                    key={day}
                    className="relative border-l border-slate-200/80 dark:border-slate-800/80"
                  >
                    {/* Hourly Horizontal Guide Lines */}
                    {hours.slice(0, -1).map((hr, idx) => (
                      <div
                        key={hr}
                        style={{
                          top: `${idx * HOUR_HEIGHT_PX}px`,
                          height: `${HOUR_HEIGHT_PX}px`,
                        }}
                        className="absolute inset-x-0 border-b border-slate-100 dark:border-slate-800/60"
                      />
                    ))}

                    {/* Course Blocks */}
                    {dayCourses.map((course) => {
                      const startM = timeToMinutes(course.startTime);
                      const endM = timeToMinutes(course.endTime);
                      const topPx = ((startM - startHour * 60) / 60) * HOUR_HEIGHT_PX;
                      const heightPx = Math.max(
                        44,
                        ((endM - startM) / 60) * HOUR_HEIGHT_PX - 4
                      );
                      const pal = paletteByCourseId.get(course.id) ?? COURSE_PALETTES[0];

                      return (
                        <div
                          key={`${course.id}-${day}`}
                          style={{ top: `${topPx + 2}px`, height: `${heightPx}px` }}
                          className={`absolute inset-x-1.5 rounded-xl border ${pal.bg} ${pal.border} p-2.5 overflow-hidden flex flex-col justify-between transition-transform hover:scale-[1.01]`}
                        >
                          <div className="min-w-0">
                            <div className="flex items-center justify-between gap-1">
                              <span className={`font-mono text-[11px] font-bold ${pal.code}`}>
                                {course.code}
                              </span>
                              <span className="font-mono tabular-nums text-[10px] text-slate-600 dark:text-slate-400">
                                {formatTime12h(course.startTime)}
                              </span>
                            </div>
                            <p className="mt-0.5 text-xs font-semibold text-slate-900 dark:text-slate-100 leading-tight line-clamp-2">
                              {course.title}
                            </p>
                          </div>

                          {heightPx >= 76 && (
                            <div className="text-[11px] text-slate-600 dark:text-slate-300 truncate">
                              {course.room}
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      {/* Mobile Day-by-Day Agenda */}
      <div className="md:hidden space-y-4">
        {DAYS_OF_WEEK.map((day) => {
          const dayCourses = registeredCourses
            .filter((c) => c.days.includes(day))
            .sort((a, b) => timeToMinutes(a.startTime) - timeToMinutes(b.startTime));

          return (
            <div
              key={day}
              className="rounded-2xl border border-slate-200/90 dark:border-slate-800/90 bg-white/85 dark:bg-slate-900/80 p-4"
            >
              <h3 className="font-display text-sm font-semibold text-slate-900 dark:text-white">
                {DAY_FULL_LABELS[day]}
              </h3>

              {dayCourses.length === 0 ? (
                <p className="mt-2 text-xs text-slate-500 dark:text-slate-400">
                  No classes scheduled
                </p>
              ) : (
                <div className="mt-3 space-y-2.5">
                  {dayCourses.map((course) => {
                    const pal = paletteByCourseId.get(course.id) ?? COURSE_PALETTES[0];
                    return (
                      <div
                        key={`${day}-${course.id}`}
                        className={`rounded-xl border ${pal.bg} ${pal.border} p-3`}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className={`font-mono text-xs font-bold ${pal.code}`}>
                            {course.code}
                          </span>
                          <span className="inline-flex items-center gap-1 font-mono tabular-nums text-[11px] text-slate-600 dark:text-slate-300">
                            <Clock className="h-3 w-3" />
                            {formatTime12h(course.startTime)} – {formatTime12h(course.endTime)}
                          </span>
                        </div>
                        <p className="mt-1 text-sm font-semibold text-slate-900 dark:text-slate-100">
                          {course.title}
                        </p>
                        <div className="mt-1.5 flex items-center gap-3 text-xs text-slate-600 dark:text-slate-300">
                          <span className="inline-flex items-center gap-1">
                            <MapPin className="h-3 w-3" />
                            {course.room}
                          </span>
                          <span className="inline-flex items-center gap-1">
                            <User className="h-3 w-3" />
                            {course.instructor}
                          </span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}

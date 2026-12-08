import React, { useMemo, useState } from 'react';
import {
  BookOpen,
  Minus,
  Pencil,
  Plus,
  Search,
  Trash2,
  Users,
} from 'lucide-react';
import type { Course } from '../../types/domain';
import { formatDaysShort, formatTime12h } from '../../utils/schedule';
import { SeatAvailabilityBar } from '../student/SeatAvailabilityBar';

interface AdminCoursesViewProps {
  courses: Course[];
  onAddCourse: () => void;
  onEditCourse: (course: Course) => void;
  onDeleteCourse: (course: Course) => void;
  onViewRoster: (course: Course) => void;
  onAdjustCapacity: (course: Course, delta: number) => void;
}

export function AdminCoursesView({
  courses,
  onAddCourse,
  onEditCourse,
  onDeleteCourse,
  onViewRoster,
  onAdjustCapacity,
}: AdminCoursesViewProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'open' | 'full'>('all');

  const filteredCourses = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return courses.filter((c) => {
      if (q) {
        const match =
          c.code.toLowerCase().includes(q) ||
          c.title.toLowerCase().includes(q) ||
          c.instructor.toLowerCase().includes(q) ||
          c.room.toLowerCase().includes(q);
        if (!match) return false;
      }
      if (statusFilter === 'open' && c.enrolledCount >= c.capacity) return false;
      if (statusFilter === 'full' && c.enrolledCount < c.capacity) return false;
      return true;
    });
  }, [courses, searchQuery, statusFilter]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h2 className="font-display text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
            Course & Capacity Management
          </h2>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
            Create sections, adjust seat capacities, inspect student rosters, or retire courses.
          </p>
        </div>

        <button
          type="button"
          onClick={onAddCourse}
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-linear-to-r from-indigo-600 to-violet-600 hover:from-indigo-700 hover:to-violet-700 px-4 py-2.5 text-sm font-semibold text-white shadow-xs transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          <Plus className="h-4 w-4" />
          <span>Add Course</span>
        </button>
      </div>

      {/* Search & Filter */}
      <div className="flex flex-col sm:flex-row gap-3 items-stretch sm:items-center justify-between rounded-2xl border border-slate-200/90 dark:border-slate-800/90 bg-white/85 dark:bg-slate-900/80 backdrop-blur-md p-4">
        <div className="relative flex-1 max-w-md">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Filter by code, title, instructor, or room..."
            aria-label="Search courses"
            className="w-full rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/60 pl-10 pr-4 py-2 text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500/40"
          />
        </div>

        <div className="inline-flex p-1 rounded-xl bg-slate-100 dark:bg-slate-800/80 border border-slate-200/70 dark:border-slate-700/60 self-start sm:self-auto">
          {(['all', 'open', 'full'] as const).map((opt) => (
            <button
              key={opt}
              type="button"
              onClick={() => setStatusFilter(opt)}
              className={`px-3 py-1.5 text-xs font-medium rounded-lg transition-colors whitespace-nowrap ${
                statusFilter === opt
                  ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-xs'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
              }`}
            >
              {opt === 'all' ? 'All Sections' : opt === 'open' ? 'Open Seats' : 'Full Only'}
            </button>
          ))}
        </div>
      </div>

      {/* Empty State */}
      {filteredCourses.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-300 dark:border-slate-700 bg-white/60 dark:bg-slate-900/50 py-14 px-6 text-center">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400">
            <BookOpen className="h-6 w-6" />
          </div>
          <h3 className="mt-4 font-display text-base font-semibold text-slate-900 dark:text-white">
            No courses match your filters
          </h3>
          <p className="mt-1.5 text-sm text-slate-600 dark:text-slate-400">
            Clear your search query or create a new course section.
          </p>
        </div>
      ) : (
        <div className="rounded-2xl border border-slate-200/90 dark:border-slate-800/90 bg-white/85 dark:bg-slate-900/80 backdrop-blur-md overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/50 text-xs font-semibold text-slate-600 dark:text-slate-400">
                  <th className="py-3.5 px-5">Course</th>
                  <th className="py-3.5 px-4">Instructor</th>
                  <th className="py-3.5 px-4">Schedule & Room</th>
                  <th className="py-3.5 px-4 min-w-[200px]">Capacity & Seats</th>
                  <th className="py-3.5 px-5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80 text-sm">
                {filteredCourses.map((course) => (
                  <tr
                    key={course.id}
                    className="hover:bg-slate-50/70 dark:hover:bg-slate-800/35 transition-colors"
                  >
                    <td className="py-4 px-5 align-top">
                      <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                        <span className="font-mono font-semibold text-indigo-600 dark:text-indigo-400">
                          {course.code}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span className="tabular-nums">{course.credits} cr</span>
                      </div>
                      <p className="mt-0.5 font-semibold text-slate-900 dark:text-white">
                        {course.title}
                      </p>
                    </td>

                    <td className="py-4 px-4 align-top text-xs text-slate-700 dark:text-slate-300 whitespace-nowrap">
                      {course.instructor}
                    </td>

                    <td className="py-4 px-4 align-top text-xs">
                      <p className="font-medium text-slate-800 dark:text-slate-200 whitespace-nowrap">
                        {formatDaysShort(course.days)}
                      </p>
                      <p className="mt-0.5 font-mono tabular-nums text-slate-500 dark:text-slate-400 whitespace-nowrap">
                        {formatTime12h(course.startTime)} – {formatTime12h(course.endTime)}
                      </p>
                      <p className="mt-0.5 text-slate-500 dark:text-slate-400 whitespace-nowrap">
                        {course.room}
                      </p>
                    </td>

                    <td className="py-4 px-4 align-top">
                      <div className="flex items-center gap-3">
                        <div className="flex-1 min-w-[120px]">
                          <SeatAvailabilityBar
                            enrolledCount={course.enrolledCount}
                            capacity={course.capacity}
                            compact
                          />
                        </div>
                        <div className="inline-flex items-center rounded-lg border border-slate-200 dark:border-slate-700/80 bg-white dark:bg-slate-950 shrink-0">
                          <button
                            type="button"
                            onClick={() => onAdjustCapacity(course, -1)}
                            title="Decrease capacity by 1"
                            aria-label={`Decrease capacity for ${course.code}`}
                            className="p-1.5 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-l-lg transition-colors"
                          >
                            <Minus className="h-3 w-3" />
                          </button>
                          <span className="px-2 font-mono tabular-nums text-xs font-semibold text-slate-800 dark:text-slate-200">
                            {course.capacity}
                          </span>
                          <button
                            type="button"
                            onClick={() => onAdjustCapacity(course, 1)}
                            title="Increase capacity by 1"
                            aria-label={`Increase capacity for ${course.code}`}
                            className="p-1.5 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-r-lg transition-colors"
                          >
                            <Plus className="h-3 w-3" />
                          </button>
                        </div>
                      </div>
                    </td>

                    <td className="py-4 px-5 align-top text-right whitespace-nowrap">
                      <div className="inline-flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => onViewRoster(course)}
                          className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 dark:border-slate-700/80 bg-white dark:bg-slate-950 hover:bg-slate-50 dark:hover:bg-slate-800 px-2.5 py-1.5 text-xs font-medium text-slate-700 dark:text-slate-300 transition-colors cursor-pointer"
                        >
                          <Users className="h-3.5 w-3.5 text-indigo-600 dark:text-indigo-400" />
                          <span>Roster</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => onEditCourse(course)}
                          aria-label={`Edit ${course.code}`}
                          title="Edit course"
                          className="rounded-lg border border-slate-200 dark:border-slate-700/80 bg-white dark:bg-slate-950 hover:bg-slate-50 dark:hover:bg-slate-800 p-1.5 text-slate-600 dark:text-slate-300 transition-colors cursor-pointer"
                        >
                          <Pencil className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => onDeleteCourse(course)}
                          aria-label={`Delete ${course.code}`}
                          title="Delete course"
                          className="rounded-lg border border-rose-200 dark:border-rose-900/60 bg-rose-50/70 dark:bg-rose-950/30 hover:bg-rose-100 dark:hover:bg-rose-950/60 p-1.5 text-rose-600 dark:text-rose-400 transition-colors cursor-pointer"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}

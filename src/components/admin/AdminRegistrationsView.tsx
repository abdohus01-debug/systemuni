import React, { useMemo, useState } from 'react';
import { ClipboardList, Search, Trash2 } from 'lucide-react';
import type { Course, EnrichedRegistration } from '../../types/domain';
import { formatDaysShort, formatTime12h } from '../../utils/schedule';

interface AdminRegistrationsViewProps {
  registrations: EnrichedRegistration[];
  courses: Course[];
  onRequestRemove: (entry: EnrichedRegistration) => void;
}

export function AdminRegistrationsView({
  registrations,
  courses,
  onRequestRemove,
}: AdminRegistrationsViewProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [courseFilter, setCourseFilter] = useState<string>('all');

  const filtered = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return registrations.filter((item) => {
      if (courseFilter !== 'all' && item.course.id !== courseFilter) {
        return false;
      }
      if (q) {
        const match =
          item.student.name.toLowerCase().includes(q) ||
          item.student.email.toLowerCase().includes(q) ||
          (item.student.studentNumber || '').toLowerCase().includes(q) ||
          item.course.code.toLowerCase().includes(q) ||
          item.course.title.toLowerCase().includes(q);
        if (!match) return false;
      }
      return true;
    });
  }, [registrations, searchQuery, courseFilter]);

  return (
    <div className="space-y-6">
      <div>
        <h2 className="font-display text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
          All Student Registrations
        </h2>
        <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
          Complete audit log of active enrollments across all students and Fall 2026 sections.
        </p>
      </div>

      {/* Filter Bar */}
      <div className="flex flex-col sm:flex-row gap-3 items-stretch sm:items-center justify-between rounded-2xl border border-slate-200/90 dark:border-slate-800/90 bg-white/85 dark:bg-slate-900/80 backdrop-blur-md p-4">
        <div className="relative flex-1 max-w-md">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search by student name, ID, email, or course..."
            aria-label="Search registrations"
            className="w-full rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/60 pl-10 pr-4 py-2 text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500/40"
          />
        </div>

        <div className="flex items-center gap-3">
          <select
            aria-label="Filter registrations by course"
            value={courseFilter}
            onChange={(e) => setCourseFilter(e.target.value)}
            className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 px-3 py-2 text-xs font-medium text-slate-700 dark:text-slate-300 focus:outline-none focus:ring-2 focus:ring-indigo-500/40"
          >
            <option value="all">All Courses ({registrations.length})</option>
            {courses.map((c) => (
              <option key={c.id} value={c.id}>
                {c.code} — {c.title} ({c.enrolledCount})
              </option>
            ))}
          </select>
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-300 dark:border-slate-700 bg-white/60 dark:bg-slate-900/50 py-14 px-6 text-center">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400">
            <ClipboardList className="h-6 w-6" />
          </div>
          <h3 className="mt-4 font-display text-base font-semibold text-slate-900 dark:text-white">
            No matching registrations
          </h3>
          <p className="mt-1.5 text-sm text-slate-600 dark:text-slate-400">
            No enrollment records matched the active search or course filter.
          </p>
        </div>
      ) : (
        <div className="rounded-2xl border border-slate-200/90 dark:border-slate-800/90 bg-white/85 dark:bg-slate-900/80 backdrop-blur-md overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/50 text-xs font-semibold text-slate-600 dark:text-slate-400">
                  <th className="py-3.5 px-5">Student</th>
                  <th className="py-3.5 px-4">Course</th>
                  <th className="py-3.5 px-4">Schedule</th>
                  <th className="py-3.5 px-4">Registered On</th>
                  <th className="py-3.5 px-5 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80 text-sm">
                {filtered.map((entry) => (
                  <tr
                    key={entry.registration.id}
                    className="hover:bg-slate-50/70 dark:hover:bg-slate-800/35 transition-colors"
                  >
                    <td className="py-3.5 px-5 align-top">
                      <div className="flex items-center gap-2">
                        <span className="font-semibold text-slate-900 dark:text-white">
                          {entry.student.name}
                        </span>
                        <span className="font-mono tabular-nums text-xs text-indigo-600 dark:text-indigo-400">
                          {entry.student.studentNumber}
                        </span>
                      </div>
                      <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                        {entry.student.email} · {entry.student.major}
                      </p>
                    </td>

                    <td className="py-3.5 px-4 align-top">
                      <div className="flex items-center gap-2 text-xs">
                        <span className="font-mono font-semibold text-slate-800 dark:text-slate-200">
                          {entry.course.code}
                        </span>
                        <span aria-hidden="true" className="text-slate-400">
                          ·
                        </span>
                        <span className="text-slate-500 dark:text-slate-400">
                          {entry.course.instructor}
                        </span>
                      </div>
                      <p className="mt-0.5 text-xs font-medium text-slate-700 dark:text-slate-300">
                        {entry.course.title}
                      </p>
                    </td>

                    <td className="py-3.5 px-4 align-top text-xs whitespace-nowrap">
                      <p className="text-slate-800 dark:text-slate-200">
                        {formatDaysShort(entry.course.days)}
                      </p>
                      <p className="mt-0.5 font-mono tabular-nums text-slate-500 dark:text-slate-400">
                        {formatTime12h(entry.course.startTime)} – {formatTime12h(entry.course.endTime)}
                      </p>
                    </td>

                    <td className="py-3.5 px-4 align-top font-mono tabular-nums text-xs text-slate-500 dark:text-slate-400 whitespace-nowrap">
                      {new Date(entry.registration.registeredAt).toLocaleDateString()}
                    </td>

                    <td className="py-3.5 px-5 align-top text-right whitespace-nowrap">
                      <button
                        type="button"
                        onClick={() => onRequestRemove(entry)}
                        title="Remove registration"
                        className="inline-flex items-center gap-1 rounded-lg border border-rose-200 dark:border-rose-900/60 bg-rose-50/70 dark:bg-rose-950/30 hover:bg-rose-100 dark:hover:bg-rose-950/60 px-2.5 py-1.5 text-xs font-medium text-rose-600 dark:text-rose-400 transition-colors cursor-pointer"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                        <span>Remove</span>
                      </button>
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

import React from 'react';
import { BookOpen, ClipboardCheck, Flame, Users } from 'lucide-react';
import type { AdminOverviewStats } from '../../types/domain';

interface AdminOverviewViewProps {
  stats: AdminOverviewStats;
  onNavigateCourses: () => void;
  onNavigateRegistrations: () => void;
}

export function AdminOverviewView({
  stats,
  onNavigateCourses,
  onNavigateRegistrations,
}: AdminOverviewViewProps) {
  const maxDayCount = Math.max(1, ...stats.registrationsByDay.map((d) => d.count));

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h2 className="font-display text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
            University Registration Overview
          </h2>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
            Real-time enrollment health, capacity utilization, and weekly lecture load across Fall 2026 sections.
          </p>
        </div>

        <div className="flex items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={onNavigateRegistrations}
            className="px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-xs font-medium text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors whitespace-nowrap"
          >
            All Registrations
          </button>
          <button
            type="button"
            onClick={onNavigateCourses}
            className="px-3.5 py-2 rounded-xl bg-linear-to-r from-indigo-600 to-violet-600 hover:from-indigo-700 hover:to-violet-700 text-xs font-semibold text-white transition-colors whitespace-nowrap"
          >
            Manage Courses
          </button>
        </div>
      </div>

      {/* 4 KPI Overview Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="rounded-2xl border border-slate-200/90 dark:border-slate-800/90 bg-white/85 dark:bg-slate-900/80 backdrop-blur-md p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
              Total Students
            </span>
            <Users className="h-4 w-4 text-indigo-600 dark:text-indigo-400" />
          </div>
          <p className="mt-3 font-mono tabular-nums text-3xl font-bold text-slate-900 dark:text-white">
            {stats.totalStudents}
          </p>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            Active student accounts
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200/90 dark:border-slate-800/90 bg-white/85 dark:bg-slate-900/80 backdrop-blur-md p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
              Total Courses
            </span>
            <BookOpen className="h-4 w-4 text-violet-600 dark:text-violet-400" />
          </div>
          <p className="mt-3 font-mono tabular-nums text-3xl font-bold text-slate-900 dark:text-white">
            {stats.totalCourses}
          </p>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400 tabular-nums">
            {stats.totalCapacity} total seats offered
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200/90 dark:border-slate-800/90 bg-white/85 dark:bg-slate-900/80 backdrop-blur-md p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
              Registrations
            </span>
            <ClipboardCheck className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
          </div>
          <p className="mt-3 font-mono tabular-nums text-3xl font-bold text-slate-900 dark:text-white">
            {stats.totalRegistrations}
          </p>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400 tabular-nums">
            {stats.utilizationRate}% overall seat fill
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200/90 dark:border-slate-800/90 bg-white/85 dark:bg-slate-900/80 backdrop-blur-md p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
              Full Courses
            </span>
            <Flame className="h-4 w-4 text-rose-600 dark:text-rose-400" />
          </div>
          <p className="mt-3 font-mono tabular-nums text-3xl font-bold text-slate-900 dark:text-white">
            {stats.fullCoursesCount}
          </p>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400 tabular-nums">
            {stats.averageCourseFill}% avg section occupancy
          </p>
        </div>
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-5 gap-5">
        {/* Course Capacity Utilization Bar Chart (3 cols) */}
        <section className="lg:col-span-3 rounded-2xl border border-slate-200/90 dark:border-slate-800/90 bg-white/85 dark:bg-slate-900/80 backdrop-blur-md p-5">
          <div className="flex items-center justify-between gap-2">
            <div>
              <h3 className="font-display text-base font-semibold text-slate-900 dark:text-white">
                Course Capacity Utilization
              </h3>
              <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                Enrolled students versus maximum seat limit per course
              </p>
            </div>
            <span className="font-mono tabular-nums text-xs font-medium text-indigo-600 dark:text-indigo-400">
              {stats.totalRegistrations} / {stats.totalCapacity} seats
            </span>
          </div>

          {stats.coursesByFill.length === 0 ? (
            <div className="py-12 text-center text-sm text-slate-500 dark:text-slate-400">
              No courses available to chart.
            </div>
          ) : (
            <div className="mt-5 space-y-3.5">
              {stats.coursesByFill.map((item) => {
                const isFull = item.enrolledCount >= item.capacity;
                const isNearFull = !isFull && item.fillPercentage >= 75;
                const barCls = isFull
                  ? 'bg-rose-500 dark:bg-rose-400'
                  : isNearFull
                  ? 'bg-amber-500 dark:bg-amber-400'
                  : 'bg-linear-to-r from-indigo-600 to-violet-600 dark:from-indigo-500 dark:to-violet-500';

                return (
                  <div key={item.id} className="space-y-1">
                    <div className="flex items-center justify-between gap-3 text-xs">
                      <div className="flex items-center gap-2 min-w-0">
                        <span className="font-mono font-semibold text-slate-800 dark:text-slate-200 shrink-0">
                          {item.code}
                        </span>
                        <span className="text-slate-500 dark:text-slate-400 truncate">
                          {item.title}
                        </span>
                      </div>
                      <div className="flex items-center gap-2 shrink-0 font-mono tabular-nums">
                        <span className="text-slate-700 dark:text-slate-300">
                          {item.enrolledCount}/{item.capacity}
                        </span>
                        <span
                          className={`w-10 text-right font-semibold ${
                            isFull
                              ? 'text-rose-600 dark:text-rose-400'
                              : isNearFull
                              ? 'text-amber-600 dark:text-amber-400'
                              : 'text-indigo-600 dark:text-indigo-400'
                          }`}
                        >
                          {item.fillPercentage}%
                        </span>
                      </div>
                    </div>
                    <div className="h-2 w-full rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                      <div
                        className={`h-full rounded-full transition-all duration-300 ${barCls}`}
                        style={{ width: `${Math.min(100, item.fillPercentage)}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>

        {/* Weekly Class Load & Credit Breakdown (2 cols) */}
        <div className="lg:col-span-2 space-y-5">
          {/* Day-by-Day Bar Chart */}
          <section className="rounded-2xl border border-slate-200/90 dark:border-slate-800/90 bg-white/85 dark:bg-slate-900/80 backdrop-blur-md p-5">
            <h3 className="font-display text-base font-semibold text-slate-900 dark:text-white">
              Weekly Seat Density
            </h3>
            <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
              Active student-session meetings by weekday
            </p>

            <div className="mt-5 grid grid-cols-5 gap-3 items-end h-40 pt-4">
              {stats.registrationsByDay.map((entry) => {
                const heightPct = Math.max(8, Math.round((entry.count / maxDayCount) * 100));
                return (
                  <div key={entry.day} className="flex flex-col items-center h-full justify-end gap-2">
                    <span className="font-mono tabular-nums text-xs font-semibold text-slate-700 dark:text-slate-300">
                      {entry.count}
                    </span>
                    <div className="w-full max-w-[36px] flex-1 flex items-end bg-slate-100 dark:bg-slate-800/80 rounded-lg overflow-hidden">
                      <div
                        className="w-full rounded-t-lg bg-linear-to-t from-indigo-600 to-violet-500 transition-all duration-300"
                        style={{ height: `${heightPct}%` }}
                        title={`${entry.day}: ${entry.count} student-sessions`}
                      />
                    </div>
                    <span className="text-xs font-medium text-slate-600 dark:text-slate-400">
                      {entry.day}
                    </span>
                  </div>
                );
              })}
            </div>
          </section>

          {/* Credit Hour Distribution */}
          <section className="rounded-2xl border border-slate-200/90 dark:border-slate-800/90 bg-white/85 dark:bg-slate-900/80 backdrop-blur-md p-5">
            <h3 className="font-display text-base font-semibold text-slate-900 dark:text-white">
              Enrollment by Credit Load
            </h3>
            <div className="mt-4 divide-y divide-slate-100 dark:divide-slate-800/80">
              {stats.creditDistribution.map((row) => (
                <div
                  key={row.credits}
                  className="py-2.5 flex items-center justify-between text-xs"
                >
                  <div>
                    <span className="font-semibold text-slate-800 dark:text-slate-200">
                      {row.credits}-Credit Courses
                    </span>
                    <span className="ml-2 text-slate-500 dark:text-slate-400 tabular-nums">
                      ({row.courseCount} sections)
                    </span>
                  </div>
                  <span className="font-mono tabular-nums font-semibold text-indigo-600 dark:text-indigo-400">
                    {row.registrationCount} enrolled
                  </span>
                </div>
              ))}
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}

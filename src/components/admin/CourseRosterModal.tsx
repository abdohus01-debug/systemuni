import React, { useEffect } from 'react';
import { Trash2, Users, X } from 'lucide-react';
import type { Course, CourseRosterEntry } from '../../types/domain';
import { formatDaysShort, formatTime12h } from '../../utils/schedule';

interface CourseRosterModalProps {
  course: Course | null;
  roster: CourseRosterEntry[];
  onRemoveRegistration: (registrationId: string, studentName: string) => void;
  onClose: () => void;
}

export function CourseRosterModal({
  course,
  roster,
  onRemoveRegistration,
  onClose,
}: CourseRosterModalProps) {
  useEffect(() => {
    if (!course) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [course, onClose]);

  if (!course) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/55 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="roster-modal-title"
    >
      <div className="w-full max-w-2xl rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-2xl overflow-hidden">
        <div className="flex items-start justify-between gap-4 px-6 py-4 border-b border-slate-200 dark:border-slate-800">
          <div>
            <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
              <span className="font-mono font-semibold text-indigo-600 dark:text-indigo-400">
                {course.code}
              </span>
              <span aria-hidden="true">·</span>
              <span>{course.instructor}</span>
              <span aria-hidden="true">·</span>
              <span className="font-mono tabular-nums">
                {formatDaysShort(course.days)} {formatTime12h(course.startTime)}
              </span>
            </div>
            <h3
              id="roster-modal-title"
              className="mt-1 font-display text-lg font-bold text-slate-900 dark:text-white"
            >
              Enrolled Roster · {course.title}
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close roster modal"
            className="rounded-lg p-1.5 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="px-6 py-3 bg-slate-50/80 dark:bg-slate-950/60 border-b border-slate-200/80 dark:border-slate-800/80 flex items-center justify-between text-xs">
          <span className="font-medium text-slate-600 dark:text-slate-300">
            Active Enrolled Students
          </span>
          <span className="font-mono tabular-nums font-semibold text-slate-900 dark:text-white">
            {roster.length} / {course.capacity} seats filled
          </span>
        </div>

        <div className="max-h-[60vh] overflow-y-auto">
          {roster.length === 0 ? (
            <div className="py-12 px-6 text-center">
              <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-2xl bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400">
                <Users className="h-5 w-5" />
              </div>
              <p className="mt-3 text-sm font-semibold text-slate-900 dark:text-white">
                No students enrolled yet
              </p>
              <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                Students who register for {course.code} will appear in this roster automatically.
              </p>
            </div>
          ) : (
            <div className="divide-y divide-slate-100 dark:divide-slate-800/80">
              {roster.map(({ registration, student }) => (
                <div
                  key={registration.id}
                  className="px-6 py-3.5 flex items-center justify-between gap-4 hover:bg-slate-50/80 dark:hover:bg-slate-800/40 transition-colors"
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <p className="text-sm font-semibold text-slate-900 dark:text-slate-100 truncate">
                        {student.name}
                      </p>
                      <span className="font-mono tabular-nums text-xs text-indigo-600 dark:text-indigo-400">
                        {student.studentNumber}
                      </span>
                    </div>
                    <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400 truncate">
                      {student.email} · {student.major} · {student.academicYear}
                    </p>
                  </div>

                  <div className="flex items-center gap-3 shrink-0">
                    <span className="hidden sm:inline font-mono tabular-nums text-[11px] text-slate-400">
                      {new Date(registration.registeredAt).toLocaleDateString()}
                    </span>
                    <button
                      type="button"
                      onClick={() => onRemoveRegistration(registration.id, student.name)}
                      title={`Remove ${student.name} from ${course.code}`}
                      className="rounded-lg p-1.5 text-slate-400 hover:text-rose-600 dark:hover:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/40 transition-colors"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="px-6 py-3.5 border-t border-slate-200 dark:border-slate-800 flex justify-end">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors"
          >
            Done
          </button>
        </div>
      </div>
    </div>
  );
}

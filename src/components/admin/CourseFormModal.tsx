import React, { useEffect, useState } from 'react';
import { X } from 'lucide-react';
import type { Course, CourseFormInput, DayOfWeek } from '../../types/domain';
import { DAYS_OF_WEEK } from '../../utils/schedule';

interface CourseFormModalProps {
  isOpen: boolean;
  editingCourse: Course | null;
  fieldErrors: Record<string, string>;
  formError: string | null;
  onSubmit: (input: CourseFormInput) => void;
  onClose: () => void;
}

const DEFAULT_FORM: CourseFormInput = {
  code: '',
  title: '',
  description: '',
  instructor: '',
  credits: 3,
  days: ['Mon', 'Wed'],
  startTime: '10:00',
  endTime: '11:30',
  room: '',
  capacity: 25,
};

export function CourseFormModal({
  isOpen,
  editingCourse,
  fieldErrors,
  formError,
  onSubmit,
  onClose,
}: CourseFormModalProps) {
  const [form, setForm] = useState<CourseFormInput>(DEFAULT_FORM);

  useEffect(() => {
    if (!isOpen) return;
    if (editingCourse) {
      setForm({
        code: editingCourse.code,
        title: editingCourse.title,
        description: editingCourse.description,
        instructor: editingCourse.instructor,
        credits: editingCourse.credits,
        days: [...editingCourse.days],
        startTime: editingCourse.startTime,
        endTime: editingCourse.endTime,
        room: editingCourse.room,
        capacity: editingCourse.capacity,
      });
    } else {
      setForm(DEFAULT_FORM);
    }
  }, [isOpen, editingCourse]);

  useEffect(() => {
    if (!isOpen) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const toggleDay = (day: DayOfWeek) => {
    setForm((prev) => {
      const exists = prev.days.includes(day);
      const nextDays = exists
        ? prev.days.filter((d) => d !== day)
        : DAYS_OF_WEEK.filter((d) => prev.days.includes(d) || d === day);
      return { ...prev, days: nextDays };
    });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit(form);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/55 backdrop-blur-xs overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-labelledby="course-form-title"
    >
      <div className="w-full max-w-2xl rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-2xl my-auto">
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-200 dark:border-slate-800">
          <div>
            <h3
              id="course-form-title"
              className="font-display text-lg font-bold text-slate-900 dark:text-white"
            >
              {editingCourse ? `Edit Course · ${editingCourse.code}` : 'Add New Course'}
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              {editingCourse
                ? `Currently ${editingCourse.enrolledCount} enrolled student(s). Capacity must stay at or above ${editingCourse.enrolledCount}.`
                : 'Define schedule, room, instructor, and seat capacity for the Fall 2026 catalog.'}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="rounded-lg p-1.5 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} noValidate className="p-6 space-y-4 max-h-[80vh] overflow-y-auto">
          {formError && (
            <div
              role="alert"
              className="rounded-xl border border-rose-200 dark:border-rose-900/60 bg-rose-50 dark:bg-rose-950/40 px-4 py-2.5 text-xs font-medium text-rose-700 dark:text-rose-300"
            >
              {formError}
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label htmlFor="course-code" className="block text-xs font-medium text-slate-700 dark:text-slate-300">
                Course Code
              </label>
              <input
                id="course-code"
                type="text"
                value={form.code}
                onChange={(e) => setForm({ ...form, code: e.target.value })}
                placeholder="CS 410"
                className={`mt-1 w-full rounded-xl border px-3 py-2 text-sm font-mono bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-500/40 ${
                  fieldErrors.code ? 'border-rose-400' : 'border-slate-200 dark:border-slate-800'
                }`}
              />
              {fieldErrors.code && (
                <p className="mt-1 text-xs text-rose-600 dark:text-rose-400">{fieldErrors.code}</p>
              )}
            </div>

            <div className="sm:col-span-2">
              <label htmlFor="course-title" className="block text-xs font-medium text-slate-700 dark:text-slate-300">
                Course Title
              </label>
              <input
                id="course-title"
                type="text"
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
                placeholder="Distributed Systems Architecture"
                className={`mt-1 w-full rounded-xl border px-3 py-2 text-sm bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-500/40 ${
                  fieldErrors.title ? 'border-rose-400' : 'border-slate-200 dark:border-slate-800'
                }`}
              />
              {fieldErrors.title && (
                <p className="mt-1 text-xs text-rose-600 dark:text-rose-400">{fieldErrors.title}</p>
              )}
            </div>
          </div>

          <div>
            <label htmlFor="course-desc" className="block text-xs font-medium text-slate-700 dark:text-slate-300">
              Course Description
            </label>
            <textarea
              id="course-desc"
              rows={3}
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              placeholder="Core topics, prerequisites, and learning outcomes..."
              className={`mt-1 w-full rounded-xl border px-3 py-2 text-sm bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-500/40 ${
                fieldErrors.description ? 'border-rose-400' : 'border-slate-200 dark:border-slate-800'
              }`}
            />
            {fieldErrors.description && (
              <p className="mt-1 text-xs text-rose-600 dark:text-rose-400">{fieldErrors.description}</p>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="course-instructor" className="block text-xs font-medium text-slate-700 dark:text-slate-300">
                Instructor
              </label>
              <input
                id="course-instructor"
                type="text"
                value={form.instructor}
                onChange={(e) => setForm({ ...form, instructor: e.target.value })}
                placeholder="Dr. Ada Lovelace"
                className={`mt-1 w-full rounded-xl border px-3 py-2 text-sm bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-500/40 ${
                  fieldErrors.instructor ? 'border-rose-400' : 'border-slate-200 dark:border-slate-800'
                }`}
              />
              {fieldErrors.instructor && (
                <p className="mt-1 text-xs text-rose-600 dark:text-rose-400">{fieldErrors.instructor}</p>
              )}
            </div>

            <div>
              <label htmlFor="course-room" className="block text-xs font-medium text-slate-700 dark:text-slate-300">
                Room / Building
              </label>
              <input
                id="course-room"
                type="text"
                value={form.room}
                onChange={(e) => setForm({ ...form, room: e.target.value })}
                placeholder="Turing Hall 210"
                className={`mt-1 w-full rounded-xl border px-3 py-2 text-sm bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-500/40 ${
                  fieldErrors.room ? 'border-rose-400' : 'border-slate-200 dark:border-slate-800'
                }`}
              />
              {fieldErrors.room && (
                <p className="mt-1 text-xs text-rose-600 dark:text-rose-400">{fieldErrors.room}</p>
              )}
            </div>
          </div>

          <div>
            <span className="block text-xs font-medium text-slate-700 dark:text-slate-300">
              Meeting Days
            </span>
            <div className="mt-1.5 flex flex-wrap gap-2">
              {DAYS_OF_WEEK.map((day) => {
                const selected = form.days.includes(day);
                return (
                  <button
                    key={day}
                    type="button"
                    onClick={() => toggleDay(day)}
                    className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold border transition-colors ${
                      selected
                        ? 'bg-indigo-600 border-indigo-600 text-white'
                        : 'bg-white dark:bg-slate-950 border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400 hover:border-indigo-300'
                    }`}
                  >
                    {day}
                  </button>
                );
              })}
            </div>
            {fieldErrors.days && (
              <p className="mt-1 text-xs text-rose-600 dark:text-rose-400">{fieldErrors.days}</p>
            )}
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3.5">
            <div>
              <label htmlFor="course-start" className="block text-xs font-medium text-slate-700 dark:text-slate-300">
                Start Time
              </label>
              <input
                id="course-start"
                type="time"
                value={form.startTime}
                onChange={(e) => setForm({ ...form, startTime: e.target.value })}
                className={`mt-1 w-full rounded-xl border px-3 py-2 text-sm font-mono bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-500/40 ${
                  fieldErrors.startTime ? 'border-rose-400' : 'border-slate-200 dark:border-slate-800'
                }`}
              />
              {fieldErrors.startTime && (
                <p className="mt-1 text-xs text-rose-600 dark:text-rose-400">{fieldErrors.startTime}</p>
              )}
            </div>

            <div>
              <label htmlFor="course-end" className="block text-xs font-medium text-slate-700 dark:text-slate-300">
                End Time
              </label>
              <input
                id="course-end"
                type="time"
                value={form.endTime}
                onChange={(e) => setForm({ ...form, endTime: e.target.value })}
                className={`mt-1 w-full rounded-xl border px-3 py-2 text-sm font-mono bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-500/40 ${
                  fieldErrors.endTime ? 'border-rose-400' : 'border-slate-200 dark:border-slate-800'
                }`}
              />
              {fieldErrors.endTime && (
                <p className="mt-1 text-xs text-rose-600 dark:text-rose-400">{fieldErrors.endTime}</p>
              )}
            </div>

            <div>
              <label htmlFor="course-credits" className="block text-xs font-medium text-slate-700 dark:text-slate-300">
                Credit Hours
              </label>
              <input
                id="course-credits"
                type="number"
                min={1}
                max={6}
                value={form.credits}
                onChange={(e) =>
                  setForm({ ...form, credits: Number.parseInt(e.target.value || '0', 10) })
                }
                className={`mt-1 w-full rounded-xl border px-3 py-2 text-sm font-mono tabular-nums bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-500/40 ${
                  fieldErrors.credits ? 'border-rose-400' : 'border-slate-200 dark:border-slate-800'
                }`}
              />
              {fieldErrors.credits && (
                <p className="mt-1 text-xs text-rose-600 dark:text-rose-400">{fieldErrors.credits}</p>
              )}
            </div>

            <div>
              <label htmlFor="course-capacity" className="block text-xs font-medium text-slate-700 dark:text-slate-300">
                Seat Capacity
              </label>
              <input
                id="course-capacity"
                type="number"
                min={editingCourse ? editingCourse.enrolledCount : 1}
                max={500}
                value={form.capacity}
                onChange={(e) =>
                  setForm({ ...form, capacity: Number.parseInt(e.target.value || '0', 10) })
                }
                className={`mt-1 w-full rounded-xl border px-3 py-2 text-sm font-mono tabular-nums bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-500/40 ${
                  fieldErrors.capacity ? 'border-rose-400' : 'border-slate-200 dark:border-slate-800'
                }`}
              />
              {fieldErrors.capacity && (
                <p className="mt-1 text-xs text-rose-600 dark:text-rose-400">{fieldErrors.capacity}</p>
              )}
            </div>
          </div>

          <div className="pt-4 border-t border-slate-200 dark:border-slate-800 flex items-center justify-end gap-3">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-sm font-medium text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-5 py-2 rounded-xl bg-linear-to-r from-indigo-600 to-violet-600 hover:from-indigo-700 hover:to-violet-700 text-sm font-semibold text-white shadow-xs transition-colors"
            >
              {editingCourse ? 'Save Course Changes' : 'Create Course'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

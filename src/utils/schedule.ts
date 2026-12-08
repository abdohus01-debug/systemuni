import type { Course, CourseConflict, CourseFormInput, DayOfWeek } from '../types/domain';

export const DAYS_OF_WEEK: DayOfWeek[] = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri'];

export const DAY_FULL_LABELS: Record<DayOfWeek, string> = {
  Mon: 'Monday',
  Tue: 'Tuesday',
  Wed: 'Wednesday',
  Thu: 'Thursday',
  Fri: 'Friday',
};

export function timeToMinutes(time: string): number {
  const [hoursStr, minutesStr] = time.split(':');
  const hours = Number(hoursStr);
  const minutes = Number(minutesStr);
  if (Number.isNaN(hours) || Number.isNaN(minutes)) {
    return -1;
  }
  return hours * 60 + minutes;
}

export function formatTime12h(time: string): string {
  const [hStr, mStr] = time.split(':');
  const h = Number(hStr);
  const m = Number(mStr);
  if (Number.isNaN(h) || Number.isNaN(m)) return time;
  const suffix = h >= 12 ? 'PM' : 'AM';
  const hour12 = h % 12 === 0 ? 12 : h % 12;
  return `${hour12}:${String(m).padStart(2, '0')} ${suffix}`;
}

export function formatDaysShort(days: DayOfWeek[]): string {
  return days.join(' / ');
}

export function hasTimeConflict(a: Pick<Course, 'days' | 'startTime' | 'endTime'>, b: Pick<Course, 'days' | 'startTime' | 'endTime'>): DayOfWeek[] {
  const sharedDays = a.days.filter((d) => b.days.includes(d));
  if (sharedDays.length === 0) return [];

  const startA = timeToMinutes(a.startTime);
  const endA = timeToMinutes(a.endTime);
  const startB = timeToMinutes(b.startTime);
  const endB = timeToMinutes(b.endTime);

  if (startA < 0 || endA < 0 || startB < 0 || endB < 0) return [];

  // Strict interval overlap: [startA, endA) intersects [startB, endB)
  const overlaps = startA < endB && startB < endA;
  return overlaps ? sharedDays : [];
}

export function findScheduleConflict(targetCourse: Course, registeredCourses: Course[]): CourseConflict | null {
  for (const existing of registeredCourses) {
    if (existing.id === targetCourse.id) continue;
    const overlappingDays = hasTimeConflict(targetCourse, existing);
    if (overlappingDays.length > 0) {
      return {
        conflictingCourse: existing,
        overlappingDays,
      };
    }
  }
  return null;
}

export function validateCourseInput(
  input: CourseFormInput,
  existingCourses: Course[],
  editingCourseId?: string,
  currentEnrolledCount = 0
): Record<string, string> {
  const errors: Record<string, string> = {};
  const trimmedCode = input.code.trim().toUpperCase();
  const trimmedTitle = input.title.trim();
  const trimmedDesc = input.description.trim();
  const trimmedInstructor = input.instructor.trim();
  const trimmedRoom = input.room.trim();

  if (!trimmedCode) {
    errors.code = 'Course code is required.';
  } else if (!/^[A-Z]{2,6}\s?\d{2,4}[A-Z]?$/.test(trimmedCode)) {
    errors.code = 'Use a valid format such as CS 101 or MATH 204.';
  } else {
    const duplicate = existingCourses.find(
      (c) => c.code.toUpperCase() === trimmedCode && c.id !== editingCourseId
    );
    if (duplicate) {
      errors.code = `Course code ${trimmedCode} already exists.`;
    }
  }

  if (!trimmedTitle || trimmedTitle.length < 3) {
    errors.title = 'Course title must be at least 3 characters.';
  }

  if (!trimmedDesc || trimmedDesc.length < 15) {
    errors.description = 'Provide a clear description (at least 15 characters).';
  }

  if (!trimmedInstructor || trimmedInstructor.length < 3) {
    errors.instructor = 'Instructor name is required.';
  }

  if (!Number.isInteger(input.credits) || input.credits < 1 || input.credits > 6) {
    errors.credits = 'Credit hours must be a whole number between 1 and 6.';
  }

  if (!input.days || input.days.length === 0) {
    errors.days = 'Select at least one meeting day.';
  }

  const startMins = timeToMinutes(input.startTime);
  const endMins = timeToMinutes(input.endTime);

  if (startMins < 7 * 60 || startMins > 21 * 60) {
    errors.startTime = 'Start time must be between 07:00 and 21:00.';
  }

  if (endMins <= startMins) {
    errors.endTime = 'End time must be later than start time.';
  } else if (endMins - startMins < 30) {
    errors.endTime = 'Class duration must be at least 30 minutes.';
  } else if (endMins > 22 * 60) {
    errors.endTime = 'Classes must conclude by 22:00.';
  }

  if (!trimmedRoom || trimmedRoom.length < 2) {
    errors.room = 'Room location is required.';
  }

  if (!Number.isInteger(input.capacity) || input.capacity < 1) {
    errors.capacity = 'Capacity must be at least 1 seat.';
  } else if (input.capacity > 500) {
    errors.capacity = 'Capacity cannot exceed 500 seats.';
  } else if (input.capacity < currentEnrolledCount) {
    errors.capacity = `Capacity cannot be set below the current enrolled count (${currentEnrolledCount}).`;
  }

  return errors;
}

export function validateEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());
}

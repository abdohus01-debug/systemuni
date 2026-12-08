import type {
  AdminOverviewStats,
  Course,
  CourseFormInput,
  CourseRosterEntry,
  DayOfWeek,
  EnrichedRegistration,
  PublicUser,
  Registration,
  ServiceResult,
  SignupInput,
  User,
} from '../types/domain';
import {
  DAYS_OF_WEEK,
  findScheduleConflict,
  formatTime12h,
  validateCourseInput,
  validateEmail,
} from '../utils/schedule';
import { SEED_COURSES, SEED_REGISTRATIONS, SEED_USERS } from './seedData';

const STORAGE_KEYS = {
  USERS: 'alderbrook_coursereg_users_v1',
  COURSES: 'alderbrook_coursereg_courses_v1',
  REGISTRATIONS: 'alderbrook_coursereg_registrations_v1',
  SESSION: 'alderbrook_coursereg_session_v1',
  INITIALIZED: 'alderbrook_coursereg_initialized_v1',
} as const;

export interface ICourseRegDataService {
  getCurrentUser(): PublicUser | null;
  login(email: string, password: string): ServiceResult<PublicUser>;
  signupStudent(input: SignupInput): ServiceResult<PublicUser>;
  logout(): void;

  getCourses(): Course[];
  getCourseById(id: string): Course | null;
  createCourse(input: CourseFormInput): ServiceResult<Course>;
  updateCourse(id: string, input: CourseFormInput): ServiceResult<Course>;
  deleteCourse(id: string): ServiceResult<{ deletedRegistrations: number }>;

  getStudentRegisteredCourses(studentId: string): Array<{ course: Course; registration: Registration }>;
  registerStudentForCourse(studentId: string, courseId: string): ServiceResult<Registration>;
  dropStudentCourse(studentId: string, courseId: string): ServiceResult<void>;

  getCourseRoster(courseId: string): CourseRosterEntry[];
  getAllRegistrationsEnriched(): EnrichedRegistration[];
  adminRemoveRegistration(registrationId: string): ServiceResult<void>;
  getAllStudents(): PublicUser[];
  getAdminOverviewStats(): AdminOverviewStats;
  resetDemoDatabase(): void;
}

function toPublicUser(user: User): PublicUser {
  const { password: _password, ...safe } = user;
  return safe;
}

function readJson<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function writeJson<T>(key: string, value: T): void {
  localStorage.setItem(key, JSON.stringify(value));
}

function generateId(prefix: string): string {
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;
}

class LocalStorageDataService implements ICourseRegDataService {
  constructor() {
    this.ensureSeeded();
  }

  private ensureSeeded(): void {
    const isInitialized = localStorage.getItem(STORAGE_KEYS.INITIALIZED);
    if (isInitialized === 'true') return;

    this.seedInitialState();
  }

  private seedInitialState(): void {
    const registrations = [...SEED_REGISTRATIONS];
    const courses: Course[] = SEED_COURSES.map((course) => ({
      ...course,
      enrolledCount: registrations.filter((r) => r.courseId === course.id).length,
    }));

    writeJson(STORAGE_KEYS.USERS, SEED_USERS);
    writeJson(STORAGE_KEYS.COURSES, courses);
    writeJson(STORAGE_KEYS.REGISTRATIONS, registrations);
    localStorage.setItem(STORAGE_KEYS.INITIALIZED, 'true');
  }

  resetDemoDatabase(): void {
    localStorage.removeItem(STORAGE_KEYS.SESSION);
    this.seedInitialState();
  }

  private getUsersRaw(): User[] {
    this.ensureSeeded();
    return readJson<User[]>(STORAGE_KEYS.USERS, []);
  }

  private getCoursesRaw(): Course[] {
    this.ensureSeeded();
    const courses = readJson<Course[]>(STORAGE_KEYS.COURSES, []);
    const regs = this.getRegistrationsRaw();
    // Always keep enrolledCount strictly synchronized with registrations
    return courses.map((course) => ({
      ...course,
      enrolledCount: regs.filter((r) => r.courseId === course.id).length,
    }));
  }

  private getRegistrationsRaw(): Registration[] {
    this.ensureSeeded();
    return readJson<Registration[]>(STORAGE_KEYS.REGISTRATIONS, []);
  }

  private saveCoursesAndSync(courses: Course[], registrations: Registration[]): void {
    const synced = courses.map((c) => ({
      ...c,
      enrolledCount: registrations.filter((r) => r.courseId === c.id).length,
    }));
    writeJson(STORAGE_KEYS.COURSES, synced);
    writeJson(STORAGE_KEYS.REGISTRATIONS, registrations);
  }

  getCurrentUser(): PublicUser | null {
    this.ensureSeeded();
    const sessionUserId = readJson<string | null>(STORAGE_KEYS.SESSION, null);
    if (!sessionUserId) return null;
    const found = this.getUsersRaw().find((u) => u.id === sessionUserId);
    return found ? toPublicUser(found) : null;
  }

  login(email: string, password: string): ServiceResult<PublicUser> {
    const normalizedEmail = email.trim().toLowerCase();
    const fieldErrors: Record<string, string> = {};

    if (!normalizedEmail) {
      fieldErrors.email = 'Email address is required.';
    } else if (!validateEmail(normalizedEmail)) {
      fieldErrors.email = 'Enter a valid university email address.';
    }

    if (!password) {
      fieldErrors.password = 'Password is required.';
    }

    if (Object.keys(fieldErrors).length > 0) {
      return { ok: false, error: 'Please fix the highlighted fields.', fieldErrors };
    }

    const user = this.getUsersRaw().find(
      (u) => u.email.toLowerCase() === normalizedEmail && u.password === password
    );

    if (!user) {
      return {
        ok: false,
        error: 'Invalid email or password. Use one of the demo accounts or sign up as a new student.',
      };
    }

    writeJson(STORAGE_KEYS.SESSION, user.id);
    return { ok: true, data: toPublicUser(user) };
  }

  signupStudent(input: SignupInput): ServiceResult<PublicUser> {
    const name = input.name.trim();
    const email = input.email.trim().toLowerCase();
    const password = input.password;
    const major = input.major.trim();
    const academicYear = input.academicYear.trim();

    const fieldErrors: Record<string, string> = {};

    if (!name || name.length < 2) {
      fieldErrors.name = 'Full name must be at least 2 characters.';
    }

    if (!email) {
      fieldErrors.email = 'Email address is required.';
    } else if (!validateEmail(email)) {
      fieldErrors.email = 'Enter a valid email address.';
    } else if (this.getUsersRaw().some((u) => u.email.toLowerCase() === email)) {
      fieldErrors.email = 'An account with this email already exists.';
    }

    if (!password || password.length < 6) {
      fieldErrors.password = 'Password must be at least 6 characters.';
    }

    if (!major) {
      fieldErrors.major = 'Select or enter your academic major.';
    }

    if (!academicYear) {
      fieldErrors.academicYear = 'Select your academic standing.';
    }

    if (Object.keys(fieldErrors).length > 0) {
      return { ok: false, error: 'Please review the sign-up form errors.', fieldErrors };
    }

    const users = this.getUsersRaw();
    const studentCount = users.filter((u) => u.role === 'student').length + 1;
    const newUser: User = {
      id: generateId('stu'),
      name,
      email,
      password,
      role: 'student',
      studentNumber: `AU-2026-${String(400 + studentCount).padStart(4, '0')}`,
      major,
      academicYear,
      createdAt: new Date().toISOString(),
    };

    const updatedUsers = [...users, newUser];
    writeJson(STORAGE_KEYS.USERS, updatedUsers);
    writeJson(STORAGE_KEYS.SESSION, newUser.id);

    return { ok: true, data: toPublicUser(newUser) };
  }

  logout(): void {
    localStorage.removeItem(STORAGE_KEYS.SESSION);
  }

  getCourses(): Course[] {
    return this.getCoursesRaw().sort((a, b) => a.code.localeCompare(b.code));
  }

  getCourseById(id: string): Course | null {
    return this.getCoursesRaw().find((c) => c.id === id) ?? null;
  }

  createCourse(input: CourseFormInput): ServiceResult<Course> {
    const courses = this.getCoursesRaw();
    const fieldErrors = validateCourseInput(input, courses);

    if (Object.keys(fieldErrors).length > 0) {
      return {
        ok: false,
        error: 'Please resolve the validation errors before creating the course.',
        fieldErrors,
      };
    }

    const now = new Date().toISOString();
    const orderedDays = DAYS_OF_WEEK.filter((d) => input.days.includes(d));
    const newCourse: Course = {
      id: generateId('crs'),
      code: input.code.trim().toUpperCase(),
      title: input.title.trim(),
      description: input.description.trim(),
      instructor: input.instructor.trim(),
      credits: input.credits,
      days: orderedDays,
      startTime: input.startTime,
      endTime: input.endTime,
      room: input.room.trim(),
      capacity: input.capacity,
      enrolledCount: 0,
      createdAt: now,
      updatedAt: now,
    };

    const registrations = this.getRegistrationsRaw();
    this.saveCoursesAndSync([...courses, newCourse], registrations);
    return { ok: true, data: newCourse };
  }

  updateCourse(id: string, input: CourseFormInput): ServiceResult<Course> {
    const courses = this.getCoursesRaw();
    const existing = courses.find((c) => c.id === id);

    if (!existing) {
      return { ok: false, error: 'Course not found.' };
    }

    const fieldErrors = validateCourseInput(input, courses, id, existing.enrolledCount);
    if (Object.keys(fieldErrors).length > 0) {
      return {
        ok: false,
        error: fieldErrors.capacity || 'Please resolve the validation errors before saving.',
        fieldErrors,
      };
    }

    const orderedDays = DAYS_OF_WEEK.filter((d) => input.days.includes(d));
    const updatedCourse: Course = {
      ...existing,
      code: input.code.trim().toUpperCase(),
      title: input.title.trim(),
      description: input.description.trim(),
      instructor: input.instructor.trim(),
      credits: input.credits,
      days: orderedDays,
      startTime: input.startTime,
      endTime: input.endTime,
      room: input.room.trim(),
      capacity: input.capacity,
      updatedAt: new Date().toISOString(),
    };

    const registrations = this.getRegistrationsRaw();
    const updatedCourses = courses.map((c) => (c.id === id ? updatedCourse : c));
    this.saveCoursesAndSync(updatedCourses, registrations);

    return { ok: true, data: updatedCourse };
  }

  deleteCourse(id: string): ServiceResult<{ deletedRegistrations: number }> {
    const courses = this.getCoursesRaw();
    const target = courses.find((c) => c.id === id);
    if (!target) {
      return { ok: false, error: 'Course not found.' };
    }

    const registrations = this.getRegistrationsRaw();
    const remainingRegistrations = registrations.filter((r) => r.courseId !== id);
    const deletedRegistrations = registrations.length - remainingRegistrations.length;
    const remainingCourses = courses.filter((c) => c.id !== id);

    this.saveCoursesAndSync(remainingCourses, remainingRegistrations);
    return { ok: true, data: { deletedRegistrations } };
  }

  getStudentRegisteredCourses(studentId: string): Array<{ course: Course; registration: Registration }> {
    const courses = this.getCoursesRaw();
    const registrations = this.getRegistrationsRaw().filter((r) => r.studentId === studentId);
    const results: Array<{ course: Course; registration: Registration }> = [];

    for (const registration of registrations) {
      const course = courses.find((c) => c.id === registration.courseId);
      if (course) {
        results.push({ course, registration });
      }
    }

    return results.sort((a, b) => a.course.code.localeCompare(b.course.code));
  }

  registerStudentForCourse(studentId: string, courseId: string): ServiceResult<Registration> {
    const courses = this.getCoursesRaw();
    const targetCourse = courses.find((c) => c.id === courseId);

    if (!targetCourse) {
      return { ok: false, error: 'Selected course no longer exists.' };
    }

    const registrations = this.getRegistrationsRaw();

    // Rule 1: No duplicate registration
    const duplicate = registrations.find(
      (r) => r.studentId === studentId && r.courseId === courseId
    );
    if (duplicate) {
      return {
        ok: false,
        error: `You are already registered in ${targetCourse.code} (${targetCourse.title}).`,
      };
    }

    // Rule 2: No registration in a full course
    if (targetCourse.enrolledCount >= targetCourse.capacity) {
      return {
        ok: false,
        error: `${targetCourse.code} is currently full (${targetCourse.enrolledCount}/${targetCourse.capacity} seats taken).`,
      };
    }

    // Rule 3: No time conflicts between registered courses
    const studentCourses = this.getStudentRegisteredCourses(studentId).map((item) => item.course);
    const conflict = findScheduleConflict(targetCourse, studentCourses);
    if (conflict) {
      const dayText = conflict.overlappingDays.join(', ');
      return {
        ok: false,
        error: `Schedule conflict on ${dayText}: ${targetCourse.code} (${formatTime12h(
          targetCourse.startTime
        )}–${formatTime12h(targetCourse.endTime)}) overlaps with ${conflict.conflictingCourse.code} (${formatTime12h(
          conflict.conflictingCourse.startTime
        )}–${formatTime12h(conflict.conflictingCourse.endTime)}).`,
      };
    }

    const newRegistration: Registration = {
      id: generateId('reg'),
      studentId,
      courseId,
      registeredAt: new Date().toISOString(),
    };

    const updatedRegistrations = [...registrations, newRegistration];
    this.saveCoursesAndSync(courses, updatedRegistrations);

    return { ok: true, data: newRegistration };
  }

  dropStudentCourse(studentId: string, courseId: string): ServiceResult<void> {
    const registrations = this.getRegistrationsRaw();
    const exists = registrations.some(
      (r) => r.studentId === studentId && r.courseId === courseId
    );
    if (!exists) {
      return { ok: false, error: 'Registration record was not found.' };
    }

    const updatedRegistrations = registrations.filter(
      (r) => !(r.studentId === studentId && r.courseId === courseId)
    );
    this.saveCoursesAndSync(this.getCoursesRaw(), updatedRegistrations);
    return { ok: true };
  }

  getCourseRoster(courseId: string): CourseRosterEntry[] {
    const users = this.getUsersRaw();
    const registrations = this.getRegistrationsRaw().filter((r) => r.courseId === courseId);
    const entries: CourseRosterEntry[] = [];

    for (const registration of registrations) {
      const student = users.find((u) => u.id === registration.studentId);
      if (student) {
        entries.push({ registration, student: toPublicUser(student) });
      }
    }

    return entries.sort((a, b) => a.student.name.localeCompare(b.student.name));
  }

  getAllRegistrationsEnriched(): EnrichedRegistration[] {
    const users = this.getUsersRaw();
    const courses = this.getCoursesRaw();
    const registrations = this.getRegistrationsRaw();
    const list: EnrichedRegistration[] = [];

    for (const registration of registrations) {
      const student = users.find((u) => u.id === registration.studentId);
      const course = courses.find((c) => c.id === registration.courseId);
      if (student && course) {
        list.push({
          registration,
          student: toPublicUser(student),
          course,
        });
      }
    }

    return list.sort(
      (a, b) =>
        new Date(b.registration.registeredAt).getTime() -
        new Date(a.registration.registeredAt).getTime()
    );
  }

  adminRemoveRegistration(registrationId: string): ServiceResult<void> {
    const registrations = this.getRegistrationsRaw();
    const target = registrations.find((r) => r.id === registrationId);
    if (!target) {
      return { ok: false, error: 'Registration record not found.' };
    }

    const updatedRegistrations = registrations.filter((r) => r.id !== registrationId);
    this.saveCoursesAndSync(this.getCoursesRaw(), updatedRegistrations);
    return { ok: true };
  }

  getAllStudents(): PublicUser[] {
    return this.getUsersRaw()
      .filter((u) => u.role === 'student')
      .map(toPublicUser)
      .sort((a, b) => a.name.localeCompare(b.name));
  }

  getAdminOverviewStats(): AdminOverviewStats {
    const students = this.getAllStudents();
    const courses = this.getCourses();
    const registrations = this.getRegistrationsRaw();

    const fullCoursesCount = courses.filter((c) => c.enrolledCount >= c.capacity).length;
    const totalCapacity = courses.reduce((acc, c) => acc + c.capacity, 0);
    const totalEnrolled = courses.reduce((acc, c) => acc + c.enrolledCount, 0);
    const utilizationRate = totalCapacity > 0 ? Math.round((totalEnrolled / totalCapacity) * 100) : 0;

    const coursesByFill = courses
      .map((c) => ({
        id: c.id,
        code: c.code,
        title: c.title,
        enrolledCount: c.enrolledCount,
        capacity: c.capacity,
        fillPercentage: c.capacity > 0 ? Math.round((c.enrolledCount / c.capacity) * 100) : 0,
      }))
      .sort((a, b) => b.fillPercentage - a.fillPercentage);

    const averageCourseFill =
      coursesByFill.length > 0
        ? Math.round(coursesByFill.reduce((acc, c) => acc + c.fillPercentage, 0) / coursesByFill.length)
        : 0;

    const dayCounts: Record<DayOfWeek, number> = {
      Mon: 0,
      Tue: 0,
      Wed: 0,
      Thu: 0,
      Fri: 0,
    };

    for (const reg of registrations) {
      const course = courses.find((c) => c.id === reg.courseId);
      if (course) {
        for (const day of course.days) {
          dayCounts[day] += 1;
        }
      }
    }

    const registrationsByDay = DAYS_OF_WEEK.map((day) => ({
      day,
      count: dayCounts[day],
    }));

    const creditMap = new Map<number, { courseCount: number; registrationCount: number }>();
    for (const course of courses) {
      const entry = creditMap.get(course.credits) ?? { courseCount: 0, registrationCount: 0 };
      entry.courseCount += 1;
      entry.registrationCount += course.enrolledCount;
      creditMap.set(course.credits, entry);
    }

    const creditDistribution = Array.from(creditMap.entries())
      .map(([credits, val]) => ({
        credits,
        courseCount: val.courseCount,
        registrationCount: val.registrationCount,
      }))
      .sort((a, b) => a.credits - b.credits);

    return {
      totalStudents: students.length,
      totalCourses: courses.length,
      totalRegistrations: registrations.length,
      fullCoursesCount,
      totalCapacity,
      utilizationRate,
      averageCourseFill,
      coursesByFill,
      registrationsByDay,
      creditDistribution,
    };
  }
}

export const dataService: ICourseRegDataService = new LocalStorageDataService();

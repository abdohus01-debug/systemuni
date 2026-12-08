export type UserRole = 'student' | 'admin';

export type DayOfWeek = 'Mon' | 'Tue' | 'Wed' | 'Thu' | 'Fri';

export interface User {
  id: string;
  name: string;
  email: string;
  password: string;
  role: UserRole;
  studentNumber?: string;
  major?: string;
  academicYear?: string;
  title?: string;
  createdAt: string;
}

export type PublicUser = Omit<User, 'password'>;

export interface Course {
  id: string;
  code: string;
  title: string;
  description: string;
  instructor: string;
  credits: number;
  days: DayOfWeek[];
  startTime: string; // HH:mm 24-hour format
  endTime: string;   // HH:mm 24-hour format
  room: string;
  capacity: number;
  enrolledCount: number;
  createdAt: string;
  updatedAt: string;
}

export interface Registration {
  id: string;
  studentId: string;
  courseId: string;
  registeredAt: string;
}

export interface CourseFormInput {
  code: string;
  title: string;
  description: string;
  instructor: string;
  credits: number;
  days: DayOfWeek[];
  startTime: string;
  endTime: string;
  room: string;
  capacity: number;
}

export interface SignupInput {
  name: string;
  email: string;
  password: string;
  major: string;
  academicYear: string;
}

export interface CourseConflict {
  conflictingCourse: Course;
  overlappingDays: DayOfWeek[];
}

export interface ServiceResult<T = void> {
  ok: boolean;
  data?: T;
  error?: string;
  fieldErrors?: Record<string, string>;
}

export interface CourseRosterEntry {
  registration: Registration;
  student: PublicUser;
}

export interface EnrichedRegistration {
  registration: Registration;
  student: PublicUser;
  course: Course;
}

export interface AdminOverviewStats {
  totalStudents: number;
  totalCourses: number;
  totalRegistrations: number;
  fullCoursesCount: number;
  totalCapacity: number;
  utilizationRate: number;
  averageCourseFill: number;
  coursesByFill: Array<{
    id: string;
    code: string;
    title: string;
    enrolledCount: number;
    capacity: number;
    fillPercentage: number;
  }>;
  registrationsByDay: Array<{
    day: DayOfWeek;
    count: number;
  }>;
  creditDistribution: Array<{
    credits: number;
    courseCount: number;
    registrationCount: number;
  }>;
}

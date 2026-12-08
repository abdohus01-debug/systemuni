# Alderbrook CourseReg — Student Course Registration System

A full-featured university Student Course Registration System built with **React**, **TypeScript**, and **Tailwind CSS**, backed by an abstracted data service (`localStorage`) designed for drop-in replacement with a relational or cloud database.

---

## 1. SDLC Documentation

### 1.1 Problem Definition
Manual, paper-based, or spreadsheet-driven course registration in universities and institutes suffers from critical operational bottlenecks:
- **Slow processing cycles** that create administrative backlogs during add/drop periods.
- **Duplicate enrollments**, where students inadvertently register for the same section multiple times.
- **Schedule conflicts**, where overlapping lecture times across different days go undetected until the semester begins.
- **Outdated or inconsistent course information**, including inaccurate seat capacities, room assignments, or instructor names.
- **Oversubscription errors**, where seats exceed room capacity or capacity is reduced below existing enrollment counts.

### 1.2 Proposed Solution
**Alderbrook CourseReg** is a role-protected web platform that centralizes course catalog management, enforces academic registration rules automatically in real time, and provides both students and university administrators with dedicated dashboards:
- **Students** browse and filter live course offerings, verify open seat counts via visual availability bars, register or drop classes with automatic schedule-conflict and capacity checks, and view a color-coded weekly timetable.
- **Administrators (Registrars)** manage the master course catalog, enforce capacity bounds, inspect per-course student rosters and university-wide registration records, and monitor enrollment utilization through overview metrics and charts.
- **Clean Persistence Abstraction** isolates all storage operations behind `ICourseRegDataService`, enabling seamless migration from browser `localStorage` to PostgreSQL, Firestore, or REST/GraphQL backends without modifying UI components.

---

### 1.3 Stakeholders

| Stakeholder | Role in System | Primary Goals & Responsibilities |
| :--- | :--- | :--- |
| **Student** | Direct authenticated end user (`role: 'student'`) | Sign up and sign in, search/filter courses, enroll without time clashes, drop courses safely, and review their weekly timetable and credit load. |
| **Administrator** | Direct authenticated operator (`role: 'admin'`) | Log in to the protected admin portal, create/update/delete courses, manage seat capacities, audit student rosters, and monitor utilization metrics. |
| **Instructor** | Informational course entity (`course.instructor`) | Appears on course catalog cards, timetables, and administrative tables so students know who teaches each section and administrators can maintain accurate faculty assignments. |
| **University / Institute** | Institutional owner (Alderbrook University) | Ensures accurate enrollment records, prevents classroom overcrowding, enforces academic scheduling policies, and maintains role-based access control. |

---

### 1.4 Functional Requirements

#### Student Portal (`/student/*`)
1. **Authentication**: Students can sign up with full name, university email, major, academic standing, and password, or log in with existing credentials.
2. **Course Catalog Search & Filtering**: View all available courses and filter in real time by course title, code, instructor, seat availability (`All`, `Open Only`, `Full`), credit hours, and meeting day (`Mon`–`Fri`).
3. **Enrollment & Drop Workflow**: Register for open courses with instant validation; drop registered courses via a confirmation dialog.
4. **Registered Courses View**: Inspect all currently enrolled courses, total credit hours, and enrollment timestamps.
5. **Weekly Timetable**: View a proportional, color-coded Monday–Friday schedule grid (plus a responsive mobile day-by-day agenda).

#### Administrator Portal (`/admin/*`)
1. **Protected Admin Login**: Separate administrator dashboard inaccessible to student or unauthenticated sessions.
2. **Overview Metrics & Charts**: View KPI cards (Total Students, Total Courses, Total Registrations, Full Courses), a Course Capacity Utilization chart, Weekly Seat Density chart, and Credit Distribution breakdown.
3. **Course CRUD & Capacity Controls**: Add new courses, edit course details (code, title, description, instructor, credits, days, start/end time, room, capacity), and adjust seat limits directly.
4. **Roster & Registration Auditing**: Inspect enrolled student rosters per course and search/filter a master table of all university registrations, with the ability to remove individual registrations.

#### System Business Rules (Enforced in `dataService` & Forms)
- **No Duplicate Registration**: A student cannot register for the same course twice.
- **No Full-Course Registration**: Registration is blocked when `enrolledCount >= capacity`.
- **No Time Conflicts**: Registration is blocked if the target course shares any meeting day (`Mon`–`Fri`) and has an overlapping `[startTime, endTime)` time window with any of the student's existing registered courses.
- **Capacity Lower-Bound Guard**: Administrators cannot set or reduce a course's capacity below its current `enrolledCount`.
- **Cascading Course Deletion with Warning**: Deleting a course requires confirmation displaying the exact number of affected registrations, and removes all linked registrations atomically.
- **Comprehensive Form Validation**: All login, sign-up, and course forms validate inputs and display clear inline field errors and toast notifications.

---

### 1.5 Non-Functional Requirements

| Category | Implementation Standard |
| :--- | :--- |
| **Usability & Accessibility** | WCAG AA contrast in both Light and Dark modes, keyboard-accessible dialogs (`Escape` support), visible focus states, explicit text labels alongside status colors, skeleton loaders, and friendly empty states. |
| **Security & Access Control** | Role-based route protection (`#/student/*` restricted to students; `#/admin/*` restricted to administrators; unauthenticated users redirected to `#/login`). Password fields excluded from `PublicUser` objects exposed to UI state. |
| **Reliability & Data Integrity** | `enrolledCount` is strictly reconciled against active registration records on every read and write in `dataService`, preventing counter drift. |
| **Performance** | Pure client-side filtering and instant local persistence with GPU-friendly transitions (`<= 200ms`) and `prefers-reduced-motion` support. |
| **Maintainability** | Modular TypeScript architecture separating domain types (`src/types/domain.ts`), schedule/validation utilities (`src/utils/schedule.ts`), data persistence (`src/services/dataService.ts`), and role-specific UI components. |
| **Responsiveness** | Desktop sidebar navigation (`256px`), adaptive grid layouts, and a compact mobile bottom navigation bar (`56px`). |

---

## 2. Project Architecture

```text
src/
├── components/
│   ├── admin/           # Overview charts, course CRUD modal, roster modal, registrations audit
│   ├── auth/            # Split-screen login & student sign-up with demo credential shortcuts
│   ├── layout/          # Responsive sidebar + top breadcrumb bar + mobile bottom nav
│   ├── student/         # Course catalog, seat progress bars, registered list, weekly timetable
│   └── ui/              # Confirmation modals and skeleton loaders
├── context/             # AuthContext, ThemeContext (dark/light), ToastContext
├── services/
│   ├── seedData.ts      # Seeded 10 courses, 8 students, 1 admin, 25 conflict-free registrations
│   └── dataService.ts   # ICourseRegDataService abstraction + LocalStorageDataService
├── types/
│   └── domain.ts        # Domain models and service result interfaces
└── utils/
    └── schedule.ts      # Interval overlap detection and form validation helpers
```

---

## 3. Demo Credentials

The application automatically seeds **10 courses**, **8 students**, **1 administrator**, and **25 conflict-free registrations** (including 2 full sections for testing capacity rules):

| Role | Name | Email | Password |
| :--- | :--- | :--- | :--- |
| **Administrator** | Dr. Evelyn Mercer | `admin@alderbrook.edu` | `password123` |
| **Student** | Maya Lin | `maya.lin@alderbrook.edu` | `student123` |
| **Student** | Liam O'Connor | `liam.oconnor@alderbrook.edu` | `student123` |

*(Additional seeded students `zara.almansoor@alderbrook.edu` through `lucas.moreau@alderbrook.edu` also use password `student123`.)*

---

## 4. Running Locally

```bash
npm install
npm run dev
```

Build & typecheck:

```bash
npm run lint
npm run build
```

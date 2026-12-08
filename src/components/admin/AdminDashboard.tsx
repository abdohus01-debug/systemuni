import React, { useCallback, useEffect, useState } from 'react';
import { useToast } from '../../context/ToastContext';
import { dataService } from '../../services/dataService';
import type {
  AdminOverviewStats,
  Course,
  CourseFormInput,
  CourseRosterEntry,
  EnrichedRegistration,
} from '../../types/domain';
import { DashboardShell, type NavItem } from '../layout/DashboardShell';
import { ConfirmationModal } from '../ui/ConfirmationModal';
import { DashboardOverviewSkeleton, TableRowsSkeleton } from '../ui/SkeletonLoaders';
import { AdminCoursesView } from './AdminCoursesView';
import { AdminOverviewView } from './AdminOverviewView';
import { AdminRegistrationsView } from './AdminRegistrationsView';
import { CourseFormModal } from './CourseFormModal';
import { CourseRosterModal } from './CourseRosterModal';

export type AdminRoute = 'overview' | 'courses' | 'registrations';

interface AdminDashboardProps {
  activeRoute: AdminRoute;
  onNavigate: (route: AdminRoute) => void;
  onDemoResetLogout: () => void;
}

const ADMIN_NAV_ITEMS: NavItem[] = [
  { id: 'overview', label: 'Overview & Analytics', mobileLabel: 'Overview', icon: 'overview' },
  { id: 'courses', label: 'Manage Courses', mobileLabel: 'Courses', icon: 'courses' },
  { id: 'registrations', label: 'All Registrations', mobileLabel: 'Students', icon: 'registrations' },
];

export function AdminDashboard({
  activeRoute,
  onNavigate,
  onDemoResetLogout,
}: AdminDashboardProps) {
  const { showToast } = useToast();

  const [isLoading, setIsLoading] = useState(true);
  const [courses, setCourses] = useState<Course[]>([]);
  const [registrations, setRegistrations] = useState<EnrichedRegistration[]>([]);
  const [overviewStats, setOverviewStats] = useState<AdminOverviewStats>(() =>
    dataService.getAdminOverviewStats()
  );

  // Course add/edit modal state
  const [isCourseModalOpen, setIsCourseModalOpen] = useState(false);
  const [editingCourse, setEditingCourse] = useState<Course | null>(null);
  const [courseFieldErrors, setCourseFieldErrors] = useState<Record<string, string>>({});
  const [courseFormError, setCourseFormError] = useState<string | null>(null);

  // Roster modal state
  const [rosterCourse, setRosterCourse] = useState<Course | null>(null);
  const [rosterEntries, setRosterEntries] = useState<CourseRosterEntry[]>([]);

  // Confirmation dialogs
  const [deleteTargetCourse, setDeleteTargetCourse] = useState<Course | null>(null);
  const [removeRegTarget, setRemoveRegTarget] = useState<{
    id: string;
    studentName: string;
    courseCode: string;
  } | null>(null);
  const [isResetConfirmOpen, setIsResetConfirmOpen] = useState(false);

  const refreshData = useCallback(() => {
    const nextCourses = dataService.getCourses();
    setCourses(nextCourses);
    setRegistrations(dataService.getAllRegistrationsEnriched());
    setOverviewStats(dataService.getAdminOverviewStats());

    if (rosterCourse) {
      const updatedRosterCourse = nextCourses.find((c) => c.id === rosterCourse.id) ?? null;
      setRosterCourse(updatedRosterCourse);
      setRosterEntries(
        updatedRosterCourse ? dataService.getCourseRoster(updatedRosterCourse.id) : []
      );
    }
  }, [rosterCourse]);

  useEffect(() => {
    setIsLoading(true);
    const timer = window.setTimeout(() => {
      refreshData();
      setIsLoading(false);
    }, 220);
    return () => window.clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const openAddCourseModal = () => {
    setEditingCourse(null);
    setCourseFieldErrors({});
    setCourseFormError(null);
    setIsCourseModalOpen(true);
  };

  const openEditCourseModal = (course: Course) => {
    setEditingCourse(course);
    setCourseFieldErrors({});
    setCourseFormError(null);
    setIsCourseModalOpen(true);
  };

  const handleSaveCourse = (input: CourseFormInput) => {
    setCourseFieldErrors({});
    setCourseFormError(null);

    if (editingCourse) {
      const res = dataService.updateCourse(editingCourse.id, input);
      if (!res.ok) {
        setCourseFieldErrors(res.fieldErrors || {});
        setCourseFormError(res.error || 'Could not update course.');
        return;
      }
      setIsCourseModalOpen(false);
      refreshData();
      showToast({
        type: 'success',
        title: `Updated ${res.data?.code}`,
        message: 'Course schedule and seat capacity saved.',
      });
    } else {
      const res = dataService.createCourse(input);
      if (!res.ok) {
        setCourseFieldErrors(res.fieldErrors || {});
        setCourseFormError(res.error || 'Could not create course.');
        return;
      }
      setIsCourseModalOpen(false);
      refreshData();
      showToast({
        type: 'success',
        title: `Created ${res.data?.code}`,
        message: `${res.data?.title} is now open for student registration.`,
      });
    }
  };

  const handleAdjustCapacity = (course: Course, delta: number) => {
    const nextCapacity = course.capacity + delta;
    if (nextCapacity < course.enrolledCount) {
      showToast({
        type: 'error',
        title: `Cannot reduce ${course.code} capacity`,
        message: `Capacity (${nextCapacity}) cannot be set below current enrolled count (${course.enrolledCount}).`,
      });
      return;
    }

    const res = dataService.updateCourse(course.id, {
      code: course.code,
      title: course.title,
      description: course.description,
      instructor: course.instructor,
      credits: course.credits,
      days: course.days,
      startTime: course.startTime,
      endTime: course.endTime,
      room: course.room,
      capacity: nextCapacity,
    });

    if (!res.ok) {
      showToast({
        type: 'error',
        title: 'Capacity update failed',
        message: res.error,
      });
      return;
    }

    refreshData();
    showToast({
      type: 'success',
      title: `${course.code} capacity updated`,
      message: `Seat limit is now ${nextCapacity} (${course.enrolledCount} enrolled).`,
    });
  };

  const handleConfirmDeleteCourse = () => {
    if (!deleteTargetCourse) return;
    const code = deleteTargetCourse.code;
    const res = dataService.deleteCourse(deleteTargetCourse.id);
    setDeleteTargetCourse(null);

    if (!res.ok) {
      showToast({
        type: 'error',
        title: 'Delete failed',
        message: res.error,
      });
      return;
    }

    refreshData();
    showToast({
      type: 'info',
      title: `Deleted ${code}`,
      message:
        res.data && res.data.deletedRegistrations > 0
          ? `Removed course and ${res.data.deletedRegistrations} linked student registration(s).`
          : 'Course removed from the catalog.',
    });
  };

  const handleViewRoster = (course: Course) => {
    setRosterCourse(course);
    setRosterEntries(dataService.getCourseRoster(course.id));
  };

  const handleConfirmRemoveRegistration = () => {
    if (!removeRegTarget) return;
    const res = dataService.adminRemoveRegistration(removeRegTarget.id);
    const removedInfo = removeRegTarget;
    setRemoveRegTarget(null);

    if (!res.ok) {
      showToast({
        type: 'error',
        title: 'Could not remove registration',
        message: res.error,
      });
      return;
    }

    refreshData();
    showToast({
      type: 'info',
      title: 'Registration removed',
      message: `Unenrolled ${removedInfo.studentName} from ${removedInfo.courseCode}.`,
    });
  };

  const handleConfirmResetDemo = () => {
    setIsResetConfirmOpen(false);
    dataService.resetDemoDatabase();
    onDemoResetLogout();
    showToast({
      type: 'info',
      title: 'Demo dataset restored',
      message: 'Seeded 10 courses, 8 students, and 1 admin account.',
    });
  };

  const breadcrumbTitle =
    activeRoute === 'overview'
      ? 'Overview & Analytics'
      : activeRoute === 'courses'
      ? 'Manage Courses'
      : 'All Registrations';

  return (
    <DashboardShell
      navItems={ADMIN_NAV_ITEMS}
      activeRoute={activeRoute}
      onNavigate={(id) => onNavigate(id as AdminRoute)}
      breadcrumbTitle={breadcrumbTitle}
      onResetDemo={() => setIsResetConfirmOpen(true)}
    >
      {isLoading ? (
        activeRoute === 'overview' ? (
          <DashboardOverviewSkeleton />
        ) : (
          <TableRowsSkeleton rows={6} columns={5} />
        )
      ) : activeRoute === 'overview' ? (
        <AdminOverviewView
          stats={overviewStats}
          onNavigateCourses={() => onNavigate('courses')}
          onNavigateRegistrations={() => onNavigate('registrations')}
        />
      ) : activeRoute === 'courses' ? (
        <AdminCoursesView
          courses={courses}
          onAddCourse={openAddCourseModal}
          onEditCourse={openEditCourseModal}
          onDeleteCourse={(course) => setDeleteTargetCourse(course)}
          onViewRoster={handleViewRoster}
          onAdjustCapacity={handleAdjustCapacity}
        />
      ) : (
        <AdminRegistrationsView
          registrations={registrations}
          courses={courses}
          onRequestRemove={(entry) =>
            setRemoveRegTarget({
              id: entry.registration.id,
              studentName: entry.student.name,
              courseCode: entry.course.code,
            })
          }
        />
      )}

      <CourseFormModal
        isOpen={isCourseModalOpen}
        editingCourse={editingCourse}
        fieldErrors={courseFieldErrors}
        formError={courseFormError}
        onSubmit={handleSaveCourse}
        onClose={() => setIsCourseModalOpen(false)}
      />

      <CourseRosterModal
        course={rosterCourse}
        roster={rosterEntries}
        onRemoveRegistration={(regId, studentName) => {
          if (!rosterCourse) return;
          setRemoveRegTarget({
            id: regId,
            studentName,
            courseCode: rosterCourse.code,
          });
        }}
        onClose={() => setRosterCourse(null)}
      />

      <ConfirmationModal
        isOpen={deleteTargetCourse !== null}
        title={deleteTargetCourse ? `Delete ${deleteTargetCourse.code}?` : 'Delete course?'}
        description={
          deleteTargetCourse
            ? `Are you sure you want to permanently delete "${deleteTargetCourse.title}" from the university catalog?`
            : ''
        }
        warningDetail={
          deleteTargetCourse
            ? deleteTargetCourse.enrolledCount > 0
              ? `Warning: Deleting this course will also remove ${deleteTargetCourse.enrolledCount} active student registration(s).`
              : 'This course currently has 0 enrolled students.'
            : undefined
        }
        confirmLabel="Delete Course"
        cancelLabel="Cancel"
        variant="danger"
        onConfirm={handleConfirmDeleteCourse}
        onCancel={() => setDeleteTargetCourse(null)}
      />

      <ConfirmationModal
        isOpen={removeRegTarget !== null}
        title="Remove student registration?"
        description={
          removeRegTarget
            ? `Remove ${removeRegTarget.studentName} from ${removeRegTarget.courseCode}? Their seat will immediately become available to other students.`
            : ''
        }
        confirmLabel="Remove Registration"
        cancelLabel="Cancel"
        variant="danger"
        onConfirm={handleConfirmRemoveRegistration}
        onCancel={() => setRemoveRegTarget(null)}
      />

      <ConfirmationModal
        isOpen={isResetConfirmOpen}
        title="Restore initial demo dataset?"
        description="This will reset all courses, registrations, and student accounts back to the seeded 10 courses, 8 students, and 1 admin."
        confirmLabel="Restore Demo Data"
        cancelLabel="Cancel"
        variant="primary"
        onConfirm={handleConfirmResetDemo}
        onCancel={() => setIsResetConfirmOpen(false)}
      />
    </DashboardShell>
  );
}

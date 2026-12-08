import React, { useCallback, useEffect, useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { dataService } from '../../services/dataService';
import type { Course, Registration } from '../../types/domain';
import { DashboardShell, type NavItem } from '../layout/DashboardShell';
import { ConfirmationModal } from '../ui/ConfirmationModal';
import { CourseCardSkeletonGrid } from '../ui/SkeletonLoaders';
import { CourseCatalogView } from './CourseCatalogView';
import { RegisteredCoursesView } from './RegisteredCoursesView';
import { WeeklyTimetableView } from './WeeklyTimetableView';

export type StudentRoute = 'catalog' | 'registered' | 'timetable';

interface StudentDashboardProps {
  activeRoute: StudentRoute;
  onNavigate: (route: StudentRoute) => void;
}

const STUDENT_NAV_ITEMS: NavItem[] = [
  { id: 'catalog', label: 'Course Catalog', mobileLabel: 'Catalog', icon: 'catalog' },
  { id: 'registered', label: 'Registered Courses', mobileLabel: 'Courses', icon: 'registered' },
  { id: 'timetable', label: 'Weekly Timetable', mobileLabel: 'Timetable', icon: 'timetable' },
];

export function StudentDashboard({ activeRoute, onNavigate }: StudentDashboardProps) {
  const { user } = useAuth();
  const { showToast } = useToast();

  const [courses, setCourses] = useState<Course[]>([]);
  const [registeredItems, setRegisteredItems] = useState<
    Array<{ course: Course; registration: Registration }>
  >([]);
  const [isLoading, setIsLoading] = useState(true);
  const [dropTarget, setDropTarget] = useState<Course | null>(null);

  const loadData = useCallback(() => {
    if (!user) return;
    setCourses(dataService.getCourses());
    setRegisteredItems(dataService.getStudentRegisteredCourses(user.id));
  }, [user]);

  useEffect(() => {
    setIsLoading(true);
    const timer = window.setTimeout(() => {
      loadData();
      setIsLoading(false);
    }, 220);
    return () => window.clearTimeout(timer);
  }, [loadData]);

  const handleRegister = (course: Course) => {
    if (!user) return;
    const result = dataService.registerStudentForCourse(user.id, course.id);
    if (!result.ok) {
      showToast({
        type: 'error',
        title: `Cannot register for ${course.code}`,
        message: result.error,
      });
      return;
    }

    loadData();
    showToast({
      type: 'success',
      title: `Registered in ${course.code}`,
      message: `${course.title} has been added to your weekly timetable.`,
    });
  };

  const handleConfirmDrop = () => {
    if (!user || !dropTarget) return;
    const result = dataService.dropStudentCourse(user.id, dropTarget.id);
    if (!result.ok) {
      showToast({
        type: 'error',
        title: 'Unable to drop course',
        message: result.error,
      });
      setDropTarget(null);
      return;
    }

    const droppedCode = dropTarget.code;
    setDropTarget(null);
    loadData();
    showToast({
      type: 'info',
      title: `Dropped ${droppedCode}`,
      message: 'Your seat has been released and your timetable updated.',
    });
  };

  const breadcrumbTitle =
    activeRoute === 'catalog'
      ? 'Course Catalog'
      : activeRoute === 'registered'
      ? 'Registered Courses'
      : 'Weekly Timetable';

  const registeredCourses = registeredItems.map((item) => item.course);

  return (
    <DashboardShell
      navItems={STUDENT_NAV_ITEMS}
      activeRoute={activeRoute}
      onNavigate={(id) => onNavigate(id as StudentRoute)}
      breadcrumbTitle={breadcrumbTitle}
    >
      {isLoading ? (
        <CourseCardSkeletonGrid count={6} />
      ) : activeRoute === 'catalog' ? (
        <CourseCatalogView
          courses={courses}
          registeredCourses={registeredCourses}
          onRegister={handleRegister}
          onRequestDrop={(course) => setDropTarget(course)}
        />
      ) : activeRoute === 'registered' ? (
        <RegisteredCoursesView
          items={registeredItems}
          onRequestDrop={(course) => setDropTarget(course)}
          onBrowseCatalog={() => onNavigate('catalog')}
        />
      ) : (
        <WeeklyTimetableView
          registeredCourses={registeredCourses}
          onBrowseCatalog={() => onNavigate('catalog')}
        />
      )}

      <ConfirmationModal
        isOpen={dropTarget !== null}
        title={dropTarget ? `Drop ${dropTarget.code}?` : 'Drop course?'}
        description={
          dropTarget
            ? `Are you sure you want to drop "${dropTarget.title}"? This will remove the course from your weekly timetable and free your seat.`
            : ''
        }
        confirmLabel="Drop Course"
        cancelLabel="Keep Course"
        variant="danger"
        onConfirm={handleConfirmDrop}
        onCancel={() => setDropTarget(null)}
      />
    </DashboardShell>
  );
}

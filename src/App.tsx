import React, { useCallback, useEffect, useState } from 'react';
import { AuthPage } from './components/auth/AuthPage';
import { AdminDashboard, type AdminRoute } from './components/admin/AdminDashboard';
import { StudentDashboard, type StudentRoute } from './components/student/StudentDashboard';
import { AuthProvider, useAuth } from './context/AuthContext';
import { ThemeProvider } from './context/ThemeContext';
import { ToastProvider, useToast } from './context/ToastContext';

type AppRoute =
  | { section: 'auth'; mode: 'login' | 'signup' }
  | { section: 'student'; sub: StudentRoute }
  | { section: 'admin'; sub: AdminRoute };

function parseHashRoute(): AppRoute {
  const raw = window.location.hash.replace(/^#\/?/, '').toLowerCase();
  if (raw === 'signup') return { section: 'auth', mode: 'signup' };
  if (raw === 'login' || raw === '') return { section: 'auth', mode: 'login' };

  if (raw.startsWith('student/')) {
    const sub = raw.replace('student/', '');
    if (sub === 'registered' || sub === 'timetable' || sub === 'catalog') {
      return { section: 'student', sub };
    }
    return { section: 'student', sub: 'catalog' };
  }
  if (raw === 'student') {
    return { section: 'student', sub: 'catalog' };
  }

  if (raw.startsWith('admin/')) {
    const sub = raw.replace('admin/', '');
    if (sub === 'overview' || sub === 'courses' || sub === 'registrations') {
      return { section: 'admin', sub };
    }
    return { section: 'admin', sub: 'overview' };
  }
  if (raw === 'admin') {
    return { section: 'admin', sub: 'overview' };
  }

  return { section: 'auth', mode: 'login' };
}

function toHash(route: AppRoute): string {
  if (route.section === 'auth') return `#/${route.mode}`;
  if (route.section === 'student') return `#/student/${route.sub}`;
  return `#/admin/${route.sub}`;
}

function AppRouter() {
  const { user, isHydrating, logout } = useAuth();
  const { showToast } = useToast();
  const [route, setRoute] = useState<AppRoute>(() => parseHashRoute());

  const navigateTo = useCallback((next: AppRoute) => {
    const targetHash = toHash(next);
    if (window.location.hash !== targetHash) {
      window.location.hash = targetHash;
    }
    setRoute(next);
  }, []);

  useEffect(() => {
    const onHashChange = () => {
      setRoute(parseHashRoute());
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  // Role-based route protection guard
  useEffect(() => {
    if (isHydrating) return;

    if (!user) {
      if (route.section !== 'auth') {
        showToast({
          type: 'warning',
          title: 'Sign in required',
          message: 'Please log in to access your university portal.',
        });
        navigateTo({ section: 'auth', mode: 'login' });
      }
      return;
    }

    if (user.role === 'student') {
      if (route.section === 'admin') {
        showToast({
          type: 'error',
          title: 'Access restricted',
          message: 'Administrator privileges are required for that route.',
        });
        navigateTo({ section: 'student', sub: 'catalog' });
      } else if (route.section === 'auth') {
        navigateTo({ section: 'student', sub: 'catalog' });
      }
      return;
    }

    if (user.role === 'admin') {
      if (route.section === 'student') {
        showToast({
          type: 'info',
          title: 'Redirected to Admin Portal',
          message: 'Student registration routes are reserved for student accounts.',
        });
        navigateTo({ section: 'admin', sub: 'overview' });
      } else if (route.section === 'auth') {
        navigateTo({ section: 'admin', sub: 'overview' });
      }
    }
  }, [user, isHydrating, route, navigateTo, showToast]);

  if (isHydrating) {
    return (
      <div className="min-h-screen bg-slate-50 dark:bg-slate-950 flex items-center justify-center p-6">
        <div className="w-full max-w-sm space-y-4 animate-pulse">
          <div className="h-8 w-44 mx-auto rounded-lg bg-slate-200 dark:bg-slate-800" />
          <div className="h-4 w-64 mx-auto rounded bg-slate-200 dark:bg-slate-800" />
          <div className="h-48 w-full rounded-2xl bg-slate-200/70 dark:bg-slate-900 border border-slate-200 dark:border-slate-800" />
        </div>
      </div>
    );
  }

  if (!user) {
    const authMode = route.section === 'auth' ? route.mode : 'login';
    return (
      <AuthPage
        initialMode={authMode}
        onModeChange={(mode) => navigateTo({ section: 'auth', mode })}
      />
    );
  }

  if (user.role === 'student') {
    const studentSub: StudentRoute = route.section === 'student' ? route.sub : 'catalog';
    return (
      <StudentDashboard
        activeRoute={studentSub}
        onNavigate={(sub) => navigateTo({ section: 'student', sub })}
      />
    );
  }

  const adminSub: AdminRoute = route.section === 'admin' ? route.sub : 'overview';
  return (
    <AdminDashboard
      activeRoute={adminSub}
      onNavigate={(sub) => navigateTo({ section: 'admin', sub })}
      onDemoResetLogout={() => {
        logout();
        navigateTo({ section: 'auth', mode: 'login' });
      }}
    />
  );
}

export default function App() {
  return (
    <ThemeProvider>
      <ToastProvider>
        <AuthProvider>
          <AppRouter />
        </AuthProvider>
      </ToastProvider>
    </ThemeProvider>
  );
}

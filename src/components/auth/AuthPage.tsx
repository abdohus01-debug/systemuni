import React, { useState } from 'react';
import { Eye, EyeOff, GraduationCap, KeyRound, Moon, Sun, UserCheck } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useTheme } from '../../context/ThemeContext';
import { useToast } from '../../context/ToastContext';

interface AuthPageProps {
  initialMode?: 'login' | 'signup';
  onModeChange?: (mode: 'login' | 'signup') => void;
}

const ACADEMIC_YEARS = ['Freshman', 'Sophomore', 'Junior', 'Senior', 'Graduate'];
const COMMON_MAJORS = [
  'Computer Science',
  'Applied Mathematics',
  'Data Science',
  'Computer Engineering',
  'Economics',
  'Physics',
  'Interaction Design',
  'Biology',
];

export function AuthPage({ initialMode = 'login', onModeChange }: AuthPageProps) {
  const { login, signupStudent } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const { showToast } = useToast();

  const [mode, setMode] = useState<'login' | 'signup'>(initialMode);
  const [showPassword, setShowPassword] = useState(false);

  // Login form state
  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [loginError, setLoginError] = useState<string | null>(null);
  const [loginFieldErrors, setLoginFieldErrors] = useState<Record<string, string>>({});

  // Signup form state
  const [signupName, setSignupName] = useState('');
  const [signupEmail, setSignupEmail] = useState('');
  const [signupPassword, setSignupPassword] = useState('');
  const [signupMajor, setSignupMajor] = useState('Computer Science');
  const [signupYear, setSignupYear] = useState('Sophomore');
  const [signupError, setSignupError] = useState<string | null>(null);
  const [signupFieldErrors, setSignupFieldErrors] = useState<Record<string, string>>({});

  const switchMode = (next: 'login' | 'signup') => {
    setMode(next);
    setLoginError(null);
    setLoginFieldErrors({});
    setSignupError(null);
    setSignupFieldErrors({});
    onModeChange?.(next);
  };

  const handleLoginSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setLoginError(null);
    setLoginFieldErrors({});

    const result = login(loginEmail, loginPassword);
    if (!result.ok) {
      setLoginError(result.error || 'Authentication failed.');
      setLoginFieldErrors(result.fieldErrors || {});
      return;
    }

    if (result.data) {
      showToast({
        type: 'success',
        title: `Welcome back, ${result.data.name}`,
        message:
          result.data.role === 'admin'
            ? 'Signed in to the Administrator Portal.'
            : 'Signed in to the Student Registration Portal.',
      });
    }
  };

  const handleSignupSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSignupError(null);
    setSignupFieldErrors({});

    const result = signupStudent({
      name: signupName,
      email: signupEmail,
      password: signupPassword,
      major: signupMajor,
      academicYear: signupYear,
    });

    if (!result.ok) {
      setSignupError(result.error || 'Unable to create student account.');
      setSignupFieldErrors(result.fieldErrors || {});
      return;
    }

    if (result.data) {
      showToast({
        type: 'success',
        title: 'Account created',
        message: `Assigned Student ID ${result.data.studentNumber}. You can now register for courses.`,
      });
    }
  };

  const fillDemoCredentials = (email: string, password: string, autoSubmit = false) => {
    switchMode('login');
    setLoginEmail(email);
    setLoginPassword(password);
    setLoginError(null);
    setLoginFieldErrors({});

    if (autoSubmit) {
      const result = login(email, password);
      if (result.ok && result.data) {
        showToast({
          type: 'success',
          title: `Signed in as ${result.data.name}`,
          message:
            result.data.role === 'admin'
              ? 'Administrator dashboard unlocked.'
              : 'Student registration dashboard unlocked.',
        });
      }
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 flex flex-col lg:flex-row">
      {/* Left Architectural Showcase Panel */}
      <div className="relative lg:w-[46%] xl:w-[48%] min-h-[260px] lg:min-h-screen overflow-hidden bg-slate-900 flex flex-col justify-between p-8 lg:p-12 text-white">
        <img
          src="/src/assets/images/university_campus_atrium_1796756150349.jpg"
          alt="Alderbrook University academic atrium"
          referrerPolicy="no-referrer"
          className="absolute inset-0 h-full w-full object-cover opacity-80"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-slate-950/90 via-indigo-950/55 to-slate-950/70" />

        <div className="relative z-10 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-linear-to-br from-indigo-500 to-violet-600 shadow-sm">
              <GraduationCap className="h-5 w-5 text-white" />
            </div>
            <span className="font-display text-lg font-bold tracking-tight whitespace-nowrap">
              Alderbrook University
            </span>
          </div>

          <button
            type="button"
            onClick={toggleTheme}
            aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
            className="lg:hidden rounded-lg p-2 bg-white/10 hover:bg-white/20 text-white backdrop-blur-md transition-colors"
          >
            {theme === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
          </button>
        </div>

        <div className="relative z-10 mt-10 lg:mt-0 max-w-lg">
          <p className="text-xs font-medium text-indigo-200 tracking-wide">
            Fall 2026 Academic Term · Office of the Registrar
          </p>
          <h1 className="mt-3 font-display text-3xl lg:text-4xl font-bold tracking-tight text-balance leading-tight">
            Conflict-free academic planning for students and registrars.
          </h1>
          <p className="mt-4 text-sm lg:text-base text-slate-200/90 leading-relaxed">
            Browse real-time course capacities, prevent overlapping lecture schedules automatically, and visualize your weekly timetable before the semester opens.
          </p>

          <div className="mt-8 pt-6 border-t border-white/15 grid grid-cols-3 gap-4 text-left">
            <div>
              <p className="font-mono tabular-nums text-xl font-semibold text-white">10</p>
              <p className="mt-0.5 text-xs text-slate-300">Active Courses</p>
            </div>
            <div>
              <p className="font-mono tabular-nums text-xl font-semibold text-white">0</p>
              <p className="mt-0.5 text-xs text-slate-300">Schedule Clashes</p>
            </div>
            <div>
              <p className="font-mono tabular-nums text-xl font-semibold text-white">24/7</p>
              <p className="mt-0.5 text-xs text-slate-300">Seat Availability</p>
            </div>
          </div>
        </div>
      </div>

      {/* Right Authentication Workspace */}
      <div className="flex-1 flex flex-col justify-between p-6 sm:p-10 lg:p-14 overflow-y-auto">
        <div className="hidden lg:flex justify-end">
          <button
            type="button"
            onClick={toggleTheme}
            aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
            className="inline-flex items-center gap-2 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 px-3.5 py-2 text-xs font-medium text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors whitespace-nowrap shrink-0"
          >
            {theme === 'dark' ? (
              <>
                <Sun className="h-3.5 w-3.5 text-amber-500" />
                <span>Light Mode</span>
              </>
            ) : (
              <>
                <Moon className="h-3.5 w-3.5 text-indigo-600" />
                <span>Dark Mode</span>
              </>
            )}
          </button>
        </div>

        <div className="mx-auto w-full max-w-md my-auto py-4">
          {/* Segmented Login / Sign Up Switcher */}
          <div className="flex p-1 rounded-xl bg-slate-200/70 dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
            <button
              type="button"
              onClick={() => switchMode('login')}
              className={`flex-1 py-2 px-4 text-sm font-medium rounded-lg transition-all whitespace-nowrap ${
                mode === 'login'
                  ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-white shadow-xs'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
              }`}
            >
              Sign In
            </button>
            <button
              type="button"
              onClick={() => switchMode('signup')}
              className={`flex-1 py-2 px-4 text-sm font-medium rounded-lg transition-all whitespace-nowrap ${
                mode === 'signup'
                  ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-white shadow-xs'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
              }`}
            >
              Student Sign Up
            </button>
          </div>

          {mode === 'login' ? (
            <div className="mt-7">
              <h2 className="font-display text-2xl font-bold text-slate-900 dark:text-white tracking-tight">
                Sign in to CourseReg
              </h2>
              <p className="mt-1.5 text-sm text-slate-600 dark:text-slate-400">
                Enter your university email and password to access your Student or Administrator dashboard.
              </p>

              {loginError && (
                <div
                  role="alert"
                  className="mt-5 rounded-xl border border-rose-200 dark:border-rose-900/60 bg-rose-50 dark:bg-rose-950/40 px-4 py-3 text-sm text-rose-700 dark:text-rose-300"
                >
                  {loginError}
                </div>
              )}

              <form onSubmit={handleLoginSubmit} noValidate className="mt-6 space-y-4">
                <div>
                  <label
                    htmlFor="login-email"
                    className="block text-sm font-medium text-slate-700 dark:text-slate-300"
                  >
                    University Email
                  </label>
                  <input
                    id="login-email"
                    type="email"
                    autoComplete="email"
                    value={loginEmail}
                    onChange={(e) => setLoginEmail(e.target.value)}
                    placeholder="name@alderbrook.edu"
                    className={`mt-1.5 w-full rounded-xl border px-3.5 py-2.5 text-sm bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500/40 transition-colors ${
                      loginFieldErrors.email
                        ? 'border-rose-400 dark:border-rose-500'
                        : 'border-slate-200 dark:border-slate-800 focus:border-indigo-500'
                    }`}
                  />
                  {loginFieldErrors.email && (
                    <p className="mt-1 text-xs text-rose-600 dark:text-rose-400">
                      {loginFieldErrors.email}
                    </p>
                  )}
                </div>

                <div>
                  <label
                    htmlFor="login-password"
                    className="block text-sm font-medium text-slate-700 dark:text-slate-300"
                  >
                    Password
                  </label>
                  <div className="relative mt-1.5">
                    <input
                      id="login-password"
                      type={showPassword ? 'text' : 'password'}
                      autoComplete="current-password"
                      value={loginPassword}
                      onChange={(e) => setLoginPassword(e.target.value)}
                      placeholder="Enter your password"
                      className={`w-full rounded-xl border px-3.5 py-2.5 pr-10 text-sm bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500/40 transition-colors ${
                        loginFieldErrors.password
                          ? 'border-rose-400 dark:border-rose-500'
                          : 'border-slate-200 dark:border-slate-800 focus:border-indigo-500'
                      }`}
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((p) => !p)}
                      aria-label={showPassword ? 'Hide password' : 'Show password'}
                      className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1.5 text-slate-400 hover:text-slate-600 dark:hover:text-slate-300"
                    >
                      {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                    </button>
                  </div>
                  {loginFieldErrors.password && (
                    <p className="mt-1 text-xs text-rose-600 dark:text-rose-400">
                      {loginFieldErrors.password}
                    </p>
                  )}
                </div>

                <button
                  type="submit"
                  className="w-full py-2.5 px-4 rounded-xl bg-linear-to-r from-indigo-600 to-violet-600 hover:from-indigo-700 hover:to-violet-700 text-white text-sm font-semibold shadow-sm shadow-indigo-600/20 transition-all cursor-pointer"
                >
                  Sign In
                </button>
              </form>

              {/* Demo Credentials Section */}
              <div className="mt-7 rounded-2xl border border-slate-200/90 dark:border-slate-800 bg-white/80 dark:bg-slate-900/75 backdrop-blur-md p-4">
                <div className="flex items-center gap-2 text-xs font-semibold text-slate-800 dark:text-slate-200">
                  <KeyRound className="h-3.5 w-3.5 text-indigo-600 dark:text-indigo-400" />
                  <span>Demo Credentials (Click to Sign In)</span>
                </div>
                <div className="mt-3 space-y-2">
                  <button
                    type="button"
                    onClick={() => fillDemoCredentials('admin@alderbrook.edu', 'password123', true)}
                    className="w-full flex items-center justify-between gap-3 rounded-xl border border-slate-200/80 dark:border-slate-800 bg-slate-50/80 dark:bg-slate-950/60 hover:border-indigo-300 dark:hover:border-indigo-700 px-3 py-2.5 text-left transition-colors group"
                  >
                    <div className="min-w-0">
                      <p className="text-xs font-semibold text-slate-900 dark:text-slate-100">
                        Administrator · Dr. Evelyn Mercer
                      </p>
                      <p className="mt-0.5 font-mono text-[11px] text-slate-500 dark:text-slate-400 truncate">
                        admin@alderbrook.edu / password123
                      </p>
                    </div>
                    <span className="text-xs font-medium text-indigo-600 dark:text-indigo-400 group-hover:underline whitespace-nowrap shrink-0">
                      Use Admin
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={() => fillDemoCredentials('maya.lin@alderbrook.edu', 'student123', true)}
                    className="w-full flex items-center justify-between gap-3 rounded-xl border border-slate-200/80 dark:border-slate-800 bg-slate-50/80 dark:bg-slate-950/60 hover:border-indigo-300 dark:hover:border-indigo-700 px-3 py-2.5 text-left transition-colors group"
                  >
                    <div className="min-w-0">
                      <p className="text-xs font-semibold text-slate-900 dark:text-slate-100">
                        Student · Maya Lin (Computer Science)
                      </p>
                      <p className="mt-0.5 font-mono text-[11px] text-slate-500 dark:text-slate-400 truncate">
                        maya.lin@alderbrook.edu / student123
                      </p>
                    </div>
                    <span className="text-xs font-medium text-indigo-600 dark:text-indigo-400 group-hover:underline whitespace-nowrap shrink-0">
                      Use Student
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={() => fillDemoCredentials('liam.oconnor@alderbrook.edu', 'student123', true)}
                    className="w-full flex items-center justify-between gap-3 rounded-xl border border-slate-200/80 dark:border-slate-800 bg-slate-50/80 dark:bg-slate-950/60 hover:border-indigo-300 dark:hover:border-indigo-700 px-3 py-2.5 text-left transition-colors group"
                  >
                    <div className="min-w-0">
                      <p className="text-xs font-semibold text-slate-900 dark:text-slate-100">
                        Student · Liam O&apos;Connor (Applied Math)
                      </p>
                      <p className="mt-0.5 font-mono text-[11px] text-slate-500 dark:text-slate-400 truncate">
                        liam.oconnor@alderbrook.edu / student123
                      </p>
                    </div>
                    <span className="text-xs font-medium text-indigo-600 dark:text-indigo-400 group-hover:underline whitespace-nowrap shrink-0">
                      Use Student
                    </span>
                  </button>
                </div>
              </div>
            </div>
          ) : (
            <div className="mt-7">
              <h2 className="font-display text-2xl font-bold text-slate-900 dark:text-white tracking-tight">
                Create Student Account
              </h2>
              <p className="mt-1.5 text-sm text-slate-600 dark:text-slate-400">
                Register for an Alderbrook student profile to browse courses and build your timetable.
              </p>

              {signupError && (
                <div
                  role="alert"
                  className="mt-5 rounded-xl border border-rose-200 dark:border-rose-900/60 bg-rose-50 dark:bg-rose-950/40 px-4 py-3 text-sm text-rose-700 dark:text-rose-300"
                >
                  {signupError}
                </div>
              )}

              <form onSubmit={handleSignupSubmit} noValidate className="mt-6 space-y-4">
                <div>
                  <label
                    htmlFor="signup-name"
                    className="block text-sm font-medium text-slate-700 dark:text-slate-300"
                  >
                    Full Name
                  </label>
                  <input
                    id="signup-name"
                    type="text"
                    value={signupName}
                    onChange={(e) => setSignupName(e.target.value)}
                    placeholder="Jordan Alvarez"
                    className={`mt-1.5 w-full rounded-xl border px-3.5 py-2.5 text-sm bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500/40 ${
                      signupFieldErrors.name
                        ? 'border-rose-400 dark:border-rose-500'
                        : 'border-slate-200 dark:border-slate-800 focus:border-indigo-500'
                    }`}
                  />
                  {signupFieldErrors.name && (
                    <p className="mt-1 text-xs text-rose-600 dark:text-rose-400">
                      {signupFieldErrors.name}
                    </p>
                  )}
                </div>

                <div>
                  <label
                    htmlFor="signup-email"
                    className="block text-sm font-medium text-slate-700 dark:text-slate-300"
                  >
                    University Email
                  </label>
                  <input
                    id="signup-email"
                    type="email"
                    value={signupEmail}
                    onChange={(e) => setSignupEmail(e.target.value)}
                    placeholder="jordan.alvarez@alderbrook.edu"
                    className={`mt-1.5 w-full rounded-xl border px-3.5 py-2.5 text-sm bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500/40 ${
                      signupFieldErrors.email
                        ? 'border-rose-400 dark:border-rose-500'
                        : 'border-slate-200 dark:border-slate-800 focus:border-indigo-500'
                    }`}
                  />
                  {signupFieldErrors.email && (
                    <p className="mt-1 text-xs text-rose-600 dark:text-rose-400">
                      {signupFieldErrors.email}
                    </p>
                  )}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  <div>
                    <label
                      htmlFor="signup-major"
                      className="block text-sm font-medium text-slate-700 dark:text-slate-300"
                    >
                      Academic Major
                    </label>
                    <select
                      id="signup-major"
                      value={signupMajor}
                      onChange={(e) => setSignupMajor(e.target.value)}
                      className="mt-1.5 w-full rounded-xl border border-slate-200 dark:border-slate-800 px-3 py-2.5 text-sm bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-500/40 focus:border-indigo-500"
                    >
                      {COMMON_MAJORS.map((m) => (
                        <option key={m} value={m}>
                          {m}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label
                      htmlFor="signup-year"
                      className="block text-sm font-medium text-slate-700 dark:text-slate-300"
                    >
                      Standing
                    </label>
                    <select
                      id="signup-year"
                      value={signupYear}
                      onChange={(e) => setSignupYear(e.target.value)}
                      className="mt-1.5 w-full rounded-xl border border-slate-200 dark:border-slate-800 px-3 py-2.5 text-sm bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-500/40 focus:border-indigo-500"
                    >
                      {ACADEMIC_YEARS.map((y) => (
                        <option key={y} value={y}>
                          {y}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="signup-password"
                    className="block text-sm font-medium text-slate-700 dark:text-slate-300"
                  >
                    Password
                  </label>
                  <div className="relative mt-1.5">
                    <input
                      id="signup-password"
                      type={showPassword ? 'text' : 'password'}
                      value={signupPassword}
                      onChange={(e) => setSignupPassword(e.target.value)}
                      placeholder="At least 6 characters"
                      className={`w-full rounded-xl border px-3.5 py-2.5 pr-10 text-sm bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500/40 ${
                        signupFieldErrors.password
                          ? 'border-rose-400 dark:border-rose-500'
                          : 'border-slate-200 dark:border-slate-800 focus:border-indigo-500'
                      }`}
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((p) => !p)}
                      aria-label={showPassword ? 'Hide password' : 'Show password'}
                      className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1.5 text-slate-400 hover:text-slate-600 dark:hover:text-slate-300"
                    >
                      {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                    </button>
                  </div>
                  {signupFieldErrors.password && (
                    <p className="mt-1 text-xs text-rose-600 dark:text-rose-400">
                      {signupFieldErrors.password}
                    </p>
                  )}
                </div>

                <button
                  type="submit"
                  className="w-full inline-flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl bg-linear-to-r from-indigo-600 to-violet-600 hover:from-indigo-700 hover:to-violet-700 text-white text-sm font-semibold shadow-sm shadow-indigo-600/20 transition-all cursor-pointer"
                >
                  <UserCheck className="h-4 w-4" />
                  <span>Create Student Account</span>
                </button>
              </form>
            </div>
          )}
        </div>

        <p className="text-center text-xs text-slate-500 dark:text-slate-500">
          Alderbrook University · Academic Registration Office
        </p>
      </div>
    </div>
  );
}

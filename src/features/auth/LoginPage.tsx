import React, {useState} from 'react';
import {AlertCircle, ArrowRight, Eye, EyeOff, KeyRound, Lock, ShieldCheck, User} from 'lucide-react';
import {CollegeLogo} from '../../components/ui/CollegeLogo';
import {useSdms} from '../../context/SdmsContext';
import {UserRole} from '../../types/sdms';

export function LoginPage() {
  const {login, state, theme, toggleTheme} = useSdms();
  const [roleTab, setRoleTab] = useState<UserRole>('student');
  const [username, setUsername] = useState('23UGCS001');
  const [password, setPassword] = useState('Student@123');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleRoleSwitch = (nextRole: UserRole) => {
    setRoleTab(nextRole);
    setError(null);
    if (nextRole === 'admin') {
      setUsername('admin@college.edu');
      setPassword('Admin@123');
    } else {
      setUsername('23UGCS001');
      setPassword('Student@123');
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    const res = login(username, password, roleTab);
    if (!res.ok) {
      setError(res.message);
    }
  };

  const quickLogin = (demoUser: string, demoPass: string, role: UserRole) => {
    setRoleTab(role);
    setUsername(demoUser);
    setPassword(demoPass);
    setError(null);
    const res = login(demoUser, demoPass, role);
    if (!res.ok) setError(res.message);
  };

  return (
    <div className="min-h-screen bg-[#fafafa] text-[#0e1726] dark:bg-[#060818] dark:text-[#e0e6ed] flex flex-col justify-between">
      {/* Clean top bar */}
      <header className="border-b border-[#e0e6ed] bg-white px-6 py-3.5 dark:border-[#1b2e4b] dark:bg-[#0e1726]">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <CollegeLogo size="md" />
            <div>
              <div className="text-base font-bold tracking-tight text-[#0e1726] dark:text-white">
                {state.settings.institutionName}
              </div>
              <div className="text-xs font-medium text-slate-500 dark:text-slate-400">
                Department of Information Technology · SDMS Portal
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={toggleTheme}
            className="rounded-lg border border-[#e0e6ed] bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 dark:border-[#1b2e4b] dark:bg-[#1b2e4b] dark:text-slate-200"
          >
            {theme === 'light' ? 'Dark Mode' : 'Light Mode'}
          </button>
        </div>
      </header>

      <main className="mx-auto flex w-full max-w-6xl flex-1 items-center px-4 py-8 sm:px-6">
        <div className="grid w-full grid-cols-1 gap-8 lg:grid-cols-12 lg:items-stretch">
          {/* Left panel: Demo overview & quick credentials */}
          <div className="flex flex-col justify-between rounded-xl border border-[#e0e6ed] bg-white p-6 sm:p-8 lg:col-span-6 dark:border-[#1b2e4b] dark:bg-[#0e1726]">
            <div className="space-y-5">
              <div className="space-y-2.5">
                <div className="flex items-center gap-3">
                  <CollegeLogo size="lg" />
                  <div>
                    <p className="text-xs font-semibold tracking-wide text-[#4361ee] uppercase">
                      Department of Information Technology
                    </p>
                    <h1 className="text-xl font-bold tracking-tight text-[#0e1726] sm:text-2xl dark:text-white">
                      {state.settings.institutionName}
                    </h1>
                  </div>
                </div>
                <p className="text-sm leading-relaxed text-slate-600 dark:text-slate-400">
                  Student Database Management System (Semi-ERP) developed for the Department of
                  Information Technology. Local demo accounts are ready below so you can test every
                  student form, verification workflow, attendance, fee receipts, and marks statements.
                </p>
              </div>

              <div className="space-y-3 pt-2">
                <div className="flex items-center gap-2 text-xs font-semibold text-slate-700 dark:text-slate-300">
                  <KeyRound className="h-4 w-4 text-[#4361ee]" />
                  Default Demo Credentials (Click to Sign In)
                </div>

                <div className="grid grid-cols-1 gap-3">
                  {/* Admin Card */}
                  <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-[#e0e6ed] bg-[#f8fafc] p-3.5 dark:border-[#1b2e4b] dark:bg-[#060818]">
                    <div className="space-y-0.5">
                      <div className="text-sm font-semibold text-[#0e1726] dark:text-white">
                        Admin Control Panel
                      </div>
                      <div className="font-mono text-xs text-slate-600 dark:text-slate-400">
                        Username: <span className="font-semibold text-[#0e1726] dark:text-slate-200">admin@college.edu</span> · Password:{' '}
                        <span className="font-semibold text-[#0e1726] dark:text-slate-200">Admin@123</span>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => quickLogin('admin@college.edu', 'Admin@123', 'admin')}
                      className="inline-flex items-center gap-1.5 rounded-lg bg-[#4361ee] px-3 py-1.5 text-xs font-medium text-white hover:bg-[#3651d4] whitespace-nowrap"
                    >
                      Enter Admin
                      <ArrowRight className="h-3.5 w-3.5" />
                    </button>
                  </div>

                  {/* UG Student Card */}
                  <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-[#e0e6ed] bg-[#f8fafc] p-3.5 dark:border-[#1b2e4b] dark:bg-[#060818]">
                    <div className="space-y-0.5">
                      <div className="text-sm font-semibold text-[#0e1726] dark:text-white">
                        Student Portal — UG (6 Semesters)
                      </div>
                      <div className="font-mono text-xs text-slate-600 dark:text-slate-400">
                        Register No: <span className="font-semibold text-[#0e1726] dark:text-slate-200">23UGCS001</span> · Password:{' '}
                        <span className="font-semibold text-[#0e1726] dark:text-slate-200">Student@123</span>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => quickLogin('23UGCS001', 'Student@123', 'student')}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-[#4361ee] bg-white px-3 py-1.5 text-xs font-medium text-[#4361ee] hover:bg-[#4361ee]/5 whitespace-nowrap dark:bg-[#0e1726]"
                    >
                      Enter UG Student
                      <ArrowRight className="h-3.5 w-3.5" />
                    </button>
                  </div>

                  {/* PG Student Card */}
                  <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-[#e0e6ed] bg-[#f8fafc] p-3.5 dark:border-[#1b2e4b] dark:bg-[#060818]">
                    <div className="space-y-0.5">
                      <div className="text-sm font-semibold text-[#0e1726] dark:text-white">
                        Student Portal — PG (4 Semesters)
                      </div>
                      <div className="font-mono text-xs text-slate-600 dark:text-slate-400">
                        Register No: <span className="font-semibold text-[#0e1726] dark:text-slate-200">24PGCS001</span> · Password:{' '}
                        <span className="font-semibold text-[#0e1726] dark:text-slate-200">Student@123</span>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => quickLogin('24PGCS001', 'Student@123', 'student')}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-[#4361ee] bg-white px-3 py-1.5 text-xs font-medium text-[#4361ee] hover:bg-[#4361ee]/5 whitespace-nowrap dark:bg-[#0e1726]"
                    >
                      Enter PG Student
                      <ArrowRight className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            </div>

            <div className="mt-6 border-t border-[#e0e6ed] pt-4 text-xs text-slate-500 dark:border-[#1b2e4b] dark:text-slate-400">
              Passwords can be changed anytime after sign-in from the account menu, or reset by Admin.
            </div>
          </div>

          {/* Right panel: Login Form */}
          <div className="flex flex-col justify-center rounded-xl border border-[#e0e6ed] bg-white p-6 sm:p-8 lg:col-span-6 dark:border-[#1b2e4b] dark:bg-[#0e1726]">
            <div className="mx-auto w-full max-w-md space-y-6">
              <div>
                <h2 className="text-xl font-bold text-[#0e1726] dark:text-white">Sign In</h2>
                <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                  Select your portal role and enter your credentials.
                </p>
              </div>

              {/* Exact two first-release roles */}
              <div className="grid grid-cols-2 gap-1 rounded-lg bg-slate-100 p-1 dark:bg-[#060818]">
                <button
                  type="button"
                  onClick={() => handleRoleSwitch('student')}
                  className={`flex items-center justify-center gap-2 rounded-md py-2 text-sm font-semibold transition-colors ${
                    roleTab === 'student'
                      ? 'bg-white text-[#4361ee] shadow-xs dark:bg-[#1b2e4b] dark:text-white'
                      : 'text-slate-600 hover:text-[#0e1726] dark:text-slate-400 dark:hover:text-white'
                  }`}
                >
                  <User className="h-4 w-4" />
                  Student Login
                </button>
                <button
                  type="button"
                  onClick={() => handleRoleSwitch('admin')}
                  className={`flex items-center justify-center gap-2 rounded-md py-2 text-sm font-semibold transition-colors ${
                    roleTab === 'admin'
                      ? 'bg-white text-[#4361ee] shadow-xs dark:bg-[#1b2e4b] dark:text-white'
                      : 'text-slate-600 hover:text-[#0e1726] dark:text-slate-400 dark:hover:text-white'
                  }`}
                >
                  <ShieldCheck className="h-4 w-4" />
                  Admin Login
                </button>
              </div>

              {error && (
                <div className="flex items-start gap-2.5 rounded-lg border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-sm text-rose-700 dark:border-rose-900/60 dark:bg-rose-950/40 dark:text-rose-300">
                  <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                  <span>{error}</span>
                </div>
              )}

              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="space-y-1.5">
                  <label
                    htmlFor="sdms-username"
                    className="block text-sm font-medium text-[#0e1726] dark:text-[#e0e6ed]"
                  >
                    {roleTab === 'student' ? 'Register Number / Username' : 'Admin Username'}
                  </label>
                  <div className="relative">
                    <User className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                    <input
                      id="sdms-username"
                      type="text"
                      value={username}
                      onChange={(e) => setUsername(e.target.value)}
                      placeholder={roleTab === 'student' ? 'e.g. 23UGCS001' : 'admin@college.edu'}
                      className="w-full rounded-lg border border-[#e0e6ed] bg-white py-2.5 pl-9 pr-3 text-sm text-[#0e1726] outline-none focus:border-[#4361ee] focus:ring-2 focus:ring-[#4361ee]/15 dark:border-[#1b2e4b] dark:bg-[#060818] dark:text-white"
                    />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label
                    htmlFor="sdms-password"
                    className="block text-sm font-medium text-[#0e1726] dark:text-[#e0e6ed]"
                  >
                    Password
                  </label>
                  <div className="relative">
                    <Lock className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                    <input
                      id="sdms-password"
                      type={showPassword ? 'text' : 'password'}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="Enter password"
                      className="w-full rounded-lg border border-[#e0e6ed] bg-white py-2.5 pl-9 pr-10 text-sm text-[#0e1726] outline-none focus:border-[#4361ee] focus:ring-2 focus:ring-[#4361ee]/15 dark:border-[#1b2e4b] dark:bg-[#060818] dark:text-white"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((p) => !p)}
                      className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded p-1 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
                      aria-label={showPassword ? 'Hide password' : 'Show password'}
                    >
                      {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                    </button>
                  </div>
                </div>

                <button
                  type="submit"
                  className="flex w-full items-center justify-center gap-2 rounded-lg bg-[#4361ee] px-4 py-2.5 text-sm font-semibold text-white shadow-xs transition-colors hover:bg-[#3651d4]"
                >
                  Sign In to {roleTab === 'admin' ? 'Admin Control Panel' : 'Student Portal'}
                  <ArrowRight className="h-4 w-4" />
                </button>
              </form>

              <p className="text-center text-xs text-slate-500 dark:text-slate-400">
                Note: All student records, departments, and sample documents shown are clearly labelled demo
                placeholders stored locally in your browser.
              </p>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}

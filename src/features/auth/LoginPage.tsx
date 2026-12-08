import React, {useState} from 'react';
import {
  AlertCircle,
  Eye,
  EyeOff,
  GraduationCap,
  HelpCircle,
  Moon,
  ShieldCheck,
  Sun,
  User,
} from 'lucide-react';
import {CollegeLogo} from '../../components/ui/CollegeLogo';
import {useSdms} from '../../context/SdmsContext';
import {UserRole} from '../../types/sdms';

function DashboardHeroIllustration() {
  return (
    <svg
      viewBox="0 0 420 270"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className="mx-auto w-full max-w-[360px] select-none drop-shadow-[0_18px_28px_rgba(19,27,94,0.28)]"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="deskTop" x1="40" y1="168" x2="380" y2="168" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#3546b8" />
          <stop offset="100%" stopColor="#263494" />
        </linearGradient>
        <linearGradient id="shirtGrad" x1="175" y1="128" x2="235" y2="178" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#ffffff" />
          <stop offset="100%" stopColor="#dde4ff" />
        </linearGradient>
        <linearGradient id="pantGrad" x1="160" y1="172" x2="260" y2="225" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#2d47e8" />
          <stop offset="100%" stopColor="#1b2eb0" />
        </linearGradient>
        <linearGradient id="monitorScreen" x1="76" y1="88" x2="162" y2="150" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#4f566e" />
          <stop offset="100%" stopColor="#323748" />
        </linearGradient>
        <linearGradient id="laptopBack" x1="258" y1="115" x2="318" y2="160" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#b9384f" />
          <stop offset="100%" stopColor="#842034" />
        </linearGradient>
      </defs>

      {/* Floor shadow */}
      <ellipse cx="212" cy="252" rx="166" ry="9" fill="#1e2980" fillOpacity="0.28" />

      {/* Small desk plant on bottom left */}
      <rect x="44" y="232" width="18" height="17" rx="4" fill="#b44b4b" />
      <rect x="42" y="230" width="22" height="5" rx="2.5" fill="#d06363" />
      <path d="M53 230 C41 224 42 204 53 196 C64 204 65 224 53 230 Z" fill="#82c96e" />
      <circle cx="47" cy="214" r="5" fill="#9de08a" />

      {/* Chair stem & wheels */}
      <rect x="205" y="196" width="8" height="44" rx="4" fill="#d6def8" />
      <path d="M209 234 L186 248 M209 234 L232 248" stroke="#d6def8" strokeWidth="5" strokeLinecap="round" />
      <circle cx="184" cy="250" r="4" fill="#2c388f" />
      <circle cx="209" cy="250" r="4" fill="#2c388f" />
      <circle cx="234" cy="250" r="4" fill="#2c388f" />

      {/* Raised left arm (user's right side) */}
      <path
        d="M236 144 C252 138 264 120 271 92"
        stroke="#f1f4ff"
        strokeWidth="16"
        strokeLinecap="round"
      />
      {/* Peace hand */}
      <circle cx="272" cy="87" r="7.5" fill="#f7b2a2" />
      <path d="M270 81 L267 66 M275 81 L279 66" stroke="#f7b2a2" strokeWidth="4.2" strokeLinecap="round" />

      {/* Student torso & legs sitting */}
      <rect x="180" y="128" width="58" height="48" rx="24" fill="url(#shirtGrad)" />
      {/* Trousers & kicks */}
      <path
        d="M178 164 C162 168 150 186 144 210 L165 215 C173 196 184 188 209 188 C234 188 245 196 253 215 L274 210 C268 186 256 168 240 164 Z"
        fill="url(#pantGrad)"
      />
      {/* Shoes */}
      <ellipse cx="144" cy="216" rx="14" ry="8" transform="rotate(-24 144 216)" fill="#526fff" />
      <path d="M133 219 Q144 225 154 218" stroke="#ffffff" strokeWidth="3" strokeLinecap="round" />
      <ellipse cx="274" cy="216" rx="14" ry="8" transform="rotate(24 274 216)" fill="#526fff" />
      <path d="M264 218 Q274 225 285 219" stroke="#ffffff" strokeWidth="3" strokeLinecap="round" />

      {/* Chair seat */}
      <rect x="185" y="187" width="48" height="12" rx="6" fill="#c97b87" />

      {/* Head & hat */}
      <rect x="200" y="116" width="18" height="14" rx="7" fill="#f2a291" />
      <ellipse cx="209" cy="100" rx="23" ry="22" fill="#f9c2b2" />
      {/* Rosy cheeks & smile */}
      <circle cx="195" cy="103" r="4.5" fill="#f08982" fillOpacity="0.65" />
      <circle cx="223" cy="103" r="4.5" fill="#f08982" fillOpacity="0.65" />
      <circle cx="201" cy="96" r="2.6" fill="#1e2438" />
      <circle cx="217" cy="96" r="2.6" fill="#1e2438" />
      <path d="M204 106 Q209 111 214 106" stroke="#8c3b36" strokeWidth="2.2" strokeLinecap="round" />
      {/* Hair & wide brim hat */}
      <path d="M185 95 C185 74 233 74 233 95 C224 84 194 84 185 95 Z" fill="#1e2235" />
      <ellipse cx="209" cy="75" rx="34" ry="9.5" fill="#c97d76" />
      <path d="M192 74 C192 58 226 58 226 74 Z" fill="#e09a89" />

      {/* Desk frame */}
      <rect x="78" y="176" width="12" height="72" rx="4" fill="#3241ab" />
      <rect x="330" y="176" width="12" height="72" rx="4" fill="#2a3799" />
      <rect x="66" y="244" width="36" height="7" rx="3.5" fill="#25318a" />
      <rect x="318" y="244" width="36" height="7" rx="3.5" fill="#1f2a78" />
      <rect x="54" y="166" width="312" height="12" rx="6" fill="url(#deskTop)" />

      {/* Desktop Monitor on left */}
      <rect x="74" y="88" width="90" height="62" rx="7" fill="url(#monitorScreen)" />
      <rect x="114" y="128" width="14" height="38" rx="3" fill="#d9e0f5" />
      <rect x="104" y="162" width="34" height="4" rx="2" fill="#e5ebff" />
      {/* Sticky note on monitor */}
      <rect x="148" y="102" width="11" height="11" rx="2" fill="#fef3c7" />
      {/* Exclamation / focus sparks above monitor */}
      <path d="M111 76 L105 64 M119 74 L119 60 M127 76 L133 64" stroke="#ffffff" strokeWidth="2.6" strokeLinecap="round" />

      {/* Laptop on right side of desk */}
      <rect x="256" y="114" width="60" height="42" rx="6" transform="rotate(-6 256 114)" fill="url(#laptopBack)" />
      <circle cx="288" cy="134" r="5" fill="#ffffff" fillOpacity="0.85" />
      <rect x="266" y="156" width="42" height="10" rx="2" fill="#c7d0ec" />

      {/* Keyboard / mouse pad in front of student */}
      <rect x="168" y="161" width="76" height="5" rx="2.5" fill="#1d255e" />
      {/* Hanging sticky note under desk edge */}
      <rect x="304" y="176" width="11" height="14" rx="2" fill="#e2e8f0" />
    </svg>
  );
}

export function LoginPage() {
  const {login, state, theme, toggleTheme} = useSdms();
  const [roleTab, setRoleTab] = useState<UserRole>('student');
  const [username, setUsername] = useState('23UGCS001');
  const [password, setPassword] = useState('Student@123');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [forgotHelpOpen, setForgotHelpOpen] = useState(false);

  const handleRoleSwitch = (nextRole: UserRole) => {
    setRoleTab(nextRole);
    setError(null);
    setForgotHelpOpen(false);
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
    <div className="relative flex min-h-screen items-center justify-center bg-[#eceff5] px-4 py-6 text-[#0e1726] transition-colors sm:px-6 lg:px-10 dark:bg-[#060818] dark:text-[#e0e6ed]">
      {/* Main Elevated Rounded Container matching attached layout */}
      <div className="relative w-full max-w-[1060px] overflow-hidden rounded-[28px] bg-white p-5 shadow-[0_24px_60px_-15px_rgba(15,23,42,0.12)] sm:p-8 lg:p-10 dark:border dark:border-[#1b2e4b] dark:bg-[#0e1726] dark:shadow-none">
        {/* Subtle atmospheric corner glows from the reference design */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full bg-[#b89aff]/28 blur-3xl dark:bg-[#596eff]/15"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-24 -left-24 h-64 w-64 rounded-full bg-[#9ab8ff]/20 blur-3xl dark:bg-[#4361ee]/10"
        />

        {/* Quiet theme toggle in top-right corner */}
        <button
          type="button"
          onClick={toggleTheme}
          aria-label="Toggle color theme"
          className="absolute right-5 top-5 z-10 flex h-9 w-9 items-center justify-center rounded-xl border border-[#e5e8f0] bg-white/80 text-slate-600 backdrop-blur-xs transition-colors hover:bg-slate-100 dark:border-[#1b2e4b] dark:bg-[#060818]/80 dark:text-slate-300 dark:hover:bg-[#1b2e4b]"
        >
          {theme === 'light' ? <Moon className="h-4 w-4" /> : <Sun className="h-4 w-4" />}
        </button>

        <div className="relative z-10 grid grid-cols-1 items-stretch gap-8 lg:grid-cols-12 lg:gap-10">
          {/* Left Blue Hero Card */}
          <div className="flex flex-col justify-between overflow-hidden rounded-[24px] bg-gradient-to-br from-[#5b6eff] via-[#5466fa] to-[#4656e6] p-7 text-white sm:p-9 lg:col-span-6">
            <div className="space-y-4">
              <h1 className="max-w-xs text-3xl font-bold leading-[1.18] tracking-tight text-white sm:text-[34px]">
                Simplify management with our dashboard
              </h1>
              <p className="max-w-[320px] text-sm leading-relaxed text-white/85">
                {state.settings.institutionName} · Department of Information Technology student
                records, attendance, and document verification portal.
              </p>
            </div>

            <div className="mt-6 pt-2">
              <DashboardHeroIllustration />
            </div>
          </div>

          {/* Right Centered Login Column */}
          <div className="flex flex-col justify-center py-2 sm:px-4 lg:col-span-6 lg:px-6">
            <div className="mx-auto w-full max-w-[380px]">
              {/* Centered Brand Lockup */}
              <div className="mb-6 flex flex-col items-center text-center">
                <div className="flex items-center gap-2.5">
                  <CollegeLogo size="md" />
                  <div className="text-left">
                    <div className="text-base font-bold tracking-tight text-[#0e1726] dark:text-white">
                      HICAS · Dept. of IT
                    </div>
                    <div className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
                      {state.settings.institutionName}
                    </div>
                  </div>
                </div>

                <h2 className="mt-5 text-[26px] font-bold tracking-tight text-[#0e1726] dark:text-white">
                  Welcome Back
                </h2>
                <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                  Please Login to your account
                </p>
              </div>

              {/* Role Switcher (Student / Admin) */}
              <div className="mb-5 grid grid-cols-2 gap-1 rounded-xl bg-[#f3f4f6] p-1 dark:bg-[#060818]">
                <button
                  type="button"
                  onClick={() => handleRoleSwitch('student')}
                  className={`flex items-center justify-center gap-1.5 rounded-lg py-2 text-xs font-semibold transition-all whitespace-nowrap ${
                    roleTab === 'student'
                      ? 'bg-white text-[#5466fa] shadow-xs dark:bg-[#1b2e4b] dark:text-white'
                      : 'text-slate-600 hover:text-[#0e1726] dark:text-slate-400 dark:hover:text-white'
                  }`}
                >
                  <User className="h-3.5 w-3.5" />
                  Student Portal
                </button>
                <button
                  type="button"
                  onClick={() => handleRoleSwitch('admin')}
                  className={`flex items-center justify-center gap-1.5 rounded-lg py-2 text-xs font-semibold transition-all whitespace-nowrap ${
                    roleTab === 'admin'
                      ? 'bg-white text-[#5466fa] shadow-xs dark:bg-[#1b2e4b] dark:text-white'
                      : 'text-slate-600 hover:text-[#0e1726] dark:text-slate-400 dark:hover:text-white'
                  }`}
                >
                  <ShieldCheck className="h-3.5 w-3.5" />
                  Admin Panel
                </button>
              </div>

              {error && (
                <div className="mb-4 flex items-start gap-2 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs text-rose-700 dark:border-rose-900/60 dark:bg-rose-950/40 dark:text-rose-300">
                  <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                  <span>{error}</span>
                </div>
              )}

              {/* Login Form matching clean rounded soft-fill inputs */}
              <form onSubmit={handleSubmit} className="space-y-3.5">
                <div>
                  <label htmlFor="sdms-username" className="sr-only">
                    {roleTab === 'student' ? 'Register Number / Username' : 'Admin Username'}
                  </label>
                  <input
                    id="sdms-username"
                    type="text"
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    placeholder={
                      roleTab === 'student'
                        ? 'Register Number (e.g. 23UGCS001)'
                        : 'Admin Username (admin@college.edu)'
                    }
                    className="h-12 w-full rounded-xl bg-[#f3f4f6] px-4 text-sm text-[#0e1726] placeholder:text-slate-400 outline-none transition-shadow focus:bg-white focus:ring-2 focus:ring-[#5466fa]/35 dark:bg-[#060818] dark:text-white dark:placeholder:text-slate-500 dark:focus:bg-[#060818]"
                  />
                </div>

                <div className="relative">
                  <label htmlFor="sdms-password" className="sr-only">
                    Password
                  </label>
                  <input
                    id="sdms-password"
                    type={showPassword ? 'text' : 'password'}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Password"
                    className="h-12 w-full rounded-xl bg-[#f3f4f6] pl-4 pr-11 text-sm text-[#0e1726] placeholder:text-slate-400 outline-none transition-shadow focus:bg-white focus:ring-2 focus:ring-[#5466fa]/35 dark:bg-[#060818] dark:text-white dark:placeholder:text-slate-500 dark:focus:bg-[#060818]"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((p) => !p)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 rounded-md p-1.5 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                  >
                    {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>

                <div className="flex items-center justify-end pt-0.5">
                  <button
                    type="button"
                    onClick={() => setForgotHelpOpen((v) => !v)}
                    className="text-xs font-medium text-slate-500 transition-colors hover:text-[#5466fa] dark:text-slate-400"
                  >
                    Forgot Password?
                  </button>
                </div>

                {forgotHelpOpen && (
                  <div className="flex items-start gap-2 rounded-xl border border-[#e0e6ed] bg-[#f8fafc] px-3.5 py-2.5 text-xs text-slate-600 dark:border-[#1b2e4b] dark:bg-[#060818] dark:text-slate-300">
                    <HelpCircle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#5466fa]" />
                    <div className="space-y-1">
                      <div>
                        Default Demo — Student: <strong className="font-mono">23UGCS001 / Student@123</strong> ·
                        Admin: <strong className="font-mono">admin@college.edu / Admin@123</strong>
                      </div>
                      <div className="text-[11px] text-slate-500">
                        Admins can reset any student password from the Students module.
                      </div>
                    </div>
                  </div>
                )}

                <button
                  type="submit"
                  className="h-12 w-full rounded-xl bg-[#5466fa] text-sm font-semibold text-white shadow-sm transition-colors hover:bg-[#4456e6]"
                >
                  Login
                </button>
              </form>

              {/* Divider matching "or Login with" */}
              <div className="my-5 flex items-center gap-3">
                <div className="h-px flex-1 bg-[#e5e7eb] dark:bg-[#1b2e4b]" />
                <span className="text-xs font-medium text-slate-400 dark:text-slate-500">
                  or Quick Demo Login
                </span>
                <div className="h-px flex-1 bg-[#e5e7eb] dark:bg-[#1b2e4b]" />
              </div>

              {/* Side-by-side white bordered buttons matching bottom two buttons */}
              <div className="grid grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => quickLogin('23UGCS001', 'Student@123', 'student')}
                  className="flex h-11 items-center justify-center gap-2 rounded-xl border border-[#e5e7eb] bg-white px-3 text-xs font-semibold text-[#0e1726] transition-colors hover:border-[#5466fa]/50 hover:bg-[#f8f9ff] whitespace-nowrap dark:border-[#1b2e4b] dark:bg-[#060818] dark:text-white dark:hover:border-[#5466fa]"
                >
                  <GraduationCap className="h-4 w-4 text-[#5466fa]" />
                  UG Student
                </button>
                <button
                  type="button"
                  onClick={() => quickLogin('admin@college.edu', 'Admin@123', 'admin')}
                  className="flex h-11 items-center justify-center gap-2 rounded-xl border border-[#e5e7eb] bg-white px-3 text-xs font-semibold text-[#0e1726] transition-colors hover:border-[#5466fa]/50 hover:bg-[#f8f9ff] whitespace-nowrap dark:border-[#1b2e4b] dark:bg-[#060818] dark:text-white dark:hover:border-[#5466fa]"
                >
                  <ShieldCheck className="h-4 w-4 text-emerald-600" />
                  Admin Demo
                </button>
              </div>

              <div className="mt-3 text-center">
                <button
                  type="button"
                  onClick={() => quickLogin('24PGCS001', 'Student@123', 'student')}
                  className="text-xs font-medium text-slate-500 underline-offset-2 hover:text-[#5466fa] hover:underline dark:text-slate-400"
                >
                  Switch to PG Student Demo (24PGCS001)
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

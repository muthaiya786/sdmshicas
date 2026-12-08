import React, {useMemo, useState} from 'react';
import {
  Activity,
  Award,
  Bell,
  BookOpen,
  Building2,
  CalendarCheck,
  CheckCheck,
  ChevronDown,
  ClipboardCheck,
  CreditCard,
  FileBadge2,
  FileCheck2,
  Home,
  KeyRound,
  LayoutDashboard,
  LogOut,
  Megaphone,
  Menu,
  Moon,
  Search,
  Settings,
  SlidersHorizontal,
  Sun,
  UserCheck,
  Users,
  X,
} from 'lucide-react';
import {CollegeLogo} from '../ui/CollegeLogo';
import {StudentAvatar} from '../ui/StudentAvatar';
import {useSdms} from '../../context/SdmsContext';
import {AdminNavKey, StudentNavKey} from '../../types/sdms';
import {formatDateDisplay} from '../../utils/fileValidation';

export interface NavItem {
  key: string;
  label: string;
  icon: React.ComponentType<{className?: string}>;
  badge?: number;
}

interface AppShellProps {
  activeKey: string;
  onNavigate: (key: string) => void;
  breadcrumbs: string[];
  children: React.ReactNode;
  onQuickSearch?: (query: string) => void;
}

export function AppShell({
  activeKey,
  onNavigate,
  breadcrumbs,
  children,
  onQuickSearch,
}: AppShellProps) {
  const {
    state,
    currentUser,
    currentStudent,
    theme,
    toggleTheme,
    logout,
    changePassword,
    markNotificationRead,
    markAllNotificationsRead,
  } = useSdms();

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [accountMenuOpen, setAccountMenuOpen] = useState(false);
  const [passwordModalOpen, setPasswordModalOpen] = useState(false);
  const [searchInput, setSearchInput] = useState('');

  const [oldPass, setOldPass] = useState('');
  const [newPass, setNewPass] = useState('');
  const [confirmPass, setConfirmPass] = useState('');
  const [passMsg, setPassMsg] = useState<{ok: boolean; text: string} | null>(null);

  const isAdmin = currentUser?.role === 'admin';

  // Pending verification counts for Admin nav badges
  const pendingDocsCount = useMemo(() => {
    const pDocs = state.studentDocuments.filter((d) => d.status === 'Pending').length;
    const pCerts = state.certificates.filter((c) => c.status === 'Pending').length;
    const pSch = state.scholarships.filter((s) => s.status === 'Pending').length;
    const pFee = state.feeReceipts.filter((f) => f.status === 'Pending').length;
    const pMarks = state.markStatements.filter((m) => m.status === 'Pending').length;
    const pOd = state.odSubmissions.filter((o) => o.status === 'Pending').length;
    return pDocs + pCerts + pSch + pFee + pMarks + pOd;
  }, [state]);

  const adminNavItems: NavItem[] = [
    {key: 'dashboard' satisfies AdminNavKey, label: 'Dashboard', icon: LayoutDashboard},
    {key: 'students' satisfies AdminNavKey, label: 'Students', icon: Users},
    {
      key: 'verification' satisfies AdminNavKey,
      label: 'Document Verification',
      icon: FileCheck2,
      badge: pendingDocsCount,
    },
    {key: 'attendance' satisfies AdminNavKey, label: 'Attendance', icon: CalendarCheck},
    {
      key: 'fees' satisfies AdminNavKey,
      label: 'Fee Management',
      icon: CreditCard,
      badge: state.feeReceipts.filter((f) => f.status === 'Pending').length,
    },
    {
      key: 'marks' satisfies AdminNavKey,
      label: 'Marks Statements',
      icon: BookOpen,
      badge: state.markStatements.filter((m) => m.status === 'Pending').length,
    },
    {
      key: 'certificates' satisfies AdminNavKey,
      label: 'Certificates',
      icon: Award,
      badge: state.certificates.filter((c) => c.status === 'Pending').length,
    },
    {
      key: 'scholarships' satisfies AdminNavKey,
      label: 'Scholarships',
      icon: FileBadge2,
      badge: state.scholarships.filter((s) => s.status === 'Pending').length,
    },
    {
      key: 'on_duty' satisfies AdminNavKey,
      label: 'On Duty',
      icon: ClipboardCheck,
      badge: state.odSubmissions.filter((o) => o.status === 'Pending').length,
    },
    {key: 'announcements' satisfies AdminNavKey, label: 'Announcements', icon: Megaphone},
    {key: 'academic_setup' satisfies AdminNavKey, label: 'Academic Setup', icon: Building2},
    {key: 'module_settings' satisfies AdminNavKey, label: 'Module & Field Settings', icon: SlidersHorizontal},
    {key: 'activity_logs' satisfies AdminNavKey, label: 'Activity Logs', icon: Activity},
    {key: 'system_settings' satisfies AdminNavKey, label: 'System Settings', icon: Settings},
  ];

  const iconMap: Record<string, React.ComponentType<{className?: string}>> = {
    profile: UserCheck,
    certificates: Award,
    attendance: CalendarCheck,
    scholarship: FileBadge2,
    fee_payment: CreditCard,
    marks_statement: BookOpen,
    on_duty: ClipboardCheck,
  };

  const studentNavItems: NavItem[] = useMemo(() => {
    const enabledModules = [...state.moduleConfigurations]
      .filter((m) => m.isEnabled)
      .sort((a, b) => a.order - b.order);

    const items: NavItem[] = [{key: 'home' satisfies StudentNavKey, label: 'Dashboard Home', icon: Home}];
    for (const m of enabledModules) {
      items.push({
        key: m.key,
        label: m.name,
        icon: iconMap[m.key] || FileCheck2,
      });
    }
    return items;
  }, [state.moduleConfigurations]);

  const navItems = isAdmin ? adminNavItems : studentNavItems;

  const myNotifications = useMemo(() => {
    if (!currentUser) return [];
    if (isAdmin) {
      return state.notifications.slice(0, 12);
    }
    return state.notifications.filter((n) => n.recipientUid === currentUser.uid);
  }, [currentUser, isAdmin, state.notifications]);

  const unreadCount = myNotifications.filter((n) => !n.isRead).length;

  const handleNavClick = (key: string) => {
    onNavigate(key);
    setMobileMenuOpen(false);
  };

  const handleGlobalSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (onQuickSearch && searchInput.trim()) {
      onQuickSearch(searchInput.trim());
    }
  };

  const handlePasswordChangeSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setPassMsg(null);
    if (newPass !== confirmPass) {
      setPassMsg({ok: false, text: 'New password and confirmation do not match.'});
      return;
    }
    const res = changePassword(oldPass, newPass);
    setPassMsg({ok: res.ok, text: res.message});
    if (res.ok) {
      setOldPass('');
      setNewPass('');
      setConfirmPass('');
    }
  };

  return (
    <div className="flex min-h-screen bg-[#fafafa] text-[#0e1726] dark:bg-[#060818] dark:text-[#e0e6ed]">
      {/* Mobile Sidebar Backdrop */}
      {mobileMenuOpen && (
        <div
          className="fixed inset-0 z-40 bg-slate-950/50 lg:hidden"
          onClick={() => setMobileMenuOpen(false)}
        />
      )}

      {/* Left Sidebar (Vristo Analytics-inspired) */}
      <aside
        className={`fixed inset-y-0 left-0 z-50 flex w-[260px] flex-col border-r border-[#e0e6ed] bg-white transition-transform duration-200 lg:static lg:translate-x-0 dark:border-[#1b2e4b] dark:bg-[#0e1726] ${
          mobileMenuOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="flex h-16 items-center justify-between border-b border-[#e0e6ed] px-4 dark:border-[#1b2e4b]">
          <div className="flex items-center gap-2.5 min-w-0">
            <CollegeLogo size="sm" />
            <div className="min-w-0">
              <div className="truncate text-xs font-bold tracking-tight text-[#0e1726] dark:text-white">
                {state.settings.institutionName}
              </div>
              <div className="truncate text-[11px] font-medium text-slate-500 dark:text-slate-400">
                Dept. of IT · {isAdmin ? 'Admin' : 'Student Portal'}
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setMobileMenuOpen(false)}
            className="rounded-md p-1 text-slate-500 hover:bg-slate-100 lg:hidden dark:hover:bg-[#1b2e4b]"
            aria-label="Close navigation"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-1">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = activeKey === item.key;
            return (
              <button
                key={item.key}
                type="button"
                onClick={() => handleNavClick(item.key)}
                className={`flex w-full items-center justify-between gap-2 rounded-lg px-3 py-2.5 text-left text-[13.5px] font-medium transition-colors ${
                  active
                    ? 'bg-[#4361ee]/10 text-[#4361ee] font-semibold dark:bg-[#4361ee]/20 dark:text-[#7c94ff]'
                    : 'text-[#0e1726]/80 hover:bg-slate-100 hover:text-[#0e1726] dark:text-[#888ea8] dark:hover:bg-[#1b2e4b]/60 dark:hover:text-white'
                }`}
              >
                <span className="flex items-center gap-2.5 min-w-0">
                  <Icon className={`h-4 w-4 shrink-0 ${active ? 'text-[#4361ee] dark:text-[#7c94ff]' : ''}`} />
                  <span className="truncate">{item.label}</span>
                </span>
                {typeof item.badge === 'number' && item.badge > 0 && (
                  <span className="tabular-nums rounded-md bg-amber-100 px-1.5 py-0.5 text-[11px] font-semibold text-amber-800 dark:bg-amber-900/50 dark:text-amber-300">
                    {item.badge}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        <div className="border-t border-[#e0e6ed] p-3.5 text-xs text-slate-500 dark:border-[#1b2e4b] dark:text-slate-400">
          <div className="truncate font-semibold text-[#0e1726] dark:text-slate-200">
            Dept. of Information Technology
          </div>
          <div className="mt-0.5 truncate text-[11px]">
            {isAdmin
              ? 'Role: Admin'
              : `Reg No: ${currentStudent?.registerNumber || currentUser?.username}`}
          </div>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex min-w-0 flex-1 flex-col">
        {/* Sticky Top Header */}
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-4 border-b border-[#e0e6ed] bg-white px-4 sm:px-6 dark:border-[#1b2e4b] dark:bg-[#0e1726]">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              className="rounded-lg border border-[#e0e6ed] p-2 text-slate-600 hover:bg-slate-50 lg:hidden dark:border-[#1b2e4b] dark:text-slate-300"
              aria-label="Open menu"
            >
              <Menu className="h-4 w-4" />
            </button>

            <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 text-sm min-w-0">
              {breadcrumbs.map((crumb, index) => (
                <React.Fragment key={`${crumb}_${index}`}>
                  {index > 0 && <span className="text-slate-400">/</span>}
                  <span
                    className={`truncate ${
                      index === breadcrumbs.length - 1
                        ? 'font-semibold text-[#0e1726] dark:text-white'
                        : 'text-slate-500 dark:text-slate-400'
                    }`}
                  >
                    {crumb}
                  </span>
                </React.Fragment>
              ))}
            </nav>
          </div>

          <div className="flex items-center gap-2.5 shrink-0">
            {isAdmin && onQuickSearch && (
              <form onSubmit={handleGlobalSearchSubmit} className="hidden md:block relative">
                <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
                <input
                  type="search"
                  value={searchInput}
                  onChange={(e) => setSearchInput(e.target.value)}
                  placeholder="Search Reg No, UMIS, Name..."
                  className="w-56 rounded-lg border border-[#e0e6ed] bg-[#f8fafc] py-1.5 pl-8 pr-3 text-xs text-[#0e1726] outline-none focus:border-[#4361ee] dark:border-[#1b2e4b] dark:bg-[#060818] dark:text-white"
                />
              </form>
            )}

            <button
              type="button"
              onClick={toggleTheme}
              className="rounded-lg border border-[#e0e6ed] p-2 text-slate-600 hover:bg-slate-50 dark:border-[#1b2e4b] dark:text-slate-300 dark:hover:bg-[#1b2e4b]"
              aria-label="Toggle color theme"
            >
              {theme === 'light' ? <Moon className="h-4 w-4" /> : <Sun className="h-4 w-4" />}
            </button>

            {/* Notifications */}
            <div className="relative">
              <button
                type="button"
                onClick={() => {
                  setNotifOpen((o) => !o);
                  setAccountMenuOpen(false);
                }}
                className="relative rounded-lg border border-[#e0e6ed] p-2 text-slate-600 hover:bg-slate-50 dark:border-[#1b2e4b] dark:text-slate-300 dark:hover:bg-[#1b2e4b]"
                aria-label="Notifications"
              >
                <Bell className="h-4 w-4" />
                {unreadCount > 0 && (
                  <span className="absolute -right-1 -top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-rose-500 px-1 text-[10px] font-bold text-white tabular-nums">
                    {unreadCount}
                  </span>
                )}
              </button>

              {notifOpen && (
                <div className="absolute right-0 mt-2 w-80 sm:w-96 rounded-xl border border-[#e0e6ed] bg-white shadow-lg dark:border-[#1b2e4b] dark:bg-[#0e1726]">
                  <div className="flex items-center justify-between border-b border-[#e0e6ed] px-4 py-3 dark:border-[#1b2e4b]">
                    <span className="text-sm font-semibold">Notifications</span>
                    {!isAdmin && unreadCount > 0 && (
                      <button
                        type="button"
                        onClick={markAllNotificationsRead}
                        className="inline-flex items-center gap-1 text-xs font-medium text-[#4361ee] hover:underline"
                      >
                        <CheckCheck className="h-3.5 w-3.5" />
                        Mark all read
                      </button>
                    )}
                  </div>
                  <div className="max-h-80 overflow-y-auto divide-y divide-[#e0e6ed] dark:divide-[#1b2e4b]">
                    {myNotifications.length === 0 ? (
                      <div className="p-6 text-center text-xs text-slate-500">No notifications yet.</div>
                    ) : (
                      myNotifications.map((n) => (
                        <button
                          key={n.id}
                          type="button"
                          onClick={() => markNotificationRead(n.id)}
                          className={`block w-full px-4 py-3 text-left transition-colors hover:bg-slate-50 dark:hover:bg-[#1b2e4b]/40 ${
                            !n.isRead ? 'bg-[#4361ee]/5 dark:bg-[#4361ee]/10' : ''
                          }`}
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-xs font-semibold text-[#0e1726] dark:text-white">
                              {n.title}
                            </span>
                            <span className="text-[11px] text-slate-400">
                              {formatDateDisplay(n.createdAt)}
                            </span>
                          </div>
                          <p className="mt-1 text-xs text-slate-600 dark:text-slate-300">{n.message}</p>
                        </button>
                      ))
                    )}
                  </div>
                </div>
              )}
            </div>

            {/* Account Menu */}
            <div className="relative">
              <button
                type="button"
                onClick={() => {
                  setAccountMenuOpen((o) => !o);
                  setNotifOpen(false);
                }}
                className="flex items-center gap-2 rounded-lg border border-[#e0e6ed] px-2.5 py-1.5 text-left hover:bg-slate-50 dark:border-[#1b2e4b] dark:hover:bg-[#1b2e4b]"
              >
                {!isAdmin && currentStudent ? (
                  <StudentAvatar student={currentStudent} size="sm" />
                ) : (
                  <div className="flex h-7 w-7 items-center justify-center rounded-md bg-[#4361ee]/15 text-xs font-bold text-[#4361ee]">
                    {currentUser?.displayName?.slice(0, 2).toUpperCase() || 'US'}
                  </div>
                )}
                <div className="hidden sm:block max-w-[140px]">
                  <div className="truncate text-xs font-semibold text-[#0e1726] dark:text-white">
                    {currentUser?.displayName}
                  </div>
                  <div className="truncate text-[11px] text-slate-500 dark:text-slate-400">
                    {isAdmin ? 'Admin' : currentStudent?.registerNumber}
                  </div>
                </div>
                <ChevronDown className="h-3.5 w-3.5 text-slate-400" />
              </button>

              {accountMenuOpen && (
                <div className="absolute right-0 mt-2 w-56 rounded-xl border border-[#e0e6ed] bg-white p-1.5 shadow-lg dark:border-[#1b2e4b] dark:bg-[#0e1726]">
                  <div className="border-b border-[#e0e6ed] px-3 py-2 text-xs dark:border-[#1b2e4b]">
                    <div className="font-semibold text-[#0e1726] dark:text-white">
                      {currentUser?.displayName}
                    </div>
                    <div className="font-mono text-[11px] text-slate-500">{currentUser?.username}</div>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setAccountMenuOpen(false);
                      setPasswordModalOpen(true);
                    }}
                    className="mt-1 flex w-full items-center gap-2 rounded-lg px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-[#1b2e4b]"
                  >
                    <KeyRound className="h-3.5 w-3.5" />
                    Change Password
                  </button>
                  <button
                    type="button"
                    onClick={logout}
                    className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-xs font-medium text-rose-600 hover:bg-rose-50 dark:text-rose-400 dark:hover:bg-rose-950/40"
                  >
                    <LogOut className="h-3.5 w-3.5" />
                    Sign Out
                  </button>
                </div>
              )}
            </div>
          </div>
        </header>

        {/* Main Viewport */}
        <main className="flex-1 p-4 sm:p-6">
          <div className="mx-auto max-w-[1320px] space-y-6">{children}</div>
        </main>
      </div>

      {/* Change Password Modal */}
      {passwordModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4">
          <div className="w-full max-w-md rounded-xl border border-[#e0e6ed] bg-white p-6 shadow-xl dark:border-[#1b2e4b] dark:bg-[#0e1726]">
            <div className="flex items-center justify-between border-b border-[#e0e6ed] pb-3 dark:border-[#1b2e4b]">
              <h3 className="text-base font-semibold">Change Account Password</h3>
              <button
                type="button"
                onClick={() => {
                  setPasswordModalOpen(false);
                  setPassMsg(null);
                }}
                className="rounded p-1 text-slate-500 hover:bg-slate-100 dark:hover:bg-[#1b2e4b]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <form onSubmit={handlePasswordChangeSubmit} className="mt-4 space-y-3.5">
              {passMsg && (
                <div
                  className={`rounded-lg border px-3 py-2 text-xs ${
                    passMsg.ok
                      ? 'border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-300'
                      : 'border-rose-200 bg-rose-50 text-rose-700 dark:border-rose-800 dark:bg-rose-950/40 dark:text-rose-300'
                  }`}
                >
                  {passMsg.text}
                </div>
              )}
              <div className="space-y-1">
                <label className="text-xs font-medium">Current Password</label>
                <input
                  type="password"
                  required
                  value={oldPass}
                  onChange={(e) => setOldPass(e.target.value)}
                  className="w-full rounded-lg border border-[#e0e6ed] bg-white px-3 py-2 text-sm dark:border-[#1b2e4b] dark:bg-[#060818]"
                />
              </div>
              <div className="space-y-1">
                <label className="text-xs font-medium">New Password</label>
                <input
                  type="password"
                  required
                  minLength={6}
                  value={newPass}
                  onChange={(e) => setNewPass(e.target.value)}
                  className="w-full rounded-lg border border-[#e0e6ed] bg-white px-3 py-2 text-sm dark:border-[#1b2e4b] dark:bg-[#060818]"
                />
              </div>
              <div className="space-y-1">
                <label className="text-xs font-medium">Confirm New Password</label>
                <input
                  type="password"
                  required
                  minLength={6}
                  value={confirmPass}
                  onChange={(e) => setConfirmPass(e.target.value)}
                  className="w-full rounded-lg border border-[#e0e6ed] bg-white px-3 py-2 text-sm dark:border-[#1b2e4b] dark:bg-[#060818]"
                />
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setPasswordModalOpen(false)}
                  className="rounded-lg border border-[#e0e6ed] px-4 py-2 text-xs font-medium hover:bg-slate-50 dark:border-[#1b2e4b] dark:hover:bg-[#1b2e4b]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="rounded-lg bg-[#4361ee] px-4 py-2 text-xs font-semibold text-white hover:bg-[#3651d4]"
                >
                  Update Password
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

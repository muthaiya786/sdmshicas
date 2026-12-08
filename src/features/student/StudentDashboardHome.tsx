import {useMemo} from 'react';
import {
  ArrowRight,
  Award,
  BellRing,
  BookOpen,
  CalendarCheck,
  Camera,
  ClipboardCheck,
  CreditCard,
  FileBadge2,
  Megaphone,
  UserCheck,
} from 'lucide-react';
import {AttendanceStatusBadge, SubmissionStatusBadge} from '../../components/ui/StatusBadge';
import {StudentAvatar} from '../../components/ui/StudentAvatar';
import {useSdms} from '../../context/SdmsContext';
import {SubmissionStatus} from '../../types/sdms';
import {calculateProfileCompletion, formatDateDisplay} from '../../utils/fileValidation';

interface StudentDashboardHomeProps {
  onNavigate: (key: string) => void;
}

export function StudentDashboardHome({onNavigate}: StudentDashboardHomeProps) {
  const {state, currentStudent, currentUser} = useSdms();

  if (!currentStudent || !currentUser) return null;

  const dept = state.departments.find((d) => d.id === currentStudent.departmentId);
  const prog = state.programmes.find((p) => p.id === currentStudent.programmeId);
  const cls = state.classes.find((c) => c.id === currentStudent.classId);

  const myDocs = state.studentDocuments.filter((d) => d.studentId === currentStudent.id);
  const myCerts = state.certificates.filter((c) => c.studentId === currentStudent.id);
  const mySch = state.scholarships.filter((s) => s.studentId === currentStudent.id);
  const myFees = state.feeReceipts.filter((f) => f.studentId === currentStudent.id);
  const myMarks = state.markStatements.filter((m) => m.studentId === currentStudent.id);
  const myOd = state.odSubmissions.filter((o) => o.studentId === currentStudent.id);

  const completion = useMemo(
    () => calculateProfileCompletion(currentStudent, myDocs, state.profileFieldConfigurations),
    [currentStudent, myDocs, state.profileFieldConfigurations]
  );

  // Latest 3 days of attendance
  const latestAttendance = useMemo(() => {
    return [...state.attendanceRecords]
      .filter((a) => a.studentId === currentStudent.id)
      .sort((a, b) => b.date.localeCompare(a.date))
      .slice(0, 3);
  }, [state.attendanceRecords, currentStudent.id]);

  // Pending & Rejected counts
  const allStatuses = [
    ...myDocs.map((d) => ({label: d.label, status: d.status, updated: d.reviewedAt || d.submittedAt || '', remarks: d.remarks, moduleKey: 'profile'})),
    ...myCerts.map((c) => ({label: `Certificate: ${c.eventName}`, status: c.status, updated: c.reviewedAt || c.submittedAt, remarks: c.remarks, moduleKey: 'certificates'})),
    ...mySch.map((s) => ({label: `Scholarship: ${s.scholarshipName}`, status: s.status, updated: s.reviewedAt || s.submittedAt, remarks: s.remarks, moduleKey: 'scholarship'})),
    ...myFees.map((f) => ({label: `${f.feeCategory}${f.semesterNumber ? ` (Sem ${f.semesterNumber})` : ''}`, status: f.status, updated: f.reviewedAt || f.submittedAt || '', remarks: f.remarks, moduleKey: 'fee_payment'})),
    ...myMarks.map((m) => ({label: `${m.documentKind}${m.semesterNumber ? ` (Sem ${m.semesterNumber})` : ''}`, status: m.status, updated: m.reviewedAt || m.submittedAt || '', remarks: m.remarks, moduleKey: 'marks_statement'})),
    ...myOd.map((o) => ({label: `OD: ${o.eventName}`, status: o.status, updated: o.reviewedAt || o.submittedAt, remarks: o.remarks, moduleKey: 'on_duty'})),
  ];

  const pendingCount = allStatuses.filter((x) => x.status === 'Pending').length;
  const rejectedCount = allStatuses.filter((x) => x.status === 'Rejected').length;
  const recentStatuses = [...allStatuses]
    .filter((x) => x.status !== 'Not Submitted')
    .sort((a, b) => b.updated.localeCompare(a.updated))
    .slice(0, 5);

  const activeAnnouncements = useMemo(() => {
    return state.announcements.filter((a) => {
      if (!a.isActive) return false;
      if (a.audienceType === 'all') return true;
      if (a.audienceType === 'department') return a.audienceId === currentStudent.departmentId;
      if (a.audienceType === 'programme') return a.audienceId === currentStudent.programmeId;
      if (a.audienceType === 'class') return a.audienceId === currentStudent.classId;
      return false;
    });
  }, [state.announcements, currentStudent]);

  const myNotifs = state.notifications
    .filter((n) => n.recipientUid === currentUser.uid)
    .slice(0, 4);

  const orderedModules = [...state.moduleConfigurations]
    .filter((m) => m.isEnabled)
    .sort((a, b) => a.order - b.order);

  const moduleMeta: Record<
    string,
    {icon: React.ComponentType<{className?: string}>; metric: string; accent: string}
  > = {
    profile: {
      icon: UserCheck,
      metric: `${completion.percentage}% Complete`,
      accent: 'text-[#4361ee] bg-[#4361ee]/10',
    },
    certificates: {
      icon: Award,
      metric: `${myCerts.length} Submitted`,
      accent: 'text-emerald-600 bg-emerald-500/10',
    },
    attendance: {
      icon: CalendarCheck,
      metric: `${latestAttendance.length} Recent Days`,
      accent: 'text-sky-600 bg-sky-500/10',
    },
    scholarship: {
      icon: FileBadge2,
      metric: `${mySch.length} Record(s)`,
      accent: 'text-amber-600 bg-amber-500/10',
    },
    fee_payment: {
      icon: CreditCard,
      metric: `${prog?.semesterCount || 6} Semesters (${currentStudent.programmeType})`,
      accent: 'text-violet-600 bg-violet-500/10',
    },
    marks_statement: {
      icon: BookOpen,
      metric: `${myMarks.length} Uploaded`,
      accent: 'text-indigo-600 bg-indigo-500/10',
    },
    on_duty: {
      icon: ClipboardCheck,
      metric: `${myOd.length} Entry(s)`,
      accent: 'text-teal-600 bg-teal-500/10',
    },
  };

  return (
    <div className="space-y-6">
      {/* Welcome Panel */}
      <section className="rounded-xl border border-[#e0e6ed] bg-white p-5 sm:p-6 dark:border-[#1b2e4b] dark:bg-[#0e1726]">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-4 min-w-0">
            <StudentAvatar student={currentStudent} size="xl" />
            <div className="space-y-1 min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <p className="text-xs font-semibold uppercase tracking-wide text-[#4361ee]">
                  Student Dashboard
                </p>
                <button
                  type="button"
                  onClick={() => onNavigate('profile')}
                  className="inline-flex items-center gap-1 rounded-md border border-[#e0e6ed] bg-[#f8fafc] px-2 py-0.5 text-[11px] font-medium text-[#0e1726] hover:border-[#4361ee] hover:text-[#4361ee] dark:border-[#1b2e4b] dark:bg-[#060818] dark:text-[#e0e6ed]"
                >
                  <Camera className="h-3 w-3" />
                  Update Photo
                </button>
              </div>
              <h1 className="text-xl font-bold text-[#0e1726] sm:text-2xl dark:text-white">
                Welcome, {currentStudent.name}
              </h1>
              <p className="text-sm text-slate-600 dark:text-slate-400">
                Register Number:{' '}
                <span className="font-mono font-semibold text-[#0e1726] dark:text-white">
                  {currentStudent.registerNumber}
                </span>{' '}
                · {dept?.name} · {prog?.courseName} ({currentStudent.programmeType} ·{' '}
                {prog?.semesterCount} Semesters) · {cls?.className} {cls?.section}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-3 sm:gap-4">
            <div className="rounded-lg border border-[#e0e6ed] bg-[#f8fafc] px-4 py-2.5 text-center dark:border-[#1b2e4b] dark:bg-[#060818]">
              <div className="text-lg font-bold tabular-nums text-[#4361ee]">
                {completion.percentage}%
              </div>
              <div className="text-[11px] font-medium text-slate-500">Profile</div>
            </div>
            <div className="rounded-lg border border-[#e0e6ed] bg-[#f8fafc] px-4 py-2.5 text-center dark:border-[#1b2e4b] dark:bg-[#060818]">
              <div className="text-lg font-bold tabular-nums text-amber-600">{pendingCount}</div>
              <div className="text-[11px] font-medium text-slate-500">Pending Docs</div>
            </div>
            <div className="rounded-lg border border-[#e0e6ed] bg-[#f8fafc] px-4 py-2.5 text-center dark:border-[#1b2e4b] dark:bg-[#060818]">
              <div className="text-lg font-bold tabular-nums text-rose-600">{rejectedCount}</div>
              <div className="text-[11px] font-medium text-slate-500">Rejected</div>
            </div>
          </div>
        </div>
      </section>

      {/* Exact Seven Baseline Student Modules in Exact Order */}
      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-base font-bold text-[#0e1726] dark:text-white">
            Student Modules
          </h2>
          <span className="text-xs text-slate-500 dark:text-slate-400">
            Select a module to view details or submit documents
          </span>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {orderedModules.map((mod, idx) => {
            const meta = moduleMeta[mod.key] || {
              icon: FileBadge2,
              metric: 'Optional Module',
              accent: 'text-[#4361ee] bg-[#4361ee]/10',
            };
            const Icon = meta.icon;
            return (
              <button
                key={mod.id}
                type="button"
                onClick={() => onNavigate(mod.key)}
                className="group flex flex-col justify-between rounded-xl border border-[#e0e6ed] bg-white p-5 text-left transition-all hover:border-[#4361ee] hover:shadow-sm dark:border-[#1b2e4b] dark:bg-[#0e1726] dark:hover:border-[#4361ee]"
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <div className={`flex h-10 w-10 items-center justify-center rounded-lg ${meta.accent}`}>
                      <Icon className="h-5 w-5" />
                    </div>
                    <span className="font-mono text-xs font-semibold text-slate-400 tabular-nums">
                      0{idx + 1}
                    </span>
                  </div>
                  <div>
                    <h3 className="text-sm font-bold text-[#0e1726] group-hover:text-[#4361ee] dark:text-white">
                      {mod.name}
                    </h3>
                    <p className="mt-1 text-xs leading-relaxed text-slate-500 dark:text-slate-400">
                      {mod.description}
                    </p>
                  </div>
                </div>
                <div className="mt-4 flex items-center justify-between border-t border-[#e0e6ed] pt-3 text-xs font-semibold text-[#4361ee] dark:border-[#1b2e4b]">
                  <span>{meta.metric}</span>
                  <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* Notification Area + Recently Updated Submission Statuses */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* Notifications & Announcements */}
        <section className="rounded-xl border border-[#e0e6ed] bg-white dark:border-[#1b2e4b] dark:bg-[#0e1726]">
          <div className="flex items-center justify-between border-b border-[#e0e6ed] px-5 py-3.5 dark:border-[#1b2e4b]">
            <div className="flex items-center gap-2">
              <BellRing className="h-4 w-4 text-[#4361ee]" />
              <h2 className="text-sm font-bold text-[#0e1726] dark:text-white">
                Notifications & Announcements
              </h2>
            </div>
            <span className="text-xs text-slate-500 tabular-nums">
              {myNotifs.length + activeAnnouncements.length} item(s)
            </span>
          </div>
          <div className="divide-y divide-[#e0e6ed] dark:divide-[#1b2e4b]">
            {activeAnnouncements.map((a) => (
              <div key={a.id} className="p-4 space-y-1 bg-[#4361ee]/[0.03]">
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#4361ee]">
                    <Megaphone className="h-3.5 w-3.5" />
                    {a.title}
                  </span>
                  <span className="text-[11px] text-slate-400">{a.publishDate}</span>
                </div>
                <p className="text-xs text-slate-600 dark:text-slate-300">{a.message}</p>
              </div>
            ))}
            {myNotifs.map((n) => (
              <div key={n.id} className="p-4 space-y-1">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-semibold text-[#0e1726] dark:text-white">
                    {n.title}
                  </span>
                  <span className="text-[11px] text-slate-400">
                    {formatDateDisplay(n.createdAt)}
                  </span>
                </div>
                <p className="text-xs text-slate-600 dark:text-slate-300">{n.message}</p>
              </div>
            ))}
            {activeAnnouncements.length === 0 && myNotifs.length === 0 && (
              <div className="p-6 text-center text-xs text-slate-500">
                No pending alerts or announcements right now.
              </div>
            )}
          </div>
        </section>

        {/* Recently Updated Submission Statuses */}
        <section className="rounded-xl border border-[#e0e6ed] bg-white dark:border-[#1b2e4b] dark:bg-[#0e1726]">
          <div className="flex items-center justify-between border-b border-[#e0e6ed] px-5 py-3.5 dark:border-[#1b2e4b]">
            <h2 className="text-sm font-bold text-[#0e1726] dark:text-white">
              Recently Updated Submission Statuses
            </h2>
            <span className="text-xs text-slate-500">Latest 5</span>
          </div>
          <div className="divide-y divide-[#e0e6ed] dark:divide-[#1b2e4b]">
            {recentStatuses.length === 0 ? (
              <div className="p-6 text-center text-xs text-slate-500">
                No document submissions yet.
              </div>
            ) : (
              recentStatuses.map((item, idx) => (
                <button
                  key={`${item.label}_${idx}`}
                  type="button"
                  onClick={() => onNavigate(item.moduleKey)}
                  className="flex w-full items-center justify-between gap-3 px-5 py-3 text-left hover:bg-slate-50 dark:hover:bg-[#1b2e4b]/40"
                >
                  <div className="min-w-0">
                    <div className="truncate text-xs font-semibold text-[#0e1726] dark:text-white">
                      {item.label}
                    </div>
                    {item.remarks ? (
                      <div className="truncate text-[11px] text-slate-500 dark:text-slate-400">
                        Remarks: {item.remarks}
                      </div>
                    ) : (
                      <div className="text-[11px] text-slate-400">
                        Updated {formatDateDisplay(item.updated)}
                      </div>
                    )}
                  </div>
                  <SubmissionStatusBadge status={item.status as SubmissionStatus} />
                </button>
              ))
            )}
          </div>
        </section>
      </div>

      {/* Latest Three Days of Attendance Preview */}
      <section className="rounded-xl border border-[#e0e6ed] bg-white dark:border-[#1b2e4b] dark:bg-[#0e1726]">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#e0e6ed] px-5 py-3.5 dark:border-[#1b2e4b]">
          <div>
            <h2 className="text-sm font-bold text-[#0e1726] dark:text-white">
              Latest 3 Days Attendance Preview (Read-Only)
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              View complete hourly attendance history inside the Attendance module.
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('attendance')}
            className="text-xs font-semibold text-[#4361ee] hover:underline"
          >
            Open Full Attendance
          </button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-[#e0e6ed] bg-[#f8fafc] text-slate-600 dark:border-[#1b2e4b] dark:bg-[#060818] dark:text-slate-300">
              <tr>
                <th className="px-4 py-2.5 font-semibold">S.No</th>
                <th className="px-4 py-2.5 font-semibold">Date</th>
                <th className="px-4 py-2.5 font-semibold">Day</th>
                <th className="px-4 py-2.5 font-semibold">Description</th>
                <th className="px-3 py-2.5 font-semibold">1st Hour</th>
                <th className="px-3 py-2.5 font-semibold">2nd Hour</th>
                <th className="px-3 py-2.5 font-semibold">3rd Hour</th>
                <th className="px-3 py-2.5 font-semibold">4th Hour</th>
                <th className="px-3 py-2.5 font-semibold">5th Hour</th>
                <th className="px-3 py-2.5 font-semibold">6th Hour</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#e0e6ed] dark:divide-[#1b2e4b]">
              {latestAttendance.length === 0 ? (
                <tr>
                  <td colSpan={10} className="px-4 py-6 text-center text-slate-500">
                    No attendance records available yet.
                  </td>
                </tr>
              ) : (
                latestAttendance.map((rec, i) => (
                  <tr key={rec.id} className="hover:bg-slate-50 dark:hover:bg-[#1b2e4b]/30">
                    <td className="px-4 py-2.5 tabular-nums">{i + 1}</td>
                    <td className="px-4 py-2.5 font-mono tabular-nums whitespace-nowrap">
                      {rec.date}
                    </td>
                    <td className="px-4 py-2.5 whitespace-nowrap">{rec.day}</td>
                    <td className="px-4 py-2.5 max-w-[180px] truncate">{rec.description || '—'}</td>
                    <td className="px-3 py-2.5"><AttendanceStatusBadge status={rec.periods.hour1} /></td>
                    <td className="px-3 py-2.5"><AttendanceStatusBadge status={rec.periods.hour2} /></td>
                    <td className="px-3 py-2.5"><AttendanceStatusBadge status={rec.periods.hour3} /></td>
                    <td className="px-3 py-2.5"><AttendanceStatusBadge status={rec.periods.hour4} /></td>
                    <td className="px-3 py-2.5"><AttendanceStatusBadge status={rec.periods.hour5} /></td>
                    <td className="px-3 py-2.5"><AttendanceStatusBadge status={rec.periods.hour6} /></td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}

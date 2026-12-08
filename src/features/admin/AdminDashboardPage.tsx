import React, {useMemo, useState} from 'react';
import {
  Activity,
  ArrowRight,
  Award,
  BookOpen,
  ClipboardCheck,
  CreditCard,
  FileCheck2,
  Search,
  UserCheck,
  Users,
  UserX,
  XCircle,
} from 'lucide-react';
import {SubmissionStatusBadge} from '../../components/ui/StatusBadge';
import {useSdms} from '../../context/SdmsContext';
import {AdminNavKey, SubmissionStatus} from '../../types/sdms';
import {formatDateDisplay} from '../../utils/fileValidation';

interface AdminDashboardPageProps {
  onNavigate: (key: AdminNavKey, initialSearch?: string) => void;
}

export function AdminDashboardPage({onNavigate}: AdminDashboardPageProps) {
  const {state} = useSdms();
  const [quickQuery, setQuickQuery] = useState('');

  const metrics = useMemo(() => {
    const totalStudents = state.students.length;
    const activeStudents = state.students.filter((s) => s.accountStatus === 'active').length;
    const inactiveStudents = state.students.filter((s) => s.accountStatus === 'inactive').length;

    const pendingFeeReceipts = state.feeReceipts.filter((f) => f.status === 'Pending').length;
    const pendingMarkStatements = state.markStatements.filter((m) => m.status === 'Pending').length;
    const pendingOnDuty = state.odSubmissions.filter((o) => o.status === 'Pending').length;

    const allSubmissions = [
      ...state.studentDocuments.map((d) => ({
        id: d.id,
        studentId: d.studentId,
        category: d.label,
        status: d.status,
        date: d.submittedAt || '',
        nav: 'verification' as AdminNavKey,
      })),
      ...state.certificates.map((c) => ({
        id: c.id,
        studentId: c.studentId,
        category: `Certificate · ${c.eventName}`,
        status: c.status,
        date: c.submittedAt,
        nav: 'certificates' as AdminNavKey,
      })),
      ...state.scholarships.map((s) => ({
        id: s.id,
        studentId: s.studentId,
        category: `Scholarship · ${s.scholarshipName}`,
        status: s.status,
        date: s.submittedAt,
        nav: 'scholarships' as AdminNavKey,
      })),
      ...state.feeReceipts.map((f) => ({
        id: f.id,
        studentId: f.studentId,
        category: `${f.feeCategory}${f.semesterNumber ? ` (Sem ${f.semesterNumber})` : ''}`,
        status: f.status,
        date: f.submittedAt || '',
        nav: 'fees' as AdminNavKey,
      })),
      ...state.markStatements.map((m) => ({
        id: m.id,
        studentId: m.studentId,
        category: `${m.documentKind}${m.semesterNumber ? ` (Sem ${m.semesterNumber})` : ''}`,
        status: m.status,
        date: m.submittedAt || '',
        nav: 'marks' as AdminNavKey,
      })),
      ...state.odSubmissions.map((o) => ({
        id: o.id,
        studentId: o.studentId,
        category: `On Duty · ${o.eventName}`,
        status: o.status,
        date: o.submittedAt,
        nav: 'on_duty' as AdminNavKey,
      })),
    ];

    const documentsAwaitingReview = allSubmissions.filter((x) => x.status === 'Pending').length;
    const rejectedSubmissions = allSubmissions.filter((x) => x.status === 'Rejected').length;
    const approvedSubmissions = allSubmissions.filter((x) => x.status === 'Approved').length;

    const recentSubmissions = [...allSubmissions]
      .filter((x) => x.status !== 'Not Submitted')
      .sort((a, b) => b.date.localeCompare(a.date))
      .slice(0, 6);

    const awaitingList = allSubmissions.filter((x) => x.status === 'Pending').slice(0, 6);

    return {
      totalStudents,
      activeStudents,
      inactiveStudents,
      documentsAwaitingReview,
      rejectedSubmissions,
      approvedSubmissions,
      pendingFeeReceipts,
      pendingMarkStatements,
      pendingOnDuty,
      recentSubmissions,
      awaitingList,
    };
  }, [state]);

  const deptDistribution = useMemo(() => {
    return state.departments.map((dept) => {
      const count = state.students.filter((s) => s.departmentId === dept.id).length;
      const pct = state.students.length > 0 ? Math.round((count / state.students.length) * 100) : 0;
      return {id: dept.id, name: dept.name, code: dept.code, count, pct};
    });
  }, [state.departments, state.students]);

  const kpiCards: Array<{
    label: string;
    value: number;
    icon: React.ComponentType<{className?: string}>;
    tone: string;
    nav: AdminNavKey;
  }> = [
    {label: 'Total Students', value: metrics.totalStudents, icon: Users, tone: 'text-[#4361ee] bg-[#4361ee]/10', nav: 'students'},
    {label: 'Active Student Accounts', value: metrics.activeStudents, icon: UserCheck, tone: 'text-emerald-600 bg-emerald-500/10', nav: 'students'},
    {label: 'Inactive Student Accounts', value: metrics.inactiveStudents, icon: UserX, tone: 'text-slate-600 bg-slate-500/10', nav: 'students'},
    {label: 'Documents Awaiting Review', value: metrics.documentsAwaitingReview, icon: FileCheck2, tone: 'text-amber-600 bg-amber-500/10', nav: 'verification'},
    {label: 'Rejected Submissions', value: metrics.rejectedSubmissions, icon: XCircle, tone: 'text-rose-600 bg-rose-500/10', nav: 'verification'},
    {label: 'Pending Fee Receipts', value: metrics.pendingFeeReceipts, icon: CreditCard, tone: 'text-violet-600 bg-violet-500/10', nav: 'fees'},
    {label: 'Pending Mark Statements', value: metrics.pendingMarkStatements, icon: BookOpen, tone: 'text-sky-600 bg-sky-500/10', nav: 'marks'},
    {label: 'Pending On Duty Submissions', value: metrics.pendingOnDuty, icon: ClipboardCheck, tone: 'text-teal-600 bg-teal-500/10', nav: 'on_duty'},
  ];

  const handleShortcutSearch = (e: React.FormEvent) => {
    e.preventDefault();
    onNavigate('students', quickQuery.trim());
  };

  const totalProcessed =
    metrics.documentsAwaitingReview + metrics.rejectedSubmissions + metrics.approvedSubmissions;
  const approvedPct = totalProcessed > 0 ? Math.round((metrics.approvedSubmissions / totalProcessed) * 100) : 0;
  const pendingPct = totalProcessed > 0 ? Math.round((metrics.documentsAwaitingReview / totalProcessed) * 100) : 0;
  const rejectedPct = totalProcessed > 0 ? Math.max(0, 100 - approvedPct - pendingPct) : 0;

  return (
    <div className="space-y-6">
      {/* Header + Search Students Shortcut */}
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-[#e0e6ed] bg-white p-5 dark:border-[#1b2e4b] dark:bg-[#0e1726]">
        <div>
          <h1 className="text-lg font-bold text-[#0e1726] dark:text-white">
            Admin Operational Overview
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Live database counts across student master records, verification queues, and daily logs.
          </p>
        </div>

        <form onSubmit={handleShortcutSearch} className="flex items-center gap-2">
          <div className="relative">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
            <input
              type="search"
              value={quickQuery}
              onChange={(e) => setQuickQuery(e.target.value)}
              placeholder="Search Student Name / Reg No / UMIS..."
              className="w-64 rounded-lg border border-[#e0e6ed] bg-[#f8fafc] py-2 pl-8 pr-3 text-xs outline-none focus:border-[#4361ee] dark:border-[#1b2e4b] dark:bg-[#060818]"
            />
          </div>
          <button
            type="submit"
            className="rounded-lg bg-[#4361ee] px-3.5 py-2 text-xs font-semibold text-white hover:bg-[#3651d4] whitespace-nowrap"
          >
            Search Students
          </button>
        </form>
      </div>

      {/* Exact 8 Operational Summary KPI Cards */}
      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {kpiCards.map((card) => {
          const Icon = card.icon;
          return (
            <button
              key={card.label}
              type="button"
              onClick={() => onNavigate(card.nav)}
              className="flex items-center justify-between rounded-xl border border-[#e0e6ed] bg-white p-5 text-left transition-all hover:border-[#4361ee] dark:border-[#1b2e4b] dark:bg-[#0e1726]"
            >
              <div className="space-y-1">
                <div className="text-xs font-medium text-slate-500 dark:text-slate-400">
                  {card.label}
                </div>
                <div className="text-2xl font-bold tabular-nums text-[#0e1726] dark:text-white">
                  {card.value}
                </div>
              </div>
              <div className={`flex h-11 w-11 items-center justify-center rounded-xl ${card.tone}`}>
                <Icon className="h-5 w-5" />
              </div>
            </button>
          );
        })}
      </section>

      {/* Vristo Analytics-style Breakdown Row */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Submission Verification Breakdown */}
        <section className="rounded-xl border border-[#e0e6ed] bg-white p-5 lg:col-span-6 dark:border-[#1b2e4b] dark:bg-[#0e1726]">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-sm font-bold text-[#0e1726] dark:text-white">
              Document Verification Distribution
            </h2>
            <span className="text-xs text-slate-500 tabular-nums">{totalProcessed} total</span>
          </div>

          <div className="h-3 w-full overflow-hidden rounded-full bg-slate-100 flex dark:bg-[#060818]">
            <div style={{width: `${approvedPct}%`}} className="bg-emerald-500 transition-all" />
            <div style={{width: `${pendingPct}%`}} className="bg-amber-500 transition-all" />
            <div style={{width: `${rejectedPct}%`}} className="bg-rose-500 transition-all" />
          </div>

          <div className="mt-5 grid grid-cols-3 gap-3 text-xs">
            <div className="rounded-lg border border-[#e0e6ed] p-3 dark:border-[#1b2e4b]">
              <div className="text-slate-500">Approved</div>
              <div className="mt-1 text-lg font-bold tabular-nums text-emerald-600">
                {metrics.approvedSubmissions}
              </div>
              <div className="text-[11px] text-slate-400 tabular-nums">{approvedPct}%</div>
            </div>
            <div className="rounded-lg border border-[#e0e6ed] p-3 dark:border-[#1b2e4b]">
              <div className="text-slate-500">Pending Review</div>
              <div className="mt-1 text-lg font-bold tabular-nums text-amber-600">
                {metrics.documentsAwaitingReview}
              </div>
              <div className="text-[11px] text-slate-400 tabular-nums">{pendingPct}%</div>
            </div>
            <div className="rounded-lg border border-[#e0e6ed] p-3 dark:border-[#1b2e4b]">
              <div className="text-slate-500">Rejected</div>
              <div className="mt-1 text-lg font-bold tabular-nums text-rose-600">
                {metrics.rejectedSubmissions}
              </div>
              <div className="text-[11px] text-slate-400 tabular-nums">{rejectedPct}%</div>
            </div>
          </div>
        </section>

        {/* Department Enrolment Distribution */}
        <section className="rounded-xl border border-[#e0e6ed] bg-white p-5 lg:col-span-6 dark:border-[#1b2e4b] dark:bg-[#0e1726]">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-sm font-bold text-[#0e1726] dark:text-white">
              Students by Department
            </h2>
            <button
              type="button"
              onClick={() => onNavigate('academic_setup')}
              className="text-xs font-semibold text-[#4361ee] hover:underline"
            >
              Academic Setup
            </button>
          </div>
          <div className="space-y-3.5">
            {deptDistribution.map((d) => (
              <div key={d.id} className="space-y-1">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-medium text-[#0e1726] dark:text-white">
                    {d.name} <span className="font-mono text-slate-400">({d.code})</span>
                  </span>
                  <span className="tabular-nums font-semibold text-slate-600 dark:text-slate-300">
                    {d.count} ({d.pct}%)
                  </span>
                </div>
                <div className="h-2 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-[#060818]">
                  <div
                    className="h-full rounded-full bg-[#4361ee]"
                    style={{width: `${d.pct}%`}}
                  />
                </div>
              </div>
            ))}
          </div>
        </section>
      </div>

      {/* Items Awaiting Verification + Recent Submissions + Recent Admin Activity */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* Items Awaiting Verification */}
        <section className="rounded-xl border border-[#e0e6ed] bg-white dark:border-[#1b2e4b] dark:bg-[#0e1726]">
          <div className="flex items-center justify-between border-b border-[#e0e6ed] px-5 py-3.5 dark:border-[#1b2e4b]">
            <h2 className="text-sm font-bold">Items Awaiting Verification</h2>
            <button
              type="button"
              onClick={() => onNavigate('verification')}
              className="inline-flex items-center gap-1 text-xs font-semibold text-[#4361ee] hover:underline"
            >
              Review Queue
              <ArrowRight className="h-3 w-3" />
            </button>
          </div>
          <div className="divide-y divide-[#e0e6ed] dark:divide-[#1b2e4b]">
            {metrics.awaitingList.length === 0 ? (
              <div className="p-6 text-center text-xs text-slate-500">
                All submissions have been reviewed.
              </div>
            ) : (
              metrics.awaitingList.map((item) => {
                const stu = state.students.find((s) => s.id === item.studentId);
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => onNavigate(item.nav)}
                    className="flex w-full items-center justify-between gap-2 px-5 py-3 text-left hover:bg-slate-50 dark:hover:bg-[#1b2e4b]/40"
                  >
                    <div className="min-w-0">
                      <div className="truncate text-xs font-semibold text-[#0e1726] dark:text-white">
                        {stu?.name || 'Student'} ({stu?.registerNumber})
                      </div>
                      <div className="truncate text-[11px] text-slate-500">{item.category}</div>
                    </div>
                    <SubmissionStatusBadge status={item.status as SubmissionStatus} />
                  </button>
                );
              })
            )}
          </div>
        </section>

        {/* Recent Submissions */}
        <section className="rounded-xl border border-[#e0e6ed] bg-white dark:border-[#1b2e4b] dark:bg-[#0e1726]">
          <div className="flex items-center justify-between border-b border-[#e0e6ed] px-5 py-3.5 dark:border-[#1b2e4b]">
            <div className="flex items-center gap-2">
              <Award className="h-4 w-4 text-[#4361ee]" />
              <h2 className="text-sm font-bold">Recent Submissions</h2>
            </div>
          </div>
          <div className="divide-y divide-[#e0e6ed] dark:divide-[#1b2e4b]">
            {metrics.recentSubmissions.length === 0 ? (
              <div className="p-6 text-center text-xs text-slate-500">No submissions recorded.</div>
            ) : (
              metrics.recentSubmissions.map((item) => {
                const stu = state.students.find((s) => s.id === item.studentId);
                return (
                  <div key={item.id} className="flex items-center justify-between gap-2 px-5 py-3">
                    <div className="min-w-0">
                      <div className="truncate text-xs font-semibold">{item.category}</div>
                      <div className="text-[11px] text-slate-500">
                        {stu?.registerNumber} · {formatDateDisplay(item.date)}
                      </div>
                    </div>
                    <SubmissionStatusBadge status={item.status as SubmissionStatus} />
                  </div>
                );
              })
            )}
          </div>
        </section>

        {/* Recent Admin Activity */}
        <section className="rounded-xl border border-[#e0e6ed] bg-white dark:border-[#1b2e4b] dark:bg-[#0e1726]">
          <div className="flex items-center justify-between border-b border-[#e0e6ed] px-5 py-3.5 dark:border-[#1b2e4b]">
            <div className="flex items-center gap-2">
              <Activity className="h-4 w-4 text-[#4361ee]" />
              <h2 className="text-sm font-bold">Recent Admin Activity</h2>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('activity_logs')}
              className="text-xs font-semibold text-[#4361ee] hover:underline"
            >
              All Logs
            </button>
          </div>
          <div className="divide-y divide-[#e0e6ed] dark:divide-[#1b2e4b]">
            {state.activityLogs.slice(0, 6).map((log) => (
              <div key={log.id} className="px-5 py-3 space-y-0.5">
                <div className="flex items-center justify-between text-[11px] text-slate-400">
                  <span className="font-mono font-semibold text-[#4361ee]">{log.action}</span>
                  <span>{formatDateDisplay(log.timestamp)}</span>
                </div>
                <p className="text-xs text-[#0e1726] dark:text-slate-200">{log.summary}</p>
              </div>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}

import {useMemo, useState} from 'react';
import {CheckCircle2, Eye, FileCheck2, Search, X, XCircle} from 'lucide-react';
import {DocumentPreviewModal} from '../../components/ui/DocumentPreviewModal';
import {Pagination} from '../../components/ui/Pagination';
import {SubmissionStatusBadge} from '../../components/ui/StatusBadge';
import {ReviewTargetKind, useSdms} from '../../context/SdmsContext';
import {ReviewHistoryEntry, StoredFileMeta, SubmissionStatus} from '../../types/sdms';
import {formatDateDisplay} from '../../utils/fileValidation';

export interface UnifiedQueueRow {
  id: string;
  kind: ReviewTargetKind;
  studentId: string;
  studentName: string;
  registerNumber: string;
  departmentId: string;
  programmeId: string;
  categoryLabel: string;
  detailsSummary: string;
  submittedAt: string;
  file?: StoredFileMeta;
  status: SubmissionStatus;
  remarks?: string;
  reviewedBy?: string;
  reviewedAt?: string;
  history: ReviewHistoryEntry[];
}

interface AdminVerificationQueuePageProps {
  scope?: 'all' | 'fees' | 'marks' | 'certificates' | 'scholarships' | 'on_duty';
  title: string;
  subtitle: string;
}

export function AdminVerificationQueuePage({
  scope = 'all',
  title,
  subtitle,
}: AdminVerificationQueuePageProps) {
  const {state, reviewSubmission} = useSdms();

  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | SubmissionStatus>('all');
  const [deptFilter, setDeptFilter] = useState('all');
  const [page, setPage] = useState(1);
  const pageSize = 8;

  const [reviewTarget, setReviewTarget] = useState<UnifiedQueueRow | null>(null);
  const [remarksInput, setRemarksInput] = useState('');
  const [feedback, setFeedback] = useState<{ok: boolean; text: string} | null>(null);
  const [preview, setPreview] = useState<{
    title: string;
    file?: StoredFileMeta;
    history?: ReviewHistoryEntry[];
  } | null>(null);

  const rows = useMemo<UnifiedQueueRow[]>(() => {
    const getStu = (id: string) => state.students.find((s) => s.id === id);
    const list: UnifiedQueueRow[] = [];

    if (scope === 'all') {
      for (const d of state.studentDocuments) {
        if (d.status === 'Not Submitted') continue;
        const s = getStu(d.studentId);
        list.push({
          id: d.id,
          kind: 'student_doc',
          studentId: d.studentId,
          studentName: s?.name || 'Student',
          registerNumber: s?.registerNumber || '—',
          departmentId: s?.departmentId || '',
          programmeId: s?.programmeId || '',
          categoryLabel: 'Educational Document',
          detailsSummary: d.label,
          submittedAt: d.submittedAt || '',
          file: d.file,
          status: d.status,
          remarks: d.remarks,
          reviewedBy: d.reviewedBy,
          reviewedAt: d.reviewedAt,
          history: d.history,
        });
      }
    }

    if (scope === 'all' || scope === 'certificates') {
      for (const c of state.certificates) {
        const s = getStu(c.studentId);
        list.push({
          id: c.id,
          kind: 'certificate',
          studentId: c.studentId,
          studentName: s?.name || 'Student',
          registerNumber: s?.registerNumber || '—',
          departmentId: s?.departmentId || '',
          programmeId: s?.programmeId || '',
          categoryLabel: `Certificate · ${c.certificateCategory}`,
          detailsSummary: `${c.eventName} (${c.achievementPosition})`,
          submittedAt: c.submittedAt,
          file: c.file,
          status: c.status,
          remarks: c.remarks,
          reviewedBy: c.reviewedBy,
          reviewedAt: c.reviewedAt,
          history: c.history,
        });
      }
    }

    if (scope === 'all' || scope === 'scholarships') {
      for (const sch of state.scholarships) {
        const s = getStu(sch.studentId);
        list.push({
          id: sch.id,
          kind: 'scholarship',
          studentId: sch.studentId,
          studentName: s?.name || 'Student',
          registerNumber: s?.registerNumber || '—',
          departmentId: s?.departmentId || '',
          programmeId: s?.programmeId || '',
          categoryLabel: `Scholarship · ${sch.scholarshipCategory}`,
          detailsSummary: sch.scholarshipName,
          submittedAt: sch.submittedAt,
          file: sch.file,
          status: sch.status,
          remarks: sch.remarks,
          reviewedBy: sch.reviewedBy,
          reviewedAt: sch.reviewedAt,
          history: sch.history,
        });
      }
    }

    if (scope === 'all' || scope === 'fees') {
      for (const f of state.feeReceipts) {
        const s = getStu(f.studentId);
        list.push({
          id: f.id,
          kind: 'fee_receipt',
          studentId: f.studentId,
          studentName: s?.name || 'Student',
          registerNumber: s?.registerNumber || '—',
          departmentId: s?.departmentId || '',
          programmeId: s?.programmeId || '',
          categoryLabel: f.feeCategory,
          detailsSummary: f.semesterNumber ? `Semester ${f.semesterNumber}` : 'General Receipt',
          submittedAt: f.submittedAt || '',
          file: f.file,
          status: f.status,
          remarks: f.remarks,
          reviewedBy: f.reviewedBy,
          reviewedAt: f.reviewedAt,
          history: f.history,
        });
      }
    }

    if (scope === 'all' || scope === 'marks') {
      for (const m of state.markStatements) {
        const s = getStu(m.studentId);
        list.push({
          id: m.id,
          kind: 'mark_statement',
          studentId: m.studentId,
          studentName: s?.name || 'Student',
          registerNumber: s?.registerNumber || '—',
          departmentId: s?.departmentId || '',
          programmeId: s?.programmeId || '',
          categoryLabel: m.documentKind,
          detailsSummary: m.semesterNumber ? `Semester ${m.semesterNumber}` : m.documentKind,
          submittedAt: m.submittedAt || '',
          file: m.file,
          status: m.status,
          remarks: m.remarks,
          reviewedBy: m.reviewedBy,
          reviewedAt: m.reviewedAt,
          history: m.history,
        });
      }
    }

    if (scope === 'all' || scope === 'on_duty') {
      for (const o of state.odSubmissions) {
        const s = getStu(o.studentId);
        list.push({
          id: o.id,
          kind: 'on_duty',
          studentId: o.studentId,
          studentName: s?.name || 'Student',
          registerNumber: s?.registerNumber || '—',
          departmentId: s?.departmentId || '',
          programmeId: s?.programmeId || '',
          categoryLabel: `On Duty · ${o.eventCategory}`,
          detailsSummary: `${o.eventName} (${o.date})`,
          submittedAt: o.submittedAt,
          file: o.participationCertificate,
          status: o.status,
          remarks: o.remarks,
          reviewedBy: o.reviewedBy,
          reviewedAt: o.reviewedAt,
          history: o.history,
        });
      }
    }

    return list.sort((a, b) => b.submittedAt.localeCompare(a.submittedAt));
  }, [state, scope]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return rows.filter((r) => {
      if (statusFilter !== 'all' && r.status !== statusFilter) return false;
      if (deptFilter !== 'all' && r.departmentId !== deptFilter) return false;
      if (!q) return true;
      return (
        r.studentName.toLowerCase().includes(q) ||
        r.registerNumber.toLowerCase().includes(q) ||
        r.categoryLabel.toLowerCase().includes(q) ||
        r.detailsSummary.toLowerCase().includes(q)
      );
    });
  }, [rows, search, statusFilter, deptFilter]);

  const paginated = useMemo(() => {
    const start = (page - 1) * pageSize;
    return filtered.slice(start, start + pageSize);
  }, [filtered, page]);

  const handleDecision = (decision: 'Approved' | 'Rejected') => {
    if (!reviewTarget) return;
    const res = reviewSubmission(reviewTarget.kind, reviewTarget.id, decision, remarksInput);
    setFeedback({ok: res.ok, text: res.message});
    if (res.ok) {
      setReviewTarget(null);
      setRemarksInput('');
    }
  };

  return (
    <div className="space-y-5">
      <section className="rounded-xl border border-[#e0e6ed] bg-white p-5 dark:border-[#1b2e4b] dark:bg-[#0e1726]">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-[#4361ee]/10 text-[#4361ee]">
              <FileCheck2 className="h-5 w-5" />
            </div>
            <div>
              <h1 className="text-base font-bold text-[#0e1726] dark:text-white">{title}</h1>
              <p className="text-xs text-slate-500 dark:text-slate-400">{subtitle}</p>
            </div>
          </div>
        </div>

        <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-3">
          <div className="relative">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
            <input
              type="search"
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
              placeholder="Search student, register no, item..."
              className="w-full rounded-lg border border-[#e0e6ed] bg-[#f8fafc] py-2 pl-8 pr-3 text-xs outline-none focus:border-[#4361ee] dark:border-[#1b2e4b] dark:bg-[#060818]"
            />
          </div>

          <select
            value={deptFilter}
            onChange={(e) => {
              setDeptFilter(e.target.value);
              setPage(1);
            }}
            className="rounded-lg border border-[#e0e6ed] bg-white px-3 py-2 text-xs dark:border-[#1b2e4b] dark:bg-[#060818]"
          >
            <option value="all">All Departments</option>
            {state.departments.map((d) => (
              <option key={d.id} value={d.id}>
                {d.name}
              </option>
            ))}
          </select>

          <select
            value={statusFilter}
            onChange={(e) => {
              setStatusFilter(e.target.value as 'all' | SubmissionStatus);
              setPage(1);
            }}
            className="rounded-lg border border-[#e0e6ed] bg-white px-3 py-2 text-xs dark:border-[#1b2e4b] dark:bg-[#060818]"
          >
            <option value="all">All Verification Statuses</option>
            <option value="Pending">Pending</option>
            <option value="Approved">Approved</option>
            <option value="Rejected">Rejected</option>
          </select>
        </div>
      </section>

      {feedback && (
        <div
          className={`flex items-center justify-between gap-2 rounded-xl border px-4 py-3 text-xs ${
            feedback.ok
              ? 'border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-800/60 dark:bg-emerald-950/40 dark:text-emerald-300'
              : 'border-rose-200 bg-rose-50 text-rose-700 dark:border-rose-800/60 dark:bg-rose-950/40 dark:text-rose-300'
          }`}
        >
          <span>{feedback.text}</span>
          <button type="button" onClick={() => setFeedback(null)}>
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      )}

      <section className="rounded-xl border border-[#e0e6ed] bg-white dark:border-[#1b2e4b] dark:bg-[#0e1726]">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-[#e0e6ed] bg-[#f8fafc] text-slate-600 dark:border-[#1b2e4b] dark:bg-[#060818] dark:text-slate-300">
              <tr>
                <th className="px-4 py-3 font-semibold">Student Name</th>
                <th className="px-4 py-3 font-semibold">Register Number</th>
                <th className="px-4 py-3 font-semibold">Document Category</th>
                <th className="px-4 py-3 font-semibold">Submission Date</th>
                <th className="px-4 py-3 font-semibold">Current Status</th>
                <th className="px-4 py-3 font-semibold">Remarks</th>
                <th className="px-4 py-3 font-semibold">Reviewer / Date</th>
                <th className="px-4 py-3 font-semibold text-right">Review Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#e0e6ed] dark:divide-[#1b2e4b]">
              {paginated.length === 0 ? (
                <tr>
                  <td colSpan={8} className="px-4 py-10 text-center text-slate-500">
                    No submissions match the selected filters.
                  </td>
                </tr>
              ) : (
                paginated.map((row) => (
                  <tr key={`${row.kind}_${row.id}`} className="hover:bg-slate-50 dark:hover:bg-[#1b2e4b]/30">
                    <td className="px-4 py-3 font-semibold text-[#0e1726] dark:text-white whitespace-nowrap">
                      {row.studentName}
                    </td>
                    <td className="px-4 py-3 font-mono tabular-nums">{row.registerNumber}</td>
                    <td className="px-4 py-3">
                      <div className="font-semibold">{row.categoryLabel}</div>
                      <div className="text-[11px] text-slate-500">{row.detailsSummary}</div>
                    </td>
                    <td className="px-4 py-3 font-mono tabular-nums">
                      {formatDateDisplay(row.submittedAt)}
                    </td>
                    <td className="px-4 py-3">
                      <SubmissionStatusBadge status={row.status} />
                    </td>
                    <td className="px-4 py-3 max-w-[200px] truncate">{row.remarks || '—'}</td>
                    <td className="px-4 py-3 text-[11px] text-slate-500">
                      {row.reviewedBy ? (
                        <div>
                          <div>{row.reviewedBy}</div>
                          <div>{formatDateDisplay(row.reviewedAt)}</div>
                        </div>
                      ) : (
                        '—'
                      )}
                    </td>
                    <td className="px-4 py-3 text-right">
                      <div className="inline-flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() =>
                            setPreview({
                              title: `${row.studentName} — ${row.detailsSummary}`,
                              file: row.file,
                              history: row.history,
                            })
                          }
                          className="inline-flex items-center gap-1 rounded-md border border-[#e0e6ed] px-2.5 py-1 font-medium hover:bg-slate-50 dark:border-[#1b2e4b] dark:hover:bg-[#1b2e4b]"
                        >
                          <Eye className="h-3.5 w-3.5" />
                          Preview
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setReviewTarget(row);
                            setRemarksInput(row.remarks || '');
                          }}
                          className="rounded-md bg-[#4361ee] px-2.5 py-1 font-semibold text-white hover:bg-[#3651d4]"
                        >
                          Review
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        <Pagination
          page={page}
          pageSize={pageSize}
          totalItems={filtered.length}
          onPageChange={setPage}
        />
      </section>

      {/* Review Decision Modal */}
      {reviewTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4">
          <div className="w-full max-w-xl rounded-xl border border-[#e0e6ed] bg-white p-5 shadow-xl dark:border-[#1b2e4b] dark:bg-[#0e1726]">
            <div className="flex items-center justify-between border-b border-[#e0e6ed] pb-3 dark:border-[#1b2e4b]">
              <div>
                <h3 className="text-sm font-bold">
                  Review Submission — {reviewTarget.studentName} ({reviewTarget.registerNumber})
                </h3>
                <p className="text-xs text-slate-500">
                  {reviewTarget.categoryLabel} · {reviewTarget.detailsSummary}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setReviewTarget(null)}
                className="rounded p-1 hover:bg-slate-100 dark:hover:bg-[#1b2e4b]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="mt-4 space-y-4">
              {reviewTarget.file && (
                <div className="flex justify-center rounded-lg border border-[#e0e6ed] bg-slate-50 p-3 dark:border-[#1b2e4b] dark:bg-[#060818]">
                  <img
                    src={reviewTarget.file.dataUrl}
                    alt={reviewTarget.detailsSummary}
                    referrerPolicy="no-referrer"
                    className="max-h-56 rounded object-contain"
                  />
                </div>
              )}

              <div className="space-y-1.5">
                <label className="block text-xs font-semibold">
                  Admin Remarks (Required for Rejection)
                </label>
                <textarea
                  rows={3}
                  value={remarksInput}
                  onChange={(e) => setRemarksInput(e.target.value)}
                  placeholder="Enter verification note or clear correction instructions..."
                  className="w-full rounded-lg border border-[#e0e6ed] bg-white px-3 py-2 text-xs dark:border-[#1b2e4b] dark:bg-[#060818]"
                />
              </div>

              <div className="flex flex-wrap items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => handleDecision('Rejected')}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-rose-600 px-4 py-2 text-xs font-semibold text-white hover:bg-rose-700"
                >
                  <XCircle className="h-3.5 w-3.5" />
                  Reject with Remarks
                </button>
                <button
                  type="button"
                  onClick={() => handleDecision('Approved')}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-600 px-4 py-2 text-xs font-semibold text-white hover:bg-emerald-700"
                >
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  Approve Submission
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      <DocumentPreviewModal
        open={Boolean(preview)}
        title={preview?.title || ''}
        file={preview?.file}
        history={preview?.history}
        onClose={() => setPreview(null)}
      />
    </div>
  );
}

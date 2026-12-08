import React, {useMemo, useState} from 'react';
import {CheckCircle2, CreditCard, Eye, Info, RefreshCw, Upload} from 'lucide-react';
import {DocumentPreviewModal} from '../../components/ui/DocumentPreviewModal';
import {FileUploadField} from '../../components/ui/FileUploadField';
import {SubmissionStatusBadge} from '../../components/ui/StatusBadge';
import {useSdms} from '../../context/SdmsContext';
import {FeeReceiptSubmission, ReviewHistoryEntry, StoredFileMeta} from '../../types/sdms';
import {formatDateDisplay} from '../../utils/fileValidation';

export function StudentFeePaymentPage() {
  const {state, currentStudent, submitFeeReceipt} = useSdms();
  if (!currentStudent) return null;

  const prog = state.programmes.find((p) => p.id === currentStudent.programmeId);
  const semesterCount = prog?.semesterCount || (currentStudent.programmeType === 'PG' ? 4 : 6);
  const semesters = Array.from({length: semesterCount}, (_, i) => i + 1);

  const feeCategories = useMemo(
    () => state.categories.filter((c) => c.group === 'fee' && c.isActive),
    [state.categories]
  );

  const myReceipts = useMemo(
    () => state.feeReceipts.filter((f) => f.studentId === currentStudent.id),
    [state.feeReceipts, currentStudent.id]
  );

  // Selected slot to upload / resubmit
  const [activeSlot, setActiveSlot] = useState<{
    feeCategory: string;
    academicYearId: string;
    semesterNumber?: number;
    resubmitId?: string;
  } | null>(null);
  const [selectedAcademicYearId, setSelectedAcademicYearId] = useState(
    currentStudent.academicYearId || state.academicYears[0]?.id || ''
  );
  const [selectedFeeCategory, setSelectedFeeCategory] = useState('Examination Fees');
  const [selectedSemester, setSelectedSemester] = useState<number>(1);
  const [uploadFile, setUploadFile] = useState<StoredFileMeta | null>(null);
  const [feedback, setFeedback] = useState<{ok: boolean; text: string} | null>(null);
  const [preview, setPreview] = useState<{
    title: string;
    file?: StoredFileMeta;
    history?: ReviewHistoryEntry[];
  } | null>(null);

  const handleSlotUpload = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeSlot || !uploadFile) {
      setFeedback({ok: false, text: 'Please select a valid fee receipt file to upload.'});
      return;
    }

    const res = submitFeeReceipt(
      currentStudent.id,
      {
        feeCategory: activeSlot.feeCategory,
        academicYearId: activeSlot.academicYearId,
        semesterNumber: activeSlot.semesterNumber,
        file: uploadFile,
      },
      activeSlot.resubmitId
    );
    setFeedback({ok: res.ok, text: res.message});
    if (res.ok) {
      setActiveSlot(null);
      setUploadFile(null);
    }
  };

  const handleOtherFeeSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!uploadFile) {
      setFeedback({ok: false, text: 'Please upload a valid fee receipt JPEG.'});
      return;
    }
    const res = submitFeeReceipt(currentStudent.id, {
      feeCategory: selectedFeeCategory,
      academicYearId: selectedAcademicYearId,
      semesterNumber: selectedSemester,
      file: uploadFile,
    });
    setFeedback({ok: res.ok, text: res.message});
    if (res.ok) setUploadFile(null);
  };

  const findSemesterReceipt = (sem: number): FeeReceiptSubmission | undefined =>
    myReceipts.find((r) => r.feeCategory === 'Semester Fees' && r.semesterNumber === sem);

  const otherReceipts = myReceipts.filter((r) => r.feeCategory !== 'Semester Fees');

  return (
    <div className="space-y-6">
      {/* Header & Boundary Info */}
      <section className="rounded-xl border border-[#e0e6ed] bg-white p-5 sm:p-6 dark:border-[#1b2e4b] dark:bg-[#0e1726]">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-[#4361ee]/10 text-[#4361ee]">
              <CreditCard className="h-5 w-5" />
            </div>
            <div>
              <h1 className="text-base font-bold text-[#0e1726] dark:text-white">
                Fee Payment Receipt Submission & Verification
              </h1>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Programme Type: {currentStudent.programmeType} ({semesterCount} Semesters) · Upload
                separate receipts for applicable fee items.
              </p>
            </div>
          </div>
        </div>

        <div className="mt-4 flex items-start gap-2 rounded-lg border border-sky-200 bg-sky-50 px-4 py-2.5 text-xs text-sky-800 dark:border-sky-900/60 dark:bg-sky-950/30 dark:text-sky-300">
          <Info className="mt-0.5 h-4 w-4 shrink-0" />
          <span>
            This portal handles receipt upload and Admin verification only (no online payment gateway).
            Items without an uploaded receipt display <strong>PENDING RECEIPT</strong>.
          </span>
        </div>
      </section>

      {feedback && (
        <div
          className={`flex items-center gap-2 rounded-xl border px-4 py-3 text-xs ${
            feedback.ok
              ? 'border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-800/60 dark:bg-emerald-950/40 dark:text-emerald-300'
              : 'border-rose-200 bg-rose-50 text-rose-700 dark:border-rose-800/60 dark:bg-rose-950/40 dark:text-rose-300'
          }`}
        >
          <CheckCircle2 className="h-4 w-4 shrink-0" />
          <span>{feedback.text}</span>
        </div>
      )}

      {/* Active Slot Upload Form */}
      {activeSlot && (
        <section className="rounded-xl border border-[#4361ee] bg-white p-5 dark:bg-[#0e1726]">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="text-sm font-bold text-[#0e1726] dark:text-white">
              {activeSlot.resubmitId ? 'Resubmit Receipt' : 'Upload Receipt'} — {activeSlot.feeCategory}{' '}
              {activeSlot.semesterNumber ? `(Semester ${activeSlot.semesterNumber})` : ''}
            </h2>
            <button
              type="button"
              onClick={() => {
                setActiveSlot(null);
                setUploadFile(null);
              }}
              className="text-xs font-medium text-slate-500 hover:text-slate-900 dark:hover:text-white"
            >
              Cancel
            </button>
          </div>
          <form onSubmit={handleSlotUpload} className="space-y-4">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="space-y-1">
                <label className="text-xs font-semibold">Fee Category</label>
                <input
                  type="text"
                  readOnly
                  value={activeSlot.feeCategory}
                  className="w-full rounded-lg border border-[#e0e6ed] bg-slate-50 px-3 py-2 text-sm dark:border-[#1b2e4b] dark:bg-[#060818]"
                />
              </div>
              <div className="space-y-1">
                <label className="text-xs font-semibold">Academic Year</label>
                <select
                  value={activeSlot.academicYearId}
                  onChange={(e) => setActiveSlot({...activeSlot, academicYearId: e.target.value})}
                  className="w-full rounded-lg border border-[#e0e6ed] bg-white px-3 py-2 text-sm dark:border-[#1b2e4b] dark:bg-[#060818]"
                >
                  {state.academicYears.map((ay) => (
                    <option key={ay.id} value={ay.id}>
                      {ay.name}
                    </option>
                  ))}
                </select>
              </div>
            </div>
            <FileUploadField
              label="Receipt / Document Upload"
              required
              value={uploadFile}
              onChange={(f) => setUploadFile(f)}
              onPreview={(f) => setPreview({title: 'Receipt Preview', file: f})}
            />
            <div className="flex justify-end">
              <button
                type="submit"
                className="inline-flex items-center gap-2 rounded-lg bg-[#4361ee] px-4 py-2 text-xs font-semibold text-white hover:bg-[#3651d4]"
              >
                <Upload className="h-3.5 w-3.5" />
                Submit Receipt for Verification
              </button>
            </div>
          </form>
        </section>
      )}

      {/* Semester Fees Grid (UG 6 Semesters / PG 4 Semesters) */}
      <section className="rounded-xl border border-[#e0e6ed] bg-white dark:border-[#1b2e4b] dark:bg-[#0e1726]">
        <div className="border-b border-[#e0e6ed] px-5 py-3.5 dark:border-[#1b2e4b]">
          <h2 className="text-sm font-bold text-[#0e1726] dark:text-white">
            Semester Fees ({currentStudent.programmeType} — {semesterCount} Semesters)
          </h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-[#e0e6ed] bg-[#f8fafc] text-slate-600 dark:border-[#1b2e4b] dark:bg-[#060818] dark:text-slate-300">
              <tr>
                <th className="px-4 py-3 font-semibold">Fee Category</th>
                <th className="px-4 py-3 font-semibold">Semester</th>
                <th className="px-4 py-3 font-semibold">Academic Year</th>
                <th className="px-4 py-3 font-semibold">Submission Date</th>
                <th className="px-4 py-3 font-semibold">Verification Status</th>
                <th className="px-4 py-3 font-semibold">Admin Remarks / Reviewer</th>
                <th className="px-4 py-3 font-semibold text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#e0e6ed] dark:divide-[#1b2e4b]">
              {semesters.map((sem) => {
                const rec = findSemesterReceipt(sem);
                const ay = state.academicYears.find(
                  (a) => a.id === (rec?.academicYearId || currentStudent.academicYearId)
                );
                return (
                  <tr key={sem} className="hover:bg-slate-50 dark:hover:bg-[#1b2e4b]/30">
                    <td className="px-4 py-3 font-medium">Semester Fees</td>
                    <td className="px-4 py-3 font-semibold tabular-nums">Semester {sem}</td>
                    <td className="px-4 py-3">{ay?.name || '—'}</td>
                    <td className="px-4 py-3 font-mono tabular-nums">
                      {rec?.submittedAt ? formatDateDisplay(rec.submittedAt) : '—'}
                    </td>
                    <td className="px-4 py-3">
                      <SubmissionStatusBadge
                        status={rec?.status || 'Not Submitted'}
                        missingFeeMode={!rec}
                      />
                    </td>
                    <td className="px-4 py-3 max-w-[240px]">
                      {rec?.remarks ? (
                        <div>
                          <p className="text-slate-700 dark:text-slate-300">{rec.remarks}</p>
                          {rec.reviewedBy && (
                            <p className="text-[11px] text-slate-400">
                              {rec.reviewedBy} · {formatDateDisplay(rec.reviewedAt)}
                            </p>
                          )}
                        </div>
                      ) : (
                        <span className="text-slate-400">—</span>
                      )}
                    </td>
                    <td className="px-4 py-3 text-right">
                      <div className="inline-flex items-center gap-2">
                        {rec?.file && (
                          <button
                            type="button"
                            onClick={() =>
                              setPreview({
                                title: `Semester Fees — Semester ${sem}`,
                                file: rec.file,
                                history: rec.history,
                              })
                            }
                            className="inline-flex items-center gap-1 rounded-md border border-[#e0e6ed] px-2.5 py-1 font-medium hover:bg-slate-50 dark:border-[#1b2e4b] dark:hover:bg-[#1b2e4b]"
                          >
                            <Eye className="h-3.5 w-3.5" />
                            View
                          </button>
                        )}
                        {!rec && (
                          <button
                            type="button"
                            onClick={() => {
                              setActiveSlot({
                                feeCategory: 'Semester Fees',
                                academicYearId: currentStudent.academicYearId,
                                semesterNumber: sem,
                              });
                              setUploadFile(null);
                            }}
                            className="inline-flex items-center gap-1 rounded-md bg-[#4361ee] px-2.5 py-1 font-medium text-white hover:bg-[#3651d4]"
                          >
                            <Upload className="h-3 w-3" />
                            Upload Receipt
                          </button>
                        )}
                        {rec?.status === 'Rejected' && (
                          <button
                            type="button"
                            onClick={() => {
                              setActiveSlot({
                                feeCategory: 'Semester Fees',
                                academicYearId: rec.academicYearId,
                                semesterNumber: sem,
                                resubmitId: rec.id,
                              });
                              setUploadFile(rec.file || null);
                            }}
                            className="inline-flex items-center gap-1 rounded-md bg-amber-600 px-2.5 py-1 font-medium text-white hover:bg-amber-700"
                          >
                            <RefreshCw className="h-3 w-3" />
                            Resubmit
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>

      {/* Examination Fees, Condonation Fees, and Other Applicable Fee Receipts */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <section className="rounded-xl border border-[#e0e6ed] bg-white p-5 lg:col-span-5 dark:border-[#1b2e4b] dark:bg-[#0e1726]">
          <h2 className="mb-4 border-b border-[#e0e6ed] pb-3 text-sm font-bold text-[#0e1726] dark:border-[#1b2e4b] dark:text-white">
            Upload Examination / Condonation / Other Fee Receipt
          </h2>
          <form onSubmit={handleOtherFeeSubmit} className="space-y-4">
            <div className="space-y-1.5">
              <label className="block text-xs font-semibold">
                Fee Category <span className="text-rose-500">*</span>
              </label>
              <select
                value={selectedFeeCategory}
                onChange={(e) => setSelectedFeeCategory(e.target.value)}
                className="w-full rounded-lg border border-[#e0e6ed] bg-white px-3 py-2 text-sm dark:border-[#1b2e4b] dark:bg-[#060818]"
              >
                {feeCategories
                  .filter((c) => c.name !== 'Semester Fees')
                  .map((c) => (
                    <option key={c.id} value={c.name}>
                      {c.name}
                    </option>
                  ))}
              </select>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <label className="block text-xs font-semibold">Academic Year</label>
                <select
                  value={selectedAcademicYearId}
                  onChange={(e) => setSelectedAcademicYearId(e.target.value)}
                  className="w-full rounded-lg border border-[#e0e6ed] bg-white px-3 py-2 text-sm dark:border-[#1b2e4b] dark:bg-[#060818]"
                >
                  {state.academicYears.map((ay) => (
                    <option key={ay.id} value={ay.id}>
                      {ay.name}
                    </option>
                  ))}
                </select>
              </div>
              <div className="space-y-1.5">
                <label className="block text-xs font-semibold">Semester (if applicable)</label>
                <select
                  value={selectedSemester}
                  onChange={(e) => setSelectedSemester(Number(e.target.value))}
                  className="w-full rounded-lg border border-[#e0e6ed] bg-white px-3 py-2 text-sm dark:border-[#1b2e4b] dark:bg-[#060818]"
                >
                  {semesters.map((s) => (
                    <option key={s} value={s}>
                      Semester {s}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {!activeSlot && (
              <FileUploadField
                label="Receipt Upload"
                required
                value={uploadFile}
                onChange={(f) => setUploadFile(f)}
                onPreview={(f) => setPreview({title: selectedFeeCategory, file: f})}
              />
            )}

            <button
              type="submit"
              className="w-full rounded-lg bg-[#4361ee] px-4 py-2 text-xs font-semibold text-white hover:bg-[#3651d4]"
            >
              Submit Fee Receipt
            </button>
          </form>
        </section>

        <section className="rounded-xl border border-[#e0e6ed] bg-white lg:col-span-7 dark:border-[#1b2e4b] dark:bg-[#0e1726]">
          <div className="border-b border-[#e0e6ed] px-5 py-3.5 dark:border-[#1b2e4b]">
            <h2 className="text-sm font-bold text-[#0e1726] dark:text-white">
              Examination & Condonation Fee Receipts ({otherReceipts.length})
            </h2>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-[#e0e6ed] bg-[#f8fafc] text-slate-600 dark:border-[#1b2e4b] dark:bg-[#060818] dark:text-slate-300">
                <tr>
                  <th className="px-4 py-3 font-semibold">Fee Category</th>
                  <th className="px-4 py-3 font-semibold">Semester</th>
                  <th className="px-4 py-3 font-semibold">Date</th>
                  <th className="px-4 py-3 font-semibold">Status</th>
                  <th className="px-4 py-3 font-semibold">Remarks</th>
                  <th className="px-4 py-3 font-semibold text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#e0e6ed] dark:divide-[#1b2e4b]">
                {otherReceipts.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="px-4 py-8 text-center text-slate-500">
                      PENDING RECEIPT — No Examination or Condonation receipts uploaded yet.
                    </td>
                  </tr>
                ) : (
                  otherReceipts.map((r) => (
                    <tr key={r.id}>
                      <td className="px-4 py-3 font-semibold">{r.feeCategory}</td>
                      <td className="px-4 py-3 tabular-nums">
                        {r.semesterNumber ? `Sem ${r.semesterNumber}` : '—'}
                      </td>
                      <td className="px-4 py-3 font-mono tabular-nums">
                        {formatDateDisplay(r.submittedAt)}
                      </td>
                      <td className="px-4 py-3">
                        <SubmissionStatusBadge status={r.status} />
                      </td>
                      <td className="px-4 py-3 max-w-[180px] truncate">{r.remarks || '—'}</td>
                      <td className="px-4 py-3 text-right">
                        <div className="inline-flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() =>
                              setPreview({
                                title: `${r.feeCategory} Receipt`,
                                file: r.file,
                                history: r.history,
                              })
                            }
                            className="rounded-md border border-[#e0e6ed] px-2 py-1 hover:bg-slate-50 dark:border-[#1b2e4b]"
                          >
                            View
                          </button>
                          {r.status === 'Rejected' && (
                            <button
                              type="button"
                              onClick={() => {
                                setActiveSlot({
                                  feeCategory: r.feeCategory,
                                  academicYearId: r.academicYearId,
                                  semesterNumber: r.semesterNumber,
                                  resubmitId: r.id,
                                });
                                setUploadFile(r.file || null);
                              }}
                              className="rounded-md bg-amber-600 px-2 py-1 text-white hover:bg-amber-700"
                            >
                              Resubmit
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </section>
      </div>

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

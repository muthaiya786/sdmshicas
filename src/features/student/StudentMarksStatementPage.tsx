import {useMemo, useState} from 'react';
import {BookOpen, CheckCircle2, Eye, RefreshCw, Upload} from 'lucide-react';
import {DocumentPreviewModal} from '../../components/ui/DocumentPreviewModal';
import {FileUploadField} from '../../components/ui/FileUploadField';
import {SubmissionStatusBadge} from '../../components/ui/StatusBadge';
import {useSdms} from '../../context/SdmsContext';
import {MarkDocumentKind, MarkStatementSubmission, ReviewHistoryEntry, StoredFileMeta} from '../../types/sdms';
import {formatDateDisplay} from '../../utils/fileValidation';

const ADDITIONAL_MARK_DOCS: MarkDocumentKind[] = [
  'Consolidated Mark Statement',
  'Provisional Mark Statement',
  'Degree Mark Sheet',
];

export function StudentMarksStatementPage() {
  const {state, currentStudent, submitMarkStatement} = useSdms();
  if (!currentStudent) return null;

  const prog = state.programmes.find((p) => p.id === currentStudent.programmeId);
  const semesterCount = prog?.semesterCount || (currentStudent.programmeType === 'PG' ? 4 : 6);
  const semesters = Array.from({length: semesterCount}, (_, i) => i + 1);

  const myMarks = useMemo(
    () => state.markStatements.filter((m) => m.studentId === currentStudent.id),
    [state.markStatements, currentStudent.id]
  );

  const [activeUpload, setActiveUpload] = useState<{
    documentKind: MarkDocumentKind;
    semesterNumber?: number;
    resubmitId?: string;
  } | null>(null);
  const [file, setFile] = useState<StoredFileMeta | null>(null);
  const [feedback, setFeedback] = useState<{ok: boolean; text: string} | null>(null);
  const [preview, setPreview] = useState<{
    title: string;
    file?: StoredFileMeta;
    history?: ReviewHistoryEntry[];
  } | null>(null);

  const handleUploadSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeUpload || !file) {
      setFeedback({ok: false, text: 'Please attach a valid JPEG mark statement.'});
      return;
    }
    const res = submitMarkStatement(
      currentStudent.id,
      {
        documentKind: activeUpload.documentKind,
        semesterNumber: activeUpload.semesterNumber,
        file,
      },
      activeUpload.resubmitId
    );
    setFeedback({ok: res.ok, text: res.message});
    if (res.ok) {
      setActiveUpload(null);
      setFile(null);
    }
  };

  const getSemesterRecord = (sem: number): MarkStatementSubmission | undefined =>
    myMarks.find((m) => m.documentKind === 'Semester Mark Statement' && m.semesterNumber === sem);

  const getAdditionalRecord = (kind: MarkDocumentKind): MarkStatementSubmission | undefined =>
    myMarks.find((m) => m.documentKind === kind);

  return (
    <div className="space-y-6">
      {/* Exact Student Identity Fields */}
      <section className="rounded-xl border border-[#e0e6ed] bg-white p-5 sm:p-6 dark:border-[#1b2e4b] dark:bg-[#0e1726]">
        <div className="mb-4 flex items-center gap-2.5 border-b border-[#e0e6ed] pb-3 dark:border-[#1b2e4b]">
          <BookOpen className="h-5 w-5 text-[#4361ee]" />
          <div>
            <h1 className="text-base font-bold text-[#0e1726] dark:text-white">
              Marks Statement — Candidate Details
            </h1>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Showing {semesterCount} semester sections configured for {currentStudent.programmeType}{' '}
              programme.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
          <div className="rounded-lg border border-[#e0e6ed] bg-[#f8fafc] p-3 dark:border-[#1b2e4b] dark:bg-[#060818]">
            <div className="text-[11px] font-medium text-slate-500">Candidate Name</div>
            <div className="mt-0.5 text-sm font-semibold text-[#0e1726] dark:text-white">
              {currentStudent.name}
            </div>
          </div>
          <div className="rounded-lg border border-[#e0e6ed] bg-[#f8fafc] p-3 dark:border-[#1b2e4b] dark:bg-[#060818]">
            <div className="text-[11px] font-medium text-slate-500">Degree</div>
            <div className="mt-0.5 text-sm font-semibold text-[#0e1726] dark:text-white">
              {prog?.degree || '—'}
            </div>
          </div>
          <div className="rounded-lg border border-[#e0e6ed] bg-[#f8fafc] p-3 dark:border-[#1b2e4b] dark:bg-[#060818]">
            <div className="text-[11px] font-medium text-slate-500">Branch</div>
            <div className="mt-0.5 text-sm font-semibold text-[#0e1726] dark:text-white">
              {prog?.branch || '—'}
            </div>
          </div>
          <div className="rounded-lg border border-[#e0e6ed] bg-[#f8fafc] p-3 dark:border-[#1b2e4b] dark:bg-[#060818]">
            <div className="text-[11px] font-medium text-slate-500">Date of Birth</div>
            <div className="mt-0.5 font-mono text-sm font-semibold tabular-nums text-[#0e1726] dark:text-white">
              {currentStudent.dateOfBirth || '—'}
            </div>
          </div>
          <div className="rounded-lg border border-[#e0e6ed] bg-[#f8fafc] p-3 dark:border-[#1b2e4b] dark:bg-[#060818]">
            <div className="text-[11px] font-medium text-slate-500">Register Number</div>
            <div className="mt-0.5 font-mono text-sm font-semibold tabular-nums text-[#0e1726] dark:text-white">
              {currentStudent.registerNumber}
            </div>
          </div>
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

      {activeUpload && (
        <section className="rounded-xl border border-[#4361ee] bg-white p-5 dark:bg-[#0e1726]">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="text-sm font-bold text-[#0e1726] dark:text-white">
              {activeUpload.resubmitId ? 'Resubmit' : 'Upload'} {activeUpload.documentKind}{' '}
              {activeUpload.semesterNumber ? `— Semester ${activeUpload.semesterNumber}` : ''}
            </h2>
            <button
              type="button"
              onClick={() => {
                setActiveUpload(null);
                setFile(null);
              }}
              className="text-xs font-medium text-slate-500 hover:text-slate-900 dark:hover:text-white"
            >
              Cancel
            </button>
          </div>
          <form onSubmit={handleUploadSubmit} className="space-y-4">
            <FileUploadField
              label="Mark Statement Upload"
              required
              value={file}
              onChange={(f) => setFile(f)}
              onPreview={(f) => setPreview({title: activeUpload.documentKind, file: f})}
            />
            <div className="flex justify-end">
              <button
                type="submit"
                className="inline-flex items-center gap-2 rounded-lg bg-[#4361ee] px-4 py-2 text-xs font-semibold text-white hover:bg-[#3651d4]"
              >
                <Upload className="h-3.5 w-3.5" />
                Submit Mark Statement
              </button>
            </div>
          </form>
        </section>
      )}

      {/* Semester Mark Statements */}
      <section className="rounded-xl border border-[#e0e6ed] bg-white dark:border-[#1b2e4b] dark:bg-[#0e1726]">
        <div className="border-b border-[#e0e6ed] px-5 py-3.5 dark:border-[#1b2e4b]">
          <h2 className="text-sm font-bold text-[#0e1726] dark:text-white">
            Semester Mark Statements ({currentStudent.programmeType} — {semesterCount} Semesters)
          </h2>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-[#e0e6ed] bg-[#f8fafc] text-slate-600 dark:border-[#1b2e4b] dark:bg-[#060818] dark:text-slate-300">
              <tr>
                <th className="px-4 py-3 font-semibold">Semester</th>
                <th className="px-4 py-3 font-semibold">Semester Mark Statement</th>
                <th className="px-4 py-3 font-semibold">Submission Date</th>
                <th className="px-4 py-3 font-semibold">Status</th>
                <th className="px-4 py-3 font-semibold">Admin Remarks</th>
                <th className="px-4 py-3 font-semibold text-right">Mark Statement Upload</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#e0e6ed] dark:divide-[#1b2e4b]">
              {semesters.map((sem) => {
                const rec = getSemesterRecord(sem);
                return (
                  <tr key={sem} className="hover:bg-slate-50 dark:hover:bg-[#1b2e4b]/30">
                    <td className="px-4 py-3 font-bold tabular-nums">Semester {sem}</td>
                    <td className="px-4 py-3">
                      {rec?.file ? (
                        <span className="font-medium text-[#0e1726] dark:text-white">
                          {rec.file.fileName}
                        </span>
                      ) : (
                        <span className="text-slate-400">Not uploaded</span>
                      )}
                    </td>
                    <td className="px-4 py-3 font-mono tabular-nums">
                      {rec?.submittedAt ? formatDateDisplay(rec.submittedAt) : '—'}
                    </td>
                    <td className="px-4 py-3">
                      <SubmissionStatusBadge status={rec?.status || 'Not Submitted'} />
                    </td>
                    <td className="px-4 py-3 max-w-[240px]">
                      {rec?.remarks ? (
                        <div>
                          <p>{rec.remarks}</p>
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
                                title: `Semester ${sem} Mark Statement`,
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
                              setActiveUpload({
                                documentKind: 'Semester Mark Statement',
                                semesterNumber: sem,
                              });
                              setFile(null);
                            }}
                            className="inline-flex items-center gap-1 rounded-md bg-[#4361ee] px-2.5 py-1 font-medium text-white hover:bg-[#3651d4]"
                          >
                            <Upload className="h-3 w-3" />
                            Upload
                          </button>
                        )}
                        {rec?.status === 'Rejected' && (
                          <button
                            type="button"
                            onClick={() => {
                              setActiveUpload({
                                documentKind: 'Semester Mark Statement',
                                semesterNumber: sem,
                                resubmitId: rec.id,
                              });
                              setFile(rec.file || null);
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

      {/* Additional Documents */}
      <section className="rounded-xl border border-[#e0e6ed] bg-white dark:border-[#1b2e4b] dark:bg-[#0e1726]">
        <div className="border-b border-[#e0e6ed] px-5 py-3.5 dark:border-[#1b2e4b]">
          <h2 className="text-sm font-bold text-[#0e1726] dark:text-white">
            Additional Mark Documents
          </h2>
        </div>

        <div className="grid grid-cols-1 gap-4 p-5 md:grid-cols-3">
          {ADDITIONAL_MARK_DOCS.map((kind) => {
            const rec = getAdditionalRecord(kind);
            return (
              <div
                key={kind}
                className="flex flex-col justify-between space-y-3 rounded-lg border border-[#e0e6ed] p-4 dark:border-[#1b2e4b]"
              >
                <div className="space-y-2">
                  <div className="flex items-start justify-between gap-2">
                    <h3 className="text-sm font-semibold text-[#0e1726] dark:text-white">{kind}</h3>
                    <SubmissionStatusBadge status={rec?.status || 'Not Submitted'} />
                  </div>
                  <div className="text-xs text-slate-500">
                    Submission Date: {rec?.submittedAt ? formatDateDisplay(rec.submittedAt) : '—'}
                  </div>
                  {rec?.remarks && (
                    <div className="text-xs text-slate-600 dark:text-slate-300">
                      Remarks: {rec.remarks}
                    </div>
                  )}
                </div>

                <div className="flex items-center gap-2 pt-2">
                  {rec?.file && (
                    <button
                      type="button"
                      onClick={() =>
                        setPreview({
                          title: kind,
                          file: rec.file,
                          history: rec.history,
                        })
                      }
                      className="inline-flex items-center gap-1 rounded-md border border-[#e0e6ed] px-2.5 py-1.5 text-xs font-medium hover:bg-slate-50 dark:border-[#1b2e4b]"
                    >
                      <Eye className="h-3.5 w-3.5" />
                      View
                    </button>
                  )}
                  {(!rec || rec.status === 'Rejected') && (
                    <button
                      type="button"
                      onClick={() => {
                        setActiveUpload({
                          documentKind: kind,
                          resubmitId: rec?.id,
                        });
                        setFile(rec?.file || null);
                      }}
                      className="inline-flex items-center gap-1 rounded-md bg-[#4361ee] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#3651d4]"
                    >
                      <Upload className="h-3.5 w-3.5" />
                      {rec ? 'Resubmit' : 'Upload'}
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </section>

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

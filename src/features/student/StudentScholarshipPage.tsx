import React, {useMemo, useState} from 'react';
import {CheckCircle2, Eye, FileBadge2, RefreshCw, Send} from 'lucide-react';
import {DocumentPreviewModal} from '../../components/ui/DocumentPreviewModal';
import {FileUploadField} from '../../components/ui/FileUploadField';
import {SubmissionStatusBadge} from '../../components/ui/StatusBadge';
import {useSdms} from '../../context/SdmsContext';
import {ReviewHistoryEntry, StoredFileMeta} from '../../types/sdms';
import {formatDateDisplay} from '../../utils/fileValidation';

export function StudentScholarshipPage() {
  const {state, currentStudent, submitScholarship} = useSdms();
  if (!currentStudent) return null;

  const scholarshipNames = useMemo(
    () => state.categories.filter((c) => c.group === 'scholarship_name' && c.isActive),
    [state.categories]
  );
  const scholarshipCategories = useMemo(
    () => state.categories.filter((c) => c.group === 'scholarship_category' && c.isActive),
    [state.categories]
  );
  const myScholarships = useMemo(
    () => state.scholarships.filter((s) => s.studentId === currentStudent.id),
    [state.scholarships, currentStudent.id]
  );

  const [resubmitId, setResubmitId] = useState<string | undefined>(undefined);
  const [scholarshipName, setScholarshipName] = useState(scholarshipNames[0]?.name || '');
  const [scholarshipCategory, setScholarshipCategory] = useState(scholarshipCategories[0]?.name || '');
  const [file, setFile] = useState<StoredFileMeta | null>(null);
  const [feedback, setFeedback] = useState<{ok: boolean; text: string} | null>(null);
  const [preview, setPreview] = useState<{
    title: string;
    file?: StoredFileMeta;
    history?: ReviewHistoryEntry[];
  } | null>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setFeedback(null);
    if (!scholarshipName || !scholarshipCategory || !file) {
      setFeedback({ok: false, text: 'Please select scholarship name, category, and upload the document.'});
      return;
    }

    const res = submitScholarship(
      currentStudent.id,
      {scholarshipName, scholarshipCategory, file},
      resubmitId
    );
    setFeedback({ok: res.ok, text: res.message});
    if (res.ok) {
      setResubmitId(undefined);
      setFile(null);
    }
  };

  const startResubmit = (id: string) => {
    const item = myScholarships.find((s) => s.id === id);
    if (!item) return;
    setResubmitId(id);
    setScholarshipName(item.scholarshipName);
    setScholarshipCategory(item.scholarshipCategory);
    setFile(item.file || null);
    setFeedback(null);
  };

  return (
    <div className="space-y-6">
      <section className="rounded-xl border border-[#e0e6ed] bg-white p-5 sm:p-6 dark:border-[#1b2e4b] dark:bg-[#0e1726]">
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3 border-b border-[#e0e6ed] pb-3.5 dark:border-[#1b2e4b]">
          <div className="flex items-center gap-2.5">
            <FileBadge2 className="h-5 w-5 text-[#4361ee]" />
            <div>
              <h1 className="text-base font-bold text-[#0e1726] dark:text-white">
                {resubmitId ? 'Correct & Resubmit Scholarship Document' : 'Scholarship Submission'}
              </h1>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Select from college-configured scholarship schemes and upload supporting documentation.
              </p>
            </div>
          </div>
          {resubmitId && (
            <button
              type="button"
              onClick={() => {
                setResubmitId(undefined);
                setFile(null);
              }}
              className="text-xs font-semibold text-slate-500 hover:text-slate-800 dark:hover:text-white"
            >
              Cancel Resubmission
            </button>
          )}
        </div>

        {feedback && (
          <div
            className={`mb-4 flex items-center gap-2 rounded-lg border px-4 py-2.5 text-xs ${
              feedback.ok
                ? 'border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-800/60 dark:bg-emerald-950/40 dark:text-emerald-300'
                : 'border-rose-200 bg-rose-50 text-rose-700 dark:border-rose-800/60 dark:bg-rose-950/40 dark:text-rose-300'
            }`}
          >
            <CheckCircle2 className="h-4 w-4 shrink-0" />
            <span>{feedback.text}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <label className="block text-sm font-medium">
                Scholarship Name <span className="text-rose-500">*</span>
              </label>
              <select
                required
                value={scholarshipName}
                onChange={(e) => setScholarshipName(e.target.value)}
                className="w-full rounded-lg border border-[#e0e6ed] bg-white px-3 py-2 text-sm dark:border-[#1b2e4b] dark:bg-[#060818]"
              >
                <option value="">Select Scholarship Name</option>
                {scholarshipNames.map((n) => (
                  <option key={n.id} value={n.name}>
                    {n.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-1.5">
              <label className="block text-sm font-medium">
                Scholarship Category <span className="text-rose-500">*</span>
              </label>
              <select
                required
                value={scholarshipCategory}
                onChange={(e) => setScholarshipCategory(e.target.value)}
                className="w-full rounded-lg border border-[#e0e6ed] bg-white px-3 py-2 text-sm dark:border-[#1b2e4b] dark:bg-[#060818]"
              >
                <option value="">Select Category</option>
                {scholarshipCategories.map((c) => (
                  <option key={c.id} value={c.name}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <FileUploadField
            label="Scholarship Document Upload"
            required
            value={file}
            onChange={(f) => setFile(f)}
            onPreview={(f) => setPreview({title: scholarshipName || 'Scholarship Document', file: f})}
          />

          <div className="flex justify-end">
            <button
              type="submit"
              className="inline-flex items-center gap-2 rounded-lg bg-[#4361ee] px-5 py-2 text-sm font-semibold text-white hover:bg-[#3651d4]"
            >
              <Send className="h-4 w-4" />
              {resubmitId ? 'Resubmit Scholarship' : 'Submit Scholarship'}
            </button>
          </div>
        </form>
      </section>

      <section className="rounded-xl border border-[#e0e6ed] bg-white dark:border-[#1b2e4b] dark:bg-[#0e1726]">
        <div className="border-b border-[#e0e6ed] px-5 py-3.5 dark:border-[#1b2e4b]">
          <h2 className="text-sm font-bold text-[#0e1726] dark:text-white">
            My Scholarship Submissions ({myScholarships.length})
          </h2>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-[#e0e6ed] bg-[#f8fafc] text-slate-600 dark:border-[#1b2e4b] dark:bg-[#060818] dark:text-slate-300">
              <tr>
                <th className="px-4 py-3 font-semibold">Scholarship Name</th>
                <th className="px-4 py-3 font-semibold">Scholarship Category</th>
                <th className="px-4 py-3 font-semibold">Submitted Date</th>
                <th className="px-4 py-3 font-semibold">Status</th>
                <th className="px-4 py-3 font-semibold">Admin Remarks</th>
                <th className="px-4 py-3 font-semibold text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#e0e6ed] dark:divide-[#1b2e4b]">
              {myScholarships.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-4 py-8 text-center text-slate-500">
                    No scholarship documents submitted yet.
                  </td>
                </tr>
              ) : (
                myScholarships.map((item) => (
                  <tr key={item.id} className="hover:bg-slate-50 dark:hover:bg-[#1b2e4b]/30">
                    <td className="px-4 py-3 font-semibold text-[#0e1726] dark:text-white">
                      {item.scholarshipName}
                    </td>
                    <td className="px-4 py-3">{item.scholarshipCategory}</td>
                    <td className="px-4 py-3 font-mono tabular-nums">
                      {formatDateDisplay(item.submittedAt)}
                    </td>
                    <td className="px-4 py-3">
                      <SubmissionStatusBadge status={item.status} />
                    </td>
                    <td className="px-4 py-3 max-w-[260px]">
                      {item.remarks ? (
                        <div>
                          <p className="text-slate-700 dark:text-slate-300">{item.remarks}</p>
                          <p className="text-[11px] text-slate-400">
                            {item.reviewedBy} · {formatDateDisplay(item.reviewedAt)}
                          </p>
                        </div>
                      ) : (
                        <span className="text-slate-400">—</span>
                      )}
                    </td>
                    <td className="px-4 py-3 text-right">
                      <div className="inline-flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() =>
                            setPreview({
                              title: item.scholarshipName,
                              file: item.file,
                              history: item.history,
                            })
                          }
                          className="inline-flex items-center gap-1 rounded-md border border-[#e0e6ed] px-2.5 py-1 font-medium hover:bg-slate-50 dark:border-[#1b2e4b] dark:hover:bg-[#1b2e4b]"
                        >
                          <Eye className="h-3.5 w-3.5" />
                          View
                        </button>
                        {item.status === 'Rejected' && (
                          <button
                            type="button"
                            onClick={() => startResubmit(item.id)}
                            className="inline-flex items-center gap-1 rounded-md bg-amber-600 px-2.5 py-1 font-medium text-white hover:bg-amber-700"
                          >
                            <RefreshCw className="h-3 w-3" />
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

import React, {useMemo, useState} from 'react';
import {Award, CheckCircle2, Eye, RefreshCw, Send} from 'lucide-react';
import {DocumentPreviewModal} from '../../components/ui/DocumentPreviewModal';
import {FileUploadField} from '../../components/ui/FileUploadField';
import {SubmissionStatusBadge} from '../../components/ui/StatusBadge';
import {useSdms} from '../../context/SdmsContext';
import {ReviewHistoryEntry, StoredFileMeta} from '../../types/sdms';
import {formatDateDisplay} from '../../utils/fileValidation';

export function StudentCertificatesPage() {
  const {state, currentStudent, submitCertificate} = useSdms();
  if (!currentStudent) return null;

  const categories = useMemo(
    () => state.categories.filter((c) => c.group === 'certificate' && c.isActive),
    [state.categories]
  );

  const myCerts = useMemo(
    () => state.certificates.filter((c) => c.studentId === currentStudent.id),
    [state.certificates, currentStudent.id]
  );

  const [resubmitId, setResubmitId] = useState<string | undefined>(undefined);
  const [certificateCategory, setCertificateCategory] = useState(categories[0]?.name || 'Sports');
  const [eventName, setEventName] = useState('');
  const [eventDate, setEventDate] = useState('');
  const [achievementPosition, setAchievementPosition] = useState('');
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
    if (!certificateCategory || !eventName.trim() || !eventDate || !achievementPosition.trim() || !file) {
      setFeedback({ok: false, text: 'Please fill all certificate fields and upload a valid JPEG file.'});
      return;
    }

    const res = submitCertificate(
      currentStudent.id,
      {
        certificateCategory,
        eventName: eventName.trim(),
        eventDate,
        achievementPosition: achievementPosition.trim(),
        file,
      },
      resubmitId
    );
    setFeedback({ok: res.ok, text: res.message});
    if (res.ok) {
      setResubmitId(undefined);
      setEventName('');
      setEventDate('');
      setAchievementPosition('');
      setFile(null);
    }
  };

  const startResubmit = (id: string) => {
    const item = myCerts.find((c) => c.id === id);
    if (!item) return;
    setResubmitId(id);
    setCertificateCategory(item.certificateCategory);
    setEventName(item.eventName);
    setEventDate(item.eventDate);
    setAchievementPosition(item.achievementPosition);
    setFile(item.file || null);
    setFeedback(null);
  };

  return (
    <div className="space-y-6">
      <section className="rounded-xl border border-[#e0e6ed] bg-white p-5 sm:p-6 dark:border-[#1b2e4b] dark:bg-[#0e1726]">
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3 border-b border-[#e0e6ed] pb-3.5 dark:border-[#1b2e4b]">
          <div className="flex items-center gap-2.5">
            <Award className="h-5 w-5 text-[#4361ee]" />
            <div>
              <h1 className="text-base font-bold text-[#0e1726] dark:text-white">
                {resubmitId ? 'Correct & Resubmit Certificate' : 'Submit Student Certificate'}
              </h1>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                All submissions enter Pending status until reviewed by Admin.
              </p>
            </div>
          </div>
          {resubmitId && (
            <button
              type="button"
              onClick={() => {
                setResubmitId(undefined);
                setEventName('');
                setEventDate('');
                setAchievementPosition('');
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
                Certificate Category <span className="text-rose-500">*</span>
              </label>
              <select
                required
                value={certificateCategory}
                onChange={(e) => setCertificateCategory(e.target.value)}
                className="w-full rounded-lg border border-[#e0e6ed] bg-white px-3 py-2 text-sm dark:border-[#1b2e4b] dark:bg-[#060818]"
              >
                {categories.map((cat) => (
                  <option key={cat.id} value={cat.name}>
                    {cat.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-1.5">
              <label className="block text-sm font-medium">
                Name of Sport / Event <span className="text-rose-500">*</span>
              </label>
              <input
                type="text"
                required
                value={eventName}
                onChange={(e) => setEventName(e.target.value)}
                placeholder="e.g. Inter-Collegiate Hackathon"
                className="w-full rounded-lg border border-[#e0e6ed] bg-white px-3 py-2 text-sm dark:border-[#1b2e4b] dark:bg-[#060818]"
              />
            </div>

            <div className="space-y-1.5">
              <label className="block text-sm font-medium">
                Event Date <span className="text-rose-500">*</span>
              </label>
              <input
                type="date"
                required
                value={eventDate}
                onChange={(e) => setEventDate(e.target.value)}
                className="w-full rounded-lg border border-[#e0e6ed] bg-white px-3 py-2 text-sm dark:border-[#1b2e4b] dark:bg-[#060818]"
              />
            </div>

            <div className="space-y-1.5">
              <label className="block text-sm font-medium">
                Achievement / Position <span className="text-rose-500">*</span>
              </label>
              <input
                type="text"
                required
                value={achievementPosition}
                onChange={(e) => setAchievementPosition(e.target.value)}
                placeholder="e.g. First Prize / Participation"
                className="w-full rounded-lg border border-[#e0e6ed] bg-white px-3 py-2 text-sm dark:border-[#1b2e4b] dark:bg-[#060818]"
              />
            </div>
          </div>

          <FileUploadField
            label="Certificate Upload"
            required
            value={file}
            onChange={(f) => setFile(f)}
            onPreview={(f) => setPreview({title: eventName || 'Certificate Preview', file: f})}
          />

          <div className="flex justify-end">
            <button
              type="submit"
              className="inline-flex items-center gap-2 rounded-lg bg-[#4361ee] px-5 py-2 text-sm font-semibold text-white hover:bg-[#3651d4]"
            >
              <Send className="h-4 w-4" />
              {resubmitId ? 'Resubmit Certificate' : 'Submit Certificate'}
            </button>
          </div>
        </form>
      </section>

      {/* Submitted Certificates Table */}
      <section className="rounded-xl border border-[#e0e6ed] bg-white dark:border-[#1b2e4b] dark:bg-[#0e1726]">
        <div className="border-b border-[#e0e6ed] px-5 py-3.5 dark:border-[#1b2e4b]">
          <h2 className="text-sm font-bold text-[#0e1726] dark:text-white">
            Submitted Certificates ({myCerts.length})
          </h2>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-[#e0e6ed] bg-[#f8fafc] text-slate-600 dark:border-[#1b2e4b] dark:bg-[#060818] dark:text-slate-300">
              <tr>
                <th className="px-4 py-3 font-semibold">Category</th>
                <th className="px-4 py-3 font-semibold">Name of Sport / Event</th>
                <th className="px-4 py-3 font-semibold">Event Date</th>
                <th className="px-4 py-3 font-semibold">Achievement / Position</th>
                <th className="px-4 py-3 font-semibold">Status</th>
                <th className="px-4 py-3 font-semibold">Admin Remarks</th>
                <th className="px-4 py-3 font-semibold text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#e0e6ed] dark:divide-[#1b2e4b]">
              {myCerts.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-4 py-8 text-center text-slate-500">
                    No certificates submitted yet.
                  </td>
                </tr>
              ) : (
                myCerts.map((cert) => (
                  <tr key={cert.id} className="hover:bg-slate-50 dark:hover:bg-[#1b2e4b]/30">
                    <td className="px-4 py-3 font-medium">{cert.certificateCategory}</td>
                    <td className="px-4 py-3 font-semibold text-[#0e1726] dark:text-white">
                      {cert.eventName}
                    </td>
                    <td className="px-4 py-3 font-mono tabular-nums">{cert.eventDate}</td>
                    <td className="px-4 py-3">{cert.achievementPosition}</td>
                    <td className="px-4 py-3">
                      <SubmissionStatusBadge status={cert.status} />
                    </td>
                    <td className="px-4 py-3 max-w-[220px]">
                      {cert.remarks ? (
                        <div>
                          <p className="text-slate-700 dark:text-slate-300">{cert.remarks}</p>
                          <p className="text-[11px] text-slate-400">
                            {cert.reviewedBy} · {formatDateDisplay(cert.reviewedAt)}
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
                              title: cert.eventName,
                              file: cert.file,
                              history: cert.history,
                            })
                          }
                          className="inline-flex items-center gap-1 rounded-md border border-[#e0e6ed] px-2.5 py-1 font-medium hover:bg-slate-50 dark:border-[#1b2e4b] dark:hover:bg-[#1b2e4b]"
                        >
                          <Eye className="h-3.5 w-3.5" />
                          View
                        </button>
                        {cert.status === 'Rejected' && (
                          <button
                            type="button"
                            onClick={() => startResubmit(cert.id)}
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

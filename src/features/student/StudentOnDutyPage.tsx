import React, {useMemo, useState} from 'react';
import {CheckCircle2, ClipboardCheck, Eye, Info, RefreshCw, Send} from 'lucide-react';
import {DocumentPreviewModal} from '../../components/ui/DocumentPreviewModal';
import {FileUploadField} from '../../components/ui/FileUploadField';
import {SubmissionStatusBadge} from '../../components/ui/StatusBadge';
import {useSdms} from '../../context/SdmsContext';
import {ReviewHistoryEntry, StoredFileMeta} from '../../types/sdms';
import {formatDateDisplay, getDayNameFromDate} from '../../utils/fileValidation';

export function StudentOnDutyPage() {
  const {state, currentStudent, submitOnDuty} = useSdms();
  if (!currentStudent) return null;

  const eventCategories = useMemo(
    () => state.categories.filter((c) => c.group === 'od_event' && c.isActive),
    [state.categories]
  );

  const myOdList = useMemo(
    () => state.odSubmissions.filter((o) => o.studentId === currentStudent.id),
    [state.odSubmissions, currentStudent.id]
  );

  const [resubmitId, setResubmitId] = useState<string | undefined>(undefined);
  const [date, setDate] = useState('');
  const [day, setDay] = useState('');
  const [eventName, setEventName] = useState('');
  const [eventCategory, setEventCategory] = useState(eventCategories[0]?.name || '');
  const [participationCert, setParticipationCert] = useState<StoredFileMeta | null>(null);
  const [achievementCert, setAchievementCert] = useState<StoredFileMeta | null>(null);
  const [description, setDescription] = useState('');
  const [feedback, setFeedback] = useState<{ok: boolean; text: string} | null>(null);
  const [preview, setPreview] = useState<{
    title: string;
    file?: StoredFileMeta;
    history?: ReviewHistoryEntry[];
  } | null>(null);

  const handleDateChange = (val: string) => {
    setDate(val);
    const derived = getDayNameFromDate(val);
    if (derived) setDay(derived);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setFeedback(null);
    if (!date || !day || !eventName.trim() || !eventCategory || !participationCert || !description.trim()) {
      setFeedback({
        ok: false,
        text: 'Please fill Date, Day, Event Name, Event Category, Description, and upload Participation Certificate.',
      });
      return;
    }

    const res = submitOnDuty(
      currentStudent.id,
      {
        date,
        day,
        eventName: eventName.trim(),
        eventCategory,
        participationCertificate: participationCert,
        achievementCertificate: achievementCert || undefined,
        description: description.trim(),
      },
      resubmitId
    );
    setFeedback({ok: res.ok, text: res.message});
    if (res.ok) {
      setResubmitId(undefined);
      setDate('');
      setDay('');
      setEventName('');
      setParticipationCert(null);
      setAchievementCert(null);
      setDescription('');
    }
  };

  const startResubmit = (id: string) => {
    const item = myOdList.find((o) => o.id === id);
    if (!item) return;
    setResubmitId(id);
    setDate(item.date);
    setDay(item.day);
    setEventName(item.eventName);
    setEventCategory(item.eventCategory);
    setParticipationCert(item.participationCertificate || null);
    setAchievementCert(item.achievementCertificate || null);
    setDescription(item.description);
    setFeedback(null);
  };

  return (
    <div className="space-y-6">
      <section className="rounded-xl border border-[#e0e6ed] bg-white p-5 sm:p-6 dark:border-[#1b2e4b] dark:bg-[#0e1726]">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3 border-b border-[#e0e6ed] pb-3.5 dark:border-[#1b2e4b]">
          <div className="flex items-center gap-2.5">
            <ClipboardCheck className="h-5 w-5 text-[#4361ee]" />
            <div>
              <h1 className="text-base font-bold text-[#0e1726] dark:text-white">
                {resubmitId ? 'Correct & Resubmit On Duty Entry' : 'On Duty Entry Submission'}
              </h1>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Provide complete event details and attach supporting Participation / Achievement
                certificates.
              </p>
            </div>
          </div>
          {resubmitId && (
            <button
              type="button"
              onClick={() => setResubmitId(undefined)}
              className="text-xs font-semibold text-slate-500 hover:text-slate-900 dark:hover:text-white"
            >
              Cancel Resubmission
            </button>
          )}
        </div>

        <div className="mb-4 flex items-start gap-2 rounded-lg border border-sky-200 bg-sky-50 px-4 py-2.5 text-xs text-sky-800 dark:border-sky-900/60 dark:bg-sky-950/30 dark:text-sky-300">
          <Info className="mt-0.5 h-4 w-4 shrink-0" />
          <span>
            Note: Submitting or approving an On Duty entry does not automatically modify your
            attendance sheet. Attendance is updated separately by Admin after college approval.
          </span>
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
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <div className="space-y-1.5">
              <label className="block text-sm font-medium">
                Date <span className="text-rose-500">*</span>
              </label>
              <input
                type="date"
                required
                value={date}
                onChange={(e) => handleDateChange(e.target.value)}
                className="w-full rounded-lg border border-[#e0e6ed] bg-white px-3 py-2 text-sm dark:border-[#1b2e4b] dark:bg-[#060818]"
              />
            </div>

            <div className="space-y-1.5">
              <label className="block text-sm font-medium">
                Day <span className="text-rose-500">*</span>
              </label>
              <select
                required
                value={day}
                onChange={(e) => setDay(e.target.value)}
                className="w-full rounded-lg border border-[#e0e6ed] bg-white px-3 py-2 text-sm dark:border-[#1b2e4b] dark:bg-[#060818]"
              >
                <option value="">Select Day</option>
                {['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'].map(
                  (d) => (
                    <option key={d} value={d}>
                      {d}
                    </option>
                  )
                )}
              </select>
            </div>

            <div className="space-y-1.5">
              <label className="block text-sm font-medium">
                Event Name <span className="text-rose-500">*</span>
              </label>
              <input
                type="text"
                required
                value={eventName}
                onChange={(e) => setEventName(e.target.value)}
                placeholder="e.g. National Coding Symposium"
                className="w-full rounded-lg border border-[#e0e6ed] bg-white px-3 py-2 text-sm dark:border-[#1b2e4b] dark:bg-[#060818]"
              />
            </div>

            <div className="space-y-1.5">
              <label className="block text-sm font-medium">
                Event Category <span className="text-rose-500">*</span>
              </label>
              <select
                required
                value={eventCategory}
                onChange={(e) => setEventCategory(e.target.value)}
                className="w-full rounded-lg border border-[#e0e6ed] bg-white px-3 py-2 text-sm dark:border-[#1b2e4b] dark:bg-[#060818]"
              >
                <option value="">Select Event Category</option>
                {eventCategories.map((c) => (
                  <option key={c.id} value={c.name}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
            <FileUploadField
              label="Participation Certificate"
              required
              value={participationCert}
              onChange={(f) => setParticipationCert(f)}
              onPreview={(f) => setPreview({title: 'Participation Certificate', file: f})}
            />

            <FileUploadField
              label="Certificate of Achievement (if available)"
              value={achievementCert}
              onChange={(f) => setAchievementCert(f)}
              onPreview={(f) => setPreview({title: 'Certificate of Achievement', file: f})}
            />
          </div>

          <div className="space-y-1.5">
            <label className="block text-sm font-medium">
              Description <span className="text-rose-500">*</span>
            </label>
            <textarea
              rows={3}
              required
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Describe venue, organizer, hours attended, or achievement details..."
              className="w-full rounded-lg border border-[#e0e6ed] bg-white px-3 py-2 text-sm dark:border-[#1b2e4b] dark:bg-[#060818]"
            />
          </div>

          <div className="flex justify-end">
            <button
              type="submit"
              className="inline-flex items-center gap-2 rounded-lg bg-[#4361ee] px-5 py-2 text-sm font-semibold text-white hover:bg-[#3651d4]"
            >
              <Send className="h-4 w-4" />
              {resubmitId ? 'Resubmit On Duty Entry' : 'Submit On Duty Entry'}
            </button>
          </div>
        </form>
      </section>

      <section className="rounded-xl border border-[#e0e6ed] bg-white dark:border-[#1b2e4b] dark:bg-[#0e1726]">
        <div className="border-b border-[#e0e6ed] px-5 py-3.5 dark:border-[#1b2e4b]">
          <h2 className="text-sm font-bold text-[#0e1726] dark:text-white">
            On Duty Submission History ({myOdList.length})
          </h2>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-[#e0e6ed] bg-[#f8fafc] text-slate-600 dark:border-[#1b2e4b] dark:bg-[#060818] dark:text-slate-300">
              <tr>
                <th className="px-4 py-3 font-semibold">Date & Day</th>
                <th className="px-4 py-3 font-semibold">Event Name</th>
                <th className="px-4 py-3 font-semibold">Event Category</th>
                <th className="px-4 py-3 font-semibold">Description</th>
                <th className="px-4 py-3 font-semibold">Status</th>
                <th className="px-4 py-3 font-semibold">Admin Remarks</th>
                <th className="px-4 py-3 font-semibold text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#e0e6ed] dark:divide-[#1b2e4b]">
              {myOdList.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-4 py-8 text-center text-slate-500">
                    No On Duty submissions yet.
                  </td>
                </tr>
              ) : (
                myOdList.map((od) => (
                  <tr key={od.id} className="hover:bg-slate-50 dark:hover:bg-[#1b2e4b]/30">
                    <td className="px-4 py-3 whitespace-nowrap">
                      <div className="font-mono tabular-nums font-semibold">{od.date}</div>
                      <div className="text-[11px] text-slate-500">{od.day}</div>
                    </td>
                    <td className="px-4 py-3 font-semibold text-[#0e1726] dark:text-white">
                      {od.eventName}
                    </td>
                    <td className="px-4 py-3">{od.eventCategory}</td>
                    <td className="px-4 py-3 max-w-[200px] truncate">{od.description}</td>
                    <td className="px-4 py-3">
                      <SubmissionStatusBadge status={od.status} />
                    </td>
                    <td className="px-4 py-3 max-w-[220px]">
                      {od.remarks ? (
                        <div>
                          <p>{od.remarks}</p>
                          <p className="text-[11px] text-slate-400">
                            {od.reviewedBy} · {formatDateDisplay(od.reviewedAt)}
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
                              title: `${od.eventName} — Participation Certificate`,
                              file: od.participationCertificate,
                              history: od.history,
                            })
                          }
                          className="inline-flex items-center gap-1 rounded-md border border-[#e0e6ed] px-2.5 py-1 font-medium hover:bg-slate-50 dark:border-[#1b2e4b] dark:hover:bg-[#1b2e4b]"
                        >
                          <Eye className="h-3.5 w-3.5" />
                          View
                        </button>
                        {od.status === 'Rejected' && (
                          <button
                            type="button"
                            onClick={() => startResubmit(od.id)}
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

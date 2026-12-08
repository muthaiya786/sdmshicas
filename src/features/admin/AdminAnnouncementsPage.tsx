import React, {useState} from 'react';
import {CheckCircle2, Megaphone, Plus, Power, Trash2} from 'lucide-react';
import {AccountStatusBadge} from '../../components/ui/StatusBadge';
import {useSdms} from '../../context/SdmsContext';

export function AdminAnnouncementsPage() {
  const {state, addAnnouncement, toggleAnnouncementStatus, deleteAnnouncement} = useSdms();

  const [title, setTitle] = useState('');
  const [message, setMessage] = useState('');
  const [audienceType, setAudienceType] = useState<'all' | 'department' | 'programme' | 'class'>('all');
  const [audienceId, setAudienceId] = useState('');
  const [publishDate, setPublishDate] = useState(new Date().toISOString().slice(0, 10));
  const [expiryDate, setExpiryDate] = useState('2027-01-31');
  const [feedback, setFeedback] = useState<string | null>(null);

  const handlePublish = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !message.trim()) return;

    let audienceLabel = 'All Students';
    if (audienceType === 'department') {
      audienceLabel = state.departments.find((d) => d.id === audienceId)?.name || 'Department';
    } else if (audienceType === 'programme') {
      audienceLabel = state.programmes.find((p) => p.id === audienceId)?.courseName || 'Programme';
    } else if (audienceType === 'class') {
      const c = state.classes.find((cl) => cl.id === audienceId);
      audienceLabel = c ? `${c.className} ${c.section}` : 'Class';
    }

    const res = addAnnouncement({
      title: title.trim(),
      message: message.trim(),
      audienceType,
      audienceId: audienceType === 'all' ? undefined : audienceId,
      audienceLabel,
      publishDate,
      expiryDate,
      isActive: true,
    });

    if (res.ok) {
      setTitle('');
      setMessage('');
      setFeedback(res.message);
    }
  };

  return (
    <div className="space-y-6">
      <section className="rounded-xl border border-[#e0e6ed] bg-white p-5 sm:p-6 dark:border-[#1b2e4b] dark:bg-[#0e1726]">
        <div className="mb-4 flex items-center gap-2.5 border-b border-[#e0e6ed] pb-3 dark:border-[#1b2e4b]">
          <Megaphone className="h-5 w-5 text-[#4361ee]" />
          <div>
            <h1 className="text-base font-bold text-[#0e1726] dark:text-white">
              Publish Admin Announcement
            </h1>
            <p className="text-xs text-slate-500">
              Active announcements appear in the Student Dashboard notification area.
            </p>
          </div>
        </div>

        {feedback && (
          <div className="mb-4 flex items-center gap-2 rounded-lg border border-emerald-200 bg-emerald-50 px-3.5 py-2 text-xs text-emerald-700 dark:border-emerald-800/60 dark:bg-emerald-950/40 dark:text-emerald-300">
            <CheckCircle2 className="h-4 w-4 shrink-0" />
            <span>{feedback}</span>
          </div>
        )}

        <form onSubmit={handlePublish} className="space-y-4">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <div className="space-y-1 sm:col-span-2">
              <label className="text-xs font-semibold">Title *</label>
              <input
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Announcement headline"
                className="w-full rounded-lg border border-[#e0e6ed] bg-white px-3 py-2 text-sm dark:border-[#1b2e4b] dark:bg-[#060818]"
              />
            </div>

            <div className="space-y-1">
              <label className="text-xs font-semibold">Audience</label>
              <select
                value={audienceType}
                onChange={(e) => {
                  const next = e.target.value as typeof audienceType;
                  setAudienceType(next);
                  if (next === 'department') setAudienceId(state.departments[0]?.id || '');
                  else if (next === 'programme') setAudienceId(state.programmes[0]?.id || '');
                  else if (next === 'class') setAudienceId(state.classes[0]?.id || '');
                  else setAudienceId('');
                }}
                className="w-full rounded-lg border border-[#e0e6ed] bg-white px-3 py-2 text-sm dark:border-[#1b2e4b] dark:bg-[#060818]"
              >
                <option value="all">All Students</option>
                <option value="department">Selected Department</option>
                <option value="programme">Selected Programme</option>
                <option value="class">Selected Class</option>
              </select>
            </div>

            {audienceType !== 'all' && (
              <div className="space-y-1">
                <label className="text-xs font-semibold">Target Group</label>
                <select
                  value={audienceId}
                  onChange={(e) => setAudienceId(e.target.value)}
                  className="w-full rounded-lg border border-[#e0e6ed] bg-white px-3 py-2 text-sm dark:border-[#1b2e4b] dark:bg-[#060818]"
                >
                  {audienceType === 'department' &&
                    state.departments.map((d) => (
                      <option key={d.id} value={d.id}>
                        {d.name}
                      </option>
                    ))}
                  {audienceType === 'programme' &&
                    state.programmes.map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.courseName}
                      </option>
                    ))}
                  {audienceType === 'class' &&
                    state.classes.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.className} {c.section}
                      </option>
                    ))}
                </select>
              </div>
            )}

            <div className="space-y-1">
              <label className="text-xs font-semibold">Publish Date</label>
              <input
                type="date"
                value={publishDate}
                onChange={(e) => setPublishDate(e.target.value)}
                className="w-full rounded-lg border border-[#e0e6ed] bg-white px-3 py-2 text-sm dark:border-[#1b2e4b] dark:bg-[#060818]"
              />
            </div>

            <div className="space-y-1">
              <label className="text-xs font-semibold">Expiry Date</label>
              <input
                type="date"
                value={expiryDate}
                onChange={(e) => setExpiryDate(e.target.value)}
                className="w-full rounded-lg border border-[#e0e6ed] bg-white px-3 py-2 text-sm dark:border-[#1b2e4b] dark:bg-[#060818]"
              />
            </div>
          </div>

          <div className="space-y-1">
            <label className="text-xs font-semibold">Message *</label>
            <textarea
              rows={3}
              required
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="Write official notice details..."
              className="w-full rounded-lg border border-[#e0e6ed] bg-white px-3 py-2 text-sm dark:border-[#1b2e4b] dark:bg-[#060818]"
            />
          </div>

          <div className="flex justify-end">
            <button
              type="submit"
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#4361ee] px-4 py-2 text-xs font-semibold text-white hover:bg-[#3651d4]"
            >
              <Plus className="h-4 w-4" />
              Publish Announcement
            </button>
          </div>
        </form>
      </section>

      <section className="rounded-xl border border-[#e0e6ed] bg-white dark:border-[#1b2e4b] dark:bg-[#0e1726]">
        <div className="border-b border-[#e0e6ed] px-5 py-3.5 dark:border-[#1b2e4b]">
          <h2 className="text-sm font-bold">Published Announcements ({state.announcements.length})</h2>
        </div>
        <div className="divide-y divide-[#e0e6ed] dark:divide-[#1b2e4b]">
          {state.announcements.map((a) => (
            <div key={a.id} className="flex flex-wrap items-start justify-between gap-4 p-5">
              <div className="space-y-1 max-w-2xl">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-sm font-bold text-[#0e1726] dark:text-white">{a.title}</span>
                  <AccountStatusBadge status={a.isActive ? 'active' : 'inactive'} />
                </div>
                <p className="text-xs text-slate-600 dark:text-slate-300">{a.message}</p>
                <div className="text-[11px] text-slate-400">
                  Audience: {a.audienceLabel} · Publish: {a.publishDate} · Expiry: {a.expiryDate}
                </div>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => toggleAnnouncementStatus(a.id)}
                  className="inline-flex items-center gap-1 rounded-md border border-[#e0e6ed] px-2.5 py-1.5 text-xs font-medium hover:bg-slate-50 dark:border-[#1b2e4b]"
                >
                  <Power className="h-3.5 w-3.5" />
                  {a.isActive ? 'Deactivate' : 'Activate'}
                </button>
                <button
                  type="button"
                  onClick={() => deleteAnnouncement(a.id)}
                  className="rounded-md border border-[#e0e6ed] p-1.5 text-rose-600 hover:bg-rose-50 dark:border-[#1b2e4b]"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}

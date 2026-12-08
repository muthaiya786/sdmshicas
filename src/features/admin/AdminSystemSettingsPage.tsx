import React, {useState} from 'react';
import {CheckCircle2, Download, RotateCcw, Save, Settings, Upload} from 'lucide-react';
import {useSdms} from '../../context/SdmsContext';

export function AdminSystemSettingsPage() {
  const {state, updateSettings, exportBackupJson, importBackupJson, resetDemoData} = useSdms();

  const [institutionName, setInstitutionName] = useState(state.settings.institutionName);
  const [enforceJpegOnly, setEnforceJpegOnly] = useState(state.settings.uploadPolicy.enforceJpegOnly);
  const [enforceSizeRange, setEnforceSizeRange] = useState(state.settings.uploadPolicy.enforceSizeRange);
  const [minKb, setMinKb] = useState(state.settings.uploadPolicy.minKb);
  const [maxKb, setMaxKb] = useState(state.settings.uploadPolicy.maxKb);

  const [openingDate, setOpeningDate] = useState(state.settings.attendancePolicy.openingDate);
  const [closingDate, setClosingDate] = useState(state.settings.attendancePolicy.closingDate);
  const [countOdAsPresent, setCountOdAsPresent] = useState(
    state.settings.attendancePolicy.countOdAsPresent
  );
  const [calculationMode, setCalculationMode] = useState(
    state.settings.attendancePolicy.calculationMode
  );

  const [feedback, setFeedback] = useState<{ok: boolean; text: string} | null>(null);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    const res = updateSettings({
      institutionName: institutionName.trim() || '[College Name — Demo Configuration]',
      uploadPolicy: {enforceJpegOnly, enforceSizeRange, minKb, maxKb},
      attendancePolicy: {openingDate, closingDate, countOdAsPresent, calculationMode},
    });
    setFeedback({ok: res.ok, text: res.message});
  };

  const handleDownloadBackup = () => {
    const json = exportBackupJson();
    const blob = new Blob([json], {type: 'application/json'});
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `sdms-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleRestoreFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const text = await file.text();
    const res = importBackupJson(text);
    setFeedback({ok: res.ok, text: res.message});
    e.target.value = '';
  };

  return (
    <div className="space-y-6">
      <section className="rounded-xl border border-[#e0e6ed] bg-white p-5 sm:p-6 dark:border-[#1b2e4b] dark:bg-[#0e1726]">
        <div className="mb-5 flex items-center gap-3 border-b border-[#e0e6ed] pb-3 dark:border-[#1b2e4b]">
          <Settings className="h-5 w-5 text-[#4361ee]" />
          <div>
            <h1 className="text-base font-bold text-[#0e1726] dark:text-white">
              System Settings, Upload Policy & Backup
            </h1>
            <p className="text-xs text-slate-500">
              Configure upload validation policy (source default: JPEG 50–100 KB), attendance formula,
              and JSON backup/restore.
            </p>
          </div>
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

        <form onSubmit={handleSave} className="space-y-6">
          <div className="space-y-1.5">
            <label className="text-xs font-semibold">Institution Display Name</label>
            <input
              type="text"
              value={institutionName}
              onChange={(e) => setInstitutionName(e.target.value)}
              className="w-full max-w-lg rounded-lg border border-[#e0e6ed] bg-white px-3 py-2 text-sm dark:border-[#1b2e4b] dark:bg-[#060818]"
            />
          </div>

          <div className="border-t border-[#e0e6ed] pt-5 dark:border-[#1b2e4b]">
            <h2 className="mb-3 text-sm font-bold">Upload Policy Configuration</h2>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
              <label className="flex items-center gap-2 rounded-lg border border-[#e0e6ed] p-3 text-xs dark:border-[#1b2e4b]">
                <input
                  type="checkbox"
                  checked={enforceJpegOnly}
                  onChange={(e) => setEnforceJpegOnly(e.target.checked)}
                />
                Enforce JPEG Only (.jpg / .jpeg)
              </label>
              <label className="flex items-center gap-2 rounded-lg border border-[#e0e6ed] p-3 text-xs dark:border-[#1b2e4b]">
                <input
                  type="checkbox"
                  checked={enforceSizeRange}
                  onChange={(e) => setEnforceSizeRange(e.target.checked)}
                />
                Enforce File Size Range
              </label>
              <div className="space-y-1">
                <label className="text-xs font-semibold">Minimum KB</label>
                <input
                  type="number"
                  value={minKb}
                  onChange={(e) => setMinKb(Number(e.target.value))}
                  className="w-full rounded-lg border border-[#e0e6ed] px-3 py-2 text-xs dark:border-[#1b2e4b] dark:bg-[#060818]"
                />
              </div>
              <div className="space-y-1">
                <label className="text-xs font-semibold">Maximum KB</label>
                <input
                  type="number"
                  value={maxKb}
                  onChange={(e) => setMaxKb(Number(e.target.value))}
                  className="w-full rounded-lg border border-[#e0e6ed] px-3 py-2 text-xs dark:border-[#1b2e4b] dark:bg-[#060818]"
                />
              </div>
            </div>
          </div>

          <div className="border-t border-[#e0e6ed] pt-5 dark:border-[#1b2e4b]">
            <h2 className="mb-3 text-sm font-bold">Attendance Percentage & Window Configuration</h2>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
              <div className="space-y-1">
                <label className="text-xs font-semibold">Opening Date</label>
                <input
                  type="date"
                  value={openingDate}
                  onChange={(e) => setOpeningDate(e.target.value)}
                  className="w-full rounded-lg border border-[#e0e6ed] px-3 py-2 text-xs dark:border-[#1b2e4b] dark:bg-[#060818]"
                />
              </div>
              <div className="space-y-1">
                <label className="text-xs font-semibold">Closing Date</label>
                <input
                  type="date"
                  value={closingDate}
                  onChange={(e) => setClosingDate(e.target.value)}
                  className="w-full rounded-lg border border-[#e0e6ed] px-3 py-2 text-xs dark:border-[#1b2e4b] dark:bg-[#060818]"
                />
              </div>
              <div className="space-y-1">
                <label className="text-xs font-semibold">Percentage Formula Mode</label>
                <select
                  value={calculationMode}
                  onChange={(e) =>
                    setCalculationMode(e.target.value as 'daily_majority' | 'hourly_periods')
                  }
                  className="w-full rounded-lg border border-[#e0e6ed] px-3 py-2 text-xs dark:border-[#1b2e4b] dark:bg-[#060818]"
                >
                  <option value="daily_majority">Daily Working Days</option>
                  <option value="hourly_periods">Hourly Periods (6 Slots)</option>
                </select>
              </div>
              <label className="flex items-center gap-2 rounded-lg border border-[#e0e6ed] p-3 text-xs dark:border-[#1b2e4b]">
                <input
                  type="checkbox"
                  checked={countOdAsPresent}
                  onChange={(e) => setCountOdAsPresent(e.target.checked)}
                />
                Count On Duty (OD) as Present
              </label>
            </div>
          </div>

          <div className="flex justify-end">
            <button
              type="submit"
              className="inline-flex items-center gap-2 rounded-lg bg-[#4361ee] px-5 py-2 text-xs font-semibold text-white hover:bg-[#3651d4]"
            >
              <Save className="h-4 w-4" />
              Save System Settings
            </button>
          </div>
        </form>
      </section>

      {/* Backup & Restore */}
      <section className="rounded-xl border border-[#e0e6ed] bg-white p-5 sm:p-6 dark:border-[#1b2e4b] dark:bg-[#0e1726]">
        <h2 className="text-sm font-bold text-[#0e1726] dark:text-white">
          Database Backup, Restore & Demo Reset
        </h2>
        <p className="mt-1 text-xs text-slate-500">
          Export the full SDMS database to JSON, restore a saved snapshot, or reset to initial demo
          seed data.
        </p>

        <div className="mt-4 flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={handleDownloadBackup}
            className="inline-flex items-center gap-2 rounded-lg border border-[#e0e6ed] bg-white px-4 py-2 text-xs font-semibold hover:bg-slate-50 dark:border-[#1b2e4b] dark:bg-[#060818]"
          >
            <Download className="h-4 w-4 text-[#4361ee]" />
            Export Backup JSON
          </button>

          <label className="inline-flex cursor-pointer items-center gap-2 rounded-lg border border-[#e0e6ed] bg-white px-4 py-2 text-xs font-semibold hover:bg-slate-50 dark:border-[#1b2e4b] dark:bg-[#060818]">
            <Upload className="h-4 w-4 text-emerald-600" />
            Restore Backup JSON
            <input type="file" accept=".json" className="hidden" onChange={handleRestoreFile} />
          </label>

          <button
            type="button"
            onClick={() => {
              resetDemoData();
              setFeedback({ok: true, text: 'Demo data restored to initial defaults.'});
            }}
            className="inline-flex items-center gap-2 rounded-lg border border-rose-200 bg-rose-50 px-4 py-2 text-xs font-semibold text-rose-700 hover:bg-rose-100 dark:border-rose-900/60 dark:bg-rose-950/40 dark:text-rose-300"
          >
            <RotateCcw className="h-4 w-4" />
            Reset Demo Seed Data
          </button>
        </div>
      </section>
    </div>
  );
}

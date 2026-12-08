import {useMemo, useState} from 'react';
import {CalendarCheck, Info, Lock} from 'lucide-react';
import {AttendanceStatusBadge} from '../../components/ui/StatusBadge';
import {useSdms} from '../../context/SdmsContext';
import {calculateAttendanceSummary} from '../../utils/fileValidation';

export function StudentAttendancePage() {
  const {state, currentStudent} = useSdms();
  if (!currentStudent) return null;

  const [monthFilter, setMonthFilter] = useState('');

  const myRecords = useMemo(() => {
    return [...state.attendanceRecords]
      .filter((r) => r.studentId === currentStudent.id)
      .sort((a, b) => b.date.localeCompare(a.date));
  }, [state.attendanceRecords, currentStudent.id]);

  const filteredRecords = useMemo(() => {
    if (!monthFilter) return myRecords;
    return myRecords.filter((r) => r.date.startsWith(monthFilter));
  }, [myRecords, monthFilter]);

  const summary = useMemo(
    () => calculateAttendanceSummary(myRecords, state.settings.attendancePolicy),
    [myRecords, state.settings.attendancePolicy]
  );

  return (
    <div className="space-y-6">
      {/* Read-Only Banner */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#e0e6ed] bg-white px-5 py-4 dark:border-[#1b2e4b] dark:bg-[#0e1726]">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-[#4361ee]/10 text-[#4361ee]">
            <CalendarCheck className="h-5 w-5" />
          </div>
          <div>
            <h1 className="text-base font-bold text-[#0e1726] dark:text-white">
              Attendance Summary & History
            </h1>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              {currentStudent.name} · Register No: {currentStudent.registerNumber}
            </p>
          </div>
        </div>
        <div className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-medium text-slate-600 dark:border-[#1b2e4b] dark:bg-[#060818] dark:text-slate-300">
          <Lock className="h-3.5 w-3.5" />
          Read-Only (Admin Managed)
        </div>
      </div>

      {/* Exact 7 Summary Fields */}
      <section className="grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-7">
        <div className="rounded-xl border border-[#e0e6ed] bg-white p-4 dark:border-[#1b2e4b] dark:bg-[#0e1726]">
          <div className="text-[11px] font-medium text-slate-500">Opening Date</div>
          <div className="mt-1 font-mono text-sm font-bold tabular-nums text-[#0e1726] dark:text-white">
            {summary.openingDate}
          </div>
        </div>
        <div className="rounded-xl border border-[#e0e6ed] bg-white p-4 dark:border-[#1b2e4b] dark:bg-[#0e1726]">
          <div className="text-[11px] font-medium text-slate-500">Closing Date</div>
          <div className="mt-1 font-mono text-sm font-bold tabular-nums text-[#0e1726] dark:text-white">
            {summary.closingDate}
          </div>
        </div>
        <div className="rounded-xl border border-[#e0e6ed] bg-white p-4 dark:border-[#1b2e4b] dark:bg-[#0e1726]">
          <div className="text-[11px] font-medium text-slate-500">Total Working Days</div>
          <div className="mt-1 text-lg font-bold tabular-nums text-[#0e1726] dark:text-white">
            {summary.totalWorkingDays}
          </div>
        </div>
        <div className="rounded-xl border border-[#e0e6ed] bg-white p-4 dark:border-[#1b2e4b] dark:bg-[#0e1726]">
          <div className="text-[11px] font-medium text-slate-500">Present Days</div>
          <div className="mt-1 text-lg font-bold tabular-nums text-emerald-600">
            {summary.presentDays}
          </div>
        </div>
        <div className="rounded-xl border border-[#e0e6ed] bg-white p-4 dark:border-[#1b2e4b] dark:bg-[#0e1726]">
          <div className="text-[11px] font-medium text-slate-500">Absent Days</div>
          <div className="mt-1 text-lg font-bold tabular-nums text-rose-600">
            {summary.absentDays}
          </div>
        </div>
        <div className="rounded-xl border border-[#e0e6ed] bg-white p-4 dark:border-[#1b2e4b] dark:bg-[#0e1726]">
          <div className="text-[11px] font-medium text-slate-500">OD Days</div>
          <div className="mt-1 text-lg font-bold tabular-nums text-blue-600">
            {summary.odDays}
          </div>
        </div>
        <div className="rounded-xl border border-[#e0e6ed] bg-white p-4 dark:border-[#1b2e4b] dark:bg-[#0e1726]">
          <div className="text-[11px] font-medium text-slate-500">Attendance Percentage</div>
          <div className="mt-1 text-lg font-bold tabular-nums text-[#4361ee]">
            {summary.attendancePercentage}%
          </div>
        </div>
      </section>

      <div className="flex items-start gap-2 rounded-lg border border-sky-200 bg-sky-50 px-4 py-2.5 text-xs text-sky-800 dark:border-sky-900/60 dark:bg-sky-950/30 dark:text-sky-300">
        <Info className="mt-0.5 h-4 w-4 shrink-0" />
        <span>
          Holidays are excluded from working days. Percentage follows the configured institution rule (
          {state.settings.attendancePolicy.calculationMode === 'hourly_periods'
            ? 'Hourly Periods'
            : 'Daily Majority'}
          , OD {state.settings.attendancePolicy.countOdAsPresent ? 'included as Present' : 'excluded'}).
        </span>
      </div>

      {/* Daily / Hourly Table */}
      <section className="rounded-xl border border-[#e0e6ed] bg-white dark:border-[#1b2e4b] dark:bg-[#0e1726]">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#e0e6ed] px-5 py-3.5 dark:border-[#1b2e4b]">
          <h2 className="text-sm font-bold text-[#0e1726] dark:text-white">
            Daily / Hourly Attendance Log ({filteredRecords.length})
          </h2>
          <div className="flex items-center gap-2">
            <label className="text-xs text-slate-500">Filter Month:</label>
            <input
              type="month"
              value={monthFilter}
              onChange={(e) => setMonthFilter(e.target.value)}
              className="rounded-lg border border-[#e0e6ed] bg-white px-2.5 py-1 text-xs dark:border-[#1b2e4b] dark:bg-[#060818]"
            />
            {monthFilter && (
              <button
                type="button"
                onClick={() => setMonthFilter('')}
                className="text-xs font-medium text-[#4361ee] hover:underline"
              >
                Clear
              </button>
            )}
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-[#e0e6ed] bg-[#f8fafc] text-slate-600 dark:border-[#1b2e4b] dark:bg-[#060818] dark:text-slate-300">
              <tr>
                <th className="px-4 py-3 font-semibold">S.No</th>
                <th className="px-4 py-3 font-semibold">Date</th>
                <th className="px-4 py-3 font-semibold">Day</th>
                <th className="px-4 py-3 font-semibold">Description</th>
                <th className="px-3 py-3 font-semibold">1st Hour</th>
                <th className="px-3 py-3 font-semibold">2nd Hour</th>
                <th className="px-3 py-3 font-semibold">3rd Hour</th>
                <th className="px-3 py-3 font-semibold">4th Hour</th>
                <th className="px-3 py-3 font-semibold">5th Hour</th>
                <th className="px-3 py-3 font-semibold">6th Hour</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#e0e6ed] dark:divide-[#1b2e4b]">
              {filteredRecords.length === 0 ? (
                <tr>
                  <td colSpan={10} className="px-4 py-8 text-center text-slate-500">
                    No attendance records found for the selected filter.
                  </td>
                </tr>
              ) : (
                filteredRecords.map((rec, idx) => (
                  <tr key={rec.id} className="hover:bg-slate-50 dark:hover:bg-[#1b2e4b]/30">
                    <td className="px-4 py-3 tabular-nums">{idx + 1}</td>
                    <td className="px-4 py-3 font-mono tabular-nums whitespace-nowrap">{rec.date}</td>
                    <td className="px-4 py-3 whitespace-nowrap">{rec.day}</td>
                    <td className="px-4 py-3 max-w-[200px]">{rec.description || '—'}</td>
                    <td className="px-3 py-3"><AttendanceStatusBadge status={rec.periods.hour1} /></td>
                    <td className="px-3 py-3"><AttendanceStatusBadge status={rec.periods.hour2} /></td>
                    <td className="px-3 py-3"><AttendanceStatusBadge status={rec.periods.hour3} /></td>
                    <td className="px-3 py-3"><AttendanceStatusBadge status={rec.periods.hour4} /></td>
                    <td className="px-3 py-3"><AttendanceStatusBadge status={rec.periods.hour5} /></td>
                    <td className="px-3 py-3"><AttendanceStatusBadge status={rec.periods.hour6} /></td>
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

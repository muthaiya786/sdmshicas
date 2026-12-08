import {useEffect, useMemo, useState} from 'react';
import {CalendarCheck, CheckCircle2, Save} from 'lucide-react';
import {useSdms} from '../../context/SdmsContext';
import {AttendanceStatus} from '../../types/sdms';
import {calculateAttendanceSummary, getDayNameFromDate} from '../../utils/fileValidation';

const STATUS_OPTIONS: AttendanceStatus[] = ['Present', 'Absent', 'On Duty', 'Holiday'];

interface DraftRow {
  studentId: string;
  name: string;
  registerNumber: string;
  description: string;
  periods: {
    hour1: AttendanceStatus;
    hour2: AttendanceStatus;
    hour3: AttendanceStatus;
    hour4: AttendanceStatus;
    hour5: AttendanceStatus;
    hour6: AttendanceStatus;
  };
}

export function AdminAttendancePage() {
  const {state, saveClassAttendance} = useSdms();

  const [tab, setTab] = useState<'entry' | 'summary'>('entry');
  const [academicYearId, setAcademicYearId] = useState(
    state.academicYears.find((a) => a.isActive)?.id || state.academicYears[0]?.id || ''
  );
  const [departmentId, setDepartmentId] = useState(state.departments[0]?.id || '');
  const [programmeId, setProgrammeId] = useState(state.programmes[0]?.id || '');
  const [classId, setClassId] = useState(state.classes[0]?.id || '');
  const [date, setDate] = useState('2026-12-08');
  const [rows, setRows] = useState<DraftRow[]>([]);
  const [feedback, setFeedback] = useState<{ok: boolean; text: string} | null>(null);

  const filteredProgrammes = useMemo(
    () => state.programmes.filter((p) => !departmentId || p.departmentId === departmentId),
    [state.programmes, departmentId]
  );

  const filteredClasses = useMemo(
    () =>
      state.classes.filter(
        (c) =>
          (!academicYearId || c.academicYearId === academicYearId) &&
          (!departmentId || c.departmentId === departmentId) &&
          (!programmeId || c.programmeId === programmeId)
      ),
    [state.classes, academicYearId, departmentId, programmeId]
  );

  useEffect(() => {
    if (filteredProgrammes.length > 0 && !filteredProgrammes.some((p) => p.id === programmeId)) {
      setProgrammeId(filteredProgrammes[0].id);
    }
  }, [filteredProgrammes, programmeId]);

  useEffect(() => {
    if (filteredClasses.length > 0 && !filteredClasses.some((c) => c.id === classId)) {
      setClassId(filteredClasses[0].id);
    }
  }, [filteredClasses, classId]);

  const loadStudentsForDate = () => {
    setFeedback(null);
    const classStudents = state.students.filter((s) => s.classId === classId);
    const loaded: DraftRow[] = classStudents.map((stu) => {
      const existing = state.attendanceRecords.find(
        (r) => r.studentId === stu.id && r.date === date
      );
      return {
        studentId: stu.id,
        name: stu.name,
        registerNumber: stu.registerNumber,
        description: existing?.description || 'Regular Academic Working Day',
        periods: existing?.periods || {
          hour1: 'Present',
          hour2: 'Present',
          hour3: 'Present',
          hour4: 'Present',
          hour5: 'Present',
          hour6: 'Present',
        },
      };
    });
    setRows(loaded);
  };

  useEffect(() => {
    loadStudentsForDate();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [classId, date]);

  const markAllStatus = (status: AttendanceStatus) => {
    setRows((prev) =>
      prev.map((r) => ({
        ...r,
        description: status === 'Holiday' ? 'Institution Holiday' : r.description,
        periods: {
          hour1: status,
          hour2: status,
          hour3: status,
          hour4: status,
          hour5: status,
          hour6: status,
        },
      }))
    );
  };

  const updateCell = (
    studentId: string,
    hourKey: keyof DraftRow['periods'],
    val: AttendanceStatus
  ) => {
    setRows((prev) =>
      prev.map((r) =>
        r.studentId === studentId ? {...r, periods: {...r.periods, [hourKey]: val}} : r
      )
    );
  };

  const handleSave = () => {
    const day = getDayNameFromDate(date) || 'Monday';
    const entries = rows.map((r) => ({
      studentId: r.studentId,
      academicYearId,
      classId,
      date,
      day,
      description: r.description,
      periods: r.periods,
    }));
    const res = saveClassAttendance(entries);
    setFeedback({ok: res.ok, text: res.message});
  };

  const classSummaries = useMemo(() => {
    return state.students
      .filter((s) => !classId || s.classId === classId)
      .map((s) => {
        const recs = state.attendanceRecords.filter((r) => r.studentId === s.id);
        return {
          student: s,
          summary: calculateAttendanceSummary(recs, state.settings.attendancePolicy),
        };
      });
  }, [state.students, state.attendanceRecords, state.settings.attendancePolicy, classId]);

  return (
    <div className="space-y-5">
      <section className="rounded-xl border border-[#e0e6ed] bg-white p-5 dark:border-[#1b2e4b] dark:bg-[#0e1726]">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-[#4361ee]/10 text-[#4361ee]">
              <CalendarCheck className="h-5 w-5" />
            </div>
            <div>
              <h1 className="text-base font-bold text-[#0e1726] dark:text-white">
                Attendance Administration (6-Hour Schedule)
              </h1>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Admin-exclusive entry and editing. Duplicate date records update safely with audit log.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1 rounded-lg bg-slate-100 p-1 dark:bg-[#060818]">
            <button
              type="button"
              onClick={() => setTab('entry')}
              className={`rounded-md px-3 py-1.5 text-xs font-semibold ${
                tab === 'entry'
                  ? 'bg-white text-[#4361ee] shadow-xs dark:bg-[#1b2e4b] dark:text-white'
                  : 'text-slate-600 dark:text-slate-400'
              }`}
            >
              Daily Hourly Entry
            </button>
            <button
              type="button"
              onClick={() => setTab('summary')}
              className={`rounded-md px-3 py-1.5 text-xs font-semibold ${
                tab === 'summary'
                  ? 'bg-white text-[#4361ee] shadow-xs dark:bg-[#1b2e4b] dark:text-white'
                  : 'text-slate-600 dark:text-slate-400'
              }`}
            >
              Class Summary
            </button>
          </div>
        </div>

        {/* Selectors */}
        <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-5">
          <div className="space-y-1">
            <label className="text-[11px] font-semibold text-slate-500">Academic Year</label>
            <select
              value={academicYearId}
              onChange={(e) => setAcademicYearId(e.target.value)}
              className="w-full rounded-lg border border-[#e0e6ed] bg-white px-3 py-2 text-xs dark:border-[#1b2e4b] dark:bg-[#060818]"
            >
              {state.academicYears.map((a) => (
                <option key={a.id} value={a.id}>
                  {a.name}
                </option>
              ))}
            </select>
          </div>
          <div className="space-y-1">
            <label className="text-[11px] font-semibold text-slate-500">Department</label>
            <select
              value={departmentId}
              onChange={(e) => setDepartmentId(e.target.value)}
              className="w-full rounded-lg border border-[#e0e6ed] bg-white px-3 py-2 text-xs dark:border-[#1b2e4b] dark:bg-[#060818]"
            >
              {state.departments.map((d) => (
                <option key={d.id} value={d.id}>
                  {d.name}
                </option>
              ))}
            </select>
          </div>
          <div className="space-y-1">
            <label className="text-[11px] font-semibold text-slate-500">Course / Programme</label>
            <select
              value={programmeId}
              onChange={(e) => setProgrammeId(e.target.value)}
              className="w-full rounded-lg border border-[#e0e6ed] bg-white px-3 py-2 text-xs dark:border-[#1b2e4b] dark:bg-[#060818]"
            >
              {filteredProgrammes.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.courseName} ({p.programmeType})
                </option>
              ))}
            </select>
          </div>
          <div className="space-y-1">
            <label className="text-[11px] font-semibold text-slate-500">Class</label>
            <select
              value={classId}
              onChange={(e) => setClassId(e.target.value)}
              className="w-full rounded-lg border border-[#e0e6ed] bg-white px-3 py-2 text-xs dark:border-[#1b2e4b] dark:bg-[#060818]"
            >
              {filteredClasses.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.className} {c.section}
                </option>
              ))}
            </select>
          </div>
          {tab === 'entry' && (
            <div className="space-y-1">
              <label className="text-[11px] font-semibold text-slate-500">
                Date ({getDayNameFromDate(date)})
              </label>
              <input
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="w-full rounded-lg border border-[#e0e6ed] bg-white px-3 py-2 text-xs dark:border-[#1b2e4b] dark:bg-[#060818]"
              />
            </div>
          )}
        </div>
      </section>

      {feedback && (
        <div className="flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs text-emerald-700 dark:border-emerald-800/60 dark:bg-emerald-950/40 dark:text-emerald-300">
          <CheckCircle2 className="h-4 w-4 shrink-0" />
          <span>{feedback.text}</span>
        </div>
      )}

      {tab === 'entry' ? (
        <section className="rounded-xl border border-[#e0e6ed] bg-white dark:border-[#1b2e4b] dark:bg-[#0e1726]">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#e0e6ed] px-5 py-3.5 dark:border-[#1b2e4b]">
            <div className="text-sm font-bold">
              Student Hourly Grid ({rows.length} student{rows.length === 1 ? '' : 's'})
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => markAllStatus('Present')}
                className="rounded-md border border-emerald-200 bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-700 hover:bg-emerald-100"
              >
                Mark All Present
              </button>
              <button
                type="button"
                onClick={() => markAllStatus('Holiday')}
                className="rounded-md border border-slate-200 bg-slate-100 px-2.5 py-1 text-xs font-semibold text-slate-700 hover:bg-slate-200"
              >
                Mark Holiday
              </button>
              <button
                type="button"
                disabled={rows.length === 0}
                onClick={handleSave}
                className="inline-flex items-center gap-1.5 rounded-lg bg-[#4361ee] px-4 py-1.5 text-xs font-semibold text-white hover:bg-[#3651d4] disabled:opacity-40"
              >
                <Save className="h-3.5 w-3.5" />
                Save Attendance
              </button>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-[#e0e6ed] bg-[#f8fafc] text-slate-600 dark:border-[#1b2e4b] dark:bg-[#060818] dark:text-slate-300">
                <tr>
                  <th className="px-3 py-3 font-semibold">S.No</th>
                  <th className="px-3 py-3 font-semibold">Student</th>
                  <th className="px-3 py-3 font-semibold">Description</th>
                  <th className="px-2 py-3 font-semibold">1st Hour</th>
                  <th className="px-2 py-3 font-semibold">2nd Hour</th>
                  <th className="px-2 py-3 font-semibold">3rd Hour</th>
                  <th className="px-2 py-3 font-semibold">4th Hour</th>
                  <th className="px-2 py-3 font-semibold">5th Hour</th>
                  <th className="px-2 py-3 font-semibold">6th Hour</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#e0e6ed] dark:divide-[#1b2e4b]">
                {rows.length === 0 ? (
                  <tr>
                    <td colSpan={9} className="px-4 py-8 text-center text-slate-500">
                      No students assigned to the selected Class.
                    </td>
                  </tr>
                ) : (
                  rows.map((r, i) => (
                    <tr key={r.studentId}>
                      <td className="px-3 py-2.5 tabular-nums">{i + 1}</td>
                      <td className="px-3 py-2.5 whitespace-nowrap">
                        <div className="font-semibold text-[#0e1726] dark:text-white">{r.name}</div>
                        <div className="font-mono text-[11px] text-slate-500">{r.registerNumber}</div>
                      </td>
                      <td className="px-3 py-2.5">
                        <input
                          type="text"
                          value={r.description}
                          onChange={(e) =>
                            setRows((prev) =>
                              prev.map((item) =>
                                item.studentId === r.studentId
                                  ? {...item, description: e.target.value}
                                  : item
                              )
                            )
                          }
                          className="w-44 rounded border border-[#e0e6ed] px-2 py-1 text-xs dark:border-[#1b2e4b] dark:bg-[#060818]"
                        />
                      </td>
                      {(['hour1', 'hour2', 'hour3', 'hour4', 'hour5', 'hour6'] as const).map(
                        (hr) => (
                          <td key={hr} className="px-2 py-2.5">
                            <select
                              value={r.periods[hr]}
                              onChange={(e) =>
                                updateCell(r.studentId, hr, e.target.value as AttendanceStatus)
                              }
                              className="rounded border border-[#e0e6ed] bg-white px-2 py-1 text-xs dark:border-[#1b2e4b] dark:bg-[#060818]"
                            >
                              {STATUS_OPTIONS.map((opt) => (
                                <option key={opt} value={opt}>
                                  {opt}
                                </option>
                              ))}
                            </select>
                          </td>
                        )
                      )}
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </section>
      ) : (
        <section className="rounded-xl border border-[#e0e6ed] bg-white dark:border-[#1b2e4b] dark:bg-[#0e1726]">
          <div className="border-b border-[#e0e6ed] px-5 py-3.5 dark:border-[#1b2e4b]">
            <h2 className="text-sm font-bold">Class Attendance Summary</h2>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-[#e0e6ed] bg-[#f8fafc] text-slate-600 dark:border-[#1b2e4b] dark:bg-[#060818] dark:text-slate-300">
                <tr>
                  <th className="px-4 py-3 font-semibold">Register Number</th>
                  <th className="px-4 py-3 font-semibold">Student Name</th>
                  <th className="px-4 py-3 font-semibold">Total Working Days</th>
                  <th className="px-4 py-3 font-semibold">Present Days</th>
                  <th className="px-4 py-3 font-semibold">Absent Days</th>
                  <th className="px-4 py-3 font-semibold">OD Days</th>
                  <th className="px-4 py-3 font-semibold">Attendance %</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#e0e6ed] dark:divide-[#1b2e4b]">
                {classSummaries.map(({student, summary}) => (
                  <tr key={student.id}>
                    <td className="px-4 py-3 font-mono tabular-nums">{student.registerNumber}</td>
                    <td className="px-4 py-3 font-semibold">{student.name}</td>
                    <td className="px-4 py-3 tabular-nums">{summary.totalWorkingDays}</td>
                    <td className="px-4 py-3 tabular-nums text-emerald-600 font-semibold">
                      {summary.presentDays}
                    </td>
                    <td className="px-4 py-3 tabular-nums text-rose-600 font-semibold">
                      {summary.absentDays}
                    </td>
                    <td className="px-4 py-3 tabular-nums text-blue-600 font-semibold">
                      {summary.odDays}
                    </td>
                    <td className="px-4 py-3 tabular-nums font-bold text-[#4361ee]">
                      {summary.attendancePercentage}%
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}
    </div>
  );
}

import React, {useState} from 'react';
import {Building2, Plus, Power} from 'lucide-react';
import {AccountStatusBadge} from '../../components/ui/StatusBadge';
import {useSdms} from '../../context/SdmsContext';
import {ProgrammeType} from '../../types/sdms';

export function AdminAcademicSetupPage() {
  const {
    state,
    addAcademicYear,
    toggleAcademicYear,
    addDepartment,
    toggleDepartment,
    addProgramme,
    toggleProgramme,
    addBatch,
    toggleBatch,
    addClass,
    toggleClass,
  } = useSdms();

  const [tab, setTab] = useState<'years' | 'depts' | 'programmes' | 'batches' | 'classes'>('programmes');
  const [feedback, setFeedback] = useState<string | null>(null);

  // Forms
  const [ayName, setAyName] = useState('');
  const [ayStart, setAyStart] = useState('2027-06-15');
  const [ayEnd, setAyEnd] = useState('2028-04-30');

  const [deptName, setDeptName] = useState('');
  const [deptCode, setDeptCode] = useState('');

  const [progDeptId, setProgDeptId] = useState(state.departments[0]?.id || '');
  const [courseName, setCourseName] = useState('');
  const [degree, setDegree] = useState('B.Sc.');
  const [branch, setBranch] = useState('');
  const [progType, setProgType] = useState<ProgrammeType>('UG');

  const [batchName, setBatchName] = useState('');
  const [batchProgId, setBatchProgId] = useState(state.programmes[0]?.id || '');
  const [batchCompYear, setBatchCompYear] = useState('2028');

  const [clsAyId, setClsAyId] = useState(state.academicYears[0]?.id || '');
  const [clsDeptId, setClsDeptId] = useState(state.departments[0]?.id || '');
  const [clsProgId, setClsProgId] = useState(state.programmes[0]?.id || '');
  const [clsBatchId, setClsBatchId] = useState(state.batches[0]?.id || '');
  const [clsName, setClsName] = useState('');
  const [clsSection, setClsSection] = useState('A');

  const handleAddYear = (e: React.FormEvent) => {
    e.preventDefault();
    const res = addAcademicYear({name: ayName, startDate: ayStart, endDate: ayEnd, isActive: true});
    setFeedback(res.message);
    if (res.ok) setAyName('');
  };

  const handleAddDept = (e: React.FormEvent) => {
    e.preventDefault();
    const res = addDepartment({name: deptName, code: deptCode.toUpperCase(), isActive: true});
    setFeedback(res.message);
    if (res.ok) {
      setDeptName('');
      setDeptCode('');
    }
  };

  const handleAddProgramme = (e: React.FormEvent) => {
    e.preventDefault();
    const res = addProgramme({
      departmentId: progDeptId,
      courseName,
      degree,
      branch,
      programmeType: progType,
      semesterCount: progType === 'UG' ? 6 : 4,
      isActive: true,
    });
    setFeedback(res.message);
    if (res.ok) {
      setCourseName('');
      setBranch('');
    }
  };

  const handleAddBatch = (e: React.FormEvent) => {
    e.preventDefault();
    const res = addBatch({
      batchName,
      programmeId: batchProgId,
      expectedCompletionYear: batchCompYear,
      isActive: true,
    });
    setFeedback(res.message);
    if (res.ok) setBatchName('');
  };

  const handleAddClass = (e: React.FormEvent) => {
    e.preventDefault();
    const res = addClass({
      academicYearId: clsAyId,
      departmentId: clsDeptId,
      programmeId: clsProgId,
      batchId: clsBatchId,
      className: clsName,
      section: clsSection,
      isActive: true,
    });
    setFeedback(res.message);
    if (res.ok) setClsName('');
  };

  return (
    <div className="space-y-6">
      <section className="rounded-xl border border-[#e0e6ed] bg-white p-5 dark:border-[#1b2e4b] dark:bg-[#0e1726]">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-[#4361ee]/10 text-[#4361ee]">
              <Building2 className="h-5 w-5" />
            </div>
            <div>
              <h1 className="text-base font-bold text-[#0e1726] dark:text-white">
                Academic Structure Configuration
              </h1>
              <p className="text-xs text-slate-500">
                UG programmes enforce 6 semesters · PG programmes enforce 4 semesters.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap gap-1 rounded-lg bg-slate-100 p-1 dark:bg-[#060818]">
            {(
              [
                ['years', 'Academic Years'],
                ['depts', 'Departments'],
                ['programmes', 'Programmes (UG/PG)'],
                ['batches', 'Batches'],
                ['classes', 'Classes'],
              ] as const
            ).map(([k, lbl]) => (
              <button
                key={k}
                type="button"
                onClick={() => {
                  setTab(k);
                  setFeedback(null);
                }}
                className={`rounded-md px-3 py-1.5 text-xs font-semibold ${
                  tab === k
                    ? 'bg-white text-[#4361ee] shadow-xs dark:bg-[#1b2e4b] dark:text-white'
                    : 'text-slate-600 dark:text-slate-400'
                }`}
              >
                {lbl}
              </button>
            ))}
          </div>
        </div>
      </section>

      {feedback && (
        <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-xs text-emerald-700 dark:border-emerald-800/60 dark:bg-emerald-950/40 dark:text-emerald-300">
          {feedback}
        </div>
      )}

      {tab === 'years' && (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <form
            onSubmit={handleAddYear}
            className="rounded-xl border border-[#e0e6ed] bg-white p-5 space-y-3 lg:col-span-4 dark:border-[#1b2e4b] dark:bg-[#0e1726]"
          >
            <h2 className="text-sm font-bold">Add Academic Year</h2>
            <input
              type="text"
              required
              placeholder="e.g. 2027–2028"
              value={ayName}
              onChange={(e) => setAyName(e.target.value)}
              className="w-full rounded-lg border border-[#e0e6ed] px-3 py-2 text-xs dark:border-[#1b2e4b] dark:bg-[#060818]"
            />
            <div className="grid grid-cols-2 gap-2">
              <input
                type="date"
                value={ayStart}
                onChange={(e) => setAyStart(e.target.value)}
                className="rounded-lg border border-[#e0e6ed] px-2.5 py-2 text-xs dark:border-[#1b2e4b] dark:bg-[#060818]"
              />
              <input
                type="date"
                value={ayEnd}
                onChange={(e) => setAyEnd(e.target.value)}
                className="rounded-lg border border-[#e0e6ed] px-2.5 py-2 text-xs dark:border-[#1b2e4b] dark:bg-[#060818]"
              />
            </div>
            <button
              type="submit"
              className="inline-flex w-full items-center justify-center gap-1.5 rounded-lg bg-[#4361ee] px-4 py-2 text-xs font-semibold text-white"
            >
              <Plus className="h-3.5 w-3.5" />
              Add Academic Year
            </button>
          </form>

          <div className="rounded-xl border border-[#e0e6ed] bg-white lg:col-span-8 dark:border-[#1b2e4b] dark:bg-[#0e1726]">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-[#e0e6ed] bg-[#f8fafc] dark:border-[#1b2e4b] dark:bg-[#060818]">
                <tr>
                  <th className="px-4 py-3 font-semibold">Academic Year</th>
                  <th className="px-4 py-3 font-semibold">Start Date</th>
                  <th className="px-4 py-3 font-semibold">End Date</th>
                  <th className="px-4 py-3 font-semibold">Status</th>
                  <th className="px-4 py-3 font-semibold text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#e0e6ed] dark:divide-[#1b2e4b]">
                {state.academicYears.map((ay) => (
                  <tr key={ay.id}>
                    <td className="px-4 py-3 font-semibold">{ay.name}</td>
                    <td className="px-4 py-3 font-mono">{ay.startDate}</td>
                    <td className="px-4 py-3 font-mono">{ay.endDate}</td>
                    <td className="px-4 py-3">
                      <AccountStatusBadge status={ay.isActive ? 'active' : 'inactive'} />
                    </td>
                    <td className="px-4 py-3 text-right">
                      <button
                        type="button"
                        onClick={() => toggleAcademicYear(ay.id)}
                        className="inline-flex items-center gap-1 rounded border border-[#e0e6ed] px-2.5 py-1 dark:border-[#1b2e4b]"
                      >
                        <Power className="h-3 w-3" />
                        Toggle
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {tab === 'depts' && (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <form
            onSubmit={handleAddDept}
            className="rounded-xl border border-[#e0e6ed] bg-white p-5 space-y-3 lg:col-span-4 dark:border-[#1b2e4b] dark:bg-[#0e1726]"
          >
            <h2 className="text-sm font-bold">Add Department</h2>
            <input
              type="text"
              required
              placeholder="Department Name"
              value={deptName}
              onChange={(e) => setDeptName(e.target.value)}
              className="w-full rounded-lg border border-[#e0e6ed] px-3 py-2 text-xs dark:border-[#1b2e4b] dark:bg-[#060818]"
            />
            <input
              type="text"
              required
              placeholder="Department Code (e.g. IT)"
              value={deptCode}
              onChange={(e) => setDeptCode(e.target.value)}
              className="w-full rounded-lg border border-[#e0e6ed] px-3 py-2 font-mono text-xs dark:border-[#1b2e4b] dark:bg-[#060818]"
            />
            <button
              type="submit"
              className="inline-flex w-full items-center justify-center gap-1.5 rounded-lg bg-[#4361ee] px-4 py-2 text-xs font-semibold text-white"
            >
              <Plus className="h-3.5 w-3.5" />
              Add Department
            </button>
          </form>

          <div className="rounded-xl border border-[#e0e6ed] bg-white lg:col-span-8 dark:border-[#1b2e4b] dark:bg-[#0e1726]">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-[#e0e6ed] bg-[#f8fafc] dark:border-[#1b2e4b] dark:bg-[#060818]">
                <tr>
                  <th className="px-4 py-3 font-semibold">Department Name</th>
                  <th className="px-4 py-3 font-semibold">Code</th>
                  <th className="px-4 py-3 font-semibold">Status</th>
                  <th className="px-4 py-3 font-semibold text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#e0e6ed] dark:divide-[#1b2e4b]">
                {state.departments.map((d) => (
                  <tr key={d.id}>
                    <td className="px-4 py-3 font-semibold">{d.name}</td>
                    <td className="px-4 py-3 font-mono">{d.code}</td>
                    <td className="px-4 py-3">
                      <AccountStatusBadge status={d.isActive ? 'active' : 'inactive'} />
                    </td>
                    <td className="px-4 py-3 text-right">
                      <button
                        type="button"
                        onClick={() => toggleDepartment(d.id)}
                        className="rounded border border-[#e0e6ed] px-2.5 py-1 dark:border-[#1b2e4b]"
                      >
                        Toggle
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {tab === 'programmes' && (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <form
            onSubmit={handleAddProgramme}
            className="rounded-xl border border-[#e0e6ed] bg-white p-5 space-y-3 lg:col-span-4 dark:border-[#1b2e4b] dark:bg-[#0e1726]"
          >
            <h2 className="text-sm font-bold">Add Course / Programme</h2>
            <select
              value={progDeptId}
              onChange={(e) => setProgDeptId(e.target.value)}
              className="w-full rounded-lg border border-[#e0e6ed] px-3 py-2 text-xs dark:border-[#1b2e4b] dark:bg-[#060818]"
            >
              {state.departments.map((d) => (
                <option key={d.id} value={d.id}>
                  {d.name}
                </option>
              ))}
            </select>
            <input
              type="text"
              required
              placeholder="Course Name (e.g. BCA)"
              value={courseName}
              onChange={(e) => setCourseName(e.target.value)}
              className="w-full rounded-lg border border-[#e0e6ed] px-3 py-2 text-xs dark:border-[#1b2e4b] dark:bg-[#060818]"
            />
            <div className="grid grid-cols-2 gap-2">
              <input
                type="text"
                required
                placeholder="Degree (B.Sc.)"
                value={degree}
                onChange={(e) => setDegree(e.target.value)}
                className="rounded-lg border border-[#e0e6ed] px-3 py-2 text-xs dark:border-[#1b2e4b] dark:bg-[#060818]"
              />
              <select
                value={progType}
                onChange={(e) => setProgType(e.target.value as ProgrammeType)}
                className="rounded-lg border border-[#e0e6ed] px-3 py-2 text-xs dark:border-[#1b2e4b] dark:bg-[#060818]"
              >
                <option value="UG">UG (6 Semesters)</option>
                <option value="PG">PG (4 Semesters)</option>
              </select>
            </div>
            <input
              type="text"
              required
              placeholder="Branch"
              value={branch}
              onChange={(e) => setBranch(e.target.value)}
              className="w-full rounded-lg border border-[#e0e6ed] px-3 py-2 text-xs dark:border-[#1b2e4b] dark:bg-[#060818]"
            />
            <button
              type="submit"
              className="inline-flex w-full items-center justify-center gap-1.5 rounded-lg bg-[#4361ee] px-4 py-2 text-xs font-semibold text-white"
            >
              <Plus className="h-3.5 w-3.5" />
              Add Programme
            </button>
          </form>

          <div className="rounded-xl border border-[#e0e6ed] bg-white lg:col-span-8 dark:border-[#1b2e4b] dark:bg-[#0e1726]">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-[#e0e6ed] bg-[#f8fafc] dark:border-[#1b2e4b] dark:bg-[#060818]">
                <tr>
                  <th className="px-4 py-3 font-semibold">Course Name</th>
                  <th className="px-4 py-3 font-semibold">Department</th>
                  <th className="px-4 py-3 font-semibold">Type</th>
                  <th className="px-4 py-3 font-semibold">Semesters</th>
                  <th className="px-4 py-3 font-semibold">Status</th>
                  <th className="px-4 py-3 font-semibold text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#e0e6ed] dark:divide-[#1b2e4b]">
                {state.programmes.map((p) => {
                  const d = state.departments.find((dp) => dp.id === p.departmentId);
                  return (
                    <tr key={p.id}>
                      <td className="px-4 py-3 font-semibold">{p.courseName}</td>
                      <td className="px-4 py-3">{d?.name}</td>
                      <td className="px-4 py-3 font-mono font-semibold">{p.programmeType}</td>
                      <td className="px-4 py-3 tabular-nums">{p.semesterCount} Semesters</td>
                      <td className="px-4 py-3">
                        <AccountStatusBadge status={p.isActive ? 'active' : 'inactive'} />
                      </td>
                      <td className="px-4 py-3 text-right">
                        <button
                          type="button"
                          onClick={() => toggleProgramme(p.id)}
                          className="rounded border border-[#e0e6ed] px-2.5 py-1 dark:border-[#1b2e4b]"
                        >
                          Toggle
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {tab === 'batches' && (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <form
            onSubmit={handleAddBatch}
            className="rounded-xl border border-[#e0e6ed] bg-white p-5 space-y-3 lg:col-span-4 dark:border-[#1b2e4b] dark:bg-[#0e1726]"
          >
            <h2 className="text-sm font-bold">Add Admission Batch</h2>
            <input
              type="text"
              required
              placeholder="Batch Name (e.g. 2026–2029 Batch)"
              value={batchName}
              onChange={(e) => setBatchName(e.target.value)}
              className="w-full rounded-lg border border-[#e0e6ed] px-3 py-2 text-xs dark:border-[#1b2e4b] dark:bg-[#060818]"
            />
            <select
              value={batchProgId}
              onChange={(e) => setBatchProgId(e.target.value)}
              className="w-full rounded-lg border border-[#e0e6ed] px-3 py-2 text-xs dark:border-[#1b2e4b] dark:bg-[#060818]"
            >
              {state.programmes.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.courseName}
                </option>
              ))}
            </select>
            <input
              type="text"
              placeholder="Expected Completion Year"
              value={batchCompYear}
              onChange={(e) => setBatchCompYear(e.target.value)}
              className="w-full rounded-lg border border-[#e0e6ed] px-3 py-2 text-xs dark:border-[#1b2e4b] dark:bg-[#060818]"
            />
            <button
              type="submit"
              className="inline-flex w-full items-center justify-center gap-1.5 rounded-lg bg-[#4361ee] px-4 py-2 text-xs font-semibold text-white"
            >
              <Plus className="h-3.5 w-3.5" />
              Add Batch
            </button>
          </form>

          <div className="rounded-xl border border-[#e0e6ed] bg-white lg:col-span-8 dark:border-[#1b2e4b] dark:bg-[#0e1726]">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-[#e0e6ed] bg-[#f8fafc] dark:border-[#1b2e4b] dark:bg-[#060818]">
                <tr>
                  <th className="px-4 py-3 font-semibold">Batch</th>
                  <th className="px-4 py-3 font-semibold">Programme</th>
                  <th className="px-4 py-3 font-semibold">Completion</th>
                  <th className="px-4 py-3 font-semibold">Status</th>
                  <th className="px-4 py-3 font-semibold text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#e0e6ed] dark:divide-[#1b2e4b]">
                {state.batches.map((b) => {
                  const p = state.programmes.find((pr) => pr.id === b.programmeId);
                  return (
                    <tr key={b.id}>
                      <td className="px-4 py-3 font-semibold">{b.batchName}</td>
                      <td className="px-4 py-3">{p?.courseName}</td>
                      <td className="px-4 py-3 font-mono">{b.expectedCompletionYear}</td>
                      <td className="px-4 py-3">
                        <AccountStatusBadge status={b.isActive ? 'active' : 'inactive'} />
                      </td>
                      <td className="px-4 py-3 text-right">
                        <button
                          type="button"
                          onClick={() => toggleBatch(b.id)}
                          className="rounded border border-[#e0e6ed] px-2.5 py-1 dark:border-[#1b2e4b]"
                        >
                          Toggle
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {tab === 'classes' && (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <form
            onSubmit={handleAddClass}
            className="rounded-xl border border-[#e0e6ed] bg-white p-5 space-y-3 lg:col-span-4 dark:border-[#1b2e4b] dark:bg-[#0e1726]"
          >
            <h2 className="text-sm font-bold">Add Class</h2>
            <select
              value={clsAyId}
              onChange={(e) => setClsAyId(e.target.value)}
              className="w-full rounded-lg border border-[#e0e6ed] px-3 py-2 text-xs dark:border-[#1b2e4b] dark:bg-[#060818]"
            >
              {state.academicYears.map((a) => (
                <option key={a.id} value={a.id}>
                  {a.name}
                </option>
              ))}
            </select>
            <select
              value={clsDeptId}
              onChange={(e) => setClsDeptId(e.target.value)}
              className="w-full rounded-lg border border-[#e0e6ed] px-3 py-2 text-xs dark:border-[#1b2e4b] dark:bg-[#060818]"
            >
              {state.departments.map((d) => (
                <option key={d.id} value={d.id}>
                  {d.name}
                </option>
              ))}
            </select>
            <select
              value={clsProgId}
              onChange={(e) => setClsProgId(e.target.value)}
              className="w-full rounded-lg border border-[#e0e6ed] px-3 py-2 text-xs dark:border-[#1b2e4b] dark:bg-[#060818]"
            >
              {state.programmes.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.courseName}
                </option>
              ))}
            </select>
            <select
              value={clsBatchId}
              onChange={(e) => setClsBatchId(e.target.value)}
              className="w-full rounded-lg border border-[#e0e6ed] px-3 py-2 text-xs dark:border-[#1b2e4b] dark:bg-[#060818]"
            >
              {state.batches.map((b) => (
                <option key={b.id} value={b.id}>
                  {b.batchName}
                </option>
              ))}
            </select>
            <div className="grid grid-cols-3 gap-2">
              <input
                type="text"
                required
                placeholder="Class (I B.Sc. CS)"
                value={clsName}
                onChange={(e) => setClsName(e.target.value)}
                className="col-span-2 rounded-lg border border-[#e0e6ed] px-3 py-2 text-xs dark:border-[#1b2e4b] dark:bg-[#060818]"
              />
              <input
                type="text"
                placeholder="Sec"
                value={clsSection}
                onChange={(e) => setClsSection(e.target.value)}
                className="rounded-lg border border-[#e0e6ed] px-3 py-2 text-xs dark:border-[#1b2e4b] dark:bg-[#060818]"
              />
            </div>
            <button
              type="submit"
              className="inline-flex w-full items-center justify-center gap-1.5 rounded-lg bg-[#4361ee] px-4 py-2 text-xs font-semibold text-white"
            >
              <Plus className="h-3.5 w-3.5" />
              Add Class
            </button>
          </form>

          <div className="rounded-xl border border-[#e0e6ed] bg-white lg:col-span-8 dark:border-[#1b2e4b] dark:bg-[#0e1726]">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-[#e0e6ed] bg-[#f8fafc] dark:border-[#1b2e4b] dark:bg-[#060818]">
                <tr>
                  <th className="px-4 py-3 font-semibold">Class</th>
                  <th className="px-4 py-3 font-semibold">Course</th>
                  <th className="px-4 py-3 font-semibold">Academic Year</th>
                  <th className="px-4 py-3 font-semibold">Status</th>
                  <th className="px-4 py-3 font-semibold text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#e0e6ed] dark:divide-[#1b2e4b]">
                {state.classes.map((c) => {
                  const p = state.programmes.find((pr) => pr.id === c.programmeId);
                  const ay = state.academicYears.find((a) => a.id === c.academicYearId);
                  return (
                    <tr key={c.id}>
                      <td className="px-4 py-3 font-semibold">
                        {c.className} {c.section}
                      </td>
                      <td className="px-4 py-3">{p?.courseName}</td>
                      <td className="px-4 py-3">{ay?.name}</td>
                      <td className="px-4 py-3">
                        <AccountStatusBadge status={c.isActive ? 'active' : 'inactive'} />
                      </td>
                      <td className="px-4 py-3 text-right">
                        <button
                          type="button"
                          onClick={() => toggleClass(c.id)}
                          className="rounded border border-[#e0e6ed] px-2.5 py-1 dark:border-[#1b2e4b]"
                        >
                          Toggle
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}

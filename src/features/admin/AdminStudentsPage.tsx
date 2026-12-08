import React, {useMemo, useState} from 'react';
import {
  ArrowUpDown,
  CheckCircle2,
  Edit3,
  Eye,
  KeyRound,
  Plus,
  Power,
  Search,
  Trash2,
  X,
} from 'lucide-react';
import {DocumentPreviewModal} from '../../components/ui/DocumentPreviewModal';
import {FileUploadField} from '../../components/ui/FileUploadField';
import {Pagination} from '../../components/ui/Pagination';
import {AccountStatusBadge} from '../../components/ui/StatusBadge';
import {StudentAvatar} from '../../components/ui/StudentAvatar';
import {useSdms} from '../../context/SdmsContext';
import {StoredFileMeta, StudentRecord} from '../../types/sdms';
import {calculateProfileCompletion, maskAadhaar} from '../../utils/fileValidation';

interface AdminStudentsPageProps {
  initialSearch?: string;
}

export function AdminStudentsPage({initialSearch = ''}: AdminStudentsPageProps) {
  const {
    state,
    addStudentWithAccount,
    updateStudentAdmin,
    toggleStudentAccountStatus,
    resetStudentPassword,
    deleteStudent,
  } = useSdms();

  const [search, setSearch] = useState(initialSearch);
  const [deptFilter, setDeptFilter] = useState('all');
  const [progFilter, setProgFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');
  const [sortBy, setSortBy] = useState<'name' | 'registerNumber' | 'completion'>('registerNumber');
  const [sortAsc, setSortAsc] = useState(true);
  const [page, setPage] = useState(1);
  const pageSize = 8;

  const [feedback, setFeedback] = useState<{ok: boolean; text: string} | null>(null);
  const [modalMode, setModalMode] = useState<'add' | 'edit' | 'view' | null>(null);
  const [selectedStudent, setSelectedStudent] = useState<StudentRecord | null>(null);
  const [resetTarget, setResetTarget] = useState<StudentRecord | null>(null);
  const [newPasswordInput, setNewPasswordInput] = useState('Student@123');
  const [deleteTarget, setDeleteTarget] = useState<StudentRecord | null>(null);
  const [previewPhoto, setPreviewPhoto] = useState<{title: string; file?: StoredFileMeta} | null>(null);

  const emptyForm = (): Omit<StudentRecord, 'id' | 'uid' | 'createdAt' | 'updatedAt' | 'updatedBy'> => {
    const defaultProg = state.programmes[0];
    const defaultCls = state.classes[0];
    return {
      registerNumber: '',
      umisNumber: '',
      departmentId: defaultProg?.departmentId || state.departments[0]?.id || '',
      programmeId: defaultProg?.id || '',
      programmeType: defaultProg?.programmeType || 'UG',
      batchId: state.batches[0]?.id || '',
      classId: defaultCls?.id || '',
      academicYearId: state.academicYears.find((a) => a.isActive)?.id || state.academicYears[0]?.id || '',
      accountStatus: 'active',
      profilePhoto: undefined,
      name: '',
      dateOfBirth: '',
      dateOfAdmission: new Date().toISOString().slice(0, 10),
      gender: 'Male',
      nationality: 'Indian',
      religion: '',
      caste: '',
      bloodGroup: 'O+',
      aadhaarNumber: '',
      physicalDisability: 'None',
      mailId: '',
      contactNumber: '',
      motherTongue: '',
      identificationMark: '',
      address: '',
      hostellerOrDayScholar: 'Day Scholar',
      fatherName: '',
      fatherOccupation: '',
      fatherAnnualIncome: '',
      fatherContactNumber: '',
      fatherEducationalQualification: '',
      motherName: '',
      motherOccupation: '',
      motherAnnualIncome: '',
      motherContactNumber: '',
      motherEducationalQualification: '',
      previousCourseName: '',
      previousInstitutionName: '',
      customFields: {},
    };
  };

  const [form, setForm] = useState(emptyForm);
  const [initialLoginPass, setInitialLoginPass] = useState('Student@123');

  const enrichedStudents = useMemo(() => {
    return state.students.map((stu) => {
      const dept = state.departments.find((d) => d.id === stu.departmentId);
      const prog = state.programmes.find((p) => p.id === stu.programmeId);
      const cls = state.classes.find((c) => c.id === stu.classId);
      const ay = state.academicYears.find((a) => a.id === stu.academicYearId);
      const docs = state.studentDocuments.filter((d) => d.studentId === stu.id);
      const comp = calculateProfileCompletion(stu, docs, state.profileFieldConfigurations);
      return {
        stu,
        deptName: dept?.name || '—',
        courseName: prog?.courseName || '—',
        className: cls ? `${cls.className} ${cls.section}` : '—',
        ayName: ay?.name || '—',
        completion: comp.percentage,
      };
    });
  }, [state]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    const list = enrichedStudents.filter(({stu, deptName, courseName, className, ayName}) => {
      if (deptFilter !== 'all' && stu.departmentId !== deptFilter) return false;
      if (progFilter !== 'all' && stu.programmeType !== progFilter) return false;
      if (statusFilter !== 'all' && stu.accountStatus !== statusFilter) return false;
      if (!q) return true;
      return (
        stu.name.toLowerCase().includes(q) ||
        stu.registerNumber.toLowerCase().includes(q) ||
        stu.umisNumber.toLowerCase().includes(q) ||
        deptName.toLowerCase().includes(q) ||
        courseName.toLowerCase().includes(q) ||
        className.toLowerCase().includes(q) ||
        ayName.toLowerCase().includes(q)
      );
    });

    list.sort((a, b) => {
      let cmp = 0;
      if (sortBy === 'name') cmp = a.stu.name.localeCompare(b.stu.name);
      else if (sortBy === 'completion') cmp = a.completion - b.completion;
      else cmp = a.stu.registerNumber.localeCompare(b.stu.registerNumber);
      return sortAsc ? cmp : -cmp;
    });

    return list;
  }, [enrichedStudents, search, deptFilter, progFilter, statusFilter, sortBy, sortAsc]);

  const paginated = useMemo(() => {
    const start = (page - 1) * pageSize;
    return filtered.slice(start, start + pageSize);
  }, [filtered, page]);

  const toggleSort = (col: 'name' | 'registerNumber' | 'completion') => {
    if (sortBy === col) setSortAsc((v) => !v);
    else {
      setSortBy(col);
      setSortAsc(true);
    }
  };

  const openAdd = () => {
    setForm(emptyForm());
    setInitialLoginPass('Student@123');
    setSelectedStudent(null);
    setModalMode('add');
    setFeedback(null);
  };

  const openEdit = (stu: StudentRecord) => {
    setSelectedStudent(stu);
    const {id: _id, uid: _uid, createdAt: _ca, updatedAt: _ua, updatedBy: _ub, ...rest} = stu;
    setForm(rest);
    setModalMode('edit');
    setFeedback(null);
  };

  const openView = (stu: StudentRecord) => {
    setSelectedStudent(stu);
    setModalMode('view');
  };

  const handleSaveStudent = (e: React.FormEvent) => {
    e.preventDefault();
    const prog = state.programmes.find((p) => p.id === form.programmeId);
    const payload = {
      ...form,
      programmeType: prog?.programmeType || form.programmeType,
    };

    if (modalMode === 'add') {
      const res = addStudentWithAccount(payload, initialLoginPass);
      setFeedback({ok: res.ok, text: res.message});
      if (res.ok) setModalMode(null);
    } else if (modalMode === 'edit' && selectedStudent) {
      const res = updateStudentAdmin(selectedStudent.id, payload);
      setFeedback({ok: res.ok, text: res.message});
      if (res.ok) setModalMode(null);
    }
  };

  return (
    <div className="space-y-5">
      {/* Header & Toolbar */}
      <section className="rounded-xl border border-[#e0e6ed] bg-white p-5 dark:border-[#1b2e4b] dark:bg-[#0e1726]">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-base font-bold text-[#0e1726] dark:text-white">
              Student Master & Account Management
            </h1>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Search by Student Name, Register Number, UMIS Number, Department, Course, Class, or
              Academic Year.
            </p>
          </div>
          <button
            type="button"
            onClick={openAdd}
            className="inline-flex items-center gap-2 rounded-lg bg-[#4361ee] px-4 py-2 text-xs font-semibold text-white hover:bg-[#3651d4]"
          >
            <Plus className="h-4 w-4" />
            Add Student & Login Account
          </button>
        </div>

        <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-5">
          <div className="relative lg:col-span-2">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
            <input
              type="search"
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
              placeholder="Search Name, Register No, UMIS, Course, Class..."
              className="w-full rounded-lg border border-[#e0e6ed] bg-[#f8fafc] py-2 pl-8 pr-3 text-xs outline-none focus:border-[#4361ee] dark:border-[#1b2e4b] dark:bg-[#060818]"
            />
          </div>

          <select
            value={deptFilter}
            onChange={(e) => {
              setDeptFilter(e.target.value);
              setPage(1);
            }}
            className="rounded-lg border border-[#e0e6ed] bg-white px-3 py-2 text-xs dark:border-[#1b2e4b] dark:bg-[#060818]"
          >
            <option value="all">All Departments</option>
            {state.departments.map((d) => (
              <option key={d.id} value={d.id}>
                {d.name}
              </option>
            ))}
          </select>

          <select
            value={progFilter}
            onChange={(e) => {
              setProgFilter(e.target.value);
              setPage(1);
            }}
            className="rounded-lg border border-[#e0e6ed] bg-white px-3 py-2 text-xs dark:border-[#1b2e4b] dark:bg-[#060818]"
          >
            <option value="all">All Programmes (UG & PG)</option>
            <option value="UG">UG (6 Semesters)</option>
            <option value="PG">PG (4 Semesters)</option>
          </select>

          <select
            value={statusFilter}
            onChange={(e) => {
              setStatusFilter(e.target.value);
              setPage(1);
            }}
            className="rounded-lg border border-[#e0e6ed] bg-white px-3 py-2 text-xs dark:border-[#1b2e4b] dark:bg-[#060818]"
          >
            <option value="all">All Account Statuses</option>
            <option value="active">Active</option>
            <option value="inactive">Inactive</option>
          </select>
        </div>
      </section>

      {feedback && (
        <div
          className={`flex items-center justify-between gap-2 rounded-xl border px-4 py-3 text-xs ${
            feedback.ok
              ? 'border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-800/60 dark:bg-emerald-950/40 dark:text-emerald-300'
              : 'border-rose-200 bg-rose-50 text-rose-700 dark:border-rose-800/60 dark:bg-rose-950/40 dark:text-rose-300'
          }`}
        >
          <div className="flex items-center gap-2">
            <CheckCircle2 className="h-4 w-4 shrink-0" />
            <span>{feedback.text}</span>
          </div>
          <button type="button" onClick={() => setFeedback(null)}>
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      )}

      {/* Exact 10 Student List Columns */}
      <section className="rounded-xl border border-[#e0e6ed] bg-white dark:border-[#1b2e4b] dark:bg-[#0e1726]">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-[#e0e6ed] bg-[#f8fafc] text-slate-600 dark:border-[#1b2e4b] dark:bg-[#060818] dark:text-slate-300">
              <tr>
                <th className="px-4 py-3 font-semibold">
                  <button
                    type="button"
                    onClick={() => toggleSort('name')}
                    className="inline-flex items-center gap-1 hover:text-[#4361ee]"
                  >
                    Student Name
                    <ArrowUpDown className="h-3 w-3" />
                  </button>
                </th>
                <th className="px-4 py-3 font-semibold">
                  <button
                    type="button"
                    onClick={() => toggleSort('registerNumber')}
                    className="inline-flex items-center gap-1 hover:text-[#4361ee]"
                  >
                    Register Number
                    <ArrowUpDown className="h-3 w-3" />
                  </button>
                </th>
                <th className="px-4 py-3 font-semibold">UMIS Number</th>
                <th className="px-4 py-3 font-semibold">Department</th>
                <th className="px-4 py-3 font-semibold">Course</th>
                <th className="px-4 py-3 font-semibold">Class</th>
                <th className="px-4 py-3 font-semibold">Academic Year</th>
                <th className="px-4 py-3 font-semibold">Account Status</th>
                <th className="px-4 py-3 font-semibold">
                  <button
                    type="button"
                    onClick={() => toggleSort('completion')}
                    className="inline-flex items-center gap-1 hover:text-[#4361ee]"
                  >
                    Profile Completion
                    <ArrowUpDown className="h-3 w-3" />
                  </button>
                </th>
                <th className="px-4 py-3 font-semibold text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#e0e6ed] dark:divide-[#1b2e4b]">
              {paginated.length === 0 ? (
                <tr>
                  <td colSpan={10} className="px-4 py-10 text-center text-slate-500">
                    No matching student records found.
                  </td>
                </tr>
              ) : (
                paginated.map(({stu, deptName, courseName, className, ayName, completion}) => (
                  <tr key={stu.id} className="hover:bg-slate-50 dark:hover:bg-[#1b2e4b]/30">
                    <td className="px-4 py-3 font-semibold text-[#0e1726] dark:text-white whitespace-nowrap">
                      <div className="flex items-center gap-2.5">
                        <StudentAvatar student={stu} size="sm" />
                        <span>{stu.name}</span>
                      </div>
                    </td>
                    <td className="px-4 py-3 font-mono tabular-nums font-medium">
                      {stu.registerNumber}
                    </td>
                    <td className="px-4 py-3 font-mono tabular-nums text-slate-500">
                      {stu.umisNumber || '—'}
                    </td>
                    <td className="px-4 py-3 whitespace-nowrap">{deptName}</td>
                    <td className="px-4 py-3 whitespace-nowrap">
                      {courseName} ({stu.programmeType})
                    </td>
                    <td className="px-4 py-3 whitespace-nowrap">{className}</td>
                    <td className="px-4 py-3 whitespace-nowrap">{ayName}</td>
                    <td className="px-4 py-3">
                      <AccountStatusBadge status={stu.accountStatus} />
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2">
                        <div className="h-1.5 w-16 overflow-hidden rounded-full bg-slate-200 dark:bg-slate-700">
                          <div
                            className="h-full bg-[#4361ee]"
                            style={{width: `${completion}%`}}
                          />
                        </div>
                        <span className="tabular-nums font-semibold">{completion}%</span>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-right">
                      <div className="inline-flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => openView(stu)}
                          title="View Student"
                          className="rounded-md border border-[#e0e6ed] p-1.5 hover:bg-slate-100 dark:border-[#1b2e4b] dark:hover:bg-[#1b2e4b]"
                        >
                          <Eye className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => openEdit(stu)}
                          title="Edit Student"
                          className="rounded-md border border-[#e0e6ed] p-1.5 hover:bg-slate-100 dark:border-[#1b2e4b] dark:hover:bg-[#1b2e4b]"
                        >
                          <Edit3 className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setResetTarget(stu);
                            setNewPasswordInput('Student@123');
                          }}
                          title="Reset Student Password"
                          className="rounded-md border border-[#e0e6ed] p-1.5 hover:bg-slate-100 dark:border-[#1b2e4b] dark:hover:bg-[#1b2e4b]"
                        >
                          <KeyRound className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            const res = toggleStudentAccountStatus(stu.id);
                            setFeedback({ok: res.ok, text: res.message});
                          }}
                          title={stu.accountStatus === 'active' ? 'Deactivate Account' : 'Activate Account'}
                          className="rounded-md border border-[#e0e6ed] p-1.5 hover:bg-slate-100 dark:border-[#1b2e4b] dark:hover:bg-[#1b2e4b]"
                        >
                          <Power
                            className={`h-3.5 w-3.5 ${
                              stu.accountStatus === 'active' ? 'text-emerald-600' : 'text-slate-400'
                            }`}
                          />
                        </button>
                        <button
                          type="button"
                          onClick={() => setDeleteTarget(stu)}
                          title="Delete Student"
                          className="rounded-md border border-[#e0e6ed] p-1.5 text-rose-600 hover:bg-rose-50 dark:border-[#1b2e4b] dark:hover:bg-rose-950/40"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        <Pagination
          page={page}
          pageSize={pageSize}
          totalItems={filtered.length}
          onPageChange={setPage}
        />
      </section>

      {/* Add / Edit Student Modal */}
      {(modalMode === 'add' || modalMode === 'edit') && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4">
          <div className="flex max-h-[92vh] w-full max-w-4xl flex-col overflow-hidden rounded-xl border border-[#e0e6ed] bg-white shadow-xl dark:border-[#1b2e4b] dark:bg-[#0e1726]">
            <div className="flex items-center justify-between border-b border-[#e0e6ed] px-5 py-3.5 dark:border-[#1b2e4b]">
              <h3 className="text-base font-bold">
                {modalMode === 'add' ? 'Add Student & Provision Login' : `Edit Student — ${form.registerNumber}`}
              </h3>
              <button
                type="button"
                onClick={() => setModalMode(null)}
                className="rounded p-1 hover:bg-slate-100 dark:hover:bg-[#1b2e4b]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <form onSubmit={handleSaveStudent} className="flex-1 overflow-y-auto p-5 space-y-6">
              <div className="rounded-xl border border-[#e0e6ed] bg-[#f8fafc] p-4 dark:border-[#1b2e4b] dark:bg-[#060818]">
                <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
                  <StudentAvatar
                    student={{
                      name: form.name || 'New Student',
                      registerNumber: form.registerNumber || 'REG',
                      profilePhoto: form.profilePhoto,
                    }}
                    size="lg"
                  />
                  <div className="min-w-0 flex-1">
                    <FileUploadField
                      label="Student Profile Photograph"
                      value={form.profilePhoto}
                      helperText="Upload individual student passport photo (PNG/WebP/JPEG auto-fits to JPEG 50–100 KB)."
                      onChange={(file) => setForm((prev) => ({...prev, profilePhoto: file}))}
                      onPreview={(file) =>
                        setPreviewPhoto({
                          title: `${form.name || 'Student'} Photograph`,
                          file,
                        })
                      }
                    />
                  </div>
                </div>
              </div>

              <div>
                <h4 className="mb-3 text-xs font-bold uppercase tracking-wide text-[#4361ee]">
                  Academic & Account Identity
                </h4>
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                  <div className="space-y-1">
                    <label className="text-xs font-semibold">Student Name *</label>
                    <input
                      type="text"
                      required
                      value={form.name}
                      onChange={(e) => setForm({...form, name: e.target.value})}
                      className="w-full rounded-lg border border-[#e0e6ed] px-3 py-2 text-xs dark:border-[#1b2e4b] dark:bg-[#060818]"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-xs font-semibold">Register Number (Login ID) *</label>
                    <input
                      type="text"
                      required
                      value={form.registerNumber}
                      onChange={(e) => setForm({...form, registerNumber: e.target.value})}
                      className="w-full rounded-lg border border-[#e0e6ed] px-3 py-2 font-mono text-xs dark:border-[#1b2e4b] dark:bg-[#060818]"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-xs font-semibold">UMIS Number</label>
                    <input
                      type="text"
                      value={form.umisNumber}
                      onChange={(e) => setForm({...form, umisNumber: e.target.value})}
                      className="w-full rounded-lg border border-[#e0e6ed] px-3 py-2 font-mono text-xs dark:border-[#1b2e4b] dark:bg-[#060818]"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-xs font-semibold">Academic Year</label>
                    <select
                      value={form.academicYearId}
                      onChange={(e) => setForm({...form, academicYearId: e.target.value})}
                      className="w-full rounded-lg border border-[#e0e6ed] px-3 py-2 text-xs dark:border-[#1b2e4b] dark:bg-[#060818]"
                    >
                      {state.academicYears.map((a) => (
                        <option key={a.id} value={a.id}>
                          {a.name}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="space-y-1">
                    <label className="text-xs font-semibold">Department</label>
                    <select
                      value={form.departmentId}
                      onChange={(e) => setForm({...form, departmentId: e.target.value})}
                      className="w-full rounded-lg border border-[#e0e6ed] px-3 py-2 text-xs dark:border-[#1b2e4b] dark:bg-[#060818]"
                    >
                      {state.departments.map((d) => (
                        <option key={d.id} value={d.id}>
                          {d.name}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="space-y-1">
                    <label className="text-xs font-semibold">Course / Programme</label>
                    <select
                      value={form.programmeId}
                      onChange={(e) => {
                        const p = state.programmes.find((pr) => pr.id === e.target.value);
                        setForm({
                          ...form,
                          programmeId: e.target.value,
                          programmeType: p?.programmeType || 'UG',
                        });
                      }}
                      className="w-full rounded-lg border border-[#e0e6ed] px-3 py-2 text-xs dark:border-[#1b2e4b] dark:bg-[#060818]"
                    >
                      {state.programmes.map((p) => (
                        <option key={p.id} value={p.id}>
                          {p.courseName} ({p.programmeType} · {p.semesterCount} Sem)
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="space-y-1">
                    <label className="text-xs font-semibold">Class</label>
                    <select
                      value={form.classId}
                      onChange={(e) => setForm({...form, classId: e.target.value})}
                      className="w-full rounded-lg border border-[#e0e6ed] px-3 py-2 text-xs dark:border-[#1b2e4b] dark:bg-[#060818]"
                    >
                      {state.classes.map((c) => (
                        <option key={c.id} value={c.id}>
                          {c.className} {c.section}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="space-y-1">
                    <label className="text-xs font-semibold">Date of Birth</label>
                    <input
                      type="date"
                      value={form.dateOfBirth}
                      onChange={(e) => setForm({...form, dateOfBirth: e.target.value})}
                      className="w-full rounded-lg border border-[#e0e6ed] px-3 py-2 text-xs dark:border-[#1b2e4b] dark:bg-[#060818]"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-xs font-semibold">Date of Admission</label>
                    <input
                      type="date"
                      value={form.dateOfAdmission}
                      onChange={(e) => setForm({...form, dateOfAdmission: e.target.value})}
                      className="w-full rounded-lg border border-[#e0e6ed] px-3 py-2 text-xs dark:border-[#1b2e4b] dark:bg-[#060818]"
                    />
                  </div>
                  {modalMode === 'add' && (
                    <div className="space-y-1">
                      <label className="text-xs font-semibold">Initial Login Password *</label>
                      <input
                        type="text"
                        required
                        minLength={6}
                        value={initialLoginPass}
                        onChange={(e) => setInitialLoginPass(e.target.value)}
                        className="w-full rounded-lg border border-[#e0e6ed] px-3 py-2 font-mono text-xs dark:border-[#1b2e4b] dark:bg-[#060818]"
                      />
                    </div>
                  )}
                </div>
              </div>

              <div>
                <h4 className="mb-3 text-xs font-bold uppercase tracking-wide text-[#4361ee]">
                  Personal & Contact Details
                </h4>
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                  <div className="space-y-1">
                    <label className="text-xs font-semibold">Gender</label>
                    <select
                      value={form.gender}
                      onChange={(e) => setForm({...form, gender: e.target.value})}
                      className="w-full rounded-lg border border-[#e0e6ed] px-3 py-2 text-xs dark:border-[#1b2e4b] dark:bg-[#060818]"
                    >
                      <option value="Male">Male</option>
                      <option value="Female">Female</option>
                      <option value="Other">Other</option>
                    </select>
                  </div>
                  <div className="space-y-1">
                    <label className="text-xs font-semibold">Mail ID</label>
                    <input
                      type="email"
                      value={form.mailId}
                      onChange={(e) => setForm({...form, mailId: e.target.value})}
                      className="w-full rounded-lg border border-[#e0e6ed] px-3 py-2 text-xs dark:border-[#1b2e4b] dark:bg-[#060818]"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-xs font-semibold">Contact Number</label>
                    <input
                      type="tel"
                      value={form.contactNumber}
                      onChange={(e) => setForm({...form, contactNumber: e.target.value})}
                      className="w-full rounded-lg border border-[#e0e6ed] px-3 py-2 text-xs dark:border-[#1b2e4b] dark:bg-[#060818]"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-xs font-semibold">Blood Group</label>
                    <input
                      type="text"
                      value={form.bloodGroup}
                      onChange={(e) => setForm({...form, bloodGroup: e.target.value})}
                      className="w-full rounded-lg border border-[#e0e6ed] px-3 py-2 text-xs dark:border-[#1b2e4b] dark:bg-[#060818]"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-xs font-semibold">Aadhaar Number</label>
                    <input
                      type="text"
                      value={form.aadhaarNumber}
                      onChange={(e) => setForm({...form, aadhaarNumber: e.target.value})}
                      className="w-full rounded-lg border border-[#e0e6ed] px-3 py-2 font-mono text-xs dark:border-[#1b2e4b] dark:bg-[#060818]"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-xs font-semibold">Hosteller or Day Scholar</label>
                    <select
                      value={form.hostellerOrDayScholar}
                      onChange={(e) =>
                        setForm({
                          ...form,
                          hostellerOrDayScholar: e.target.value as 'Hosteller' | 'Day Scholar' | '',
                        })
                      }
                      className="w-full rounded-lg border border-[#e0e6ed] px-3 py-2 text-xs dark:border-[#1b2e4b] dark:bg-[#060818]"
                    >
                      <option value="Day Scholar">Day Scholar</option>
                      <option value="Hosteller">Hosteller</option>
                    </select>
                  </div>
                </div>
              </div>

              <div className="flex justify-end gap-2 border-t border-[#e0e6ed] pt-4 dark:border-[#1b2e4b]">
                <button
                  type="button"
                  onClick={() => setModalMode(null)}
                  className="rounded-lg border border-[#e0e6ed] px-4 py-2 text-xs font-medium dark:border-[#1b2e4b]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="rounded-lg bg-[#4361ee] px-5 py-2 text-xs font-semibold text-white hover:bg-[#3651d4]"
                >
                  {modalMode === 'add' ? 'Create Student' : 'Save Changes'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* View Student Modal */}
      {modalMode === 'view' && selectedStudent && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4">
          <div className="flex max-h-[90vh] w-full max-w-3xl flex-col overflow-hidden rounded-xl border border-[#e0e6ed] bg-white shadow-xl dark:border-[#1b2e4b] dark:bg-[#0e1726]">
            <div className="flex items-center justify-between border-b border-[#e0e6ed] px-5 py-3.5 dark:border-[#1b2e4b]">
              <div className="flex items-center gap-3 min-w-0">
                <StudentAvatar student={selectedStudent} size="md" />
                <div className="min-w-0">
                  <h3 className="truncate text-base font-bold">{selectedStudent.name}</h3>
                  <p className="font-mono text-xs text-slate-500">
                    {selectedStudent.registerNumber} · UMIS: {selectedStudent.umisNumber || '—'}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setModalMode(null)}
                className="rounded p-1 hover:bg-slate-100 dark:hover:bg-[#1b2e4b]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto p-5 text-xs space-y-4">
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                <div><span className="text-slate-500">DOB:</span> <strong>{selectedStudent.dateOfBirth || '—'}</strong></div>
                <div><span className="text-slate-500">Admission:</span> <strong>{selectedStudent.dateOfAdmission || '—'}</strong></div>
                <div><span className="text-slate-500">Gender:</span> <strong>{selectedStudent.gender || '—'}</strong></div>
                <div><span className="text-slate-500">Blood Group:</span> <strong>{selectedStudent.bloodGroup || '—'}</strong></div>
                <div><span className="text-slate-500">Aadhaar:</span> <strong className="font-mono">{maskAadhaar(selectedStudent.aadhaarNumber)}</strong></div>
                <div><span className="text-slate-500">Residence:</span> <strong>{selectedStudent.hostellerOrDayScholar || '—'}</strong></div>
                <div><span className="text-slate-500">Mail ID:</span> <strong>{selectedStudent.mailId || '—'}</strong></div>
                <div><span className="text-slate-500">Contact:</span> <strong>{selectedStudent.contactNumber || '—'}</strong></div>
                <div><span className="text-slate-500">Mother Tongue:</span> <strong>{selectedStudent.motherTongue || '—'}</strong></div>
              </div>
              <div className="border-t border-[#e0e6ed] pt-3 dark:border-[#1b2e4b]">
                <div><span className="text-slate-500">Address:</span> {selectedStudent.address || '—'}</div>
              </div>
              <div className="grid grid-cols-1 gap-3 border-t border-[#e0e6ed] pt-3 sm:grid-cols-2 dark:border-[#1b2e4b]">
                <div>
                  <div className="font-bold text-[#4361ee]">Father</div>
                  <div>{selectedStudent.fatherName} ({selectedStudent.fatherOccupation})</div>
                  <div>Phone: {selectedStudent.fatherContactNumber} · Qualification: {selectedStudent.fatherEducationalQualification}</div>
                </div>
                <div>
                  <div className="font-bold text-[#4361ee]">Mother</div>
                  <div>{selectedStudent.motherName} ({selectedStudent.motherOccupation})</div>
                  <div>Phone: {selectedStudent.motherContactNumber} · Qualification: {selectedStudent.motherEducationalQualification}</div>
                </div>
              </div>
              <div className="border-t border-[#e0e6ed] pt-3 dark:border-[#1b2e4b]">
                <div className="font-bold text-[#4361ee]">Previous Education</div>
                <div>{selectedStudent.previousCourseName} — {selectedStudent.previousInstitutionName}</div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Password Reset Modal */}
      {resetTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4">
          <div className="w-full max-w-md rounded-xl border border-[#e0e6ed] bg-white p-5 shadow-xl dark:border-[#1b2e4b] dark:bg-[#0e1726]">
            <h3 className="text-sm font-bold">
              Reset Password for {resetTarget.name} ({resetTarget.registerNumber})
            </h3>
            <div className="mt-3 space-y-2">
              <label className="text-xs font-semibold">New Password (min 6 chars)</label>
              <input
                type="text"
                value={newPasswordInput}
                onChange={(e) => setNewPasswordInput(e.target.value)}
                className="w-full rounded-lg border border-[#e0e6ed] px-3 py-2 font-mono text-sm dark:border-[#1b2e4b] dark:bg-[#060818]"
              />
            </div>
            <div className="mt-4 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setResetTarget(null)}
                className="rounded-lg border border-[#e0e6ed] px-3 py-1.5 text-xs font-medium dark:border-[#1b2e4b]"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => {
                  const res = resetStudentPassword(resetTarget.id, newPasswordInput);
                  setFeedback({ok: res.ok, text: res.message});
                  if (res.ok) setResetTarget(null);
                }}
                className="rounded-lg bg-[#4361ee] px-4 py-1.5 text-xs font-semibold text-white"
              >
                Reset Password
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {deleteTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4">
          <div className="w-full max-w-md rounded-xl border border-[#e0e6ed] bg-white p-5 shadow-xl dark:border-[#1b2e4b] dark:bg-[#0e1726]">
            <h3 className="text-sm font-bold text-rose-600">Confirm Student Removal</h3>
            <p className="mt-2 text-xs text-slate-600 dark:text-slate-300">
              Are you sure you want to remove <strong>{deleteTarget.name}</strong> (
              {deleteTarget.registerNumber})? This action is recorded in the Admin Activity Log.
            </p>
            <div className="mt-4 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setDeleteTarget(null)}
                className="rounded-lg border border-[#e0e6ed] px-3 py-1.5 text-xs font-medium dark:border-[#1b2e4b]"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => {
                  const res = deleteStudent(deleteTarget.id);
                  setFeedback({ok: res.ok, text: res.message});
                  setDeleteTarget(null);
                }}
                className="rounded-lg bg-rose-600 px-4 py-1.5 text-xs font-semibold text-white"
              >
                Confirm Delete
              </button>
            </div>
          </div>
        </div>
      )}

      <DocumentPreviewModal
        open={Boolean(previewPhoto)}
        title={previewPhoto?.title || ''}
        file={previewPhoto?.file}
        onClose={() => setPreviewPhoto(null)}
      />
    </div>
  );
}

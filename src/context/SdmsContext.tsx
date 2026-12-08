import React, {createContext, useContext, useEffect, useMemo, useState} from 'react';
import {createInitialSeedState} from '../data/seedData';
import {
  AcademicYear,
  AdminActivityLog,
  AdmissionBatch,
  Announcement,
  AppNotification,
  AttendanceRecord,
  AttendanceStatus,
  CategoryItem,
  CollegeClass,
  Department,
  FeeReceiptSubmission,
  MarkDocumentKind,
  MarkStatementSubmission,
  ModuleConfiguration,
  OnDutySubmission,
  ProfileFieldConfiguration,
  Programme,
  ReviewHistoryEntry,
  ScholarshipSubmission,
  SdmsState,
  StoredFileMeta,
  StudentCertificateSubmission,
  StudentDocumentRecord,
  StudentRecord,
  SubmissionStatus,
  SystemSettings,
  UserAccount,
  UserRole,
} from '../types/sdms';

const STORAGE_KEY = 'sdms_v3_demo_state';
const SESSION_KEY = 'sdms_v3_session_uid';
const THEME_KEY = 'sdms_v3_theme';

export type ReviewTargetKind =
  | 'student_doc'
  | 'certificate'
  | 'scholarship'
  | 'fee_receipt'
  | 'mark_statement'
  | 'on_duty';

interface ActionResult {
  ok: boolean;
  message: string;
}

interface SdmsContextValue {
  state: SdmsState;
  currentUser: UserAccount | null;
  currentStudent: StudentRecord | null;
  theme: 'light' | 'dark';
  toggleTheme: () => void;

  // Auth
  login: (username: string, password: string, expectedRole: UserRole) => ActionResult;
  logout: () => void;
  changePassword: (currentPassword: string, newPassword: string) => ActionResult;

  // Notifications
  markNotificationRead: (id: string) => void;
  markAllNotificationsRead: () => void;

  // Student profile & documents
  updateStudentProfile: (studentId: string, patch: Partial<StudentRecord>) => ActionResult;
  uploadStudentPhoto: (studentId: string, file: StoredFileMeta) => ActionResult;
  uploadStudentDocument: (
    studentId: string,
    documentType: StudentDocumentRecord['documentType'],
    label: string,
    file: StoredFileMeta
  ) => ActionResult;

  // Student module submissions
  submitCertificate: (
    studentId: string,
    data: {
      certificateCategory: string;
      eventName: string;
      eventDate: string;
      achievementPosition: string;
      file: StoredFileMeta;
    },
    resubmitId?: string
  ) => ActionResult;

  submitScholarship: (
    studentId: string,
    data: {scholarshipName: string; scholarshipCategory: string; file: StoredFileMeta},
    resubmitId?: string
  ) => ActionResult;

  submitFeeReceipt: (
    studentId: string,
    data: {feeCategory: string; academicYearId: string; semesterNumber?: number; file: StoredFileMeta},
    resubmitId?: string
  ) => ActionResult;

  submitMarkStatement: (
    studentId: string,
    data: {documentKind: MarkDocumentKind; semesterNumber?: number; file: StoredFileMeta},
    resubmitId?: string
  ) => ActionResult;

  submitOnDuty: (
    studentId: string,
    data: {
      date: string;
      day: string;
      eventName: string;
      eventCategory: string;
      participationCertificate: StoredFileMeta;
      achievementCertificate?: StoredFileMeta;
      description: string;
    },
    resubmitId?: string
  ) => ActionResult;

  // Admin review
  reviewSubmission: (
    kind: ReviewTargetKind,
    id: string,
    decision: 'Approved' | 'Rejected',
    remarks: string,
    replacementFile?: StoredFileMeta
  ) => ActionResult;

  // Admin student CRUD & accounts
  addStudentWithAccount: (
    studentData: Omit<StudentRecord, 'id' | 'uid' | 'createdAt' | 'updatedAt' | 'updatedBy'>,
    loginPassword: string
  ) => ActionResult;
  updateStudentAdmin: (studentId: string, patch: Partial<StudentRecord>) => ActionResult;
  toggleStudentAccountStatus: (studentId: string) => ActionResult;
  resetStudentPassword: (studentId: string, newPassword: string) => ActionResult;
  deleteStudent: (studentId: string) => ActionResult;

  // Admin attendance
  saveClassAttendance: (
    entries: Array<{
      studentId: string;
      academicYearId: string;
      classId: string;
      date: string;
      day: string;
      description: string;
      periods: {
        hour1: AttendanceStatus;
        hour2: AttendanceStatus;
        hour3: AttendanceStatus;
        hour4: AttendanceStatus;
        hour5: AttendanceStatus;
        hour6: AttendanceStatus;
      };
    }>
  ) => ActionResult;

  // Admin announcements
  addAnnouncement: (data: Omit<Announcement, 'id' | 'createdBy' | 'createdAt'>) => ActionResult;
  toggleAnnouncementStatus: (id: string) => void;
  deleteAnnouncement: (id: string) => void;

  // Academic setup
  addAcademicYear: (data: Omit<AcademicYear, 'id'>) => ActionResult;
  toggleAcademicYear: (id: string) => void;
  addDepartment: (data: Omit<Department, 'id'>) => ActionResult;
  toggleDepartment: (id: string) => void;
  addProgramme: (data: Omit<Programme, 'id'>) => ActionResult;
  toggleProgramme: (id: string) => void;
  addBatch: (data: Omit<AdmissionBatch, 'id'>) => ActionResult;
  toggleBatch: (id: string) => void;
  addClass: (data: Omit<CollegeClass, 'id'>) => ActionResult;
  toggleClass: (id: string) => void;

  // Dynamic configuration
  addOptionalModule: (name: string, description: string) => ActionResult;
  toggleModule: (id: string) => ActionResult;
  addProfileField: (field: Omit<ProfileFieldConfiguration, 'id' | 'isCoreSourceField'>) => ActionResult;
  updateProfileField: (id: string, patch: Partial<ProfileFieldConfiguration>) => void;
  addCategory: (group: CategoryItem['group'], name: string) => ActionResult;
  toggleCategory: (id: string) => void;

  // System settings & backup
  updateSettings: (patch: Partial<SystemSettings>) => ActionResult;
  exportBackupJson: () => string;
  importBackupJson: (jsonText: string) => ActionResult;
  resetDemoData: () => void;
}

const SdmsContext = createContext<SdmsContextValue | null>(null);

function loadInitialState(): SdmsState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as SdmsState;
      if (parsed && Array.isArray(parsed.users) && Array.isArray(parsed.students)) {
        if (
          !parsed.settings?.institutionName ||
          parsed.settings.institutionName.includes('[College Name')
        ) {
          parsed.settings = {
            ...parsed.settings,
            institutionName: 'Hindustan Arts and Science College',
            institutionNotice: 'Department of Information Technology · SDMS Semi-ERP',
          };
        }
        if (!parsed.departments.some((d) => d.id === 'dept_it' || d.code === 'IT')) {
          parsed.departments = [
            {id: 'dept_it', name: 'Information Technology', code: 'IT', isActive: true},
            ...parsed.departments,
          ];
        }
        const seedStudents = createInitialSeedState().students;
        parsed.students = parsed.students.map((stu) => {
          if (stu.profilePhoto) return stu;
          const seedMatch = seedStudents.find((s) => s.id === stu.id);
          return seedMatch?.profilePhoto ? {...stu, profilePhoto: seedMatch.profilePhoto} : stu;
        });
        return parsed;
      }
    }
  } catch {
    // fallback to seed
  }
  return createInitialSeedState();
}

export function SdmsProvider({children}: {children: React.ReactNode}) {
  const [state, setState] = useState<SdmsState>(loadInitialState);
  const [sessionUid, setSessionUid] = useState<string | null>(() => localStorage.getItem(SESSION_KEY));
  const [theme, setTheme] = useState<'light' | 'dark'>(() => {
    const saved = localStorage.getItem(THEME_KEY);
    return saved === 'dark' ? 'dark' : 'light';
  });

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore quota exceeded gracefully
    }
  }, [state]);

  useEffect(() => {
    if (sessionUid) localStorage.setItem(SESSION_KEY, sessionUid);
    else localStorage.removeItem(SESSION_KEY);
  }, [sessionUid]);

  useEffect(() => {
    localStorage.setItem(THEME_KEY, theme);
    const root = document.documentElement;
    if (theme === 'dark') root.classList.add('dark');
    else root.classList.remove('dark');
  }, [theme]);

  const currentUser = useMemo(
    () => state.users.find((u) => u.uid === sessionUid) || null,
    [state.users, sessionUid]
  );

  const currentStudent = useMemo(() => {
    if (!currentUser || currentUser.role !== 'student' || !currentUser.studentId) return null;
    return state.students.find((s) => s.id === currentUser.studentId) || null;
  }, [currentUser, state.students]);

  const toggleTheme = () => setTheme((prev) => (prev === 'light' ? 'dark' : 'light'));

  const makeLog = (
    actor: UserAccount,
    action: string,
    targetType: string,
    targetId: string,
    summary: string
  ): AdminActivityLog => ({
    id: `log_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
    actorUid: actor.uid,
    actorName: actor.displayName,
    actorRole: actor.role,
    action,
    targetType,
    targetId,
    summary,
    timestamp: new Date().toISOString(),
  });

  const makeNotification = (
    student: StudentRecord,
    type: AppNotification['type'],
    title: string,
    message: string
  ): AppNotification => ({
    id: `notif_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
    recipientUid: student.uid,
    studentId: student.id,
    type,
    title,
    message,
    isRead: false,
    createdAt: new Date().toISOString(),
  });

  const login = (username: string, password: string, expectedRole: UserRole): ActionResult => {
    const normalized = username.trim().toLowerCase();
    if (!normalized || !password) {
      return {ok: false, message: 'Please enter both username/register number and password.'};
    }

    const user = state.users.find(
      (u) => u.username.trim().toLowerCase() === normalized && u.role === expectedRole
    );

    if (!user) {
      return {
        ok: false,
        message:
          expectedRole === 'admin'
            ? 'No Admin account found with that username.'
            : 'No Student account found with that register number / username.',
      };
    }

    if (user.password !== password) {
      return {ok: false, message: 'Incorrect password. Please try again.'};
    }

    if (user.accountStatus === 'inactive') {
      return {
        ok: false,
        message: 'This account has been deactivated by the Administration. Contact the Admin office.',
      };
    }

    setSessionUid(user.uid);
    return {ok: true, message: `Signed in as ${user.displayName}.`};
  };

  const logout = () => {
    setSessionUid(null);
  };

  const changePassword = (currentPassword: string, newPassword: string): ActionResult => {
    if (!currentUser) return {ok: false, message: 'Not authenticated.'};
    if (currentUser.password !== currentPassword) {
      return {ok: false, message: 'Current password does not match.'};
    }
    if (newPassword.length < 6) {
      return {ok: false, message: 'New password must be at least 6 characters long.'};
    }
    setState((prev) => ({
      ...prev,
      users: prev.users.map((u) =>
        u.uid === currentUser.uid ? {...u, password: newPassword, updatedAt: new Date().toISOString()} : u
      ),
    }));
    return {ok: true, message: 'Password updated successfully.'};
  };

  const markNotificationRead = (id: string) => {
    setState((prev) => ({
      ...prev,
      notifications: prev.notifications.map((n) => (n.id === id ? {...n, isRead: true} : n)),
    }));
  };

  const markAllNotificationsRead = () => {
    if (!currentUser) return;
    setState((prev) => ({
      ...prev,
      notifications: prev.notifications.map((n) =>
        n.recipientUid === currentUser.uid ? {...n, isRead: true} : n
      ),
    }));
  };

  const updateStudentProfile = (studentId: string, patch: Partial<StudentRecord>): ActionResult => {
    if (!currentUser) return {ok: false, message: 'Authentication required.'};
    if (currentUser.role === 'student' && currentUser.studentId !== studentId) {
      return {ok: false, message: 'Unauthorized profile access.'};
    }

    // Enforce Student editability rules on fields
    let safePatch: Partial<StudentRecord> = {...patch};
    if (currentUser.role === 'student') {
      const allowedKeys = new Set(
        state.profileFieldConfigurations
          .filter((f) => f.isActive && f.editableByStudent)
          .map((f) => f.key)
      );
      const filtered: Record<string, unknown> = {};
      for (const [k, v] of Object.entries(patch)) {
        if (k === 'customFields' || allowedKeys.has(k)) {
          filtered[k] = v;
        }
      }
      safePatch = filtered as Partial<StudentRecord>;
    }

    setState((prev) => ({
      ...prev,
      students: prev.students.map((s) =>
        s.id === studentId
          ? {
              ...s,
              ...safePatch,
              updatedAt: new Date().toISOString(),
              updatedBy: currentUser.uid,
            }
          : s
      ),
      activityLogs:
        currentUser.role === 'admin'
          ? [
              makeLog(currentUser, 'PROFILE_UPDATED', 'student', studentId, `Updated profile fields for student ${studentId}.`),
              ...prev.activityLogs,
            ]
          : prev.activityLogs,
    }));

    return {ok: true, message: 'Student profile saved successfully.'};
  };

  const uploadStudentPhoto = (studentId: string, file: StoredFileMeta): ActionResult => {
    if (!currentUser) return {ok: false, message: 'Authentication required.'};
    if (currentUser.role === 'student' && currentUser.studentId !== studentId) {
      return {ok: false, message: 'Unauthorized access.'};
    }

    setState((prev) => ({
      ...prev,
      students: prev.students.map((s) =>
        s.id === studentId
          ? {...s, profilePhoto: file, updatedAt: new Date().toISOString(), updatedBy: currentUser.uid}
          : s
      ),
    }));

    return {ok: true, message: 'Student photograph updated.'};
  };

  const uploadStudentDocument = (
    studentId: string,
    documentType: StudentDocumentRecord['documentType'],
    label: string,
    file: StoredFileMeta
  ): ActionResult => {
    if (!currentUser) return {ok: false, message: 'Authentication required.'};
    if (currentUser.role === 'student' && currentUser.studentId !== studentId) {
      return {ok: false, message: 'Unauthorized upload.'};
    }

    const now = new Date().toISOString();
    setState((prev) => {
      const existing = prev.studentDocuments.find(
        (d) => d.studentId === studentId && d.documentType === documentType
      );
      if (existing) {
        const nextVersion = existing.version + 1;
        const entry: ReviewHistoryEntry = {
          version: nextVersion,
          status: 'Pending',
          submittedAt: now,
          fileMeta: file,
        };
        return {
          ...prev,
          studentDocuments: prev.studentDocuments.map((d) =>
            d.id === existing.id
              ? {
                  ...d,
                  file,
                  status: 'Pending',
                  submittedAt: now,
                  reviewedBy: undefined,
                  reviewedAt: undefined,
                  remarks: undefined,
                  version: nextVersion,
                  history: [entry, ...d.history],
                }
              : d
          ),
        };
      }

      const newDoc: StudentDocumentRecord = {
        id: `sdoc_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
        studentId,
        documentType,
        label,
        status: 'Pending',
        file,
        submittedAt: now,
        version: 1,
        history: [{version: 1, status: 'Pending', submittedAt: now, fileMeta: file}],
      };
      return {
        ...prev,
        studentDocuments: [newDoc, ...prev.studentDocuments],
      };
    });

    return {ok: true, message: `${label} uploaded and sent for verification (Pending).`};
  };

  const submitCertificate = (
    studentId: string,
    data: {
      certificateCategory: string;
      eventName: string;
      eventDate: string;
      achievementPosition: string;
      file: StoredFileMeta;
    },
    resubmitId?: string
  ): ActionResult => {
    if (!currentUser) return {ok: false, message: 'Authentication required.'};
    if (currentUser.role === 'student' && currentUser.studentId !== studentId) {
      return {ok: false, message: 'Unauthorized.'};
    }
    const now = new Date().toISOString();
    setState((prev) => {
      if (resubmitId) {
        return {
          ...prev,
          certificates: prev.certificates.map((c) => {
            if (c.id !== resubmitId) return c;
            const nextVer = c.version + 1;
            return {
              ...c,
              ...data,
              status: 'Pending',
              submittedAt: now,
              reviewedBy: undefined,
              reviewedAt: undefined,
              remarks: undefined,
              version: nextVer,
              history: [{version: nextVer, status: 'Pending', submittedAt: now, fileMeta: data.file}, ...c.history],
            };
          }),
        };
      }

      const item: StudentCertificateSubmission = {
        id: `cert_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
        studentId,
        ...data,
        status: 'Pending',
        submittedAt: now,
        version: 1,
        history: [{version: 1, status: 'Pending', submittedAt: now, fileMeta: data.file}],
      };
      return {...prev, certificates: [item, ...prev.certificates]};
    });
    return {ok: true, message: 'Certificate submitted for verification (Pending).'};
  };

  const submitScholarship = (
    studentId: string,
    data: {scholarshipName: string; scholarshipCategory: string; file: StoredFileMeta},
    resubmitId?: string
  ): ActionResult => {
    if (!currentUser) return {ok: false, message: 'Authentication required.'};
    if (currentUser.role === 'student' && currentUser.studentId !== studentId) {
      return {ok: false, message: 'Unauthorized.'};
    }
    const now = new Date().toISOString();
    setState((prev) => {
      if (resubmitId) {
        return {
          ...prev,
          scholarships: prev.scholarships.map((s) => {
            if (s.id !== resubmitId) return s;
            const nextVer = s.version + 1;
            return {
              ...s,
              ...data,
              status: 'Pending',
              submittedAt: now,
              reviewedBy: undefined,
              reviewedAt: undefined,
              remarks: undefined,
              version: nextVer,
              history: [{version: nextVer, status: 'Pending', submittedAt: now, fileMeta: data.file}, ...s.history],
            };
          }),
        };
      }
      const item: ScholarshipSubmission = {
        id: `sch_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
        studentId,
        ...data,
        status: 'Pending',
        submittedAt: now,
        version: 1,
        history: [{version: 1, status: 'Pending', submittedAt: now, fileMeta: data.file}],
      };
      return {...prev, scholarships: [item, ...prev.scholarships]};
    });
    return {ok: true, message: 'Scholarship document submitted (Pending).'};
  };

  const submitFeeReceipt = (
    studentId: string,
    data: {feeCategory: string; academicYearId: string; semesterNumber?: number; file: StoredFileMeta},
    resubmitId?: string
  ): ActionResult => {
    if (!currentUser) return {ok: false, message: 'Authentication required.'};
    if (currentUser.role === 'student' && currentUser.studentId !== studentId) {
      return {ok: false, message: 'Unauthorized.'};
    }
    const now = new Date().toISOString();
    setState((prev) => {
      if (resubmitId) {
        return {
          ...prev,
          feeReceipts: prev.feeReceipts.map((f) => {
            if (f.id !== resubmitId) return f;
            const nextVer = f.version + 1;
            return {
              ...f,
              ...data,
              status: 'Pending',
              submittedAt: now,
              reviewedBy: undefined,
              reviewedAt: undefined,
              remarks: undefined,
              version: nextVer,
              history: [{version: nextVer, status: 'Pending', submittedAt: now, fileMeta: data.file}, ...f.history],
            };
          }),
        };
      }
      const item: FeeReceiptSubmission = {
        id: `fee_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
        studentId,
        ...data,
        status: 'Pending',
        submittedAt: now,
        version: 1,
        history: [{version: 1, status: 'Pending', submittedAt: now, fileMeta: data.file}],
      };
      return {...prev, feeReceipts: [item, ...prev.feeReceipts]};
    });
    return {ok: true, message: 'Fee receipt uploaded and awaiting Admin verification.'};
  };

  const submitMarkStatement = (
    studentId: string,
    data: {documentKind: MarkDocumentKind; semesterNumber?: number; file: StoredFileMeta},
    resubmitId?: string
  ): ActionResult => {
    if (!currentUser) return {ok: false, message: 'Authentication required.'};
    if (currentUser.role === 'student' && currentUser.studentId !== studentId) {
      return {ok: false, message: 'Unauthorized.'};
    }
    const now = new Date().toISOString();
    setState((prev) => {
      if (resubmitId) {
        return {
          ...prev,
          markStatements: prev.markStatements.map((m) => {
            if (m.id !== resubmitId) return m;
            const nextVer = m.version + 1;
            return {
              ...m,
              ...data,
              status: 'Pending',
              submittedAt: now,
              reviewedBy: undefined,
              reviewedAt: undefined,
              remarks: undefined,
              version: nextVer,
              history: [{version: nextVer, status: 'Pending', submittedAt: now, fileMeta: data.file}, ...m.history],
            };
          }),
        };
      }
      const item: MarkStatementSubmission = {
        id: `mark_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
        studentId,
        ...data,
        status: 'Pending',
        submittedAt: now,
        version: 1,
        history: [{version: 1, status: 'Pending', submittedAt: now, fileMeta: data.file}],
      };
      return {...prev, markStatements: [item, ...prev.markStatements]};
    });
    return {ok: true, message: 'Mark statement submitted for verification (Pending).'};
  };

  const submitOnDuty = (
    studentId: string,
    data: {
      date: string;
      day: string;
      eventName: string;
      eventCategory: string;
      participationCertificate: StoredFileMeta;
      achievementCertificate?: StoredFileMeta;
      description: string;
    },
    resubmitId?: string
  ): ActionResult => {
    if (!currentUser) return {ok: false, message: 'Authentication required.'};
    if (currentUser.role === 'student' && currentUser.studentId !== studentId) {
      return {ok: false, message: 'Unauthorized.'};
    }
    const now = new Date().toISOString();
    setState((prev) => {
      if (resubmitId) {
        return {
          ...prev,
          odSubmissions: prev.odSubmissions.map((o) => {
            if (o.id !== resubmitId) return o;
            const nextVer = o.version + 1;
            return {
              ...o,
              ...data,
              status: 'Pending',
              submittedAt: now,
              reviewedBy: undefined,
              reviewedAt: undefined,
              remarks: undefined,
              version: nextVer,
              history: [
                {version: nextVer, status: 'Pending', submittedAt: now, fileMeta: data.participationCertificate},
                ...o.history,
              ],
            };
          }),
        };
      }
      const item: OnDutySubmission = {
        id: `od_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
        studentId,
        ...data,
        status: 'Pending',
        submittedAt: now,
        version: 1,
        history: [{version: 1, status: 'Pending', submittedAt: now, fileMeta: data.participationCertificate}],
      };
      return {...prev, odSubmissions: [item, ...prev.odSubmissions]};
    });
    return {ok: true, message: 'On Duty entry submitted (Pending).'};
  };

  const reviewSubmission = (
    kind: ReviewTargetKind,
    id: string,
    decision: 'Approved' | 'Rejected',
    remarks: string,
    replacementFile?: StoredFileMeta
  ): ActionResult => {
    if (!currentUser || currentUser.role !== 'admin') {
      return {ok: false, message: 'Only Admin can review submissions.'};
    }
    if (decision === 'Rejected' && !remarks.trim()) {
      return {ok: false, message: 'Please enter clear rejection remarks for the student.'};
    }

    const now = new Date().toISOString();
    const reviewer = currentUser.displayName;
    const finalRemarks = remarks.trim() || (decision === 'Approved' ? 'Verified and approved.' : '');

    setState((prev) => {
      let targetStudentId = '';
      let docLabel = '';

      const updateHistory = (
        history: ReviewHistoryEntry[],
        version: number,
        submittedAt: string | undefined,
        fileMeta?: StoredFileMeta
      ): ReviewHistoryEntry[] => [
        {
          version,
          status: decision,
          submittedAt: submittedAt || now,
          reviewedBy: reviewer,
          reviewedAt: now,
          remarks: finalRemarks,
          fileMeta,
        },
        ...history.filter((h) => !(h.version === version && h.status === 'Pending')),
      ];

      let nextState = {...prev};

      if (kind === 'student_doc') {
        nextState.studentDocuments = prev.studentDocuments.map((d) => {
          if (d.id !== id) return d;
          targetStudentId = d.studentId;
          docLabel = d.label;
          const fileToUse = replacementFile || d.file;
          return {
            ...d,
            file: fileToUse,
            status: decision,
            reviewedBy: reviewer,
            reviewedAt: now,
            remarks: finalRemarks,
            history: updateHistory(d.history, d.version, d.submittedAt, fileToUse),
          };
        });
      } else if (kind === 'certificate') {
        nextState.certificates = prev.certificates.map((c) => {
          if (c.id !== id) return c;
          targetStudentId = c.studentId;
          docLabel = `Certificate: ${c.eventName}`;
          const fileToUse = replacementFile || c.file;
          return {
            ...c,
            file: fileToUse,
            status: decision,
            reviewedBy: reviewer,
            reviewedAt: now,
            remarks: finalRemarks,
            history: updateHistory(c.history, c.version, c.submittedAt, fileToUse),
          };
        });
      } else if (kind === 'scholarship') {
        nextState.scholarships = prev.scholarships.map((s) => {
          if (s.id !== id) return s;
          targetStudentId = s.studentId;
          docLabel = `Scholarship: ${s.scholarshipName}`;
          const fileToUse = replacementFile || s.file;
          return {
            ...s,
            file: fileToUse,
            status: decision,
            reviewedBy: reviewer,
            reviewedAt: now,
            remarks: finalRemarks,
            history: updateHistory(s.history, s.version, s.submittedAt, fileToUse),
          };
        });
      } else if (kind === 'fee_receipt') {
        nextState.feeReceipts = prev.feeReceipts.map((f) => {
          if (f.id !== id) return f;
          targetStudentId = f.studentId;
          docLabel = `${f.feeCategory}${f.semesterNumber ? ` (Sem ${f.semesterNumber})` : ''}`;
          const fileToUse = replacementFile || f.file;
          return {
            ...f,
            file: fileToUse,
            status: decision,
            reviewedBy: reviewer,
            reviewedAt: now,
            remarks: finalRemarks,
            history: updateHistory(f.history, f.version, f.submittedAt, fileToUse),
          };
        });
      } else if (kind === 'mark_statement') {
        nextState.markStatements = prev.markStatements.map((m) => {
          if (m.id !== id) return m;
          targetStudentId = m.studentId;
          docLabel = `${m.documentKind}${m.semesterNumber ? ` (Sem ${m.semesterNumber})` : ''}`;
          const fileToUse = replacementFile || m.file;
          return {
            ...m,
            file: fileToUse,
            status: decision,
            reviewedBy: reviewer,
            reviewedAt: now,
            remarks: finalRemarks,
            history: updateHistory(m.history, m.version, m.submittedAt, fileToUse),
          };
        });
      } else if (kind === 'on_duty') {
        nextState.odSubmissions = prev.odSubmissions.map((o) => {
          if (o.id !== id) return o;
          targetStudentId = o.studentId;
          docLabel = `On Duty: ${o.eventName}`;
          const fileToUse = replacementFile || o.participationCertificate;
          return {
            ...o,
            participationCertificate: fileToUse,
            status: decision,
            reviewedBy: reviewer,
            reviewedAt: now,
            remarks: finalRemarks,
            history: updateHistory(o.history, o.version, o.submittedAt, fileToUse),
          };
        });
      }

      const targetStudent = prev.students.find((s) => s.id === targetStudentId);
      if (targetStudent) {
        const notif = makeNotification(
          targetStudent,
          decision === 'Approved' ? 'document_approved' : 'document_rejected',
          decision === 'Approved' ? `${docLabel} Approved` : `${docLabel} Needs Correction`,
          decision === 'Approved'
            ? `Your submission (${docLabel}) was approved. Remarks: ${finalRemarks}`
            : `Your submission (${docLabel}) was rejected. Admin Remarks: ${finalRemarks}`
        );
        nextState.notifications = [notif, ...prev.notifications];
      }

      nextState.activityLogs = [
        makeLog(
          currentUser,
          decision === 'Approved' ? 'DOCUMENT_APPROVED' : 'DOCUMENT_REJECTED',
          kind,
          id,
          `${decision} ${docLabel} for ${targetStudent?.registerNumber || targetStudentId}.`
        ),
        ...prev.activityLogs,
      ];

      return nextState;
    });

    return {ok: true, message: `Submission marked as ${decision}.`};
  };

  const addStudentWithAccount = (
    studentData: Omit<StudentRecord, 'id' | 'uid' | 'createdAt' | 'updatedAt' | 'updatedBy'>,
    loginPassword: string
  ): ActionResult => {
    if (!currentUser || currentUser.role !== 'admin') {
      return {ok: false, message: 'Admin authorization required.'};
    }

    const reg = studentData.registerNumber.trim();
    const umis = studentData.umisNumber.trim();
    if (!reg || !studentData.name.trim()) {
      return {ok: false, message: 'Student Name and Register Number are required.'};
    }

    const dupReg = state.students.some((s) => s.registerNumber.toLowerCase() === reg.toLowerCase());
    if (dupReg) {
      return {ok: false, message: `Register Number "${reg}" already exists.`};
    }

    if (umis) {
      const dupUmis = state.students.some((s) => s.umisNumber.toLowerCase() === umis.toLowerCase());
      if (dupUmis) {
        return {ok: false, message: `UMIS Number "${umis}" already exists.`};
      }
    }

    const now = new Date().toISOString();
    const studentId = `stu_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
    const uid = `usr_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;

    const newUser: UserAccount = {
      uid,
      username: reg,
      password: loginPassword || 'Student@123',
      role: 'student',
      displayName: studentData.name.trim(),
      studentId,
      accountStatus: studentData.accountStatus,
      createdAt: now,
      updatedAt: now,
    };

    const newStudent: StudentRecord = {
      ...studentData,
      id: studentId,
      uid,
      registerNumber: reg,
      umisNumber: umis,
      createdAt: now,
      updatedAt: now,
      updatedBy: currentUser.uid,
    };

    setState((prev) => ({
      ...prev,
      users: [...prev.users, newUser],
      students: [newStudent, ...prev.students],
      activityLogs: [
        makeLog(
          currentUser,
          'STUDENT_CREATED',
          'student',
          studentId,
          `Created student ${newStudent.name} (${reg}) and linked login account.`
        ),
        ...prev.activityLogs,
      ],
    }));

    return {
      ok: true,
      message: `Student ${newStudent.name} (${reg}) added. Login Username: ${reg}`,
    };
  };

  const updateStudentAdmin = (studentId: string, patch: Partial<StudentRecord>): ActionResult => {
    if (!currentUser || currentUser.role !== 'admin') {
      return {ok: false, message: 'Admin authorization required.'};
    }

    if (patch.registerNumber) {
      const dupReg = state.students.some(
        (s) => s.id !== studentId && s.registerNumber.toLowerCase() === patch.registerNumber!.trim().toLowerCase()
      );
      if (dupReg) return {ok: false, message: 'Duplicate Register Number is not allowed.'};
    }

    if (patch.umisNumber) {
      const dupUmis = state.students.some(
        (s) => s.id !== studentId && s.umisNumber.toLowerCase() === patch.umisNumber!.trim().toLowerCase()
      );
      if (dupUmis) return {ok: false, message: 'Duplicate UMIS Number is not allowed.'};
    }

    setState((prev) => ({
      ...prev,
      students: prev.students.map((s) =>
        s.id === studentId ? {...s, ...patch, updatedAt: new Date().toISOString(), updatedBy: currentUser.uid} : s
      ),
      users: prev.users.map((u) =>
        u.studentId === studentId
          ? {
              ...u,
              displayName: patch.name ? patch.name : u.displayName,
              username: patch.registerNumber ? patch.registerNumber : u.username,
              accountStatus: patch.accountStatus ? patch.accountStatus : u.accountStatus,
              updatedAt: new Date().toISOString(),
            }
          : u
      ),
      activityLogs: [
        makeLog(currentUser, 'STUDENT_UPDATED', 'student', studentId, `Updated student record (${studentId}).`),
        ...prev.activityLogs,
      ],
    }));

    return {ok: true, message: 'Student record updated.'};
  };

  const toggleStudentAccountStatus = (studentId: string): ActionResult => {
    if (!currentUser || currentUser.role !== 'admin') {
      return {ok: false, message: 'Admin authorization required.'};
    }
    const target = state.students.find((s) => s.id === studentId);
    if (!target) return {ok: false, message: 'Student not found.'};
    const nextStatus = target.accountStatus === 'active' ? 'inactive' : 'active';

    setState((prev) => ({
      ...prev,
      students: prev.students.map((s) =>
        s.id === studentId ? {...s, accountStatus: nextStatus, updatedAt: new Date().toISOString()} : s
      ),
      users: prev.users.map((u) =>
        u.studentId === studentId ? {...u, accountStatus: nextStatus, updatedAt: new Date().toISOString()} : u
      ),
      activityLogs: [
        makeLog(
          currentUser,
          nextStatus === 'active' ? 'ACCOUNT_ACTIVATED' : 'ACCOUNT_DEACTIVATED',
          'student',
          studentId,
          `Set account status to ${nextStatus} for ${target.registerNumber}.`
        ),
        ...prev.activityLogs,
      ],
    }));
    return {ok: true, message: `Account marked as ${nextStatus}.`};
  };

  const resetStudentPassword = (studentId: string, newPassword: string): ActionResult => {
    if (!currentUser || currentUser.role !== 'admin') {
      return {ok: false, message: 'Admin authorization required.'};
    }
    if (newPassword.length < 6) {
      return {ok: false, message: 'Password must be at least 6 characters.'};
    }
    const target = state.students.find((s) => s.id === studentId);
    if (!target) return {ok: false, message: 'Student not found.'};

    setState((prev) => ({
      ...prev,
      users: prev.users.map((u) =>
        u.studentId === studentId ? {...u, password: newPassword, updatedAt: new Date().toISOString()} : u
      ),
      activityLogs: [
        makeLog(
          currentUser,
          'PASSWORD_RESET',
          'student',
          studentId,
          `Reset login password for ${target.registerNumber}.`
        ),
        ...prev.activityLogs,
      ],
    }));
    return {ok: true, message: `Password reset for ${target.registerNumber}.`};
  };

  const deleteStudent = (studentId: string): ActionResult => {
    if (!currentUser || currentUser.role !== 'admin') {
      return {ok: false, message: 'Admin authorization required.'};
    }
    const target = state.students.find((s) => s.id === studentId);
    if (!target) return {ok: false, message: 'Student not found.'};

    setState((prev) => ({
      ...prev,
      students: prev.students.filter((s) => s.id !== studentId),
      users: prev.users.filter((u) => u.studentId !== studentId),
      activityLogs: [
        makeLog(
          currentUser,
          'STUDENT_DELETED',
          'student',
          studentId,
          `Removed student master ${target.name} (${target.registerNumber}).`
        ),
        ...prev.activityLogs,
      ],
    }));
    return {ok: true, message: `Removed student ${target.registerNumber}.`};
  };

  const saveClassAttendance: SdmsContextValue['saveClassAttendance'] = (entries) => {
    if (!currentUser || currentUser.role !== 'admin') {
      return {ok: false, message: 'Only Admin can create or edit attendance.'};
    }
    if (entries.length === 0) return {ok: false, message: 'No attendance rows to save.'};

    const now = new Date().toISOString();
    setState((prev) => {
      const updated = [...prev.attendanceRecords];
      for (const entry of entries) {
        const idx = updated.findIndex(
          (r) => r.studentId === entry.studentId && r.date === entry.date
        );
        if (idx >= 0) {
          updated[idx] = {
            ...updated[idx],
            description: entry.description,
            periods: entry.periods,
            updatedBy: currentUser.uid,
            updatedAt: now,
          };
        } else {
          updated.push({
            id: `att_${entry.studentId}_${entry.date.replace(/-/g, '')}`,
            ...entry,
            createdBy: currentUser.uid,
            updatedBy: currentUser.uid,
            updatedAt: now,
          });
        }
      }

      return {
        ...prev,
        attendanceRecords: updated,
        activityLogs: [
          makeLog(
            currentUser,
            'ATTENDANCE_SAVED',
            'attendance',
            entries[0].classId,
            `Saved 6-hour attendance for ${entries.length} student(s) on ${entries[0].date}.`
          ),
          ...prev.activityLogs,
        ],
      };
    });
    return {ok: true, message: `Saved attendance for ${entries.length} student(s).`};
  };

  const addAnnouncement: SdmsContextValue['addAnnouncement'] = (data) => {
    if (!currentUser || currentUser.role !== 'admin') {
      return {ok: false, message: 'Admin authorization required.'};
    }
    const item: Announcement = {
      ...data,
      id: `ann_${Date.now()}`,
      createdBy: currentUser.displayName,
      createdAt: new Date().toISOString(),
    };
    setState((prev) => ({
      ...prev,
      announcements: [item, ...prev.announcements],
      activityLogs: [
        makeLog(currentUser, 'ANNOUNCEMENT_PUBLISHED', 'announcement', item.id, `Published "${item.title}".`),
        ...prev.activityLogs,
      ],
    }));
    return {ok: true, message: 'Announcement published.'};
  };

  const toggleAnnouncementStatus = (id: string) => {
    setState((prev) => ({
      ...prev,
      announcements: prev.announcements.map((a) => (a.id === id ? {...a, isActive: !a.isActive} : a)),
    }));
  };

  const deleteAnnouncement = (id: string) => {
    setState((prev) => ({
      ...prev,
      announcements: prev.announcements.filter((a) => a.id !== id),
    }));
  };

  const addAcademicYear = (data: Omit<AcademicYear, 'id'>): ActionResult => {
    if (!currentUser || currentUser.role !== 'admin') return {ok: false, message: 'Unauthorized'};
    const id = `ay_${Date.now()}`;
    setState((prev) => ({
      ...prev,
      academicYears: [...prev.academicYears, {id, ...data}],
      activityLogs: [
        makeLog(currentUser, 'ACADEMIC_SETUP', 'academicYear', id, `Added academic year ${data.name}.`),
        ...prev.activityLogs,
      ],
    }));
    return {ok: true, message: 'Academic year added.'};
  };

  const toggleAcademicYear = (id: string) => {
    setState((prev) => ({
      ...prev,
      academicYears: prev.academicYears.map((a) => (a.id === id ? {...a, isActive: !a.isActive} : a)),
    }));
  };

  const addDepartment = (data: Omit<Department, 'id'>): ActionResult => {
    if (!currentUser || currentUser.role !== 'admin') return {ok: false, message: 'Unauthorized'};
    const id = `dept_${Date.now()}`;
    setState((prev) => ({
      ...prev,
      departments: [...prev.departments, {id, ...data}],
      activityLogs: [
        makeLog(currentUser, 'ACADEMIC_SETUP', 'department', id, `Added department ${data.name}.`),
        ...prev.activityLogs,
      ],
    }));
    return {ok: true, message: 'Department added.'};
  };

  const toggleDepartment = (id: string) => {
    setState((prev) => ({
      ...prev,
      departments: prev.departments.map((d) => (d.id === id ? {...d, isActive: !d.isActive} : d)),
    }));
  };

  const addProgramme = (data: Omit<Programme, 'id'>): ActionResult => {
    if (!currentUser || currentUser.role !== 'admin') return {ok: false, message: 'Unauthorized'};
    const semCount = data.programmeType === 'UG' ? 6 : 4;
    const id = `prog_${Date.now()}`;
    setState((prev) => ({
      ...prev,
      programmes: [...prev.programmes, {id, ...data, semesterCount: semCount}],
      activityLogs: [
        makeLog(currentUser, 'ACADEMIC_SETUP', 'programme', id, `Added ${data.programmeType} programme ${data.courseName} (${semCount} semesters).`),
        ...prev.activityLogs,
      ],
    }));
    return {ok: true, message: `Programme added (${semCount} semesters).`};
  };

  const toggleProgramme = (id: string) => {
    setState((prev) => ({
      ...prev,
      programmes: prev.programmes.map((p) => (p.id === id ? {...p, isActive: !p.isActive} : p)),
    }));
  };

  const addBatch = (data: Omit<AdmissionBatch, 'id'>): ActionResult => {
    if (!currentUser || currentUser.role !== 'admin') return {ok: false, message: 'Unauthorized'};
    const id = `batch_${Date.now()}`;
    setState((prev) => ({
      ...prev,
      batches: [...prev.batches, {id, ...data}],
    }));
    return {ok: true, message: 'Admission batch added.'};
  };

  const toggleBatch = (id: string) => {
    setState((prev) => ({
      ...prev,
      batches: prev.batches.map((b) => (b.id === id ? {...b, isActive: !b.isActive} : b)),
    }));
  };

  const addClass = (data: Omit<CollegeClass, 'id'>): ActionResult => {
    if (!currentUser || currentUser.role !== 'admin') return {ok: false, message: 'Unauthorized'};
    const id = `cls_${Date.now()}`;
    setState((prev) => ({
      ...prev,
      classes: [...prev.classes, {id, ...data}],
    }));
    return {ok: true, message: 'Class added.'};
  };

  const toggleClass = (id: string) => {
    setState((prev) => ({
      ...prev,
      classes: prev.classes.map((c) => (c.id === id ? {...c, isActive: !c.isActive} : c)),
    }));
  };

  const addOptionalModule = (name: string, description: string): ActionResult => {
    if (!currentUser || currentUser.role !== 'admin') return {ok: false, message: 'Unauthorized'};
    if (!name.trim()) return {ok: false, message: 'Module name is required.'};
    const key = `opt_${name.trim().toLowerCase().replace(/[^a-z0-9]+/g, '_')}`;
    if (state.moduleConfigurations.some((m) => m.key === key)) {
      return {ok: false, message: 'A module with this key already exists.'};
    }
    const newMod: ModuleConfiguration = {
      id: `mod_${Date.now()}`,
      key,
      name: name.trim(),
      description: description.trim() || 'Optional institution module',
      isBaseline: false,
      isEnabled: true,
      order: state.moduleConfigurations.length + 1,
    };
    setState((prev) => ({
      ...prev,
      moduleConfigurations: [...prev.moduleConfigurations, newMod],
      activityLogs: [
        makeLog(currentUser, 'MODULE_ADDED', 'moduleConfiguration', newMod.id, `Added optional module "${newMod.name}".`),
        ...prev.activityLogs,
      ],
    }));
    return {ok: true, message: `Optional module "${newMod.name}" added.`};
  };

  const toggleModule = (id: string): ActionResult => {
    const mod = state.moduleConfigurations.find((m) => m.id === id);
    if (!mod) return {ok: false, message: 'Module not found.'};
    if (mod.isBaseline) {
      return {ok: false, message: 'The 7 baseline Student modules are locked and cannot be disabled or removed.'};
    }
    setState((prev) => ({
      ...prev,
      moduleConfigurations: prev.moduleConfigurations.map((m) =>
        m.id === id ? {...m, isEnabled: !m.isEnabled} : m
      ),
    }));
    return {ok: true, message: `Updated module "${mod.name}".`};
  };

  const addProfileField = (
    field: Omit<ProfileFieldConfiguration, 'id' | 'isCoreSourceField'>
  ): ActionResult => {
    if (!currentUser || currentUser.role !== 'admin') return {ok: false, message: 'Unauthorized'};
    const cleanKey = field.key.trim().replace(/[^a-zA-Z0-9_]/g, '_');
    if (!cleanKey || !field.label.trim()) {
      return {ok: false, message: 'Field label and internal key are required.'};
    }
    if (state.profileFieldConfigurations.some((f) => f.key === cleanKey)) {
      return {ok: false, message: `Internal key "${cleanKey}" already exists.`};
    }
    const newField: ProfileFieldConfiguration = {
      ...field,
      id: `pf_custom_${Date.now()}`,
      key: cleanKey,
      section: 'custom',
      isCoreSourceField: false,
    };
    setState((prev) => ({
      ...prev,
      profileFieldConfigurations: [...prev.profileFieldConfigurations, newField],
      activityLogs: [
        makeLog(currentUser, 'PROFILE_FIELD_ADDED', 'profileField', newField.id, `Added custom profile field "${newField.label}" (${cleanKey}).`),
        ...prev.activityLogs,
      ],
    }));
    return {ok: true, message: `Custom profile field "${newField.label}" added.`};
  };

  const updateProfileField = (id: string, patch: Partial<ProfileFieldConfiguration>) => {
    setState((prev) => ({
      ...prev,
      profileFieldConfigurations: prev.profileFieldConfigurations.map((f) =>
        f.id === id ? {...f, ...patch} : f
      ),
    }));
  };

  const addCategory = (group: CategoryItem['group'], name: string): ActionResult => {
    if (!currentUser || currentUser.role !== 'admin') return {ok: false, message: 'Unauthorized'};
    if (!name.trim()) return {ok: false, message: 'Category name is required.'};
    const item: CategoryItem = {
      id: `cat_${Date.now()}`,
      group,
      name: name.trim(),
      isActive: true,
    };
    setState((prev) => ({
      ...prev,
      categories: [...prev.categories, item],
      activityLogs: [
        makeLog(currentUser, 'CATEGORY_ADDED', group, item.id, `Added ${group} category "${item.name}".`),
        ...prev.activityLogs,
      ],
    }));
    return {ok: true, message: `Category "${item.name}" added.`};
  };

  const toggleCategory = (id: string) => {
    setState((prev) => ({
      ...prev,
      categories: prev.categories.map((c) => (c.id === id ? {...c, isActive: !c.isActive} : c)),
    }));
  };

  const updateSettings = (patch: Partial<SystemSettings>): ActionResult => {
    if (!currentUser || currentUser.role !== 'admin') return {ok: false, message: 'Unauthorized'};
    setState((prev) => ({
      ...prev,
      settings: {...prev.settings, ...patch},
      activityLogs: [
        makeLog(currentUser, 'SETTINGS_UPDATED', 'systemSettings', 'global', 'Updated system configuration settings.'),
        ...prev.activityLogs,
      ],
    }));
    return {ok: true, message: 'System settings saved.'};
  };

  const exportBackupJson = () => JSON.stringify(state, null, 2);

  const importBackupJson = (jsonText: string): ActionResult => {
    try {
      const parsed = JSON.parse(jsonText) as SdmsState;
      if (!parsed || !Array.isArray(parsed.users) || !Array.isArray(parsed.students)) {
        return {ok: false, message: 'Invalid backup JSON format.'};
      }
      setState(parsed);
      return {ok: true, message: 'Backup restored successfully.'};
    } catch {
      return {ok: false, message: 'Failed to parse backup JSON.'};
    }
  };

  const resetDemoData = () => {
    const fresh = createInitialSeedState();
    setState(fresh);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(fresh));
  };

  return (
    <SdmsContext.Provider
      value={{
        state,
        currentUser,
        currentStudent,
        theme,
        toggleTheme,
        login,
        logout,
        changePassword,
        markNotificationRead,
        markAllNotificationsRead,
        updateStudentProfile,
        uploadStudentPhoto,
        uploadStudentDocument,
        submitCertificate,
        submitScholarship,
        submitFeeReceipt,
        submitMarkStatement,
        submitOnDuty,
        reviewSubmission,
        addStudentWithAccount,
        updateStudentAdmin,
        toggleStudentAccountStatus,
        resetStudentPassword,
        deleteStudent,
        saveClassAttendance,
        addAnnouncement,
        toggleAnnouncementStatus,
        deleteAnnouncement,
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
        addOptionalModule,
        toggleModule,
        addProfileField,
        updateProfileField,
        addCategory,
        toggleCategory,
        updateSettings,
        exportBackupJson,
        importBackupJson,
        resetDemoData,
      }}
    >
      {children}
    </SdmsContext.Provider>
  );
}

export function useSdms() {
  const ctx = useContext(SdmsContext);
  if (!ctx) throw new Error('useSdms must be used inside SdmsProvider');
  return ctx;
}

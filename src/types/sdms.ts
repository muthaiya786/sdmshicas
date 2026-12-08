export type UserRole = 'admin' | 'student';
export type AccountStatus = 'active' | 'inactive';
export type ProgrammeType = 'UG' | 'PG';
export type SubmissionStatus = 'Not Submitted' | 'Pending' | 'Approved' | 'Rejected';
export type AttendanceStatus = 'Present' | 'Absent' | 'On Duty' | 'Holiday';

export interface StoredFileMeta {
  id: string;
  fileName: string;
  mimeType: string;
  sizeBytes: number;
  dataUrl: string;
  uploadedAt: string;
  uploadedBy: string;
}

export interface ReviewHistoryEntry {
  version: number;
  status: SubmissionStatus;
  submittedAt: string;
  reviewedBy?: string;
  reviewedAt?: string;
  remarks?: string;
  fileMeta?: StoredFileMeta;
}

export interface UserAccount {
  uid: string;
  username: string;
  password: string; // Demo-only local auth credential
  role: UserRole;
  displayName: string;
  studentId?: string;
  accountStatus: AccountStatus;
  createdAt: string;
  updatedAt: string;
}

export interface AcademicYear {
  id: string;
  name: string;
  startDate: string;
  endDate: string;
  isActive: boolean;
}

export interface Department {
  id: string;
  name: string;
  code: string;
  isActive: boolean;
}

export interface Programme {
  id: string;
  departmentId: string;
  courseName: string;
  degree: string;
  branch: string;
  programmeType: ProgrammeType;
  semesterCount: number;
  isActive: boolean;
}

export interface AdmissionBatch {
  id: string;
  batchName: string;
  programmeId: string;
  expectedCompletionYear: string;
  isActive: boolean;
}

export interface CollegeClass {
  id: string;
  academicYearId: string;
  departmentId: string;
  programmeId: string;
  batchId: string;
  className: string;
  section: string;
  isActive: boolean;
}

export interface StudentDocumentRecord {
  id: string;
  studentId: string;
  documentType: 'profile_photo' | 'tenth_mark_statement' | 'twelfth_mark_statement' | 'custom_document';
  label: string;
  status: SubmissionStatus;
  file?: StoredFileMeta;
  submittedAt?: string;
  reviewedBy?: string;
  reviewedAt?: string;
  remarks?: string;
  version: number;
  history: ReviewHistoryEntry[];
}

export interface StudentRecord {
  id: string;
  uid: string;
  registerNumber: string;
  umisNumber: string;
  departmentId: string;
  programmeId: string;
  programmeType: ProgrammeType;
  batchId: string;
  classId: string;
  academicYearId: string;
  accountStatus: AccountStatus;
  profilePhoto?: StoredFileMeta;

  // Exact 18 Personal Details
  name: string;
  dateOfBirth: string;
  dateOfAdmission: string;
  gender: string;
  nationality: string;
  religion: string;
  caste: string;
  bloodGroup: string;
  aadhaarNumber: string;
  physicalDisability: string;
  mailId: string;
  contactNumber: string;
  motherTongue: string;
  identificationMark: string;
  address: string;
  hostellerOrDayScholar: 'Hosteller' | 'Day Scholar' | '';

  // Father (5 fields)
  fatherName: string;
  fatherOccupation: string;
  fatherAnnualIncome: string;
  fatherContactNumber: string;
  fatherEducationalQualification: string;

  // Mother (5 fields)
  motherName: string;
  motherOccupation: string;
  motherAnnualIncome: string;
  motherContactNumber: string;
  motherEducationalQualification: string;

  // Educational Details (4 fields)
  previousCourseName: string;
  previousInstitutionName: string;

  // Dynamic Custom Fields
  customFields: Record<string, string | boolean>;

  createdAt: string;
  updatedAt: string;
  updatedBy: string;
}

export interface StudentCertificateSubmission {
  id: string;
  studentId: string;
  certificateCategory: string;
  eventName: string;
  eventDate: string;
  achievementPosition: string;
  file?: StoredFileMeta;
  status: SubmissionStatus;
  submittedAt: string;
  reviewedBy?: string;
  reviewedAt?: string;
  remarks?: string;
  version: number;
  history: ReviewHistoryEntry[];
}

export interface AttendanceRecord {
  id: string;
  studentId: string;
  academicYearId: string;
  classId: string;
  date: string; // YYYY-MM-DD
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
  createdBy: string;
  updatedBy: string;
  updatedAt: string;
}

export interface ScholarshipSubmission {
  id: string;
  studentId: string;
  scholarshipName: string;
  scholarshipCategory: string;
  file?: StoredFileMeta;
  status: SubmissionStatus;
  submittedAt: string;
  reviewedBy?: string;
  reviewedAt?: string;
  remarks?: string;
  version: number;
  history: ReviewHistoryEntry[];
}

export interface FeeReceiptSubmission {
  id: string;
  studentId: string;
  feeCategory: string; // Semester Fees | Examination Fees | Condonation Fees | custom
  academicYearId: string;
  semesterNumber?: number;
  file?: StoredFileMeta;
  status: SubmissionStatus;
  submittedAt?: string;
  reviewedBy?: string;
  reviewedAt?: string;
  remarks?: string;
  version: number;
  history: ReviewHistoryEntry[];
}

export type MarkDocumentKind =
  | 'Semester Mark Statement'
  | 'Consolidated Mark Statement'
  | 'Provisional Mark Statement'
  | 'Degree Mark Sheet';

export interface MarkStatementSubmission {
  id: string;
  studentId: string;
  documentKind: MarkDocumentKind;
  semesterNumber?: number;
  file?: StoredFileMeta;
  status: SubmissionStatus;
  submittedAt?: string;
  reviewedBy?: string;
  reviewedAt?: string;
  remarks?: string;
  version: number;
  history: ReviewHistoryEntry[];
}

export interface OnDutySubmission {
  id: string;
  studentId: string;
  date: string;
  day: string;
  eventName: string;
  eventCategory: string;
  participationCertificate?: StoredFileMeta;
  achievementCertificate?: StoredFileMeta;
  description: string;
  status: SubmissionStatus;
  submittedAt: string;
  reviewedBy?: string;
  reviewedAt?: string;
  remarks?: string;
  version: number;
  history: ReviewHistoryEntry[];
}

export interface AppNotification {
  id: string;
  recipientUid: string;
  studentId?: string;
  type:
    | 'pending_profile'
    | 'missing_document'
    | 'certificate'
    | 'fee_receipt'
    | 'mark_statement'
    | 'scholarship'
    | 'on_duty'
    | 'document_rejected'
    | 'document_approved'
    | 'announcement';
  title: string;
  message: string;
  isRead: boolean;
  createdAt: string;
}

export interface Announcement {
  id: string;
  title: string;
  message: string;
  audienceType: 'all' | 'department' | 'programme' | 'class';
  audienceId?: string;
  audienceLabel: string;
  publishDate: string;
  expiryDate: string;
  isActive: boolean;
  createdBy: string;
  createdAt: string;
}

export interface ModuleConfiguration {
  id: string;
  key: string;
  name: string;
  description: string;
  isBaseline: boolean;
  isEnabled: boolean;
  order: number;
}

export type FieldDataType = 'text' | 'number' | 'date' | 'email' | 'phone' | 'select' | 'checkbox' | 'file';

export interface ProfileFieldConfiguration {
  id: string;
  label: string;
  key: string;
  section: 'personal' | 'father' | 'mother' | 'educational' | 'custom';
  dataType: FieldDataType;
  options?: string[];
  isRequired: boolean;
  visibleToStudent: boolean;
  editableByStudent: boolean;
  validationRule: string;
  displayOrder: number;
  isActive: boolean;
  isCoreSourceField: boolean;
}

export interface CategoryItem {
  id: string;
  group: 'certificate' | 'document' | 'fee' | 'scholarship_name' | 'scholarship_category' | 'od_event';
  name: string;
  isActive: boolean;
}

export interface AdminActivityLog {
  id: string;
  actorUid: string;
  actorName: string;
  actorRole: UserRole;
  action: string;
  targetType: string;
  targetId: string;
  summary: string;
  timestamp: string;
}

export interface SystemSettings {
  institutionName: string;
  institutionNotice: string;
  uploadPolicy: {
    enforceJpegOnly: boolean;
    enforceSizeRange: boolean;
    minKb: number;
    maxKb: number;
  };
  attendancePolicy: {
    openingDate: string;
    closingDate: string;
    countOdAsPresent: boolean;
    calculationMode: 'daily_majority' | 'hourly_periods';
  };
  allowAdminDocumentUpload: boolean;
}

export type AdminNavKey =
  | 'dashboard'
  | 'students'
  | 'verification'
  | 'attendance'
  | 'fees'
  | 'marks'
  | 'certificates'
  | 'scholarships'
  | 'on_duty'
  | 'announcements'
  | 'academic_setup'
  | 'module_settings'
  | 'activity_logs'
  | 'system_settings';

export type StudentNavKey =
  | 'home'
  | 'profile'
  | 'certificates'
  | 'attendance'
  | 'scholarship'
  | 'fee_payment'
  | 'marks_statement'
  | 'on_duty'
  | string;

export interface SdmsState {
  users: UserAccount[];
  academicYears: AcademicYear[];
  departments: Department[];
  programmes: Programme[];
  batches: AdmissionBatch[];
  classes: CollegeClass[];
  students: StudentRecord[];
  studentDocuments: StudentDocumentRecord[];
  certificates: StudentCertificateSubmission[];
  attendanceRecords: AttendanceRecord[];
  scholarships: ScholarshipSubmission[];
  feeReceipts: FeeReceiptSubmission[];
  markStatements: MarkStatementSubmission[];
  odSubmissions: OnDutySubmission[];
  notifications: AppNotification[];
  announcements: Announcement[];
  moduleConfigurations: ModuleConfiguration[];
  profileFieldConfigurations: ProfileFieldConfiguration[];
  categories: CategoryItem[];
  activityLogs: AdminActivityLog[];
  settings: SystemSettings;
}

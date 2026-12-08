import {
  ModuleConfiguration,
  ProfileFieldConfiguration,
  SdmsState,
  StoredFileMeta,
} from '../types/sdms';

// Generates a tiny valid JPEG-like SVG dataURL preview for demo sample documents
function makeDemoDocPreview(title: string, subtitle: string, accent: string): StoredFileMeta {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="600" height="400" viewBox="0 0 600 400">
    <rect width="600" height="400" fill="#f8fafc"/>
    <rect x="24" y="24" width="552" height="352" rx="12" fill="#ffffff" stroke="#cbd5e1" stroke-width="2"/>
    <rect x="24" y="24" width="552" height="64" rx="12" fill="${accent}"/>
    <text x="48" y="64" fill="#ffffff" font-family="sans-serif" font-size="20" font-weight="700">${title}</text>
    <text x="48" y="130" fill="#0f172a" font-family="sans-serif" font-size="16" font-weight="600">${subtitle}</text>
    <text x="48" y="165" fill="#475569" font-family="sans-serif" font-size="13">Demo Sample Attachment (Placeholder for Verification Testing)</text>
    <line x1="48" y1="195" x2="552" y2="195" stroke="#e2e8f0" stroke-width="1"/>
    <rect x="48" y="220" width="220" height="14" rx="4" fill="#e2e8f0"/>
    <rect x="48" y="250" width="340" height="14" rx="4" fill="#e2e8f0"/>
    <rect x="48" y="280" width="280" height="14" rx="4" fill="#e2e8f0"/>
    <text x="48" y="340" fill="#64748b" font-family="monospace" font-size="11">SDMS DEMO DOCUMENT · 74.2 KB · JPEG</text>
  </svg>`;
  return {
    id: `demo_${title.toLowerCase().replace(/\W+/g, '_')}`,
    fileName: `${title.toLowerCase().replace(/\W+/g, '_')}.jpg`,
    mimeType: 'image/jpeg',
    sizeBytes: 75980,
    dataUrl: `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`,
    uploadedAt: '2026-11-18T09:30:00.000Z',
    uploadedBy: 'stu_ug_001',
  };
}

interface AvatarPalette {
  bg: string;
  bgSoft: string;
  shirt: string;
  skin: string;
  hair: string;
}

export function makeDefaultStudentAvatar(
  name: string,
  registerNumber: string,
  gender: string,
  palette: AvatarPalette,
  studentId: string
): StoredFileMeta {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  const initials =
    parts.length > 1
      ? `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase()
      : name.slice(0, 2).toUpperCase();
  const isFemale = gender.toLowerCase() === 'female';
  const backHair = isFemale
    ? `<path d="M58 92 C58 46 142 46 142 92 L148 144 C132 150 68 150 52 144 Z" fill="${palette.hair}"/>`
    : '';
  const topHair = isFemale
    ? `<path d="M62 84 C62 48 138 48 138 84 C126 66 74 66 62 84 Z" fill="${palette.hair}"/>`
    : `<path d="M62 86 C60 46 140 46 138 86 C128 68 112 63 100 63 C86 63 72 68 62 86 Z" fill="${palette.hair}"/>`;

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="240" height="240" viewBox="0 0 200 200">
    <defs>
      <linearGradient id="bg_${registerNumber}" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="${palette.bg}"/>
        <stop offset="100%" stop-color="${palette.bgSoft}"/>
      </linearGradient>
    </defs>
    <rect width="200" height="200" fill="url(#bg_${registerNumber})"/>
    <circle cx="170" cy="30" r="36" fill="#ffffff" fill-opacity="0.12"/>
    <circle cx="24" cy="170" r="42" fill="#ffffff" fill-opacity="0.08"/>
    ${backHair}
    <path d="M40 200 C40 156 68 142 100 142 C132 142 160 156 160 200 Z" fill="${palette.shirt}"/>
    <rect x="86" y="122" width="28" height="28" rx="12" fill="${palette.skin}"/>
    <ellipse cx="100" cy="92" rx="34" ry="38" fill="${palette.skin}"/>
    ${topHair}
    <circle cx="88" cy="94" r="3.2" fill="#1e293b"/>
    <circle cx="112" cy="94" r="3.2" fill="#1e293b"/>
    <path d="M90 109 Q100 117 110 109" fill="none" stroke="#9a3412" stroke-width="2.6" stroke-linecap="round"/>
    <rect x="14" y="12" width="34" height="20" rx="6" fill="#0f172a" fill-opacity="0.35"/>
    <text x="31" y="26" text-anchor="middle" fill="#ffffff" font-family="sans-serif" font-size="11" font-weight="700">${initials}</text>
  </svg>`;

  return {
    id: `avatar_default_${studentId}`,
    fileName: `${registerNumber.toLowerCase()}_photo.jpg`,
    mimeType: 'image/jpeg',
    sizeBytes: 68420,
    dataUrl: `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`,
    uploadedAt: '2026-11-15T09:00:00.000Z',
    uploadedBy: studentId,
  };
}

export const BASELINE_MODULES: ModuleConfiguration[] = [
  {
    id: 'mod_profile',
    key: 'profile',
    name: 'Student Profile',
    description: 'Personal, family, and educational details with document status',
    isBaseline: true,
    isEnabled: true,
    order: 1,
  },
  {
    id: 'mod_certificates',
    key: 'certificates',
    name: 'Student Certificates',
    description: 'Sports, cultural, technical, and academic achievement certificates',
    isBaseline: true,
    isEnabled: true,
    order: 2,
  },
  {
    id: 'mod_attendance',
    key: 'attendance',
    name: 'Attendance',
    description: 'Read-only daily and hourly attendance summary and history',
    isBaseline: true,
    isEnabled: true,
    order: 3,
  },
  {
    id: 'mod_scholarship',
    key: 'scholarship',
    name: 'Scholarship',
    description: 'Scholarship categories, supporting documents, and review status',
    isBaseline: true,
    isEnabled: true,
    order: 4,
  },
  {
    id: 'mod_fee_payment',
    key: 'fee_payment',
    name: 'Fee Payment',
    description: 'Semester, examination, and condonation fee receipt uploads',
    isBaseline: true,
    isEnabled: true,
    order: 5,
  },
  {
    id: 'mod_marks_statement',
    key: 'marks_statement',
    name: 'Marks Statement',
    description: 'Semester mark statements, consolidated, provisional, and degree sheets',
    isBaseline: true,
    isEnabled: true,
    order: 6,
  },
  {
    id: 'mod_on_duty',
    key: 'on_duty',
    name: 'On Duty Entry',
    description: 'Submit On Duty event details and participation certificates',
    isBaseline: true,
    isEnabled: true,
    order: 7,
  },
];

export const DEFAULT_PROFILE_FIELDS: ProfileFieldConfiguration[] = [
  {id: 'pf_name', label: 'Name', key: 'name', section: 'personal', dataType: 'text', isRequired: true, visibleToStudent: true, editableByStudent: false, validationRule: 'Required', displayOrder: 1, isActive: true, isCoreSourceField: true},
  {id: 'pf_dob', label: 'Date of Birth', key: 'dateOfBirth', section: 'personal', dataType: 'date', isRequired: true, visibleToStudent: true, editableByStudent: false, validationRule: 'Valid Date', displayOrder: 2, isActive: true, isCoreSourceField: true},
  {id: 'pf_umis', label: 'UMIS Number', key: 'umisNumber', section: 'personal', dataType: 'text', isRequired: true, visibleToStudent: true, editableByStudent: false, validationRule: 'Unique', displayOrder: 3, isActive: true, isCoreSourceField: true},
  {id: 'pf_class', label: 'Class', key: 'classId', section: 'personal', dataType: 'text', isRequired: true, visibleToStudent: true, editableByStudent: false, validationRule: 'Assigned by Admin', displayOrder: 4, isActive: true, isCoreSourceField: true},
  {id: 'pf_doa', label: 'Date of Admission', key: 'dateOfAdmission', section: 'personal', dataType: 'date', isRequired: true, visibleToStudent: true, editableByStudent: false, validationRule: 'Valid Date', displayOrder: 5, isActive: true, isCoreSourceField: true},
  {id: 'pf_gender', label: 'Gender', key: 'gender', section: 'personal', dataType: 'select', options: ['Male', 'Female', 'Other'], isRequired: true, visibleToStudent: true, editableByStudent: true, validationRule: 'Required', displayOrder: 6, isActive: true, isCoreSourceField: true},
  {id: 'pf_nat', label: 'Nationality', key: 'nationality', section: 'personal', dataType: 'text', isRequired: true, visibleToStudent: true, editableByStudent: true, validationRule: 'Required', displayOrder: 7, isActive: true, isCoreSourceField: true},
  {id: 'pf_rel', label: 'Religion', key: 'religion', section: 'personal', dataType: 'text', isRequired: false, visibleToStudent: true, editableByStudent: true, validationRule: 'Optional', displayOrder: 8, isActive: true, isCoreSourceField: true},
  {id: 'pf_caste', label: 'Caste', key: 'caste', section: 'personal', dataType: 'text', isRequired: false, visibleToStudent: true, editableByStudent: true, validationRule: 'Optional', displayOrder: 9, isActive: true, isCoreSourceField: true},
  {id: 'pf_bg', label: 'Blood Group', key: 'bloodGroup', section: 'personal', dataType: 'select', options: ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'], isRequired: true, visibleToStudent: true, editableByStudent: true, validationRule: 'Required', displayOrder: 10, isActive: true, isCoreSourceField: true},
  {id: 'pf_aadhaar', label: 'Aadhaar Number', key: 'aadhaarNumber', section: 'personal', dataType: 'text', isRequired: true, visibleToStudent: true, editableByStudent: true, validationRule: '12 digits', displayOrder: 11, isActive: true, isCoreSourceField: true},
  {id: 'pf_dis', label: 'Physical Disability', key: 'physicalDisability', section: 'personal', dataType: 'select', options: ['None', 'Visual', 'Hearing', 'Locomotor', 'Other'], isRequired: true, visibleToStudent: true, editableByStudent: true, validationRule: 'Required', displayOrder: 12, isActive: true, isCoreSourceField: true},
  {id: 'pf_mail', label: 'Mail ID', key: 'mailId', section: 'personal', dataType: 'email', isRequired: true, visibleToStudent: true, editableByStudent: true, validationRule: 'Valid Email', displayOrder: 13, isActive: true, isCoreSourceField: true},
  {id: 'pf_phone', label: 'Contact Number', key: 'contactNumber', section: 'personal', dataType: 'phone', isRequired: true, visibleToStudent: true, editableByStudent: true, validationRule: '10 digits', displayOrder: 14, isActive: true, isCoreSourceField: true},
  {id: 'pf_lang', label: 'Mother Tongue', key: 'motherTongue', section: 'personal', dataType: 'text', isRequired: true, visibleToStudent: true, editableByStudent: true, validationRule: 'Required', displayOrder: 15, isActive: true, isCoreSourceField: true},
  {id: 'pf_idmark', label: 'Identification Mark', key: 'identificationMark', section: 'personal', dataType: 'text', isRequired: true, visibleToStudent: true, editableByStudent: true, validationRule: 'Required', displayOrder: 16, isActive: true, isCoreSourceField: true},
  {id: 'pf_addr', label: 'Address', key: 'address', section: 'personal', dataType: 'text', isRequired: true, visibleToStudent: true, editableByStudent: true, validationRule: 'Required', displayOrder: 17, isActive: true, isCoreSourceField: true},
  {id: 'pf_res', label: 'Hosteller or Day Scholar', key: 'hostellerOrDayScholar', section: 'personal', dataType: 'select', options: ['Hosteller', 'Day Scholar'], isRequired: true, visibleToStudent: true, editableByStudent: true, validationRule: 'Required', displayOrder: 18, isActive: true, isCoreSourceField: true},

  // Father
  {id: 'pf_fname', label: 'Father Name', key: 'fatherName', section: 'father', dataType: 'text', isRequired: true, visibleToStudent: true, editableByStudent: true, validationRule: 'Required', displayOrder: 19, isActive: true, isCoreSourceField: true},
  {id: 'pf_focc', label: 'Father Occupation', key: 'fatherOccupation', section: 'father', dataType: 'text', isRequired: true, visibleToStudent: true, editableByStudent: true, validationRule: 'Required', displayOrder: 20, isActive: true, isCoreSourceField: true},
  {id: 'pf_finc', label: 'Father Annual Income', key: 'fatherAnnualIncome', section: 'father', dataType: 'number', isRequired: false, visibleToStudent: true, editableByStudent: true, validationRule: 'Numeric', displayOrder: 21, isActive: true, isCoreSourceField: true},
  {id: 'pf_fph', label: 'Father Contact Number', key: 'fatherContactNumber', section: 'father', dataType: 'phone', isRequired: true, visibleToStudent: true, editableByStudent: true, validationRule: '10 digits', displayOrder: 22, isActive: true, isCoreSourceField: true},
  {id: 'pf_fedu', label: 'Father Educational Qualification', key: 'fatherEducationalQualification', section: 'father', dataType: 'text', isRequired: false, visibleToStudent: true, editableByStudent: true, validationRule: 'Optional', displayOrder: 23, isActive: true, isCoreSourceField: true},

  // Mother
  {id: 'pf_mname', label: 'Mother Name', key: 'motherName', section: 'mother', dataType: 'text', isRequired: true, visibleToStudent: true, editableByStudent: true, validationRule: 'Required', displayOrder: 24, isActive: true, isCoreSourceField: true},
  {id: 'pf_mocc', label: 'Mother Occupation', key: 'motherOccupation', section: 'mother', dataType: 'text', isRequired: true, visibleToStudent: true, editableByStudent: true, validationRule: 'Required', displayOrder: 25, isActive: true, isCoreSourceField: true},
  {id: 'pf_minc', label: 'Mother Annual Income', key: 'motherAnnualIncome', section: 'mother', dataType: 'number', isRequired: false, visibleToStudent: true, editableByStudent: true, validationRule: 'Numeric', displayOrder: 26, isActive: true, isCoreSourceField: true},
  {id: 'pf_mph', label: 'Mother Contact Number', key: 'motherContactNumber', section: 'mother', dataType: 'phone', isRequired: true, visibleToStudent: true, editableByStudent: true, validationRule: '10 digits', displayOrder: 27, isActive: true, isCoreSourceField: true},
  {id: 'pf_medu', label: 'Mother Educational Qualification', key: 'motherEducationalQualification', section: 'mother', dataType: 'text', isRequired: false, visibleToStudent: true, editableByStudent: true, validationRule: 'Optional', displayOrder: 28, isActive: true, isCoreSourceField: true},

  // Educational
  {id: 'pf_pcourse', label: 'Name of Course', key: 'previousCourseName', section: 'educational', dataType: 'text', isRequired: true, visibleToStudent: true, editableByStudent: true, validationRule: 'Required', displayOrder: 29, isActive: true, isCoreSourceField: true},
  {id: 'pf_pinst', label: 'Name of Institution', key: 'previousInstitutionName', section: 'educational', dataType: 'text', isRequired: true, visibleToStudent: true, editableByStudent: true, validationRule: 'Required', displayOrder: 30, isActive: true, isCoreSourceField: true},
  {id: 'pf_10th', label: '10th Mark Statement', key: 'tenthMarkStatement', section: 'educational', dataType: 'file', isRequired: true, visibleToStudent: true, editableByStudent: true, validationRule: 'JPEG 50-100 KB', displayOrder: 31, isActive: true, isCoreSourceField: true},
  {id: 'pf_12th', label: '12th Mark Statement', key: 'twelfthMarkStatement', section: 'educational', dataType: 'file', isRequired: true, visibleToStudent: true, editableByStudent: true, validationRule: 'JPEG 50-100 KB', displayOrder: 32, isActive: true, isCoreSourceField: true},
];

export function createInitialSeedState(): SdmsState {
  const tenthDoc = makeDemoDocPreview('10th Mark Statement', 'Demo Student Record - 23UGCS001', '#4361ee');
  const certDoc = makeDemoDocPreview('Technical Symposium Certificate', 'First Prize - Web Engineering', '#00ab55');
  const feeSem1Doc = makeDemoDocPreview('Semester 1 Fee Receipt', 'Receipt #DEMO-FEES-001', '#2196f3');
  const markSem1Doc = makeDemoDocPreview('Semester 1 Mark Statement', 'UG Semester 1 - Demo', '#805dca');

  return {
    users: [
      {
        uid: 'adm_001',
        username: 'admin@college.edu',
        password: 'Admin@123',
        role: 'admin',
        displayName: 'System Administrator (Demo)',
        accountStatus: 'active',
        createdAt: '2026-06-01T08:00:00.000Z',
        updatedAt: '2026-06-01T08:00:00.000Z',
      },
      {
        uid: 'usr_stu_001',
        username: '23UGCS001',
        password: 'Student@123',
        role: 'student',
        displayName: 'Arjun Karthik (Demo UG)',
        studentId: 'stu_ug_001',
        accountStatus: 'active',
        createdAt: '2026-06-10T08:00:00.000Z',
        updatedAt: '2026-06-10T08:00:00.000Z',
      },
      {
        uid: 'usr_stu_002',
        username: '24PGCS001',
        password: 'Student@123',
        role: 'student',
        displayName: 'Priya Dharshini (Demo PG)',
        studentId: 'stu_pg_001',
        accountStatus: 'active',
        createdAt: '2026-06-10T08:00:00.000Z',
        updatedAt: '2026-06-10T08:00:00.000Z',
      },
      {
        uid: 'usr_stu_003',
        username: '23UGEC002',
        password: 'Student@123',
        role: 'student',
        displayName: 'Naveen Kumar S (Demo)',
        studentId: 'stu_ug_002',
        accountStatus: 'active',
        createdAt: '2026-06-11T08:00:00.000Z',
        updatedAt: '2026-06-11T08:00:00.000Z',
      },
      {
        uid: 'usr_stu_004',
        username: '23UGBM003',
        password: 'Student@123',
        role: 'student',
        displayName: 'Divya Bharathi R (Inactive Demo)',
        studentId: 'stu_ug_003',
        accountStatus: 'inactive',
        createdAt: '2026-06-12T08:00:00.000Z',
        updatedAt: '2026-06-12T08:00:00.000Z',
      },
    ],

    academicYears: [
      {id: 'ay_2025_26', name: '2025–2026 (Demo)', startDate: '2025-06-16', endDate: '2026-04-30', isActive: false},
      {id: 'ay_2026_27', name: '2026–2027 (Demo)', startDate: '2026-06-15', endDate: '2027-04-30', isActive: true},
    ],

    departments: [
      {id: 'dept_it', name: 'Information Technology', code: 'IT', isActive: true},
      {id: 'dept_cs', name: 'Computer Science', code: 'CS', isActive: true},
      {id: 'dept_com', name: 'Commerce & Management', code: 'COM', isActive: true},
      {id: 'dept_ec', name: 'Electronics & Communication', code: 'EC', isActive: true},
    ],

    programmes: [
      {
        id: 'prog_bsc_it',
        departmentId: 'dept_it',
        courseName: 'B.Sc. Information Technology',
        degree: 'B.Sc.',
        branch: 'Information Technology',
        programmeType: 'UG',
        semesterCount: 6,
        isActive: true,
      },
      {
        id: 'prog_msc_it',
        departmentId: 'dept_it',
        courseName: 'M.Sc. Information Technology',
        degree: 'M.Sc.',
        branch: 'Information Technology',
        programmeType: 'PG',
        semesterCount: 4,
        isActive: true,
      },
      {
        id: 'prog_bsc_cs',
        departmentId: 'dept_cs',
        courseName: 'B.Sc. Computer Science',
        degree: 'B.Sc.',
        branch: 'Computer Science',
        programmeType: 'UG',
        semesterCount: 6,
        isActive: true,
      },
      {
        id: 'prog_msc_cs',
        departmentId: 'dept_cs',
        courseName: 'M.Sc. Computer Science',
        degree: 'M.Sc.',
        branch: 'Computer Science',
        programmeType: 'PG',
        semesterCount: 4,
        isActive: true,
      },
      {
        id: 'prog_bcom',
        departmentId: 'dept_com',
        courseName: 'B.Com. Business Analytics',
        degree: 'B.Com.',
        branch: 'Business Analytics',
        programmeType: 'UG',
        semesterCount: 6,
        isActive: true,
      },
      {
        id: 'prog_bsc_ec',
        departmentId: 'dept_ec',
        courseName: 'B.Sc. Electronics',
        degree: 'B.Sc.',
        branch: 'Electronics',
        programmeType: 'UG',
        semesterCount: 6,
        isActive: true,
      },
    ],

    batches: [
      {id: 'batch_2024_it_ug', batchName: '2024–2027 Batch (IT UG)', programmeId: 'prog_bsc_it', expectedCompletionYear: '2027', isActive: true},
      {id: 'batch_2025_it_pg', batchName: '2025–2027 Batch (IT PG)', programmeId: 'prog_msc_it', expectedCompletionYear: '2027', isActive: true},
      {id: 'batch_2024_ug', batchName: '2024–2027 Batch', programmeId: 'prog_bsc_cs', expectedCompletionYear: '2027', isActive: true},
      {id: 'batch_2025_pg', batchName: '2025–2027 Batch', programmeId: 'prog_msc_cs', expectedCompletionYear: '2027', isActive: true},
      {id: 'batch_2024_com', batchName: '2024–2027 Batch (Commerce)', programmeId: 'prog_bcom', expectedCompletionYear: '2027', isActive: true},
      {id: 'batch_2024_ec', batchName: '2024–2027 Batch (Electronics)', programmeId: 'prog_bsc_ec', expectedCompletionYear: '2027', isActive: true},
    ],

    classes: [
      {
        id: 'cls_3bsc_it_a',
        academicYearId: 'ay_2026_27',
        departmentId: 'dept_it',
        programmeId: 'prog_bsc_it',
        batchId: 'batch_2024_it_ug',
        className: 'III B.Sc. IT',
        section: 'A',
        isActive: true,
      },
      {
        id: 'cls_2msc_it_a',
        academicYearId: 'ay_2026_27',
        departmentId: 'dept_it',
        programmeId: 'prog_msc_it',
        batchId: 'batch_2025_it_pg',
        className: 'II M.Sc. IT',
        section: 'A',
        isActive: true,
      },
      {
        id: 'cls_3bsc_cs_a',
        academicYearId: 'ay_2026_27',
        departmentId: 'dept_cs',
        programmeId: 'prog_bsc_cs',
        batchId: 'batch_2024_ug',
        className: 'III B.Sc. CS',
        section: 'A',
        isActive: true,
      },
      {
        id: 'cls_2msc_cs_a',
        academicYearId: 'ay_2026_27',
        departmentId: 'dept_cs',
        programmeId: 'prog_msc_cs',
        batchId: 'batch_2025_pg',
        className: 'II M.Sc. CS',
        section: 'A',
        isActive: true,
      },
      {
        id: 'cls_3bcom_a',
        academicYearId: 'ay_2026_27',
        departmentId: 'dept_com',
        programmeId: 'prog_bcom',
        batchId: 'batch_2024_com',
        className: 'III B.Com.',
        section: 'A',
        isActive: true,
      },
      {
        id: 'cls_3bsc_ec_a',
        academicYearId: 'ay_2026_27',
        departmentId: 'dept_ec',
        programmeId: 'prog_bsc_ec',
        batchId: 'batch_2024_ec',
        className: 'III B.Sc. EC',
        section: 'A',
        isActive: true,
      },
    ],

    students: [
      {
        id: 'stu_ug_001',
        uid: 'usr_stu_001',
        registerNumber: '23UGCS001',
        umisNumber: 'UMIS-DEMO-2023001',
        departmentId: 'dept_it',
        programmeId: 'prog_bsc_it',
        programmeType: 'UG',
        batchId: 'batch_2024_it_ug',
        classId: 'cls_3bsc_it_a',
        academicYearId: 'ay_2026_27',
        accountStatus: 'active',
        profilePhoto: makeDefaultStudentAvatar(
          'Arjun Karthik',
          '23UGCS001',
          'Male',
          {bg: '#4361ee', bgSoft: '#2d47c4', shirt: '#1e293b', skin: '#f1c27d', hair: '#1e1b4b'},
          'stu_ug_001'
        ),
        name: 'Arjun Karthik',
        dateOfBirth: '2006-04-14',
        dateOfAdmission: '2024-06-18',
        gender: 'Male',
        nationality: 'Indian',
        religion: 'Hindu',
        caste: 'BC',
        bloodGroup: 'O+',
        aadhaarNumber: '482910384712',
        physicalDisability: 'None',
        mailId: 'arjun.23ugcs001@demo.edu',
        contactNumber: '9876543210',
        motherTongue: 'Tamil',
        identificationMark: 'Small mole on right forearm',
        address: '42 Bharathi Nagar, Demo City - 641001',
        hostellerOrDayScholar: 'Day Scholar',
        fatherName: 'Karthikeyan M',
        fatherOccupation: 'Textile Supervisor',
        fatherAnnualIncome: '360000',
        fatherContactNumber: '9842211009',
        fatherEducationalQualification: 'Diploma in Textiles',
        motherName: 'Lakshmi K',
        motherOccupation: 'Homemaker',
        motherAnnualIncome: '0',
        motherContactNumber: '9842211010',
        motherEducationalQualification: 'B.A. Tamil',
        previousCourseName: 'HSC (Computer Science & Mathematics)',
        previousInstitutionName: 'Government Higher Secondary School (Demo)',
        customFields: {},
        createdAt: '2024-06-18T09:00:00.000Z',
        updatedAt: '2026-11-20T11:30:00.000Z',
        updatedBy: 'adm_001',
      },
      {
        id: 'stu_pg_001',
        uid: 'usr_stu_002',
        registerNumber: '24PGCS001',
        umisNumber: 'UMIS-DEMO-2024101',
        departmentId: 'dept_cs',
        programmeId: 'prog_msc_cs',
        programmeType: 'PG',
        batchId: 'batch_2025_pg',
        classId: 'cls_2msc_cs_a',
        academicYearId: 'ay_2026_27',
        accountStatus: 'active',
        profilePhoto: makeDefaultStudentAvatar(
          'Priya Dharshini S',
          '24PGCS001',
          'Female',
          {bg: '#0d9488', bgSoft: '#0f766e', shirt: '#7c3aed', skin: '#f5cfa0', hair: '#1f2937'},
          'stu_pg_001'
        ),
        name: 'Priya Dharshini S',
        dateOfBirth: '2003-09-22',
        dateOfAdmission: '2025-07-02',
        gender: 'Female',
        nationality: 'Indian',
        religion: 'Hindu',
        caste: 'MBC',
        bloodGroup: 'B+',
        aadhaarNumber: '619283746501',
        physicalDisability: 'None',
        mailId: 'priya.24pgcs001@demo.edu',
        contactNumber: '9789012345',
        motherTongue: 'Tamil',
        identificationMark: 'Scar near left wrist',
        address: '18 Anna Salai, Demo Town - 641002',
        hostellerOrDayScholar: 'Hosteller',
        fatherName: 'Sundaram P',
        fatherOccupation: 'Agricultural Officer',
        fatherAnnualIncome: '480000',
        fatherContactNumber: '9443011223',
        fatherEducationalQualification: 'B.Sc. Agriculture',
        motherName: 'Meenakshi S',
        motherOccupation: 'School Teacher',
        motherAnnualIncome: '420000',
        motherContactNumber: '9443011224',
        motherEducationalQualification: 'M.Sc., B.Ed.',
        previousCourseName: 'B.Sc. Computer Science',
        previousInstitutionName: 'Demo Arts and Science College',
        customFields: {},
        createdAt: '2025-07-02T09:00:00.000Z',
        updatedAt: '2026-11-18T10:15:00.000Z',
        updatedBy: 'adm_001',
      },
      {
        id: 'stu_ug_002',
        uid: 'usr_stu_003',
        registerNumber: '23UGEC002',
        umisNumber: 'UMIS-DEMO-2023045',
        departmentId: 'dept_ec',
        programmeId: 'prog_bsc_ec',
        programmeType: 'UG',
        batchId: 'batch_2024_ec',
        classId: 'cls_3bsc_ec_a',
        academicYearId: 'ay_2026_27',
        accountStatus: 'active',
        profilePhoto: makeDefaultStudentAvatar(
          'Naveen Kumar S',
          '23UGEC002',
          'Male',
          {bg: '#d97706', bgSoft: '#b45309', shirt: '#0f172a', skin: '#e8b482', hair: '#171717'},
          'stu_ug_002'
        ),
        name: 'Naveen Kumar S',
        dateOfBirth: '2006-01-19',
        dateOfAdmission: '2024-06-20',
        gender: 'Male',
        nationality: 'Indian',
        religion: 'Christian',
        caste: 'BC',
        bloodGroup: 'A+',
        aadhaarNumber: '738291045619',
        physicalDisability: 'None',
        mailId: 'naveen.23ugec002@demo.edu',
        contactNumber: '9654321098',
        motherTongue: 'Tamil',
        identificationMark: 'Mole on chin',
        address: '7 Gandhi Road, Demo City - 641004',
        hostellerOrDayScholar: 'Day Scholar',
        fatherName: 'Selvam R',
        fatherOccupation: 'Electrician',
        fatherAnnualIncome: '240000',
        fatherContactNumber: '9842556677',
        fatherEducationalQualification: 'ITI',
        motherName: 'Mary S',
        motherOccupation: 'Tailor',
        motherAnnualIncome: '120000',
        motherContactNumber: '9842556678',
        motherEducationalQualification: '10th Standard',
        previousCourseName: 'HSC (Physics, Chemistry, Mathematics)',
        previousInstitutionName: 'St. Thomas Higher Secondary School (Demo)',
        customFields: {},
        createdAt: '2024-06-20T09:00:00.000Z',
        updatedAt: '2026-10-12T10:00:00.000Z',
        updatedBy: 'adm_001',
      },
      {
        id: 'stu_ug_003',
        uid: 'usr_stu_004',
        registerNumber: '23UGBM003',
        umisNumber: 'UMIS-DEMO-2023088',
        departmentId: 'dept_com',
        programmeId: 'prog_bcom',
        programmeType: 'UG',
        batchId: 'batch_2024_com',
        classId: 'cls_3bcom_a',
        academicYearId: 'ay_2026_27',
        accountStatus: 'inactive',
        profilePhoto: makeDefaultStudentAvatar(
          'Divya Bharathi R',
          '23UGBM003',
          'Female',
          {bg: '#7c3aed', bgSoft: '#5b21b6', shirt: '#0f766e', skin: '#f3caa0', hair: '#18181b'},
          'stu_ug_003'
        ),
        name: 'Divya Bharathi R',
        dateOfBirth: '2005-11-05',
        dateOfAdmission: '2024-06-22',
        gender: 'Female',
        nationality: 'Indian',
        religion: 'Hindu',
        caste: 'OC',
        bloodGroup: 'AB+',
        aadhaarNumber: '901283746511',
        physicalDisability: 'None',
        mailId: 'divya.23ugbm003@demo.edu',
        contactNumber: '9512345678',
        motherTongue: 'Tamil',
        identificationMark: '',
        address: '91 Lake View Street, Demo City - 641008',
        hostellerOrDayScholar: 'Day Scholar',
        fatherName: 'Rajendran V',
        fatherOccupation: 'Accountant',
        fatherAnnualIncome: '450000',
        fatherContactNumber: '9894012345',
        fatherEducationalQualification: 'B.Com.',
        motherName: 'Geetha R',
        motherOccupation: 'Homemaker',
        motherAnnualIncome: '0',
        motherContactNumber: '9894012346',
        motherEducationalQualification: 'B.Sc.',
        previousCourseName: 'HSC (Commerce & Accountancy)',
        previousInstitutionName: 'Girls Higher Secondary School (Demo)',
        customFields: {},
        createdAt: '2024-06-22T09:00:00.000Z',
        updatedAt: '2026-09-01T10:00:00.000Z',
        updatedBy: 'adm_001',
      },
    ],

    studentDocuments: [
      {
        id: 'sdoc_10th_ug001',
        studentId: 'stu_ug_001',
        documentType: 'tenth_mark_statement',
        label: '10th Mark Statement',
        status: 'Approved',
        file: tenthDoc,
        submittedAt: '2026-09-12T10:00:00.000Z',
        reviewedBy: 'System Administrator (Demo)',
        reviewedAt: '2026-09-14T15:20:00.000Z',
        remarks: 'Verified with original register details.',
        version: 1,
        history: [
          {
            version: 1,
            status: 'Approved',
            submittedAt: '2026-09-12T10:00:00.000Z',
            reviewedBy: 'System Administrator (Demo)',
            reviewedAt: '2026-09-14T15:20:00.000Z',
            remarks: 'Verified with original register details.',
            fileMeta: tenthDoc,
          },
        ],
      },
      {
        id: 'sdoc_12th_ug001',
        studentId: 'stu_ug_001',
        documentType: 'twelfth_mark_statement',
        label: '12th Mark Statement',
        status: 'Not Submitted',
        version: 0,
        history: [],
      },
    ],

    certificates: [
      {
        id: 'cert_001',
        studentId: 'stu_ug_001',
        certificateCategory: 'Technical Events',
        eventName: 'Inter-Collegiate Full Stack Hackathon',
        eventDate: '2026-10-14',
        achievementPosition: 'First Prize',
        file: certDoc,
        status: 'Approved',
        submittedAt: '2026-10-18T10:15:00.000Z',
        reviewedBy: 'System Administrator (Demo)',
        reviewedAt: '2026-10-20T14:00:00.000Z',
        remarks: 'Approved for department technical records.',
        version: 1,
        history: [
          {
            version: 1,
            status: 'Approved',
            submittedAt: '2026-10-18T10:15:00.000Z',
            reviewedBy: 'System Administrator (Demo)',
            reviewedAt: '2026-10-20T14:00:00.000Z',
            remarks: 'Approved for department technical records.',
            fileMeta: certDoc,
          },
        ],
      },
      {
        id: 'cert_002',
        studentId: 'stu_ug_001',
        certificateCategory: 'Sports',
        eventName: 'Zonal Badminton Tournament',
        eventDate: '2026-11-05',
        achievementPosition: 'Runner Up',
        file: makeDemoDocPreview('Zonal Sports Certificate', 'Badminton Singles Runner Up', '#e2a03f'),
        status: 'Pending',
        submittedAt: '2026-12-01T09:40:00.000Z',
        version: 1,
        history: [
          {
            version: 1,
            status: 'Pending',
            submittedAt: '2026-12-01T09:40:00.000Z',
          },
        ],
      },
    ],

    attendanceRecords: [
      {
        id: 'att_ug001_20261203',
        studentId: 'stu_ug_001',
        academicYearId: 'ay_2026_27',
        classId: 'cls_3bsc_cs_a',
        date: '2026-12-03',
        day: 'Thursday',
        description: 'Regular Academic Working Day',
        periods: {
          hour1: 'Present',
          hour2: 'Present',
          hour3: 'Present',
          hour4: 'Present',
          hour5: 'Present',
          hour6: 'Present',
        },
        createdBy: 'adm_001',
        updatedBy: 'adm_001',
        updatedAt: '2026-12-03T16:30:00.000Z',
      },
      {
        id: 'att_ug001_20261204',
        studentId: 'stu_ug_001',
        academicYearId: 'ay_2026_27',
        classId: 'cls_3bsc_cs_a',
        date: '2026-12-04',
        day: 'Friday',
        description: 'Lab Workshop & Seminar',
        periods: {
          hour1: 'Present',
          hour2: 'Present',
          hour3: 'On Duty',
          hour4: 'On Duty',
          hour5: 'Present',
          hour6: 'Present',
        },
        createdBy: 'adm_001',
        updatedBy: 'adm_001',
        updatedAt: '2026-12-04T16:30:00.000Z',
      },
      {
        id: 'att_ug001_20261205',
        studentId: 'stu_ug_001',
        academicYearId: 'ay_2026_27',
        classId: 'cls_3bsc_cs_a',
        date: '2026-12-05',
        day: 'Saturday',
        description: 'Institution Holiday',
        periods: {
          hour1: 'Holiday',
          hour2: 'Holiday',
          hour3: 'Holiday',
          hour4: 'Holiday',
          hour5: 'Holiday',
          hour6: 'Holiday',
        },
        createdBy: 'adm_001',
        updatedBy: 'adm_001',
        updatedAt: '2026-12-05T10:00:00.000Z',
      },
      {
        id: 'att_ug001_20261207',
        studentId: 'stu_ug_001',
        academicYearId: 'ay_2026_27',
        classId: 'cls_3bsc_cs_a',
        date: '2026-12-07',
        day: 'Monday',
        description: 'Afternoon Medical Leave',
        periods: {
          hour1: 'Present',
          hour2: 'Present',
          hour3: 'Present',
          hour4: 'Absent',
          hour5: 'Absent',
          hour6: 'Absent',
        },
        createdBy: 'adm_001',
        updatedBy: 'adm_001',
        updatedAt: '2026-12-07T16:30:00.000Z',
      },
      {
        id: 'att_pg001_20261207',
        studentId: 'stu_pg_001',
        academicYearId: 'ay_2026_27',
        classId: 'cls_2msc_cs_a',
        date: '2026-12-07',
        day: 'Monday',
        description: 'Regular Academic Working Day',
        periods: {
          hour1: 'Present',
          hour2: 'Present',
          hour3: 'Present',
          hour4: 'Present',
          hour5: 'Present',
          hour6: 'Present',
        },
        createdBy: 'adm_001',
        updatedBy: 'adm_001',
        updatedAt: '2026-12-07T16:35:00.000Z',
      },
    ],

    scholarships: [
      {
        id: 'sch_001',
        studentId: 'stu_ug_001',
        scholarshipName: 'State Post-Matric Scholarship (Demo)',
        scholarshipCategory: 'Government Scholarship',
        file: makeDemoDocPreview('Scholarship Renewal Form', 'State Post-Matric Application', '#e7515a'),
        status: 'Rejected',
        submittedAt: '2026-11-25T11:00:00.000Z',
        reviewedBy: 'System Administrator (Demo)',
        reviewedAt: '2026-11-27T16:00:00.000Z',
        remarks: 'Uploaded scan is cropped at the bottom signature. Please re-upload full clear JPEG.',
        version: 1,
        history: [
          {
            version: 1,
            status: 'Rejected',
            submittedAt: '2026-11-25T11:00:00.000Z',
            reviewedBy: 'System Administrator (Demo)',
            reviewedAt: '2026-11-27T16:00:00.000Z',
            remarks: 'Uploaded scan is cropped at the bottom signature. Please re-upload full clear JPEG.',
          },
        ],
      },
    ],

    feeReceipts: [
      {
        id: 'fee_ug001_sem1',
        studentId: 'stu_ug_001',
        feeCategory: 'Semester Fees',
        academicYearId: 'ay_2026_27',
        semesterNumber: 1,
        file: feeSem1Doc,
        status: 'Approved',
        submittedAt: '2026-07-05T10:00:00.000Z',
        reviewedBy: 'System Administrator (Demo)',
        reviewedAt: '2026-07-06T12:10:00.000Z',
        remarks: 'Verified against college fee counter ledger.',
        version: 1,
        history: [
          {
            version: 1,
            status: 'Approved',
            submittedAt: '2026-07-05T10:00:00.000Z',
            reviewedBy: 'System Administrator (Demo)',
            reviewedAt: '2026-07-06T12:10:00.000Z',
            remarks: 'Verified against college fee counter ledger.',
            fileMeta: feeSem1Doc,
          },
        ],
      },
      {
        id: 'fee_ug001_exam',
        studentId: 'stu_ug_001',
        feeCategory: 'Examination Fees',
        academicYearId: 'ay_2026_27',
        semesterNumber: 5,
        file: makeDemoDocPreview('Exam Fee Receipt Sem 5', 'Pending Admin Verification', '#e2a03f'),
        status: 'Pending',
        submittedAt: '2026-12-02T14:20:00.000Z',
        version: 1,
        history: [
          {
            version: 1,
            status: 'Pending',
            submittedAt: '2026-12-02T14:20:00.000Z',
          },
        ],
      },
    ],

    markStatements: [
      {
        id: 'mark_ug001_sem1',
        studentId: 'stu_ug_001',
        documentKind: 'Semester Mark Statement',
        semesterNumber: 1,
        file: markSem1Doc,
        status: 'Approved',
        submittedAt: '2026-08-10T09:15:00.000Z',
        reviewedBy: 'System Administrator (Demo)',
        reviewedAt: '2026-08-11T11:45:00.000Z',
        remarks: 'Semester 1 mark statement verified.',
        version: 1,
        history: [
          {
            version: 1,
            status: 'Approved',
            submittedAt: '2026-08-10T09:15:00.000Z',
            reviewedBy: 'System Administrator (Demo)',
            reviewedAt: '2026-08-11T11:45:00.000Z',
            remarks: 'Semester 1 mark statement verified.',
            fileMeta: markSem1Doc,
          },
        ],
      },
      {
        id: 'mark_ug001_sem2',
        studentId: 'stu_ug_001',
        documentKind: 'Semester Mark Statement',
        semesterNumber: 2,
        file: makeDemoDocPreview('Semester 2 Mark Statement', 'Awaiting Admin Verification', '#805dca'),
        status: 'Pending',
        submittedAt: '2026-12-03T10:30:00.000Z',
        version: 1,
        history: [
          {
            version: 1,
            status: 'Pending',
            submittedAt: '2026-12-03T10:30:00.000Z',
          },
        ],
      },
    ],

    odSubmissions: [
      {
        id: 'od_001',
        studentId: 'stu_ug_001',
        date: '2026-12-04',
        day: 'Friday',
        eventName: 'Regional Cloud & Web Dev Workshop',
        eventCategory: 'Technical Seminar / Workshop',
        participationCertificate: makeDemoDocPreview('OD Participation Cert', 'Regional Cloud Workshop', '#00ab55'),
        description: 'Attended full-day workshop representing Department of Computer Science.',
        status: 'Pending',
        submittedAt: '2026-12-05T11:00:00.000Z',
        version: 1,
        history: [
          {
            version: 1,
            status: 'Pending',
            submittedAt: '2026-12-05T11:00:00.000Z',
          },
        ],
      },
    ],

    notifications: [
      {
        id: 'notif_001',
        recipientUid: 'usr_stu_001',
        studentId: 'stu_ug_001',
        type: 'document_rejected',
        title: 'Scholarship Document Needs Correction',
        message: 'Admin Remarks: Uploaded scan is cropped at the bottom signature. Please re-upload full clear JPEG.',
        isRead: false,
        createdAt: '2026-11-27T16:00:00.000Z',
      },
      {
        id: 'notif_002',
        recipientUid: 'usr_stu_001',
        studentId: 'stu_ug_001',
        type: 'missing_document',
        title: '12th Mark Statement Missing',
        message: 'Please upload your 12th Mark Statement (JPEG 50–100 KB) in Student Profile > Educational Details.',
        isRead: false,
        createdAt: '2026-12-01T09:00:00.000Z',
      },
      {
        id: 'notif_003',
        recipientUid: 'usr_stu_001',
        studentId: 'stu_ug_001',
        type: 'document_approved',
        title: 'Certificate Approved',
        message: 'Your certificate "Inter-Collegiate Full Stack Hackathon" has been approved.',
        isRead: true,
        createdAt: '2026-10-20T14:00:00.000Z',
      },
    ],

    announcements: [
      {
        id: 'ann_001',
        title: 'Odd Semester Fee Receipt Submission Deadline (Demo Notice)',
        message: 'Students who have completed semester fee payment at the college counter must upload their JPEG receipt (50–100 KB) under Fee Payment for verification.',
        audienceType: 'all',
        audienceLabel: 'All Students',
        publishDate: '2026-12-01',
        expiryDate: '2026-12-31',
        isActive: true,
        createdBy: 'System Administrator (Demo)',
        createdAt: '2026-12-01T08:30:00.000Z',
      },
      {
        id: 'ann_002',
        title: 'UG & PG Mark Statement Verification Window',
        message: 'Please verify your Candidate Name, Degree, Branch, DOB, and Register Number before uploading semester mark statements.',
        audienceType: 'department',
        audienceId: 'dept_cs',
        audienceLabel: 'Computer Science (Demo)',
        publishDate: '2026-12-04',
        expiryDate: '2026-12-25',
        isActive: true,
        createdBy: 'System Administrator (Demo)',
        createdAt: '2026-12-04T09:15:00.000Z',
      },
    ],

    moduleConfigurations: BASELINE_MODULES,
    profileFieldConfigurations: DEFAULT_PROFILE_FIELDS,

    categories: [
      {id: 'cat_cert_1', group: 'certificate', name: 'Sports', isActive: true},
      {id: 'cat_cert_2', group: 'certificate', name: 'Cultural Events', isActive: true},
      {id: 'cat_cert_3', group: 'certificate', name: 'Technical Events', isActive: true},
      {id: 'cat_cert_4', group: 'certificate', name: 'Academic Achievements', isActive: true},
      {id: 'cat_cert_5', group: 'certificate', name: 'Extracurricular Activities', isActive: true},
      {id: 'cat_cert_6', group: 'certificate', name: 'Other Achievements', isActive: true},

      {id: 'cat_fee_1', group: 'fee', name: 'Semester Fees', isActive: true},
      {id: 'cat_fee_2', group: 'fee', name: 'Examination Fees', isActive: true},
      {id: 'cat_fee_3', group: 'fee', name: 'Condonation Fees', isActive: true},

      {id: 'cat_sch_n1', group: 'scholarship_name', name: 'State Post-Matric Scholarship (Demo)', isActive: true},
      {id: 'cat_sch_n2', group: 'scholarship_name', name: 'Merit-cum-Means Scholarship (Demo)', isActive: true},
      {id: 'cat_sch_n3', group: 'scholarship_name', name: 'First Graduate Tuition Concession (Demo)', isActive: true},

      {id: 'cat_sch_c1', group: 'scholarship_category', name: 'Government Scholarship', isActive: true},
      {id: 'cat_sch_c2', group: 'scholarship_category', name: 'Institutional Merit Scholarship', isActive: true},
      {id: 'cat_sch_c3', group: 'scholarship_category', name: 'Private / Trust Scholarship', isActive: true},

      {id: 'cat_od_1', group: 'od_event', name: 'Technical Seminar / Workshop', isActive: true},
      {id: 'cat_od_2', group: 'od_event', name: 'Sports Representation', isActive: true},
      {id: 'cat_od_3', group: 'od_event', name: 'Cultural Competition', isActive: true},
      {id: 'cat_od_4', group: 'od_event', name: 'NSS / NCC / Extension Activity', isActive: true},

      {id: 'cat_doc_1', group: 'document', name: '10th Mark Statement', isActive: true},
      {id: 'cat_doc_2', group: 'document', name: '12th Mark Statement', isActive: true},
      {id: 'cat_doc_3', group: 'document', name: 'Transfer Certificate (Optional)', isActive: true},
    ],

    activityLogs: [
      {
        id: 'log_001',
        actorUid: 'adm_001',
        actorName: 'System Administrator (Demo)',
        actorRole: 'admin',
        action: 'DOCUMENT_REJECTED',
        targetType: 'scholarship',
        targetId: 'sch_001',
        summary: 'Rejected Scholarship document for 23UGCS001 with signature crop remark.',
        timestamp: '2026-11-27T16:00:00.000Z',
      },
      {
        id: 'log_002',
        actorUid: 'adm_001',
        actorName: 'System Administrator (Demo)',
        actorRole: 'admin',
        action: 'ATTENDANCE_UPDATED',
        targetType: 'attendance',
        targetId: 'cls_3bsc_cs_a',
        summary: 'Recorded 6-hour attendance for III B.Sc. CS (2026-12-07).',
        timestamp: '2026-12-07T16:30:00.000Z',
      },
      {
        id: 'log_003',
        actorUid: 'adm_001',
        actorName: 'System Administrator (Demo)',
        actorRole: 'admin',
        action: 'ANNOUNCEMENT_PUBLISHED',
        targetType: 'announcement',
        targetId: 'ann_002',
        summary: 'Published announcement: UG & PG Mark Statement Verification Window.',
        timestamp: '2026-12-04T09:15:00.000Z',
      },
    ],

    settings: {
      institutionName: 'Hindustan Arts and Science College',
      institutionNotice: 'Department of Information Technology · SDMS Semi-ERP',
      uploadPolicy: {
        enforceJpegOnly: true,
        enforceSizeRange: true,
        minKb: 50,
        maxKb: 100,
      },
      attendancePolicy: {
        openingDate: '2026-06-15',
        closingDate: '2026-12-08',
        countOdAsPresent: true,
        calculationMode: 'daily_majority',
      },
      allowAdminDocumentUpload: true,
    },
  };
}

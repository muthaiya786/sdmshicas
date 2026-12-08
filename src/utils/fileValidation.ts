import {
  AttendanceRecord,
  AttendanceStatus,
  ProfileFieldConfiguration,
  StoredFileMeta,
  StudentDocumentRecord,
  StudentRecord,
  SystemSettings,
} from '../types/sdms';

export interface FileValidationResult {
  valid: boolean;
  error?: string;
}

/**
 * Validates file type (JPEG magic bytes + MIME) and size policy (default 50 KB - 100 KB).
 */
export async function validateUploadFile(
  file: File,
  policy: SystemSettings['uploadPolicy']
): Promise<FileValidationResult> {
  if (policy.enforceJpegOnly) {
    const ext = file.name.toLowerCase();
    const isJpegMime = file.type === 'image/jpeg' || file.type === 'image/jpg';
    const isJpegExt = ext.endsWith('.jpg') || ext.endsWith('.jpeg');
    if (!isJpegMime || !isJpegExt) {
      return {
        valid: false,
        error: 'Only JPEG (.jpg / .jpeg) files are allowed by the configured upload policy.',
      };
    }

    // Check JPEG magic bytes (FF D8 FF)
    try {
      const slice = file.slice(0, 3);
      const buffer = await slice.arrayBuffer();
      const bytes = new Uint8Array(buffer);
      if (!(bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff)) {
        return {
          valid: false,
          error: 'Invalid JPEG file header. Please upload a valid JPEG image.',
        };
      }
    } catch {
      return {
        valid: false,
        error: 'Unable to inspect file header. Please try selecting the file again.',
      };
    }
  }

  if (policy.enforceSizeRange) {
    const minBytes = policy.minKb * 1024;
    const maxBytes = policy.maxKb * 1024;
    if (file.size < minBytes || file.size > maxBytes) {
      const sizeKb = (file.size / 1024).toFixed(1);
      return {
        valid: false,
        error: `File size (${sizeKb} KB) must be between ${policy.minKb} KB and ${policy.maxKb} KB.`,
      };
    }
  }

  return {valid: true};
}

export function readFileAsDataUrl(file: File, uploadedBy: string): Promise<StoredFileMeta> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Failed to read file for preview.'));
    reader.onload = () => {
      resolve({
        id: `file_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
        fileName: file.name,
        mimeType: file.type || 'image/jpeg',
        sizeBytes: file.size,
        dataUrl: String(reader.result || ''),
        uploadedAt: new Date().toISOString(),
        uploadedBy,
      });
    };
    reader.readAsDataURL(file);
  });
}

export function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  return `${(bytes / 1024).toFixed(1)} KB`;
}

export function maskAadhaar(aadhaar: string): string {
  const digits = aadhaar.replace(/\D/g, '');
  if (digits.length < 4) return aadhaar ? 'XXXX-XXXX-XXXX' : 'Not Provided';
  const last4 = digits.slice(-4);
  return `XXXX-XXXX-${last4}`;
}

export function getDayNameFromDate(dateStr: string): string {
  if (!dateStr) return '';
  const parsed = new Date(`${dateStr}T00:00:00`);
  if (Number.isNaN(parsed.getTime())) return '';
  return parsed.toLocaleDateString('en-US', {weekday: 'long'});
}

export function formatDateDisplay(iso?: string): string {
  if (!iso) return '—';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  return d.toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
}

export function calculateProfileCompletion(
  student: StudentRecord,
  docs: StudentDocumentRecord[],
  fieldConfigs: ProfileFieldConfiguration[]
): {percentage: number; missingFields: string[]} {
  const requiredFields = fieldConfigs.filter((f) => f.isActive && f.isRequired);
  if (requiredFields.length === 0) return {percentage: 100, missingFields: []};

  const missingFields: string[] = [];
  let filled = 0;

  for (const field of requiredFields) {
    if (field.key === 'tenthMarkStatement') {
      const tenth = docs.find((d) => d.studentId === student.id && d.documentType === 'tenth_mark_statement');
      if (tenth?.file) filled += 1;
      else missingFields.push(field.label);
      continue;
    }
    if (field.key === 'twelfthMarkStatement') {
      const twelfth = docs.find((d) => d.studentId === student.id && d.documentType === 'twelfth_mark_statement');
      if (twelfth?.file) filled += 1;
      else missingFields.push(field.label);
      continue;
    }

    const rawVal =
      field.section === 'custom'
        ? student.customFields?.[field.key]
        : (student as unknown as Record<string, unknown>)[field.key];

    if (typeof rawVal === 'boolean') {
      if (rawVal) filled += 1;
      else missingFields.push(field.label);
    } else if (rawVal !== undefined && rawVal !== null && String(rawVal).trim() !== '') {
      filled += 1;
    } else {
      missingFields.push(field.label);
    }
  }

  return {
    percentage: Math.round((filled / requiredFields.length) * 100),
    missingFields,
  };
}

export interface AttendanceSummaryStats {
  openingDate: string;
  closingDate: string;
  totalWorkingDays: number;
  presentDays: number;
  absentDays: number;
  odDays: number;
  attendancePercentage: number;
}

export function calculateAttendanceSummary(
  records: AttendanceRecord[],
  policy: SystemSettings['attendancePolicy']
): AttendanceSummaryStats {
  let totalWorkingDays = 0;
  let presentDays = 0;
  let absentDays = 0;
  let odDays = 0;

  let totalWorkingPeriods = 0;
  let presentPeriods = 0;
  let odPeriods = 0;

  for (const rec of records) {
    const slots: AttendanceStatus[] = [
      rec.periods.hour1,
      rec.periods.hour2,
      rec.periods.hour3,
      rec.periods.hour4,
      rec.periods.hour5,
      rec.periods.hour6,
    ];

    const nonHolidaySlots = slots.filter((s) => s !== 'Holiday');
    if (nonHolidaySlots.length === 0) {
      // Full holiday — do not count as working session
      continue;
    }

    totalWorkingDays += 1;
    const presentCount = nonHolidaySlots.filter((s) => s === 'Present').length;
    const odCount = nonHolidaySlots.filter((s) => s === 'On Duty').length;
    const absentCount = nonHolidaySlots.filter((s) => s === 'Absent').length;

    totalWorkingPeriods += nonHolidaySlots.length;
    presentPeriods += presentCount;
    odPeriods += odCount;

    if (odCount > 0 && odCount >= presentCount && odCount >= absentCount) {
      odDays += 1;
    } else if (presentCount + (policy.countOdAsPresent ? odCount : 0) >= Math.ceil(nonHolidaySlots.length / 2)) {
      presentDays += 1;
    } else {
      absentDays += 1;
    }
  }

  let attendancePercentage = 0;
  if (policy.calculationMode === 'hourly_periods') {
    if (totalWorkingPeriods > 0) {
      const attended = presentPeriods + (policy.countOdAsPresent ? odPeriods : 0);
      attendancePercentage = Number(((attended / totalWorkingPeriods) * 100).toFixed(1));
    }
  } else {
    if (totalWorkingDays > 0) {
      const attendedDays = presentDays + (policy.countOdAsPresent ? odDays : 0);
      attendancePercentage = Number(((attendedDays / totalWorkingDays) * 100).toFixed(1));
    }
  }

  return {
    openingDate: policy.openingDate,
    closingDate: policy.closingDate,
    totalWorkingDays,
    presentDays,
    absentDays,
    odDays,
    attendancePercentage,
  };
}

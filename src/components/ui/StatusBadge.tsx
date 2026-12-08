import {AlertCircle, CheckCircle2, Clock, FileX2, MinusCircle, ShieldCheck, XCircle} from 'lucide-react';
import {AttendanceStatus, SubmissionStatus} from '../../types/sdms';

export function SubmissionStatusBadge({
  status,
  missingFeeMode = false,
}: {
  status: SubmissionStatus;
  missingFeeMode?: boolean;
}) {
  if (status === 'Not Submitted' && missingFeeMode) {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-md border border-amber-300 bg-amber-50 px-2.5 py-1 text-xs font-semibold text-amber-800 whitespace-nowrap dark:border-amber-700/60 dark:bg-amber-950/50 dark:text-amber-300">
        <AlertCircle className="h-3.5 w-3.5 shrink-0" />
        PENDING RECEIPT
      </span>
    );
  }

  switch (status) {
    case 'Approved':
      return (
        <span className="inline-flex items-center gap-1.5 rounded-md border border-emerald-200 bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-700 whitespace-nowrap dark:border-emerald-800/60 dark:bg-emerald-950/40 dark:text-emerald-300">
          <CheckCircle2 className="h-3.5 w-3.5 shrink-0" />
          Approved
        </span>
      );
    case 'Pending':
      return (
        <span className="inline-flex items-center gap-1.5 rounded-md border border-amber-200 bg-amber-50 px-2.5 py-1 text-xs font-semibold text-amber-700 whitespace-nowrap dark:border-amber-800/60 dark:bg-amber-950/40 dark:text-amber-300">
          <Clock className="h-3.5 w-3.5 shrink-0" />
          Pending
        </span>
      );
    case 'Rejected':
      return (
        <span className="inline-flex items-center gap-1.5 rounded-md border border-rose-200 bg-rose-50 px-2.5 py-1 text-xs font-semibold text-rose-700 whitespace-nowrap dark:border-rose-800/60 dark:bg-rose-950/40 dark:text-rose-300">
          <XCircle className="h-3.5 w-3.5 shrink-0" />
          Rejected
        </span>
      );
    default:
      return (
        <span className="inline-flex items-center gap-1.5 rounded-md border border-slate-200 bg-slate-100 px-2.5 py-1 text-xs font-semibold text-slate-600 whitespace-nowrap dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300">
          <FileX2 className="h-3.5 w-3.5 shrink-0" />
          Not Submitted
        </span>
      );
  }
}

export function AttendanceStatusBadge({status}: {status: AttendanceStatus}) {
  switch (status) {
    case 'Present':
      return (
        <span className="inline-flex items-center gap-1 rounded-md border border-emerald-200 bg-emerald-50 px-2 py-0.5 text-xs font-medium text-emerald-700 whitespace-nowrap dark:border-emerald-800/60 dark:bg-emerald-950/40 dark:text-emerald-300">
          <CheckCircle2 className="h-3 w-3 shrink-0" />
          Present
        </span>
      );
    case 'Absent':
      return (
        <span className="inline-flex items-center gap-1 rounded-md border border-rose-200 bg-rose-50 px-2 py-0.5 text-xs font-medium text-rose-700 whitespace-nowrap dark:border-rose-800/60 dark:bg-rose-950/40 dark:text-rose-300">
          <XCircle className="h-3 w-3 shrink-0" />
          Absent
        </span>
      );
    case 'On Duty':
      return (
        <span className="inline-flex items-center gap-1 rounded-md border border-blue-200 bg-blue-50 px-2 py-0.5 text-xs font-medium text-blue-700 whitespace-nowrap dark:border-blue-800/60 dark:bg-blue-950/40 dark:text-blue-300">
          <ShieldCheck className="h-3 w-3 shrink-0" />
          On Duty
        </span>
      );
    default:
      return (
        <span className="inline-flex items-center gap-1 rounded-md border border-slate-200 bg-slate-100 px-2 py-0.5 text-xs font-medium text-slate-600 whitespace-nowrap dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300">
          <MinusCircle className="h-3 w-3 shrink-0" />
          Holiday
        </span>
      );
  }
}

export function AccountStatusBadge({status}: {status: 'active' | 'inactive'}) {
  return status === 'active' ? (
    <span className="inline-flex items-center gap-1.5 rounded-md border border-emerald-200 bg-emerald-50 px-2 py-0.5 text-xs font-semibold text-emerald-700 whitespace-nowrap dark:border-emerald-800/60 dark:bg-emerald-950/40 dark:text-emerald-300">
      <CheckCircle2 className="h-3 w-3 shrink-0" />
      Active
    </span>
  ) : (
    <span className="inline-flex items-center gap-1.5 rounded-md border border-slate-300 bg-slate-100 px-2 py-0.5 text-xs font-semibold text-slate-600 whitespace-nowrap dark:border-slate-700 dark:bg-slate-800 dark:text-slate-400">
      <MinusCircle className="h-3 w-3 shrink-0" />
      Inactive
    </span>
  );
}

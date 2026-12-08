import {Download, History, X} from 'lucide-react';
import {ReviewHistoryEntry, StoredFileMeta} from '../../types/sdms';
import {formatBytes, formatDateDisplay} from '../../utils/fileValidation';
import {SubmissionStatusBadge} from './StatusBadge';

interface DocumentPreviewModalProps {
  open: boolean;
  title: string;
  file?: StoredFileMeta;
  history?: ReviewHistoryEntry[];
  onClose: () => void;
}

export function DocumentPreviewModal({
  open,
  title,
  file,
  history,
  onClose,
}: DocumentPreviewModalProps) {
  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-xs">
      <div className="flex max-h-[90vh] w-full max-w-3xl flex-col overflow-hidden rounded-xl border border-[#e0e6ed] bg-white shadow-xl dark:border-[#1b2e4b] dark:bg-[#0e1726]">
        <div className="flex items-center justify-between border-b border-[#e0e6ed] px-5 py-3.5 dark:border-[#1b2e4b]">
          <div>
            <h3 className="text-base font-semibold text-[#0e1726] dark:text-white">{title}</h3>
            {file && (
              <p className="text-xs text-slate-500 dark:text-slate-400">
                {file.fileName} · {formatBytes(file.sizeBytes)} · Uploaded {formatDateDisplay(file.uploadedAt)}
              </p>
            )}
          </div>
          <div className="flex items-center gap-2">
            {file && (
              <a
                href={file.dataUrl}
                download={file.fileName}
                className="inline-flex items-center gap-1.5 rounded-md border border-[#e0e6ed] px-3 py-1.5 text-xs font-medium text-[#0e1726] hover:bg-slate-50 dark:border-[#1b2e4b] dark:text-[#e0e6ed] dark:hover:bg-[#1b2e4b]"
              >
                <Download className="h-3.5 w-3.5" />
                Download
              </a>
            )}
            <button
              type="button"
              onClick={onClose}
              className="rounded-md p-1.5 text-slate-500 hover:bg-slate-100 hover:text-slate-900 dark:hover:bg-[#1b2e4b] dark:hover:text-white"
              aria-label="Close preview"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-5 space-y-5">
          {file ? (
            <div className="flex items-center justify-center rounded-lg border border-[#e0e6ed] bg-slate-50 p-4 dark:border-[#1b2e4b] dark:bg-[#060818]">
              <img
                src={file.dataUrl}
                alt={title}
                referrerPolicy="no-referrer"
                className="max-h-[420px] rounded object-contain"
              />
            </div>
          ) : (
            <div className="rounded-lg border border-dashed border-[#e0e6ed] p-8 text-center text-sm text-slate-500 dark:border-[#1b2e4b]">
              No file attachment available for preview.
            </div>
          )}

          {history && history.length > 0 && (
            <div className="space-y-2.5">
              <div className="flex items-center gap-2 text-sm font-semibold text-[#0e1726] dark:text-white">
                <History className="h-4 w-4 text-[#4361ee]" />
                Submission & Review History
              </div>
              <div className="divide-y divide-[#e0e6ed] rounded-lg border border-[#e0e6ed] dark:divide-[#1b2e4b] dark:border-[#1b2e4b]">
                {history.map((h, idx) => (
                  <div key={`${h.version}_${idx}`} className="flex flex-wrap items-start justify-between gap-2 p-3 text-xs">
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <span className="font-mono font-semibold text-[#0e1726] dark:text-white">
                          v{h.version}
                        </span>
                        <SubmissionStatusBadge status={h.status} />
                        <span className="text-slate-500 dark:text-slate-400">
                          Submitted {formatDateDisplay(h.submittedAt)}
                        </span>
                      </div>
                      {h.remarks && (
                        <p className="text-slate-700 dark:text-slate-300">
                          Remarks: <span className="font-medium">{h.remarks}</span>
                        </p>
                      )}
                    </div>
                    {h.reviewedBy && (
                      <div className="text-right text-slate-500 dark:text-slate-400">
                        <div>Reviewed by {h.reviewedBy}</div>
                        <div>{formatDateDisplay(h.reviewedAt)}</div>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

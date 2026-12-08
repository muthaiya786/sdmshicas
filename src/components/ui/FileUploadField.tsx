import React, {useRef, useState} from 'react';
import {AlertTriangle, CheckCircle2, Eye, RefreshCw, Sparkles, Upload} from 'lucide-react';
import {useSdms} from '../../context/SdmsContext';
import {StoredFileMeta} from '../../types/sdms';
import {
  autoFitImageToJpegPolicy,
  formatBytes,
  readFileAsDataUrl,
  validateUploadFile,
} from '../../utils/fileValidation';

interface FileUploadFieldProps {
  label: string;
  required?: boolean;
  value?: StoredFileMeta | null;
  onChange: (file: StoredFileMeta) => void;
  onPreview?: (file: StoredFileMeta) => void;
  disabled?: boolean;
  helperText?: string;
  allowAutoFit?: boolean;
}

export function FileUploadField({
  label,
  required,
  value,
  onChange,
  onPreview,
  disabled,
  helperText,
  allowAutoFit = true,
}: FileUploadFieldProps) {
  const {state, currentUser} = useSdms();
  const policy = state.settings.uploadPolicy;
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [uploading, setUploading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [lastRejectedFile, setLastRejectedFile] = useState<File | null>(null);

  const policySummary = [
    policy.enforceJpegOnly ? 'JPEG (.jpg / .jpeg)' : 'Any image/PDF',
    policy.enforceSizeRange ? `${policy.minKb} KB – ${policy.maxKb} KB` : 'Any size',
  ].join(' · ');

  const processFile = async (file: File) => {
    setError(null);
    setLastRejectedFile(null);
    setUploading(true);
    setProgress(25);

    const check = await validateUploadFile(file, policy);
    if (!check.valid) {
      setUploading(false);
      setProgress(0);
      setError(check.error || 'File failed upload policy validation.');
      setLastRejectedFile(file);
      return;
    }

    setProgress(70);
    try {
      const meta = await readFileAsDataUrl(file, currentUser?.uid || 'demo_user');
      setProgress(100);
      setTimeout(() => {
        setUploading(false);
        setProgress(0);
        onChange(meta);
      }, 140);
    } catch {
      setUploading(false);
      setProgress(0);
      setError('Upload interrupted while reading the file. Please retry.');
      setLastRejectedFile(file);
    }
  };

  const handleAutoFit = async () => {
    if (!lastRejectedFile) return;
    setError(null);
    setUploading(true);
    setProgress(40);
    try {
      const fittedMeta = await autoFitImageToJpegPolicy(
        lastRejectedFile,
        policy,
        currentUser?.uid || 'demo_user'
      );
      setProgress(100);
      setLastRejectedFile(null);
      setTimeout(() => {
        setUploading(false);
        setProgress(0);
        onChange(fittedMeta);
      }, 140);
    } catch {
      setUploading(false);
      setProgress(0);
      setError('Unable to auto-convert this image. Please select a clear JPEG photo.');
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      void processFile(file);
    }
    e.target.value = '';
  };

  const canAutoFitRejected =
    Boolean(lastRejectedFile) &&
    allowAutoFit &&
    Boolean(lastRejectedFile?.type.startsWith('image/'));

  return (
    <div className="space-y-1.5">
      <div className="flex items-center justify-between gap-2">
        <label className="text-sm font-medium text-[#0e1726] dark:text-[#e0e6ed]">
          {label}
          {required && <span className="ml-1 text-rose-500">*</span>}
        </label>
        <span className="text-xs text-slate-500 dark:text-slate-400">{policySummary}</span>
      </div>

      <div className="rounded-lg border border-dashed border-[#e0e6ed] bg-[#f8fafc] p-3 transition-colors hover:border-[#4361ee]/60 dark:border-[#1b2e4b] dark:bg-[#0e1726]/60">
        <input
          ref={inputRef}
          type="file"
          accept={
            policy.enforceJpegOnly
              ? allowAutoFit
                ? '.jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp'
                : '.jpg,.jpeg,image/jpeg'
              : '*/*'
          }
          className="hidden"
          disabled={disabled || uploading}
          onChange={handleFileChange}
        />

        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="min-w-0 flex-1">
            {value ? (
              <div className="flex items-center gap-2 text-xs text-emerald-700 dark:text-emerald-400">
                <CheckCircle2 className="h-4 w-4 shrink-0" />
                <span className="truncate font-medium">{value.fileName}</span>
                <span className="shrink-0 tabular-nums text-slate-500 dark:text-slate-400">
                  ({formatBytes(value.sizeBytes)})
                </span>
              </div>
            ) : (
              <p className="text-xs text-slate-500 dark:text-slate-400">
                {helperText || 'Select a file matching the college upload policy.'}
              </p>
            )}
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {value && onPreview && (
              <button
                type="button"
                onClick={() => onPreview(value)}
                className="inline-flex items-center gap-1.5 rounded-md border border-[#e0e6ed] bg-white px-2.5 py-1.5 text-xs font-medium text-[#0e1726] hover:bg-slate-50 dark:border-[#1b2e4b] dark:bg-[#1b2e4b] dark:text-[#e0e6ed]"
              >
                <Eye className="h-3.5 w-3.5" />
                Preview
              </button>
            )}
            <button
              type="button"
              disabled={disabled || uploading}
              onClick={() => inputRef.current?.click()}
              className="inline-flex items-center gap-1.5 rounded-md bg-[#4361ee] px-3 py-1.5 text-xs font-medium text-white shadow-xs transition-colors hover:bg-[#3651d4] disabled:opacity-50"
            >
              <Upload className="h-3.5 w-3.5" />
              {value ? 'Replace File' : 'Choose File'}
            </button>
          </div>
        </div>

        {uploading && (
          <div className="mt-2.5">
            <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-slate-700">
              <div
                className="h-full bg-[#4361ee] transition-all duration-150"
                style={{width: `${progress}%`}}
              />
            </div>
          </div>
        )}
      </div>

      {error && (
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-md border border-rose-200 bg-rose-50 px-3 py-2 text-xs text-rose-700 dark:border-rose-900/60 dark:bg-rose-950/40 dark:text-rose-300">
          <div className="flex items-start gap-2 min-w-0 flex-1">
            <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
            <span>{error}</span>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            {canAutoFitRejected && (
              <button
                type="button"
                onClick={() => void handleAutoFit()}
                className="inline-flex items-center gap-1 rounded-md bg-[#4361ee] px-2.5 py-1 font-semibold text-white hover:bg-[#3651d4]"
              >
                <Sparkles className="h-3 w-3" />
                Auto-Fit to JPEG ({policy.minKb}–{policy.maxKb} KB)
              </button>
            )}
            {lastRejectedFile && (
              <button
                type="button"
                onClick={() => inputRef.current?.click()}
                className="inline-flex items-center gap-1 font-semibold underline shrink-0"
              >
                <RefreshCw className="h-3 w-3" />
                Retry
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

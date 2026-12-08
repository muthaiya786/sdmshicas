import React, {useEffect, useMemo, useState} from 'react';
import {AlertCircle, CheckCircle2, Eye, EyeOff, Lock, Save} from 'lucide-react';
import {DocumentPreviewModal} from '../../components/ui/DocumentPreviewModal';
import {FileUploadField} from '../../components/ui/FileUploadField';
import {SubmissionStatusBadge} from '../../components/ui/StatusBadge';
import {StudentAvatar} from '../../components/ui/StudentAvatar';
import {useSdms} from '../../context/SdmsContext';
import {ProfileFieldConfiguration, StoredFileMeta} from '../../types/sdms';
import {calculateProfileCompletion, maskAadhaar} from '../../utils/fileValidation';

export function StudentProfilePage() {
  const {
    state,
    currentStudent,
    updateStudentProfile,
    uploadStudentPhoto,
    uploadStudentDocument,
  } = useSdms();

  if (!currentStudent) return null;

  const [form, setForm] = useState(currentStudent);
  const [showFullAadhaar, setShowFullAadhaar] = useState(false);
  const [saveFeedback, setSaveFeedback] = useState<{ok: boolean; text: string} | null>(null);
  const [previewDoc, setPreviewDoc] = useState<{
    title: string;
    file?: StoredFileMeta;
    history?: typeof state.studentDocuments[number]['history'];
  } | null>(null);

  useEffect(() => {
    setForm((prev) =>
      prev.id !== currentStudent.id
        ? currentStudent
        : {...prev, profilePhoto: currentStudent.profilePhoto}
    );
  }, [currentStudent.id, currentStudent.profilePhoto, currentStudent]);

  const dept = state.departments.find((d) => d.id === currentStudent.departmentId);
  const prog = state.programmes.find((p) => p.id === currentStudent.programmeId);
  const cls = state.classes.find((c) => c.id === currentStudent.classId);

  const myDocs = state.studentDocuments.filter((d) => d.studentId === currentStudent.id);
  const tenthDoc = myDocs.find((d) => d.documentType === 'tenth_mark_statement');
  const twelfthDoc = myDocs.find((d) => d.documentType === 'twelfth_mark_statement');

  const completion = useMemo(
    () => calculateProfileCompletion(form, myDocs, state.profileFieldConfigurations),
    [form, myDocs, state.profileFieldConfigurations]
  );

  const visibleFields = useMemo(
    () =>
      [...state.profileFieldConfigurations]
        .filter((f) => f.isActive && f.visibleToStudent)
        .sort((a, b) => a.displayOrder - b.displayOrder),
    [state.profileFieldConfigurations]
  );

  const personalFields = visibleFields.filter((f) => f.section === 'personal');
  const fatherFields = visibleFields.filter((f) => f.section === 'father');
  const motherFields = visibleFields.filter((f) => f.section === 'mother');
  const educationalTextFields = visibleFields.filter(
    (f) => f.section === 'educational' && f.dataType !== 'file'
  );
  const customFields = visibleFields.filter((f) => f.section === 'custom');

  const handleFieldChange = (key: string, value: string | boolean, isCustom: boolean) => {
    setSaveFeedback(null);
    if (isCustom) {
      setForm((prev) => ({
        ...prev,
        customFields: {...(prev.customFields || {}), [key]: value},
      }));
    } else {
      setForm((prev) => ({
        ...prev,
        [key]: value,
      }));
    }
  };

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    const {profilePhoto: _photo, ...profilePatch} = form;
    const res = updateStudentProfile(currentStudent.id, profilePatch);
    setSaveFeedback({ok: res.ok, text: res.message});
  };

  const renderInputField = (field: ProfileFieldConfiguration) => {
    const isCustom = field.section === 'custom';
    const rawValue = isCustom
      ? form.customFields?.[field.key]
      : (form as unknown as Record<string, unknown>)[field.key];

    // Special display for Class ID
    const displayValue =
      field.key === 'classId'
        ? `${cls?.className || ''} ${cls?.section || ''}`.trim()
        : String(rawValue ?? '');

    // Masked Aadhaar view when not editing or masked
    const isAadhaar = field.key === 'aadhaarNumber';
    const disabled = !field.editableByStudent;

    return (
      <div key={field.id} className="space-y-1.5">
        <div className="flex items-center justify-between gap-2">
          <label className="text-xs font-semibold text-[#0e1726] dark:text-[#e0e6ed]">
            {field.label}
            {field.isRequired && <span className="ml-1 text-rose-500">*</span>}
          </label>
          {disabled ? (
            <span className="inline-flex items-center gap-1 text-[11px] text-slate-400">
              <Lock className="h-3 w-3" />
              Read-Only
            </span>
          ) : isAadhaar ? (
            <button
              type="button"
              onClick={() => setShowFullAadhaar((v) => !v)}
              className="inline-flex items-center gap-1 text-[11px] font-medium text-[#4361ee] hover:underline"
            >
              {showFullAadhaar ? <EyeOff className="h-3 w-3" /> : <Eye className="h-3 w-3" />}
              {showFullAadhaar ? 'Mask' : 'Reveal'}
            </button>
          ) : null}
        </div>

        {field.dataType === 'select' ? (
          <select
            disabled={disabled}
            required={field.isRequired}
            value={displayValue}
            onChange={(e) => handleFieldChange(field.key, e.target.value, isCustom)}
            className="w-full rounded-lg border border-[#e0e6ed] bg-white px-3 py-2 text-sm text-[#0e1726] outline-none focus:border-[#4361ee] disabled:bg-slate-100 disabled:text-slate-500 dark:border-[#1b2e4b] dark:bg-[#060818] dark:text-white dark:disabled:bg-[#1b2e4b]/40"
          >
            <option value="">Select {field.label}</option>
            {(field.options || []).map((opt) => (
              <option key={opt} value={opt}>
                {opt}
              </option>
            ))}
          </select>
        ) : field.dataType === 'checkbox' ? (
          <label className="flex items-center gap-2 rounded-lg border border-[#e0e6ed] bg-white px-3 py-2 text-sm dark:border-[#1b2e4b] dark:bg-[#060818]">
            <input
              type="checkbox"
              disabled={disabled}
              checked={Boolean(rawValue)}
              onChange={(e) => handleFieldChange(field.key, e.target.checked, isCustom)}
              className="h-4 w-4 rounded border-slate-300 text-[#4361ee]"
            />
            <span>{field.label}</span>
          </label>
        ) : isAadhaar && !showFullAadhaar ? (
          <input
            type="text"
            readOnly
            value={maskAadhaar(displayValue)}
            onClick={() => !disabled && setShowFullAadhaar(true)}
            className="w-full rounded-lg border border-[#e0e6ed] bg-slate-50 px-3 py-2 font-mono text-sm text-[#0e1726] outline-none dark:border-[#1b2e4b] dark:bg-[#060818] dark:text-white"
          />
        ) : field.key === 'address' ? (
          <textarea
            rows={2}
            disabled={disabled}
            required={field.isRequired}
            value={displayValue}
            onChange={(e) => handleFieldChange(field.key, e.target.value, isCustom)}
            className="w-full rounded-lg border border-[#e0e6ed] bg-white px-3 py-2 text-sm text-[#0e1726] outline-none focus:border-[#4361ee] disabled:bg-slate-100 disabled:text-slate-500 dark:border-[#1b2e4b] dark:bg-[#060818] dark:text-white dark:disabled:bg-[#1b2e4b]/40"
          />
        ) : (
          <input
            type={
              field.dataType === 'phone'
                ? 'tel'
                : field.dataType === 'file'
                ? 'text'
                : field.dataType
            }
            disabled={disabled}
            required={field.isRequired}
            value={displayValue}
            onChange={(e) => handleFieldChange(field.key, e.target.value, isCustom)}
            className="w-full rounded-lg border border-[#e0e6ed] bg-white px-3 py-2 text-sm text-[#0e1726] outline-none focus:border-[#4361ee] disabled:bg-slate-100 disabled:text-slate-500 dark:border-[#1b2e4b] dark:bg-[#060818] dark:text-white dark:disabled:bg-[#1b2e4b]/40"
          />
        )}
      </div>
    );
  };

  return (
    <div className="space-y-6">
      {/* Profile Header */}
      <section className="rounded-xl border border-[#e0e6ed] bg-white p-5 sm:p-6 dark:border-[#1b2e4b] dark:bg-[#0e1726]">
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-center">
          <div className="flex items-center gap-4 lg:col-span-7">
            <button
              type="button"
              onClick={() => {
                if (currentStudent.profilePhoto) {
                  setPreviewDoc({
                    title: `${currentStudent.name} — Profile Photograph`,
                    file: currentStudent.profilePhoto,
                  });
                }
              }}
              className="group relative shrink-0 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#4361ee]"
              title={currentStudent.profilePhoto ? 'Click to view full photograph' : undefined}
            >
              <StudentAvatar student={currentStudent} size="xl" />
            </button>
            <div className="space-y-1 min-w-0">
              <h1 className="text-xl font-bold text-[#0e1726] dark:text-white">
                {currentStudent.name}
              </h1>
              <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-600 dark:text-slate-400">
                <span>
                  Register No:{' '}
                  <strong className="font-mono text-[#0e1726] dark:text-white">
                    {currentStudent.registerNumber}
                  </strong>
                </span>
                <span>·</span>
                <span>{dept?.name}</span>
                <span>·</span>
                <span>
                  {prog?.courseName} ({currentStudent.programmeType})
                </span>
              </div>
              <div className="pt-1">
                <div className="flex items-center gap-2 text-xs">
                  <span className="font-semibold text-[#0e1726] dark:text-white tabular-nums">
                    Profile Completion: {completion.percentage}%
                  </span>
                </div>
                <div className="mt-1 h-2 w-60 max-w-full overflow-hidden rounded-full bg-slate-200 dark:bg-slate-700">
                  <div
                    className="h-full bg-[#4361ee] transition-all"
                    style={{width: `${completion.percentage}%`}}
                  />
                </div>
              </div>
            </div>
          </div>

          <div className="lg:col-span-5">
            <FileUploadField
              label="Student Photograph"
              value={currentStudent.profilePhoto}
              helperText="Upload your individual profile photo (PNG/WebP/JPEG auto-fits to JPEG 50–100 KB)."
              onChange={(file) => {
                const res = uploadStudentPhoto(currentStudent.id, file);
                setSaveFeedback({ok: res.ok, text: res.message});
              }}
              onPreview={(file) =>
                setPreviewDoc({title: `${currentStudent.name} — Photograph`, file})
              }
            />
          </div>
        </div>

        {completion.missingFields.length > 0 && (
          <div className="mt-4 flex items-start gap-2.5 rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-xs text-amber-800 dark:border-amber-900/60 dark:bg-amber-950/40 dark:text-amber-300">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
            <div>
              <span className="font-semibold">Missing Mandatory Information:</span>{' '}
              {completion.missingFields.join(', ')}
            </div>
          </div>
        )}
      </section>

      {saveFeedback && (
        <div
          className={`flex items-center gap-2 rounded-xl border px-4 py-3 text-sm ${
            saveFeedback.ok
              ? 'border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-800/60 dark:bg-emerald-950/40 dark:text-emerald-300'
              : 'border-rose-200 bg-rose-50 text-rose-700 dark:border-rose-800/60 dark:bg-rose-950/40 dark:text-rose-300'
          }`}
        >
          <CheckCircle2 className="h-4 w-4 shrink-0" />
          <span>{saveFeedback.text}</span>
        </div>
      )}

      <form onSubmit={handleSaveProfile} className="space-y-6">
        {/* Personal Details */}
        <section className="rounded-xl border border-[#e0e6ed] bg-white p-5 sm:p-6 dark:border-[#1b2e4b] dark:bg-[#0e1726]">
          <div className="mb-4 border-b border-[#e0e6ed] pb-3 dark:border-[#1b2e4b]">
            <h2 className="text-base font-bold text-[#0e1726] dark:text-white">
              Personal Details
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Fields marked Read-Only are protected academic identity fields managed by Admin.
            </p>
          </div>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {personalFields.map(renderInputField)}
          </div>
        </section>

        {/* Family Details */}
        <section className="rounded-xl border border-[#e0e6ed] bg-white p-5 sm:p-6 dark:border-[#1b2e4b] dark:bg-[#0e1726]">
          <div className="mb-4 border-b border-[#e0e6ed] pb-3 dark:border-[#1b2e4b]">
            <h2 className="text-base font-bold text-[#0e1726] dark:text-white">
              Family Details
            </h2>
          </div>

          <div className="space-y-6">
            <div>
              <h3 className="mb-3 text-xs font-bold uppercase tracking-wide text-[#4361ee]">
                Father Details
              </h3>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {fatherFields.map(renderInputField)}
              </div>
            </div>

            <div className="border-t border-[#e0e6ed] pt-5 dark:border-[#1b2e4b]">
              <h3 className="mb-3 text-xs font-bold uppercase tracking-wide text-[#4361ee]">
                Mother Details
              </h3>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {motherFields.map(renderInputField)}
              </div>
            </div>
          </div>
        </section>

        {/* Educational Details + Mark Statement Uploads */}
        <section className="rounded-xl border border-[#e0e6ed] bg-white p-5 sm:p-6 dark:border-[#1b2e4b] dark:bg-[#0e1726]">
          <div className="mb-4 border-b border-[#e0e6ed] pb-3 dark:border-[#1b2e4b]">
            <h2 className="text-base font-bold text-[#0e1726] dark:text-white">
              Educational Details
            </h2>
          </div>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            {educationalTextFields.map(renderInputField)}
          </div>

          <div className="mt-6 grid grid-cols-1 gap-5 border-t border-[#e0e6ed] pt-5 lg:grid-cols-2 dark:border-[#1b2e4b]">
            {/* 10th Mark Statement */}
            <div className="space-y-2 rounded-lg border border-[#e0e6ed] p-4 dark:border-[#1b2e4b]">
              <div className="flex items-center justify-between gap-2">
                <span className="text-sm font-semibold">10th Mark Statement</span>
                <SubmissionStatusBadge status={tenthDoc?.status || 'Not Submitted'} />
              </div>
              {tenthDoc?.remarks && (
                <p className="text-xs text-slate-600 dark:text-slate-300">
                  Admin Remarks: <span className="font-medium">{tenthDoc.remarks}</span>
                </p>
              )}
              <FileUploadField
                label="10th Mark Statement Upload"
                required
                value={tenthDoc?.file}
                onChange={(file) => {
                  const res = uploadStudentDocument(
                    currentStudent.id,
                    'tenth_mark_statement',
                    '10th Mark Statement',
                    file
                  );
                  setSaveFeedback({ok: res.ok, text: res.message});
                }}
                onPreview={(file) =>
                  setPreviewDoc({
                    title: '10th Mark Statement',
                    file,
                    history: tenthDoc?.history,
                  })
                }
              />
            </div>

            {/* 12th Mark Statement */}
            <div className="space-y-2 rounded-lg border border-[#e0e6ed] p-4 dark:border-[#1b2e4b]">
              <div className="flex items-center justify-between gap-2">
                <span className="text-sm font-semibold">12th Mark Statement</span>
                <SubmissionStatusBadge status={twelfthDoc?.status || 'Not Submitted'} />
              </div>
              {twelfthDoc?.remarks && (
                <p className="text-xs text-slate-600 dark:text-slate-300">
                  Admin Remarks: <span className="font-medium">{twelfthDoc.remarks}</span>
                </p>
              )}
              <FileUploadField
                label="12th Mark Statement Upload"
                required
                value={twelfthDoc?.file}
                onChange={(file) => {
                  const res = uploadStudentDocument(
                    currentStudent.id,
                    'twelfth_mark_statement',
                    '12th Mark Statement',
                    file
                  );
                  setSaveFeedback({ok: res.ok, text: res.message});
                }}
                onPreview={(file) =>
                  setPreviewDoc({
                    title: '12th Mark Statement',
                    file,
                    history: twelfthDoc?.history,
                  })
                }
              />
            </div>
          </div>
        </section>

        {/* Dynamic Custom Fields added by Admin */}
        {customFields.length > 0 && (
          <section className="rounded-xl border border-[#e0e6ed] bg-white p-5 sm:p-6 dark:border-[#1b2e4b] dark:bg-[#0e1726]">
            <div className="mb-4 border-b border-[#e0e6ed] pb-3 dark:border-[#1b2e4b]">
              <h2 className="text-base font-bold text-[#0e1726] dark:text-white">
                Additional Institution Profile Fields
              </h2>
            </div>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {customFields.map(renderInputField)}
            </div>
          </section>
        )}

        <div className="flex items-center justify-end gap-3">
          <button
            type="button"
            onClick={() => setForm(currentStudent)}
            className="rounded-lg border border-[#e0e6ed] bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 dark:border-[#1b2e4b] dark:bg-[#0e1726] dark:text-slate-200"
          >
            Reset Changes
          </button>
          <button
            type="submit"
            className="inline-flex items-center gap-2 rounded-lg bg-[#4361ee] px-5 py-2 text-sm font-semibold text-white shadow-xs hover:bg-[#3651d4]"
          >
            <Save className="h-4 w-4" />
            Save Profile Details
          </button>
        </div>
      </form>

      <DocumentPreviewModal
        open={Boolean(previewDoc)}
        title={previewDoc?.title || ''}
        file={previewDoc?.file}
        history={previewDoc?.history}
        onClose={() => setPreviewDoc(null)}
      />
    </div>
  );
}

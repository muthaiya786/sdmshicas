import React, {useState} from 'react';
import {Lock, Plus, SlidersHorizontal} from 'lucide-react';
import {AccountStatusBadge} from '../../components/ui/StatusBadge';
import {useSdms} from '../../context/SdmsContext';
import {CategoryItem, FieldDataType} from '../../types/sdms';

export function AdminDynamicConfigPage() {
  const {
    state,
    addOptionalModule,
    toggleModule,
    addProfileField,
    updateProfileField,
    addCategory,
    toggleCategory,
  } = useSdms();

  const [tab, setTab] = useState<'modules' | 'fields' | 'categories'>('modules');
  const [feedback, setFeedback] = useState<string | null>(null);

  const [modName, setModName] = useState('');
  const [modDesc, setModDesc] = useState('');

  const [fieldLabel, setFieldLabel] = useState('');
  const [fieldKey, setFieldKey] = useState('');
  const [fieldType, setFieldType] = useState<FieldDataType>('text');
  const [fieldRequired, setFieldRequired] = useState(false);
  const [fieldVisible, setFieldVisible] = useState(true);
  const [fieldEditable, setFieldEditable] = useState(true);

  const [catGroup, setCatGroup] = useState<CategoryItem['group']>('certificate');
  const [catName, setCatName] = useState('');

  const handleAddMod = (e: React.FormEvent) => {
    e.preventDefault();
    const res = addOptionalModule(modName, modDesc);
    setFeedback(res.message);
    if (res.ok) {
      setModName('');
      setModDesc('');
    }
  };

  const handleAddField = (e: React.FormEvent) => {
    e.preventDefault();
    const res = addProfileField({
      label: fieldLabel,
      key: fieldKey || fieldLabel.toLowerCase().replace(/[^a-z0-9]+/g, '_'),
      section: 'custom',
      dataType: fieldType,
      isRequired: fieldRequired,
      visibleToStudent: fieldVisible,
      editableByStudent: fieldEditable,
      validationRule: fieldRequired ? 'Required' : 'Optional',
      displayOrder: state.profileFieldConfigurations.length + 1,
      isActive: true,
    });
    setFeedback(res.message);
    if (res.ok) {
      setFieldLabel('');
      setFieldKey('');
    }
  };

  const handleAddCategory = (e: React.FormEvent) => {
    e.preventDefault();
    const res = addCategory(catGroup, catName);
    setFeedback(res.message);
    if (res.ok) setCatName('');
  };

  return (
    <div className="space-y-6">
      <section className="rounded-xl border border-[#e0e6ed] bg-white p-5 dark:border-[#1b2e4b] dark:bg-[#0e1726]">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-[#4361ee]/10 text-[#4361ee]">
              <SlidersHorizontal className="h-5 w-5" />
            </div>
            <div>
              <h1 className="text-base font-bold text-[#0e1726] dark:text-white">
                Module, Profile Field & Category Settings
              </h1>
              <p className="text-xs text-slate-500">
                Safely extend Student modules, configure field editability, and manage categories.
              </p>
            </div>
          </div>

          <div className="flex gap-1 rounded-lg bg-slate-100 p-1 dark:bg-[#060818]">
            {(
              [
                ['modules', 'Dashboard Modules'],
                ['fields', 'Profile Fields'],
                ['categories', 'Categories'],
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

      {tab === 'modules' && (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <form
            onSubmit={handleAddMod}
            className="rounded-xl border border-[#e0e6ed] bg-white p-5 space-y-3 lg:col-span-4 dark:border-[#1b2e4b] dark:bg-[#0e1726]"
          >
            <h2 className="text-sm font-bold">Add Optional Student Module</h2>
            <p className="text-xs text-slate-500">
              The 7 baseline Student modules are locked in exact order. Optional modules appear after
              them.
            </p>
            <input
              type="text"
              required
              placeholder="Module Name (e.g. Placement Readiness)"
              value={modName}
              onChange={(e) => setModName(e.target.value)}
              className="w-full rounded-lg border border-[#e0e6ed] px-3 py-2 text-xs dark:border-[#1b2e4b] dark:bg-[#060818]"
            />
            <textarea
              rows={2}
              placeholder="Module Description"
              value={modDesc}
              onChange={(e) => setModDesc(e.target.value)}
              className="w-full rounded-lg border border-[#e0e6ed] px-3 py-2 text-xs dark:border-[#1b2e4b] dark:bg-[#060818]"
            />
            <button
              type="submit"
              className="inline-flex w-full items-center justify-center gap-1.5 rounded-lg bg-[#4361ee] px-4 py-2 text-xs font-semibold text-white"
            >
              <Plus className="h-3.5 w-3.5" />
              Add Optional Module
            </button>
          </form>

          <div className="rounded-xl border border-[#e0e6ed] bg-white lg:col-span-8 dark:border-[#1b2e4b] dark:bg-[#0e1726]">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-[#e0e6ed] bg-[#f8fafc] dark:border-[#1b2e4b] dark:bg-[#060818]">
                <tr>
                  <th className="px-4 py-3 font-semibold">Order</th>
                  <th className="px-4 py-3 font-semibold">Module Name</th>
                  <th className="px-4 py-3 font-semibold">Type</th>
                  <th className="px-4 py-3 font-semibold">Status</th>
                  <th className="px-4 py-3 font-semibold text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#e0e6ed] dark:divide-[#1b2e4b]">
                {state.moduleConfigurations.map((m) => (
                  <tr key={m.id}>
                    <td className="px-4 py-3 font-mono tabular-nums">{m.order}</td>
                    <td className="px-4 py-3">
                      <div className="font-semibold">{m.name}</div>
                      <div className="text-[11px] text-slate-500">{m.description}</div>
                    </td>
                    <td className="px-4 py-3">
                      {m.isBaseline ? (
                        <span className="inline-flex items-center gap-1 text-slate-500">
                          <Lock className="h-3 w-3" />
                          Baseline (Locked)
                        </span>
                      ) : (
                        <span className="text-[#4361ee] font-medium">Optional</span>
                      )}
                    </td>
                    <td className="px-4 py-3">
                      <AccountStatusBadge status={m.isEnabled ? 'active' : 'inactive'} />
                    </td>
                    <td className="px-4 py-3 text-right">
                      {!m.isBaseline && (
                        <button
                          type="button"
                          onClick={() => {
                            const res = toggleModule(m.id);
                            setFeedback(res.message);
                          }}
                          className="rounded border border-[#e0e6ed] px-2.5 py-1 dark:border-[#1b2e4b]"
                        >
                          {m.isEnabled ? 'Disable' : 'Enable'}
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {tab === 'fields' && (
        <div className="space-y-6">
          <form
            onSubmit={handleAddField}
            className="rounded-xl border border-[#e0e6ed] bg-white p-5 space-y-4 dark:border-[#1b2e4b] dark:bg-[#0e1726]"
          >
            <h2 className="text-sm font-bold">Add Custom Profile Field</h2>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-4">
              <input
                type="text"
                required
                placeholder="Field Label (e.g. Ration Card No)"
                value={fieldLabel}
                onChange={(e) => setFieldLabel(e.target.value)}
                className="rounded-lg border border-[#e0e6ed] px-3 py-2 text-xs dark:border-[#1b2e4b] dark:bg-[#060818]"
              />
              <input
                type="text"
                placeholder="Internal Key (stable_key)"
                value={fieldKey}
                onChange={(e) => setFieldKey(e.target.value)}
                className="rounded-lg border border-[#e0e6ed] px-3 py-2 font-mono text-xs dark:border-[#1b2e4b] dark:bg-[#060818]"
              />
              <select
                value={fieldType}
                onChange={(e) => setFieldType(e.target.value as FieldDataType)}
                className="rounded-lg border border-[#e0e6ed] px-3 py-2 text-xs dark:border-[#1b2e4b] dark:bg-[#060818]"
              >
                <option value="text">Text</option>
                <option value="number">Number</option>
                <option value="date">Date</option>
                <option value="email">Email</option>
                <option value="phone">Phone</option>
                <option value="checkbox">Checkbox</option>
              </select>
              <button
                type="submit"
                className="inline-flex items-center justify-center gap-1.5 rounded-lg bg-[#4361ee] px-4 py-2 text-xs font-semibold text-white"
              >
                <Plus className="h-3.5 w-3.5" />
                Add Field
              </button>
            </div>
            <div className="flex flex-wrap gap-5 text-xs">
              <label className="flex items-center gap-2">
                <input
                  type="checkbox"
                  checked={fieldRequired}
                  onChange={(e) => setFieldRequired(e.target.checked)}
                />
                Required Field
              </label>
              <label className="flex items-center gap-2">
                <input
                  type="checkbox"
                  checked={fieldVisible}
                  onChange={(e) => setFieldVisible(e.target.checked)}
                />
                Visible to Student
              </label>
              <label className="flex items-center gap-2">
                <input
                  type="checkbox"
                  checked={fieldEditable}
                  onChange={(e) => setFieldEditable(e.target.checked)}
                />
                Editable by Student
              </label>
            </div>
          </form>

          <div className="rounded-xl border border-[#e0e6ed] bg-white dark:border-[#1b2e4b] dark:bg-[#0e1726]">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="border-b border-[#e0e6ed] bg-[#f8fafc] dark:border-[#1b2e4b] dark:bg-[#060818]">
                  <tr>
                    <th className="px-4 py-3 font-semibold">Field Label</th>
                    <th className="px-4 py-3 font-semibold">Internal Key</th>
                    <th className="px-4 py-3 font-semibold">Section</th>
                    <th className="px-4 py-3 font-semibold">Type</th>
                    <th className="px-4 py-3 font-semibold">Required</th>
                    <th className="px-4 py-3 font-semibold">Student Visible</th>
                    <th className="px-4 py-3 font-semibold">Student Editable</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#e0e6ed] dark:divide-[#1b2e4b]">
                  {state.profileFieldConfigurations.map((f) => (
                    <tr key={f.id}>
                      <td className="px-4 py-2.5 font-semibold">{f.label}</td>
                      <td className="px-4 py-2.5 font-mono text-slate-500">{f.key}</td>
                      <td className="px-4 py-2.5 capitalize">{f.section}</td>
                      <td className="px-4 py-2.5">{f.dataType}</td>
                      <td className="px-4 py-2.5">
                        <input
                          type="checkbox"
                          checked={f.isRequired}
                          onChange={(e) =>
                            updateProfileField(f.id, {isRequired: e.target.checked})
                          }
                        />
                      </td>
                      <td className="px-4 py-2.5">
                        <input
                          type="checkbox"
                          checked={f.visibleToStudent}
                          onChange={(e) =>
                            updateProfileField(f.id, {visibleToStudent: e.target.checked})
                          }
                        />
                      </td>
                      <td className="px-4 py-2.5">
                        <input
                          type="checkbox"
                          checked={f.editableByStudent}
                          onChange={(e) =>
                            updateProfileField(f.id, {editableByStudent: e.target.checked})
                          }
                        />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {tab === 'categories' && (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <form
            onSubmit={handleAddCategory}
            className="rounded-xl border border-[#e0e6ed] bg-white p-5 space-y-3 lg:col-span-4 dark:border-[#1b2e4b] dark:bg-[#0e1726]"
          >
            <h2 className="text-sm font-bold">Add Category / Scheme</h2>
            <select
              value={catGroup}
              onChange={(e) => setCatGroup(e.target.value as CategoryItem['group'])}
              className="w-full rounded-lg border border-[#e0e6ed] px-3 py-2 text-xs dark:border-[#1b2e4b] dark:bg-[#060818]"
            >
              <option value="certificate">Certificate Category</option>
              <option value="fee">Fee Category</option>
              <option value="scholarship_name">Scholarship Name</option>
              <option value="scholarship_category">Scholarship Category</option>
              <option value="od_event">On Duty Event Category</option>
              <option value="document">Document Category</option>
            </select>
            <input
              type="text"
              required
              placeholder="Category Name"
              value={catName}
              onChange={(e) => setCatName(e.target.value)}
              className="w-full rounded-lg border border-[#e0e6ed] px-3 py-2 text-xs dark:border-[#1b2e4b] dark:bg-[#060818]"
            />
            <button
              type="submit"
              className="inline-flex w-full items-center justify-center gap-1.5 rounded-lg bg-[#4361ee] px-4 py-2 text-xs font-semibold text-white"
            >
              <Plus className="h-3.5 w-3.5" />
              Add Category
            </button>
          </form>

          <div className="rounded-xl border border-[#e0e6ed] bg-white lg:col-span-8 dark:border-[#1b2e4b] dark:bg-[#0e1726]">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-[#e0e6ed] bg-[#f8fafc] dark:border-[#1b2e4b] dark:bg-[#060818]">
                <tr>
                  <th className="px-4 py-3 font-semibold">Group</th>
                  <th className="px-4 py-3 font-semibold">Name</th>
                  <th className="px-4 py-3 font-semibold">Status</th>
                  <th className="px-4 py-3 font-semibold text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#e0e6ed] dark:divide-[#1b2e4b]">
                {state.categories.map((c) => (
                  <tr key={c.id}>
                    <td className="px-4 py-2.5 font-mono text-slate-500">{c.group}</td>
                    <td className="px-4 py-2.5 font-semibold">{c.name}</td>
                    <td className="px-4 py-2.5">
                      <AccountStatusBadge status={c.isActive ? 'active' : 'inactive'} />
                    </td>
                    <td className="px-4 py-2.5 text-right">
                      <button
                        type="button"
                        onClick={() => toggleCategory(c.id)}
                        className="rounded border border-[#e0e6ed] px-2.5 py-1 dark:border-[#1b2e4b]"
                      >
                        {c.isActive ? 'Deactivate' : 'Activate'}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}

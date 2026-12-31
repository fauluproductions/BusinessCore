import { useState, type FormEvent } from 'react';
import { Pencil, Plus, Search, Trash2, X } from 'lucide-react';
import { deleteCmsDocument, saveCmsDocument } from '../../lib/firestoreApi';
import { generateDocId, sanitizeSlug } from '../../lib/validation';

export interface FieldSchema {
  key: string;
  label: string;
  type: 'text' | 'textarea' | 'slug' | 'boolean' | 'number' | 'select' | 'list';
  required?: boolean;
  maxLength?: number;
  options?: string[];
  placeholder?: string;
}

export interface CmsModuleConfig {
  collection: string;
  singular: string;
  plural: string;
  titleKey: string;
  subtitleKey?: string;
  idPrefix: string;
  fields: FieldSchema[];
  defaultValues: Record<string, unknown>;
}

interface CmsCollectionManagerProps {
  config: CmsModuleConfig;
  items: Array<Record<string, unknown> & { id: string }>;
  canEdit: boolean;
  canDelete: boolean;
  onReload: () => Promise<void>;
}

export function CmsCollectionManager({
  config,
  items,
  canEdit,
  canDelete,
  onReload,
}: CmsCollectionManagerProps) {
  const [search, setSearch] = useState('');
  const [editing, setEditing] = useState<{ id: string; isNew: boolean; draft: Record<string, unknown> } | null>(null);
  const [saving, setSaving] = useState(false);
  const [pendingDeleteId, setPendingDeleteId] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

  const filtered = items.filter((item) => {
    const q = search.trim().toLowerCase();
    if (!q) return true;
    const title = String(item[config.titleKey] || '').toLowerCase();
    const sub = config.subtitleKey ? String(item[config.subtitleKey] || '').toLowerCase() : '';
    return title.includes(q) || sub.includes(q);
  });

  const openNew = () => {
    setFeedback(null);
    setEditing({
      id: generateDocId(config.idPrefix),
      isNew: true,
      draft: { ...config.defaultValues },
    });
  };

  const openEdit = (item: Record<string, unknown> & { id: string }) => {
    setFeedback(null);
    const copy: Record<string, unknown> = {};
    for (const f of config.fields) {
      copy[f.key] = item[f.key] ?? (f.type === 'boolean' ? false : f.type === 'list' ? [] : '');
    }
    setEditing({ id: item.id, isNew: false, draft: copy });
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!editing) return;
    setSaving(true);
    setFeedback(null);

    try {
      const payload: Record<string, unknown> = {};
      for (const f of config.fields) {
        const raw = editing.draft[f.key];
        if (f.type === 'slug') {
          const fallback = String(editing.draft[config.titleKey] || 'item');
          payload[f.key] = sanitizeSlug(String(raw || fallback));
        } else if (f.type === 'boolean') {
          payload[f.key] = Boolean(raw);
        } else if (f.type === 'number') {
          const num = Number(raw);
          payload[f.key] = Number.isFinite(num) ? num : 0;
        } else if (f.type === 'list') {
          if (Array.isArray(raw)) {
            payload[f.key] = raw.map((x) => String(x).trim()).filter(Boolean).slice(0, 12);
          } else {
            payload[f.key] = String(raw || '')
              .split('\n')
              .map((line) => line.trim())
              .filter(Boolean)
              .slice(0, 12);
          }
        } else {
          const str = String(raw ?? '').trim();
          payload[f.key] = f.maxLength ? str.slice(0, f.maxLength) : str;
        }
      }

      await saveCmsDocument(config.collection, editing.id, payload, editing.isNew);
      setEditing(null);
      setFeedback({ type: 'ok', text: `${config.singular} saved successfully.` });
      await onReload();
    } catch (err) {
      setFeedback({
        type: 'err',
        text: err instanceof Error ? 'Unable to save record. Please check field lengths and permissions.' : 'Save failed.',
      });
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (item: Record<string, unknown> & { id: string }) => {
    const label = String(item[config.titleKey] || item.id);
    setPendingDeleteId(null);
    setFeedback(null);
    try {
      await deleteCmsDocument(config.collection, item.id, label);
      setFeedback({ type: 'ok', text: `${config.singular} deleted.` });
      await onReload();
    } catch {
      setFeedback({ type: 'err', text: 'Delete denied. Administrator permission is required.' });
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h2 className="text-2xl font-bold tracking-tight text-brand-primary">{config.plural}</h2>
          <p className="mt-1 text-sm text-slate-600">
            <span className="font-mono tabular-nums">{items.length}</span> records loaded from Firestore
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <div className="relative">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder={`Search ${config.plural.toLowerCase()}...`}
              className="w-56 border border-slate-300 bg-white py-2 pl-9 pr-3 text-sm focus:border-[#2563EB] focus:outline-none"
            />
          </div>
          {canEdit && (
            <button
              type="button"
              onClick={openNew}
              className="inline-flex shrink-0 items-center gap-2 whitespace-nowrap bg-brand-primary px-4 py-2 text-sm font-semibold text-white hover:opacity-90"
            >
              <Plus className="h-4 w-4" />
              Add {config.singular}
            </button>
          )}
        </div>
      </div>

      {feedback && (
        <div
          className={`border px-4 py-3 text-sm ${
            feedback.type === 'ok'
              ? 'border-emerald-200 bg-emerald-50 text-emerald-900'
              : 'border-red-200 bg-red-50 text-red-900'
          }`}
        >
          {feedback.text}
        </div>
      )}

      <div className="overflow-x-auto border border-slate-200 bg-white">
        <table className="w-full min-w-[600px] border-collapse text-left text-sm">
          <thead className="border-b border-slate-200 bg-brand-surface text-xs font-semibold text-slate-600">
            <tr>
              <th className="px-4 py-3">Title / Name</th>
              {config.subtitleKey && <th className="px-4 py-3">Details</th>}
              <th className="px-4 py-3">Visibility</th>
              <th className="px-4 py-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {filtered.length === 0 ? (
              <tr>
                <td colSpan={4} className="px-4 py-10 text-center text-sm text-slate-500">
                  No matching {config.plural.toLowerCase()} found.
                </td>
              </tr>
            ) : (
              filtered.map((item) => {
                const isPublished = item.published !== false;
                return (
                  <tr key={item.id} className="hover:bg-slate-50">
                    <td className="px-4 py-3.5 font-medium text-[#102A43]">
                      {String(item[config.titleKey] || item.id)}
                    </td>
                    {config.subtitleKey && (
                      <td className="px-4 py-3.5 text-slate-600">
                        {String(item[config.subtitleKey] || '—')}
                      </td>
                    )}
                    <td className="px-4 py-3.5 text-xs">
                      {'published' in item ? (
                        <span className={isPublished ? 'font-medium text-emerald-700' : 'text-slate-500'}>
                          {isPublished ? 'Published' : 'Draft'}
                        </span>
                      ) : (
                        <span className="text-slate-500">Active</span>
                      )}
                    </td>
                    <td className="px-4 py-3.5 text-right">
                      <div className="inline-flex items-center gap-2">
                        {canEdit && (
                          <button
                            type="button"
                            onClick={() => openEdit(item)}
                            className="inline-flex items-center gap-1 border border-slate-200 px-2.5 py-1 text-xs font-medium text-[#102A43] hover:bg-slate-100"
                          >
                            <Pencil className="h-3.5 w-3.5" />
                            Edit
                          </button>
                        )}
                        {canDelete && (
                          pendingDeleteId === item.id ? (
                            <span className="inline-flex items-center gap-1">
                              <button
                                type="button"
                                onClick={() => void handleDelete(item)}
                                className="bg-red-700 px-2.5 py-1 text-xs font-medium text-white"
                              >
                                Confirm
                              </button>
                              <button
                                type="button"
                                onClick={() => setPendingDeleteId(null)}
                                className="border border-slate-300 px-2 py-1 text-xs text-slate-700"
                              >
                                Cancel
                              </button>
                            </span>
                          ) : (
                            <button
                              type="button"
                              onClick={() => setPendingDeleteId(item.id)}
                              className="inline-flex items-center gap-1 border border-red-200 px-2.5 py-1 text-xs font-medium text-red-700 hover:bg-red-50"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                              Delete
                            </button>
                          )
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      {editing && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#102A43]/60 p-4">
          <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto border border-slate-200 bg-white">
            <div className="sticky top-0 flex items-center justify-between border-b border-slate-200 bg-white px-6 py-4">
              <h3 className="text-lg font-bold text-brand-primary">
                {editing.isNew ? `Add ${config.singular}` : `Edit ${config.singular}`}
              </h3>
              <button
                type="button"
                onClick={() => setEditing(null)}
                aria-label="Close modal"
                className="p-1 text-slate-500 hover:text-[#102A43]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4 p-6">
              {config.fields.map((field) => {
                const val = editing.draft[field.key];
                if (field.type === 'boolean') {
                  return (
                    <label key={field.key} className="flex items-center gap-2.5 text-sm font-medium text-[#102A43]">
                      <input
                        type="checkbox"
                        checked={Boolean(val)}
                        onChange={(e) =>
                          setEditing({ ...editing, draft: { ...editing.draft, [field.key]: e.target.checked } })
                        }
                        className="h-4 w-4"
                      />
                      {field.label}
                    </label>
                  );
                }

                if (field.type === 'select') {
                  return (
                    <div key={field.key}>
                      <label className="mb-1 block text-xs font-semibold text-slate-700">{field.label}</label>
                      <select
                        value={String(val || '')}
                        onChange={(e) =>
                          setEditing({ ...editing, draft: { ...editing.draft, [field.key]: e.target.value } })
                        }
                        className="w-full border border-slate-300 bg-white px-3 py-2 text-sm focus:border-[#2563EB] focus:outline-none"
                      >
                        {(field.options || []).map((opt) => (
                          <option key={opt} value={opt}>
                            {opt}
                          </option>
                        ))}
                      </select>
                    </div>
                  );
                }

                if (field.type === 'textarea' || field.type === 'list') {
                  const textVal = Array.isArray(val) ? val.join('\n') : String(val ?? '');
                  return (
                    <div key={field.key}>
                      <label className="mb-1 block text-xs font-semibold text-slate-700">
                        {field.label}
                        {field.type === 'list' ? ' (one item per line)' : ''}
                      </label>
                      <textarea
                        rows={field.type === 'list' ? 4 : 4}
                        maxLength={field.maxLength}
                        required={field.required}
                        placeholder={field.placeholder}
                        value={textVal}
                        onChange={(e) =>
                          setEditing({ ...editing, draft: { ...editing.draft, [field.key]: e.target.value } })
                        }
                        className="w-full border border-slate-300 px-3 py-2 text-sm focus:border-[#2563EB] focus:outline-none"
                      />
                    </div>
                  );
                }

                return (
                  <div key={field.key}>
                    <label className="mb-1 block text-xs font-semibold text-slate-700">
                      {field.label} {field.required ? '*' : ''}
                    </label>
                    <input
                      type={field.type === 'number' ? 'number' : 'text'}
                      required={field.required}
                      maxLength={field.maxLength}
                      placeholder={field.placeholder}
                      value={String(val ?? '')}
                      onChange={(e) =>
                        setEditing({ ...editing, draft: { ...editing.draft, [field.key]: e.target.value } })
                      }
                      className="w-full border border-slate-300 px-3 py-2 text-sm focus:border-[#2563EB] focus:outline-none"
                    />
                  </div>
                );
              })}

              <div className="flex justify-end gap-3 border-t border-slate-200 pt-4">
                <button
                  type="button"
                  onClick={() => setEditing(null)}
                  className="border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="bg-brand-primary px-5 py-2 text-sm font-semibold text-white hover:opacity-90 disabled:opacity-60"
                >
                  {saving ? 'Saving...' : 'Save Changes'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

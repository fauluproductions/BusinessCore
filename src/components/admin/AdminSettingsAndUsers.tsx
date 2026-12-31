import { useState, type FormEvent } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import { deleteCmsDocument, saveMediaAsset, saveSiteSettings, saveUserRoleRecord } from '../../lib/firestoreApi';
import { formatFirestoreDate, isValidEmail, isValidHexColor } from '../../lib/validation';
import type { AuditLogRecord, MediaAsset, SiteSettings, UserRoleRecord, UserRoleType } from '../../types/cms';
import { SafeImage } from '../SafeImage';

export function BrandingSettingsPanel({
  settings,
  canEdit,
  onSaved,
}: {
  settings: SiteSettings;
  canEdit: boolean;
  onSaved: () => Promise<void>;
}) {
  const [draft, setDraft] = useState<SiteSettings>(settings);
  const [saving, setSaving] = useState(false);
  const [status, setStatus] = useState('');

  const handleSave = async (e: FormEvent) => {
    e.preventDefault();
    setStatus('');
    if (!isValidHexColor(draft.primaryColor) || !isValidHexColor(draft.secondaryColor) || !isValidHexColor(draft.accentColor)) {
      setStatus('Colours must be valid 6-digit hex values (e.g. #102A43).');
      return;
    }
    if (!isValidEmail(draft.email)) {
      setStatus('Please enter a valid contact email.');
      return;
    }
    setSaving(true);
    try {
      await saveSiteSettings(draft);
      await onSaved();
      setStatus('Branding and organisation settings saved and applied across the website.');
    } catch {
      setStatus('Unable to save settings. Administrator permission is required.');
    } finally {
      setSaving(false);
    }
  };

  const textField = (key: keyof SiteSettings, label: string, placeholder = '', maxLength = 200) => (
    <div>
      <label className="mb-1 block text-xs font-semibold text-slate-700">{label}</label>
      <input
        type="text"
        disabled={!canEdit}
        maxLength={maxLength}
        placeholder={placeholder}
        value={String(draft[key] || '')}
        onChange={(e) => setDraft({ ...draft, [key]: e.target.value })}
        className="w-full border border-slate-300 bg-white px-3 py-2 text-sm disabled:bg-slate-50 focus:border-[#2563EB] focus:outline-none"
      />
    </div>
  );

  return (
    <form onSubmit={handleSave} className="space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold tracking-tight text-brand-primary">Branding & Organisation Settings</h2>
          <p className="mt-1 text-sm text-slate-600">Changes saved here update the public website, navigation, footer, and SEO defaults immediately.</p>
        </div>
        {canEdit && (
          <button
            type="submit"
            disabled={saving}
            className="bg-brand-primary px-6 py-2.5 text-sm font-semibold text-white hover:opacity-90 disabled:opacity-60"
          >
            {saving ? 'Saving...' : 'Save Settings'}
          </button>
        )}
      </div>

      {status && (
        <div className="border border-slate-200 bg-brand-surface px-4 py-3 text-sm text-[#102A43]">{status}</div>
      )}

      <div className="grid gap-6 border border-slate-200 bg-white p-6 md:grid-cols-2">
        <h3 className="md:col-span-2 text-base font-bold text-brand-primary">Identity & Typography</h3>
        {textField('companyName', 'Company Name', 'Meridian Business Solutions', 120)}
        {textField('shortName', 'Header Wordmark (Short Name)', 'Meridian', 40)}
        {textField('industry', 'Business Industry', 'Corporate Advisory', 80)}
        {textField('registrationNumber', 'Company Registration Number', 'DEMO-REG-00482910', 100)}
        {textField('logoUrl', 'Logo Image URL (optional)', 'https://...', 500)}
        {textField('faviconUrl', 'Favicon URL (optional)', 'https://...', 500)}
        {textField('headingFont', 'Heading Font Family', 'Plus Jakarta Sans', 80)}
        {textField('bodyFont', 'Body Font Family', 'DM Sans', 80)}
        <div className="md:col-span-2">{textField('tagline', 'Organisation Tagline', '', 200)}</div>
      </div>

      <div className="grid gap-6 border border-slate-200 bg-white p-6 md:grid-cols-3">
        <h3 className="md:col-span-3 text-base font-bold text-brand-primary">Brand Colours</h3>
        {(['primaryColor', 'secondaryColor', 'accentColor'] as const).map((key) => (
          <div key={key}>
            <label className="mb-1 block text-xs font-semibold text-slate-700">
              {key === 'primaryColor' ? 'Primary Navy' : key === 'secondaryColor' ? 'Secondary Blue' : 'Accent Gold'}
            </label>
            <div className="flex items-center gap-2">
              <input
                type="color"
                disabled={!canEdit}
                value={draft[key]}
                onChange={(e) => setDraft({ ...draft, [key]: e.target.value })}
                className="h-10 w-12 cursor-pointer border border-slate-300 bg-white p-0.5"
              />
              <input
                type="text"
                disabled={!canEdit}
                maxLength={7}
                value={draft[key]}
                onChange={(e) => setDraft({ ...draft, [key]: e.target.value })}
                className="flex-1 border border-slate-300 px-3 py-2 font-mono text-sm uppercase focus:border-[#2563EB] focus:outline-none"
              />
            </div>
          </div>
        ))}
      </div>

      <div className="grid gap-6 border border-slate-200 bg-white p-6 md:grid-cols-2">
        <h3 className="md:col-span-2 text-base font-bold text-brand-primary">Contact, WhatsApp & Scheduling</h3>
        {textField('email', 'Contact Email', '', 160)}
        {textField('phone', 'Telephone', '', 40)}
        {textField('whatsapp', 'WhatsApp Number (digits + country code)', '442079460184', 40)}
        {textField('calendlyUrl', 'Calendly Scheduling URL', 'https://calendly.com/...', 300)}
        {textField('address', 'Headquarters Address', '', 260)}
        {textField('locationsSummary', 'Locations Summary', '', 300)}
      </div>

      <div className="grid gap-6 border border-slate-200 bg-white p-6 md:grid-cols-2">
        <h3 className="md:col-span-2 text-base font-bold text-brand-primary">Social Links, Footer & Default SEO</h3>
        {textField('socialLinkedin', 'LinkedIn URL', 'https://linkedin.com/...', 300)}
        {textField('socialTwitter', 'X / Twitter URL', 'https://x.com/...', 300)}
        {textField('defaultSeoTitle', 'Default SEO Title', '', 120)}
        {textField('defaultSeoDescription', 'Default SEO Description', '', 260)}
        <div className="md:col-span-2">{textField('footerNote', 'Footer Attribution Note', '', 400)}</div>
        <div className="md:col-span-2">{textField('demoNotice', 'Demonstration Disclosure Notice', '', 300)}</div>
      </div>
    </form>
  );
}

export function MediaLibraryPanel({
  assets,
  canEdit,
  canDelete,
  onReload,
}: {
  assets: MediaAsset[];
  canEdit: boolean;
  canDelete: boolean;
  onReload: () => Promise<void>;
}) {
  const [title, setTitle] = useState('');
  const [url, setUrl] = useState('');
  const [category, setCategory] = useState('General');
  const [altText, setAltText] = useState('');
  const [msg, setMsg] = useState('');
  const [pendingDeleteId, setPendingDeleteId] = useState<string | null>(null);

  const handleAdd = async (e: FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !url.trim()) return;
    setMsg('');
    try {
      await saveMediaAsset({
        title,
        url,
        category,
        altText: altText || title,
        aspectRatio: '16:9',
        sizeLabel: 'External / Ref',
      });
      setTitle('');
      setUrl('');
      setAltText('');
      setMsg('Asset added to Media Library.');
      await onReload();
    } catch {
      setMsg('Could not add asset. Check URL length and permissions.');
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold tracking-tight text-brand-primary">Media Library</h2>
        <p className="mt-1 text-sm text-slate-600">Manage reusable image URLs and asset metadata referenced across pages.</p>
      </div>

      {canEdit && (
        <form onSubmit={handleAdd} className="grid gap-4 border border-slate-200 bg-white p-6 md:grid-cols-4">
          <input
            type="text"
            required
            placeholder="Asset Title"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="border border-slate-300 px-3 py-2 text-sm focus:border-[#2563EB] focus:outline-none"
          />
          <input
            type="text"
            required
            placeholder="Image URL (/src/assets/... or https://...)"
            value={url}
            onChange={(e) => setUrl(e.target.value)}
            className="border border-slate-300 px-3 py-2 text-sm md:col-span-2 focus:border-[#2563EB] focus:outline-none"
          />
          <button type="submit" className="inline-flex items-center justify-center gap-2 bg-brand-primary px-4 py-2 text-sm font-semibold text-white">
            <Plus className="h-4 w-4" />
            Add Asset
          </button>
          <input
            type="text"
            placeholder="Category"
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="border border-slate-300 px-3 py-2 text-sm focus:border-[#2563EB] focus:outline-none"
          />
          <input
            type="text"
            placeholder="Descriptive Alt Text"
            value={altText}
            onChange={(e) => setAltText(e.target.value)}
            className="border border-slate-300 px-3 py-2 text-sm md:col-span-3 focus:border-[#2563EB] focus:outline-none"
          />
        </form>
      )}
      {msg && <p className="text-sm text-[#102A43]">{msg}</p>}

      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {assets.map((asset) => (
          <div key={asset.id} className="border border-slate-200 bg-white">
            <SafeImage
              src={asset.url}
              alt={asset.altText || asset.title}
              containerClassName="aspect-[16/10] w-full overflow-hidden bg-slate-100"
            />
            <div className="p-4">
              <p className="text-xs text-slate-500">{asset.category || 'Media'} · {asset.aspectRatio || 'Auto'}</p>
              <h3 className="mt-1 truncate text-sm font-bold text-brand-primary">{asset.title}</h3>
              <p className="mt-1 truncate font-mono text-[11px] text-slate-500">{asset.url}</p>
              {canDelete && (
                pendingDeleteId === asset.id ? (
                  <div className="mt-3 flex items-center gap-2">
                    <button
                      type="button"
                      onClick={async () => {
                        setPendingDeleteId(null);
                        await deleteCmsDocument('media', asset.id, asset.title);
                        await onReload();
                      }}
                      className="bg-red-700 px-2.5 py-1 text-xs font-medium text-white"
                    >
                      Confirm Delete
                    </button>
                    <button
                      type="button"
                      onClick={() => setPendingDeleteId(null)}
                      className="border border-slate-300 px-2.5 py-1 text-xs text-slate-700"
                    >
                      Cancel
                    </button>
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() => setPendingDeleteId(asset.id)}
                    className="mt-3 inline-flex items-center gap-1 text-xs font-medium text-red-700 hover:underline"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    Delete
                  </button>
                )
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export function UserManagementPanel({
  users,
  onReload,
}: {
  users: UserRoleRecord[];
  onReload: () => Promise<void>;
}) {
  const [uid, setUid] = useState('');
  const [email, setEmail] = useState('');
  const [displayName, setDisplayName] = useState('');
  const [role, setRole] = useState<UserRoleType>('editor');
  const [msg, setMsg] = useState('');

  const handleAssign = async (e: FormEvent) => {
    e.preventDefault();
    setMsg('');
    if (!uid.trim() || !isValidEmail(email)) {
      setMsg('Valid Firebase UID and email address are required.');
      return;
    }
    try {
      await saveUserRoleRecord({ uid: uid.trim(), email: email.trim(), displayName, role, active: true, isNew: true });
      setUid('');
      setEmail('');
      setDisplayName('');
      setMsg('User role assigned.');
      await onReload();
    } catch {
      setMsg('Unable to assign role. Only verified Administrators can manage users.');
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold tracking-tight text-brand-primary">User Roles & Access</h2>
        <p className="mt-1 text-sm text-slate-600">Assign Administrator, Editor, or Viewer permissions enforced by Firestore security rules.</p>
      </div>

      <form onSubmit={handleAssign} className="grid gap-4 border border-slate-200 bg-white p-6 md:grid-cols-5">
        <input
          type="text"
          required
          placeholder="Firebase Auth UID"
          value={uid}
          onChange={(e) => setUid(e.target.value)}
          className="border border-slate-300 px-3 py-2 font-mono text-xs focus:border-[#2563EB] focus:outline-none"
        />
        <input
          type="email"
          required
          placeholder="user@company.com"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          className="border border-slate-300 px-3 py-2 text-sm focus:border-[#2563EB] focus:outline-none"
        />
        <input
          type="text"
          placeholder="Display Name"
          value={displayName}
          onChange={(e) => setDisplayName(e.target.value)}
          className="border border-slate-300 px-3 py-2 text-sm focus:border-[#2563EB] focus:outline-none"
        />
        <select
          value={role}
          onChange={(e) => setRole(e.target.value as UserRoleType)}
          className="border border-slate-300 bg-white px-3 py-2 text-sm"
        >
          <option value="viewer">Viewer</option>
          <option value="editor">Editor</option>
          <option value="admin">Administrator</option>
        </select>
        <button type="submit" className="bg-brand-primary px-4 py-2 text-sm font-semibold text-white">
          Assign Role
        </button>
      </form>
      {msg && <p className="text-sm text-[#102A43]">{msg}</p>}

      <div className="overflow-x-auto border border-slate-200 bg-white">
        <table className="w-full border-collapse text-left text-sm">
          <thead className="border-b border-slate-200 bg-brand-surface text-xs font-semibold text-slate-600">
            <tr>
              <th className="px-4 py-3">Email</th>
              <th className="px-4 py-3">Role</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {users.length === 0 ? (
              <tr>
                <td colSpan={4} className="px-4 py-8 text-center text-slate-500">
                  No additional staff accounts assigned yet. Primary bootstrap administrator retains full access.
                </td>
              </tr>
            ) : (
              users.map((u) => (
                <tr key={u.id}>
                  <td className="px-4 py-3 font-medium text-[#102A43]">{u.email}</td>
                  <td className="px-4 py-3 capitalize">{u.role}</td>
                  <td className="px-4 py-3">{u.active ? 'Active' : 'Disabled'}</td>
                  <td className="px-4 py-3 text-right">
                    <button
                      type="button"
                      onClick={async () => {
                        await saveUserRoleRecord({
                          uid: u.uid,
                          email: u.email,
                          displayName: u.displayName,
                          role: u.role,
                          active: !u.active,
                          isNew: false,
                        });
                        await onReload();
                      }}
                      className="border border-slate-300 px-3 py-1 text-xs font-medium hover:bg-slate-50"
                    >
                      {u.active ? 'Disable' : 'Enable'}
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export function AuditLogsPanel({ logs }: { logs: AuditLogRecord[] }) {
  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold tracking-tight text-brand-primary">Audit Logs</h2>
        <p className="mt-1 text-sm text-slate-600">Immutable append-only history of CMS, CRM, and configuration actions.</p>
      </div>

      <div className="overflow-x-auto border border-slate-200 bg-white">
        <table className="w-full min-w-[640px] border-collapse text-left text-sm">
          <thead className="border-b border-slate-200 bg-brand-surface text-xs font-semibold text-slate-600">
            <tr>
              <th className="px-4 py-3">Date</th>
              <th className="px-4 py-3">Actor</th>
              <th className="px-4 py-3">Action</th>
              <th className="px-4 py-3">Summary</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {logs.length === 0 ? (
              <tr>
                <td colSpan={4} className="px-4 py-8 text-center text-slate-500">
                  No audit events recorded yet.
                </td>
              </tr>
            ) : (
              logs.map((log) => (
                <tr key={log.id}>
                  <td className="px-4 py-3 font-mono text-xs tabular-nums text-slate-500">
                    {formatFirestoreDate(log.createdAt)}
                  </td>
                  <td className="px-4 py-3 text-xs text-slate-700">{log.actorEmail}</td>
                  <td className="px-4 py-3 font-mono text-xs text-[#2563EB]">
                    {log.action} · {log.entityType}
                  </td>
                  <td className="px-4 py-3 text-slate-700">{log.summary}</td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

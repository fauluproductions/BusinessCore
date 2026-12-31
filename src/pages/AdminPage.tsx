import { useCallback, useEffect, useState } from 'react';
import { Link, Navigate } from 'react-router-dom';
import {
  Briefcase,
  Building2,
  Database,
  Download,
  ExternalLink,
  FileText,
  FolderKanban,
  HelpCircle,
  Image as ImageIcon,
  Layers,
  LayoutDashboard,
  LogOut,
  Mail,
  MessageSquareQuote,
  Search,
  Settings,
  Shield,
  Users,
} from 'lucide-react';
import {
  AuditLogsPanel,
  BrandingSettingsPanel,
  MediaLibraryPanel,
  UserManagementPanel,
} from '../components/admin/AdminSettingsAndUsers';
import { CmsCollectionManager, type CmsModuleConfig } from '../components/admin/CmsCollectionManager';
import { SeoHead } from '../components/SeoHead';
import { useAuth } from '../context/AuthContext';
import { useSite } from '../context/SiteContext';
import {
  fetchAdminCollection,
  seedDemoContentToFirestore,
  updateApplicationStatus,
  updateLeadCrm,
  updateSubscriberStatus,
} from '../lib/firestoreApi';
import { exportRowsToCsv, formatFirestoreDate } from '../lib/validation';
import {
  LEAD_STAGES,
  type ApplicationStatus,
  type AuditLogRecord,
  type JobApplicationRecord,
  type LeadRecord,
  type LeadStage,
  type MediaAsset,
  type SubscriberRecord,
  type UserRoleRecord,
} from '../types/cms';

type AdminTab =
  | 'overview'
  | 'leads'
  | 'applications'
  | 'subscribers'
  | 'services'
  | 'industries'
  | 'portfolio'
  | 'case_studies'
  | 'blog_posts'
  | 'resources'
  | 'faqs'
  | 'team'
  | 'partners'
  | 'testimonials'
  | 'jobs'
  | 'media'
  | 'seo_pages'
  | 'users'
  | 'audit_logs'
  | 'settings';

const CMS_CONFIGS: Record<string, CmsModuleConfig> = {
  services: {
    collection: 'services',
    singular: 'Service',
    plural: 'Services',
    titleKey: 'title',
    subtitleKey: 'category',
    idPrefix: 'svc',
    defaultValues: { published: true, featured: false, sortOrder: 10, benefits: [], processSteps: [] },
    fields: [
      { key: 'title', label: 'Service Title', type: 'text', required: true, maxLength: 140 },
      { key: 'slug', label: 'URL Slug', type: 'slug', required: true, maxLength: 100 },
      { key: 'category', label: 'Category', type: 'text', maxLength: 80 },
      { key: 'pricingRange', label: 'Indicative Pricing', type: 'text', maxLength: 100 },
      { key: 'summary', label: 'Short Summary', type: 'textarea', required: true, maxLength: 320 },
      { key: 'description', label: 'Full Description', type: 'textarea', required: true, maxLength: 4000 },
      { key: 'benefits', label: 'Benefits / Deliverables', type: 'list' },
      { key: 'processSteps', label: 'Delivery Process Steps', type: 'list' },
      { key: 'imageUrl', label: 'Image URL', type: 'text', maxLength: 500 },
      { key: 'sortOrder', label: 'Sort Order', type: 'number' },
      { key: 'featured', label: 'Featured on Home', type: 'boolean' },
      { key: 'published', label: 'Published', type: 'boolean' },
    ],
  },
  industries: {
    collection: 'industries',
    singular: 'Industry',
    plural: 'Industries',
    titleKey: 'title',
    subtitleKey: 'slug',
    idPrefix: 'ind',
    defaultValues: { published: true, sortOrder: 10, challenges: [], solutions: [] },
    fields: [
      { key: 'title', label: 'Industry Title', type: 'text', required: true, maxLength: 140 },
      { key: 'slug', label: 'URL Slug', type: 'slug', required: true, maxLength: 100 },
      { key: 'summary', label: 'Short Summary', type: 'textarea', required: true, maxLength: 320 },
      { key: 'description', label: 'Full Description', type: 'textarea', required: true, maxLength: 4000 },
      { key: 'challenges', label: 'Sector Challenges', type: 'list' },
      { key: 'solutions', label: 'Solutions', type: 'list' },
      { key: 'imageUrl', label: 'Image URL', type: 'text', maxLength: 500 },
      { key: 'sortOrder', label: 'Sort Order', type: 'number' },
      { key: 'published', label: 'Published', type: 'boolean' },
    ],
  },
  portfolio: {
    collection: 'portfolio',
    singular: 'Project',
    plural: 'Portfolio',
    titleKey: 'title',
    subtitleKey: 'clientName',
    idPrefix: 'prj',
    defaultValues: { published: true, featured: false, year: '2026' },
    fields: [
      { key: 'title', label: 'Project Title', type: 'text', required: true, maxLength: 160 },
      { key: 'slug', label: 'URL Slug', type: 'slug', required: true, maxLength: 100 },
      { key: 'clientName', label: 'Client Name (Label Demo)', type: 'text', maxLength: 140 },
      { key: 'industrySlug', label: 'Industry Slug', type: 'text', maxLength: 100 },
      { key: 'year', label: 'Year', type: 'text', maxLength: 10 },
      { key: 'outcomeMetric', label: 'Headline Outcome', type: 'text', maxLength: 120 },
      { key: 'summary', label: 'Summary', type: 'textarea', required: true, maxLength: 360 },
      { key: 'challenge', label: 'Challenge', type: 'textarea', maxLength: 2000 },
      { key: 'solution', label: 'Solution', type: 'textarea', maxLength: 2000 },
      { key: 'results', label: 'Results', type: 'textarea', maxLength: 2000 },
      { key: 'imageUrl', label: 'Image URL', type: 'text', maxLength: 500 },
      { key: 'featured', label: 'Featured', type: 'boolean' },
      { key: 'published', label: 'Published', type: 'boolean' },
    ],
  },
  case_studies: {
    collection: 'case_studies',
    singular: 'Case Study',
    plural: 'Case Studies',
    titleKey: 'title',
    subtitleKey: 'clientName',
    idPrefix: 'cs',
    defaultValues: { published: true, featured: false },
    fields: [
      { key: 'title', label: 'Case Study Title', type: 'text', required: true, maxLength: 160 },
      { key: 'slug', label: 'URL Slug', type: 'slug', required: true, maxLength: 100 },
      { key: 'clientName', label: 'Client Name', type: 'text', maxLength: 140 },
      { key: 'outcomeMetric', label: 'Outcome Metric', type: 'text', maxLength: 120 },
      { key: 'summary', label: 'Summary', type: 'textarea', required: true, maxLength: 360 },
      { key: 'challenge', label: 'Challenge', type: 'textarea', maxLength: 2500 },
      { key: 'solution', label: 'Solution', type: 'textarea', maxLength: 2500 },
      { key: 'verifiedResults', label: 'Verified Results', type: 'textarea', maxLength: 2500 },
      { key: 'quote', label: 'Quote', type: 'textarea', maxLength: 600 },
      { key: 'quoteAuthor', label: 'Quote Attribution', type: 'text', maxLength: 140 },
      { key: 'imageUrl', label: 'Image URL', type: 'text', maxLength: 500 },
      { key: 'featured', label: 'Featured', type: 'boolean' },
      { key: 'published', label: 'Published', type: 'boolean' },
    ],
  },
  blog_posts: {
    collection: 'blog_posts',
    singular: 'Article',
    plural: 'Blog & Insights',
    titleKey: 'title',
    subtitleKey: 'category',
    idPrefix: 'blog',
    defaultValues: { published: true, publishedAt: new Date().toISOString().slice(0, 10), readTime: '5 min read' },
    fields: [
      { key: 'title', label: 'Article Title', type: 'text', required: true, maxLength: 180 },
      { key: 'slug', label: 'URL Slug', type: 'slug', required: true, maxLength: 120 },
      { key: 'category', label: 'Category', type: 'text', maxLength: 80 },
      { key: 'authorName', label: 'Author Name', type: 'text', maxLength: 120 },
      { key: 'authorRole', label: 'Author Role', type: 'text', maxLength: 120 },
      { key: 'publishedAt', label: 'Publication Date (YYYY-MM-DD)', type: 'text', maxLength: 40 },
      { key: 'readTime', label: 'Read Time', type: 'text', maxLength: 40 },
      { key: 'excerpt', label: 'Excerpt', type: 'textarea', required: true, maxLength: 360 },
      { key: 'content', label: 'Body Content', type: 'textarea', required: true, maxLength: 12000 },
      { key: 'imageUrl', label: 'Cover Image URL', type: 'text', maxLength: 500 },
      { key: 'published', label: 'Published', type: 'boolean' },
    ],
  },
  resources: {
    collection: 'resources',
    singular: 'Resource',
    plural: 'Resources',
    titleKey: 'title',
    subtitleKey: 'category',
    idPrefix: 'res',
    defaultValues: { published: true, category: 'Guide' },
    fields: [
      { key: 'title', label: 'Resource Title', type: 'text', required: true, maxLength: 160 },
      { key: 'category', label: 'Category', type: 'text', required: true, maxLength: 80 },
      { key: 'description', label: 'Description', type: 'textarea', maxLength: 400 },
      { key: 'fileFormat', label: 'Format', type: 'text', maxLength: 20 },
      { key: 'fileSize', label: 'File Size', type: 'text', maxLength: 30 },
      { key: 'downloadUrl', label: 'Download URL', type: 'text', maxLength: 500 },
      { key: 'published', label: 'Published', type: 'boolean' },
    ],
  },
  faqs: {
    collection: 'faqs',
    singular: 'FAQ',
    plural: 'FAQs',
    titleKey: 'question',
    subtitleKey: 'category',
    idPrefix: 'faq',
    defaultValues: { published: true, category: 'General', sortOrder: 10 },
    fields: [
      { key: 'question', label: 'Question', type: 'text', required: true, maxLength: 300 },
      { key: 'answer', label: 'Answer', type: 'textarea', required: true, maxLength: 2000 },
      { key: 'category', label: 'Category', type: 'text', maxLength: 80 },
      { key: 'sortOrder', label: 'Sort Order', type: 'number' },
      { key: 'published', label: 'Published', type: 'boolean' },
    ],
  },
  team: {
    collection: 'team',
    singular: 'Team Member',
    plural: 'Team',
    titleKey: 'name',
    subtitleKey: 'role',
    idPrefix: 'tm',
    defaultValues: { published: true, sortOrder: 10 },
    fields: [
      { key: 'name', label: 'Full Name', type: 'text', required: true, maxLength: 120 },
      { key: 'role', label: 'Role / Title', type: 'text', required: true, maxLength: 120 },
      { key: 'department', label: 'Department', type: 'text', maxLength: 80 },
      { key: 'bio', label: 'Biography', type: 'textarea', maxLength: 1200 },
      { key: 'imageUrl', label: 'Portrait URL', type: 'text', maxLength: 500 },
      { key: 'sortOrder', label: 'Sort Order', type: 'number' },
      { key: 'published', label: 'Published', type: 'boolean' },
    ],
  },
  partners: {
    collection: 'partners',
    singular: 'Partner / Client',
    plural: 'Clients & Partners',
    titleKey: 'name',
    subtitleKey: 'type',
    idPrefix: 'pt',
    defaultValues: { published: true, type: 'client' },
    fields: [
      { key: 'name', label: 'Organisation Name', type: 'text', required: true, maxLength: 140 },
      { key: 'type', label: 'Type', type: 'select', options: ['client', 'partner'] },
      { key: 'industry', label: 'Industry', type: 'text', maxLength: 80 },
      { key: 'description', label: 'Description', type: 'textarea', maxLength: 500 },
      { key: 'website', label: 'Website URL', type: 'text', maxLength: 300 },
      { key: 'published', label: 'Published', type: 'boolean' },
    ],
  },
  testimonials: {
    collection: 'testimonials',
    singular: 'Testimonial',
    plural: 'Testimonials',
    titleKey: 'authorName',
    subtitleKey: 'companyName',
    idPrefix: 'tst',
    defaultValues: { published: true, featured: true },
    fields: [
      { key: 'authorName', label: 'Author Name', type: 'text', required: true, maxLength: 120 },
      { key: 'authorRole', label: 'Author Role', type: 'text', maxLength: 120 },
      { key: 'companyName', label: 'Company Name', type: 'text', required: true, maxLength: 120 },
      { key: 'outcomeMetric', label: 'Outcome Metric', type: 'text', maxLength: 120 },
      { key: 'quote', label: 'Quote', type: 'textarea', required: true, maxLength: 800 },
      { key: 'featured', label: 'Featured', type: 'boolean' },
      { key: 'published', label: 'Published', type: 'boolean' },
    ],
  },
  jobs: {
    collection: 'jobs',
    singular: 'Job Listing',
    plural: 'Careers',
    titleKey: 'title',
    subtitleKey: 'department',
    idPrefix: 'job',
    defaultValues: { published: true, employmentType: 'Full-time', responsibilities: [], requirements: [] },
    fields: [
      { key: 'title', label: 'Job Title', type: 'text', required: true, maxLength: 140 },
      { key: 'slug', label: 'URL Slug', type: 'slug', required: true, maxLength: 100 },
      { key: 'department', label: 'Department', type: 'text', required: true, maxLength: 80 },
      { key: 'location', label: 'Location', type: 'text', required: true, maxLength: 120 },
      { key: 'employmentType', label: 'Employment Type', type: 'text', maxLength: 60 },
      { key: 'salaryRange', label: 'Salary Range', type: 'text', maxLength: 80 },
      { key: 'summary', label: 'Summary', type: 'textarea', maxLength: 400 },
      { key: 'responsibilities', label: 'Responsibilities', type: 'list' },
      { key: 'requirements', label: 'Requirements', type: 'list' },
      { key: 'published', label: 'Published', type: 'boolean' },
    ],
  },
  seo_pages: {
    collection: 'seo_pages',
    singular: 'SEO Override',
    plural: 'SEO Settings',
    titleKey: 'routePath',
    subtitleKey: 'title',
    idPrefix: 'seo',
    defaultValues: { routePath: '/' },
    fields: [
      { key: 'routePath', label: 'Route Path (e.g. /services)', type: 'text', required: true, maxLength: 200 },
      { key: 'title', label: 'Meta Title', type: 'text', required: true, maxLength: 120 },
      { key: 'description', label: 'Meta Description', type: 'textarea', required: true, maxLength: 260 },
      { key: 'ogImage', label: 'OpenGraph Image URL', type: 'text', maxLength: 500 },
    ],
  },
};

export function AdminPage() {
  const { user, authReady, role, isAdmin, isEditor, isStaff, signOutUser } = useAuth();
  const { settings, isUsingLiveDb, refreshSiteData } = useSite();

  const [tab, setTab] = useState<AdminTab>('overview');
  const [loading, setLoading] = useState(false);
  const [seeding, setSeeding] = useState(false);
  const [seedMessage, setSeedMessage] = useState('');

  const [leads, setLeads] = useState<LeadRecord[]>([]);
  const [applications, setApplications] = useState<JobApplicationRecord[]>([]);
  const [subscribers, setSubscribers] = useState<SubscriberRecord[]>([]);
  const [media, setMedia] = useState<MediaAsset[]>([]);
  const [users, setUsers] = useState<UserRoleRecord[]>([]);
  const [auditLogs, setAuditLogs] = useState<AuditLogRecord[]>([]);
  const [cmsItems, setCmsItems] = useState<Array<Record<string, unknown> & { id: string }>>([]);

  const [leadFilterStage, setLeadFilterStage] = useState<string>('All');
  const [leadFilterType, setLeadFilterType] = useState<string>('All');
  const [leadSearch, setLeadSearch] = useState('');

  const loadOverviewAndPrivate = useCallback(async () => {
    if (!isStaff) return;
    setLoading(true);
    try {
      const [l, a, s, m] = await Promise.all([
        fetchAdminCollection<LeadRecord>('leads', 150),
        fetchAdminCollection<JobApplicationRecord>('job_applications', 100),
        fetchAdminCollection<SubscriberRecord>('subscribers', 150),
        fetchAdminCollection<MediaAsset>('media', 100),
      ]);
      setLeads(l);
      setApplications(a);
      setSubscribers(s);
      setMedia(m);
      if (isAdmin) {
        const [u, logs] = await Promise.all([
          fetchAdminCollection<UserRoleRecord>('users', 100),
          fetchAdminCollection<AuditLogRecord>('audit_logs', 100),
        ]);
        setUsers(u);
        setAuditLogs(logs);
      }
    } catch (err) {
      console.error('Admin load error:', err);
    } finally {
      setLoading(false);
    }
  }, [isStaff, isAdmin]);

  const loadCmsCollection = useCallback(async (collectionName: string) => {
    setLoading(true);
    try {
      const rows = await fetchAdminCollection<Record<string, unknown> & { id: string }>(collectionName, 100);
      setCmsItems(rows);
    } catch (err) {
      console.error('CMS collection load error:', err);
      setCmsItems([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!authReady || !isStaff) return;
    void loadOverviewAndPrivate();
  }, [authReady, isStaff, loadOverviewAndPrivate]);

  useEffect(() => {
    if (!authReady || !isStaff) return;
    if (tab in CMS_CONFIGS) {
      void loadCmsCollection(tab);
    }
  }, [tab, authReady, isStaff, loadCmsCollection]);

  if (!authReady) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-brand-surface text-sm text-slate-600">
        Verifying administration session...
      </div>
    );
  }

  if (!user || !isStaff) {
    return <Navigate to="/login" replace />;
  }

  const handleSeedDemo = async () => {
    if (!isAdmin) return;
    setSeeding(true);
    setSeedMessage('');
    try {
      await seedDemoContentToFirestore();
      await refreshSiteData();
      await loadOverviewAndPrivate();
      if (tab in CMS_CONFIGS) await loadCmsCollection(tab);
      setSeedMessage('Meridian Business Solutions demo content successfully saved to Firestore.');
    } catch (err) {
      setSeedMessage(err instanceof Error ? 'Seeding failed: ' + err.message : 'Seeding failed.');
    } finally {
      setSeeding(false);
    }
  };

  const filteredLeads = leads.filter((l) => {
    if (leadFilterStage !== 'All' && l.stage !== leadFilterStage) return false;
    if (leadFilterType !== 'All' && l.type !== leadFilterType) return false;
    if (leadSearch.trim()) {
      const q = leadSearch.trim().toLowerCase();
      return (
        l.fullName.toLowerCase().includes(q) ||
        l.email.toLowerCase().includes(q) ||
        (l.company || '').toLowerCase().includes(q)
      );
    }
    return true;
  });

  const handleExportLeadsCsv = () => {
    exportRowsToCsv(
      `meridian-leads-${new Date().toISOString().slice(0, 10)}.csv`,
      ['ID', 'Date', 'Type', 'Stage', 'Full Name', 'Email', 'Company', 'Phone', 'Service', 'Budget', 'Est Value', 'Source Page', 'Message', 'Notes'],
      filteredLeads.map((l) => [
        l.id,
        formatFirestoreDate(l.createdAt),
        l.type,
        l.stage,
        l.fullName,
        l.email,
        l.company,
        l.phone,
        l.serviceSlug,
        l.budget,
        l.estimatedValue,
        l.sourcePage,
        l.message,
        l.notes,
      ]),
    );
  };

  const pipelineCounts = LEAD_STAGES.map((stage) => ({
    stage,
    count: leads.filter((l) => l.stage === stage).length,
  }));
  const pipelineValue = leads
    .filter((l) => l.stage !== 'Lost')
    .reduce((sum, l) => sum + (Number(l.estimatedValue) || 0), 0);

  const navSections: Array<{ heading: string; items: Array<{ id: AdminTab; label: string; icon: typeof LayoutDashboard; adminOnly?: boolean }> }> = [
    {
      heading: 'Operations',
      items: [
        { id: 'overview', label: 'Overview', icon: LayoutDashboard },
        { id: 'leads', label: 'CRM Leads & Quotes', icon: Mail },
        { id: 'applications', label: 'Job Applications', icon: Briefcase },
        { id: 'subscribers', label: 'Subscribers', icon: Users },
      ],
    },
    {
      heading: 'Content CMS',
      items: [
        { id: 'services', label: 'Services', icon: Layers },
        { id: 'industries', label: 'Industries', icon: Building2 },
        { id: 'portfolio', label: 'Portfolio', icon: FolderKanban },
        { id: 'case_studies', label: 'Case Studies', icon: FileText },
        { id: 'blog_posts', label: 'Blog & Insights', icon: FileText },
        { id: 'resources', label: 'Resources', icon: Download },
        { id: 'faqs', label: 'FAQs', icon: HelpCircle },
        { id: 'team', label: 'Team', icon: Users },
        { id: 'partners', label: 'Clients & Partners', icon: Building2 },
        { id: 'testimonials', label: 'Testimonials', icon: MessageSquareQuote },
        { id: 'jobs', label: 'Careers', icon: Briefcase },
        { id: 'media', label: 'Media Library', icon: ImageIcon },
      ],
    },
    {
      heading: 'System',
      items: [
        { id: 'seo_pages', label: 'SEO Settings', icon: Search },
        { id: 'settings', label: 'Branding & Settings', icon: Settings },
        { id: 'users', label: 'User Roles', icon: Shield, adminOnly: true },
        { id: 'audit_logs', label: 'Audit Logs', icon: FileText, adminOnly: true },
      ],
    },
  ];

  return (
    <>
      <SeoHead title="Administration Dashboard" description="BusinessCore CMS and CRM administration console." noIndex />
      <div className="flex min-h-screen bg-brand-surface text-[#102A43]">
        {/* Sidebar */}
        <aside className="hidden w-64 shrink-0 flex-col border-r border-slate-200 bg-brand-primary text-white lg:flex">
          <div className="flex h-16 items-center justify-between border-b border-white/10 px-6">
            <Link to="/" className="font-brand-display text-lg font-bold tracking-tight text-white">
              {settings.shortName} CMS
            </Link>
          </div>
          <nav className="flex-1 space-y-6 overflow-y-auto px-4 py-5">
            {navSections.map((sec) => (
              <div key={sec.heading}>
                <p className="px-2 text-[11px] font-medium tracking-wide text-slate-400">{sec.heading}</p>
                <div className="mt-2 space-y-0.5">
                  {sec.items
                    .filter((item) => !item.adminOnly || isAdmin)
                    .map((item) => {
                      const Icon = item.icon;
                      const active = tab === item.id;
                      return (
                        <button
                          key={item.id}
                          type="button"
                          onClick={() => setTab(item.id)}
                          className={`flex w-full items-center gap-2.5 px-2.5 py-2 text-left text-sm transition-colors ${
                            active
                              ? 'bg-white/15 font-semibold text-[#F5A623]'
                              : 'text-slate-300 hover:bg-white/5 hover:text-white'
                          }`}
                        >
                          <Icon className="h-4 w-4 shrink-0" />
                          <span className="truncate">{item.label}</span>
                        </button>
                      );
                    })}
                </div>
              </div>
            ))}
          </nav>
          <div className="border-t border-white/10 p-4 text-xs">
            <div className="truncate font-medium text-white">{user.email}</div>
            <div className="mt-0.5 capitalize text-slate-400">Role: {role}</div>
            <button
              type="button"
              onClick={() => void signOutUser()}
              className="mt-3 flex w-full items-center justify-center gap-2 border border-white/20 py-2 text-xs font-medium text-white hover:bg-white/10"
            >
              <LogOut className="h-3.5 w-3.5" />
              Sign Out
            </button>
          </div>
        </aside>

        {/* Main Viewport */}
        <div className="flex min-w-0 flex-1 flex-col">
          <header className="flex h-16 items-center justify-between gap-4 border-b border-slate-200 bg-white px-6">
            <div className="flex min-w-0 items-center gap-3 text-sm">
              <span className="font-semibold text-brand-primary">Admin</span>
              <span className="text-slate-400">/</span>
              <span className="truncate capitalize text-slate-600">{tab.replace('_', ' ')}</span>
            </div>
            <div className="flex shrink-0 items-center gap-3">
              <select
                value={tab}
                onChange={(e) => setTab(e.target.value as AdminTab)}
                aria-label="Admin section"
                className="border border-slate-300 bg-white px-2.5 py-1.5 text-xs lg:hidden"
              >
                {navSections.flatMap((s) =>
                  s.items.filter((i) => !i.adminOnly || isAdmin).map((i) => (
                    <option key={i.id} value={i.id}>
                      {i.label}
                    </option>
                  )),
                )}
              </select>
              <Link
                to="/"
                className="inline-flex items-center gap-1.5 whitespace-nowrap border border-slate-300 px-3.5 py-1.5 text-xs font-semibold text-[#102A43] hover:bg-slate-50"
              >
                View Live Site
                <ExternalLink className="h-3.5 w-3.5" />
              </Link>
            </div>
          </header>

          <main className="flex-1 overflow-y-auto p-6 lg:p-10">
            {loading && (
              <div className="mb-6 border border-slate-200 bg-white px-4 py-3 text-xs text-slate-500">
                Synchronising records...
              </div>
            )}

            {tab === 'overview' && (
              <div className="space-y-8">
                <div className="flex flex-wrap items-center justify-between gap-4">
                  <div>
                    <h1 className="text-2xl font-bold tracking-tight text-brand-primary">Business Performance Overview</h1>
                    <p className="mt-1 text-sm text-slate-600">
                      Summary of enquiries, applications, subscribers, and CMS status.
                    </p>
                  </div>
                  {isAdmin && (
                    <button
                      type="button"
                      disabled={seeding}
                      onClick={() => void handleSeedDemo()}
                      className="inline-flex items-center gap-2 whitespace-nowrap bg-brand-primary px-4 py-2.5 text-sm font-semibold text-white hover:opacity-90 disabled:opacity-60"
                    >
                      <Database className="h-4 w-4" />
                      {seeding ? 'Seeding Database...' : isUsingLiveDb ? 'Re-sync Demo Content' : 'Seed Demo Content to DB'}
                    </button>
                  )}
                </div>

                {seedMessage && (
                  <div className="border border-slate-200 bg-white px-4 py-3 text-sm text-[#102A43]">{seedMessage}</div>
                )}

                <div className="grid grid-cols-2 gap-px border border-slate-200 bg-slate-200 lg:grid-cols-4">
                  <div className="bg-white p-6">
                    <p className="text-xs text-slate-500">Total Leads & Quotes</p>
                    <p className="mt-2 font-mono text-3xl font-semibold tabular-nums text-brand-primary">{leads.length}</p>
                  </div>
                  <div className="bg-white p-6">
                    <p className="text-xs text-slate-500">Active Pipeline Value</p>
                    <p className="mt-2 font-mono text-3xl font-semibold tabular-nums text-brand-primary">
                      £{pipelineValue.toLocaleString()}
                    </p>
                  </div>
                  <div className="bg-white p-6">
                    <p className="text-xs text-slate-500">Job Applications</p>
                    <p className="mt-2 font-mono text-3xl font-semibold tabular-nums text-brand-primary">
                      {applications.length}
                    </p>
                  </div>
                  <div className="bg-white p-6">
                    <p className="text-xs text-slate-500">Newsletter Subscribers</p>
                    <p className="mt-2 font-mono text-3xl font-semibold tabular-nums text-brand-primary">
                      {subscribers.length}
                    </p>
                  </div>
                </div>

                <div className="border border-slate-200 bg-white p-6">
                  <h2 className="text-base font-bold text-brand-primary">CRM Pipeline Stages</h2>
                  <div className="mt-5 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
                    {pipelineCounts.map((item) => (
                      <div key={item.stage} className="border border-slate-200 bg-brand-surface p-4">
                        <p className="text-xs text-slate-600">{item.stage}</p>
                        <p className="mt-2 font-mono text-2xl font-semibold tabular-nums text-brand-primary">
                          {item.count}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="border border-slate-200 bg-white p-6">
                  <div className="flex items-center justify-between">
                    <h2 className="text-base font-bold text-brand-primary">Recent Enquiries</h2>
                    <button type="button" onClick={() => setTab('leads')} className="text-xs font-semibold text-[#2563EB] hover:underline">
                      Open CRM Pipeline →
                    </button>
                  </div>
                  <div className="mt-4 overflow-x-auto">
                    <table className="w-full border-collapse text-left text-sm">
                      <thead className="border-b border-slate-200 text-xs text-slate-500">
                        <tr>
                          <th className="py-2 pr-4">Date</th>
                          <th className="py-2 pr-4">Name</th>
                          <th className="py-2 pr-4">Type</th>
                          <th className="py-2 pr-4">Stage</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                        {leads.slice(0, 5).map((l) => (
                          <tr key={l.id}>
                            <td className="py-2.5 pr-4 font-mono text-xs tabular-nums text-slate-500">{formatFirestoreDate(l.createdAt)}</td>
                            <td className="py-2.5 pr-4 font-medium">{l.fullName}</td>
                            <td className="py-2.5 pr-4 capitalize text-slate-600">{l.type}</td>
                            <td className="py-2.5 pr-4 text-xs font-medium text-[#2563EB]">{l.stage}</td>
                          </tr>
                        ))}
                        {leads.length === 0 && (
                          <tr>
                            <td colSpan={4} className="py-6 text-center text-sm text-slate-500">
                              No enquiries submitted yet. Submit a form on Contact or Request a Quote to test live intake.
                            </td>
                          </tr>
                        )}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            )}

            {tab === 'leads' && (
              <div className="space-y-6">
                <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                  <div>
                    <h2 className="text-2xl font-bold tracking-tight text-brand-primary">CRM Leads & Quotations</h2>
                    <p className="mt-1 text-sm text-slate-600">Manage pipeline stages, notes, deal estimates, and export records to CSV.</p>
                  </div>
                  <button
                    type="button"
                    onClick={handleExportLeadsCsv}
                    className="inline-flex shrink-0 items-center gap-2 whitespace-nowrap bg-brand-primary px-4 py-2 text-sm font-semibold text-white hover:opacity-90"
                  >
                    <Download className="h-4 w-4" />
                    Export CSV
                  </button>
                </div>

                <div className="flex flex-wrap gap-3">
                  <input
                    type="text"
                    value={leadSearch}
                    onChange={(e) => setLeadSearch(e.target.value)}
                    placeholder="Search name, email, company..."
                    className="w-64 border border-slate-300 bg-white px-3 py-2 text-sm focus:border-[#2563EB] focus:outline-none"
                  />
                  <select
                    value={leadFilterStage}
                    onChange={(e) => setLeadFilterStage(e.target.value)}
                    className="border border-slate-300 bg-white px-3 py-2 text-sm"
                  >
                    <option value="All">All Stages</option>
                    {LEAD_STAGES.map((s) => (
                      <option key={s} value={s}>{s}</option>
                    ))}
                  </select>
                  <select
                    value={leadFilterType}
                    onChange={(e) => setLeadFilterType(e.target.value)}
                    className="border border-slate-300 bg-white px-3 py-2 text-sm"
                  >
                    <option value="All">All Types</option>
                    <option value="contact">Contact</option>
                    <option value="quote">Quotation</option>
                    <option value="consultation">Consultation</option>
                    <option value="service">Service Enquiry</option>
                  </select>
                </div>

                <div className="overflow-x-auto border border-slate-200 bg-white">
                  <table className="w-full min-w-[820px] border-collapse text-left text-sm">
                    <thead className="border-b border-slate-200 bg-brand-surface text-xs font-semibold text-slate-600">
                      <tr>
                        <th className="px-4 py-3">Date</th>
                        <th className="px-4 py-3">Contact</th>
                        <th className="px-4 py-3">Type / Scope</th>
                        <th className="px-4 py-3">Stage</th>
                        <th className="px-4 py-3 text-right">Est. Value (£)</th>
                        <th className="px-4 py-3">Message & Notes</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {filteredLeads.length === 0 ? (
                        <tr>
                          <td colSpan={6} className="px-4 py-10 text-center text-slate-500">
                            No leads match the current filters.
                          </td>
                        </tr>
                      ) : (
                        filteredLeads.map((lead) => (
                          <tr key={lead.id} className="align-top">
                            <td className="px-4 py-3.5 font-mono text-xs tabular-nums text-slate-500">
                              {formatFirestoreDate(lead.createdAt)}
                            </td>
                            <td className="px-4 py-3.5">
                              <div className="font-semibold text-[#102A43]">{lead.fullName}</div>
                              <div className="text-xs text-slate-600">{lead.email}</div>
                              {lead.company && <div className="text-xs text-slate-500">{lead.company}</div>}
                            </td>
                            <td className="px-4 py-3.5 text-xs">
                              <div className="font-medium capitalize text-[#102A43]">{lead.type}</div>
                              {lead.serviceSlug && <div className="text-slate-500">{lead.serviceSlug}</div>}
                              {lead.budget && <div className="tabular-nums text-slate-500">{lead.budget}</div>}
                            </td>
                            <td className="px-4 py-3.5">
                              <select
                                disabled={!isEditor}
                                value={lead.stage}
                                onChange={async (e) => {
                                  await updateLeadCrm(lead.id, {
                                    stage: e.target.value as LeadStage,
                                    estimatedValue: lead.estimatedValue,
                                    notes: lead.notes,
                                  });
                                  await loadOverviewAndPrivate();
                                }}
                                className="border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-medium disabled:bg-slate-50"
                              >
                                {LEAD_STAGES.map((s) => (
                                  <option key={s} value={s}>{s}</option>
                                ))}
                              </select>
                            </td>
                            <td className="px-4 py-3.5 text-right">
                              <input
                                type="number"
                                disabled={!isEditor}
                                defaultValue={lead.estimatedValue ?? ''}
                                onBlur={async (e) => {
                                  const num = Number(e.target.value);
                                  if (!Number.isFinite(num) || num === lead.estimatedValue) return;
                                  await updateLeadCrm(lead.id, {
                                    stage: lead.stage,
                                    estimatedValue: num,
                                    notes: lead.notes,
                                  });
                                  await loadOverviewAndPrivate();
                                }}
                                className="w-24 border border-slate-300 px-2 py-1 text-right font-mono text-xs tabular-nums disabled:bg-slate-50"
                              />
                            </td>
                            <td className="max-w-xs px-4 py-3.5 text-xs text-slate-600">
                              <p className="line-clamp-3">{lead.message}</p>
                              {isEditor && (
                                <input
                                  type="text"
                                  defaultValue={lead.notes || ''}
                                  placeholder="Add internal note..."
                                  onBlur={async (e) => {
                                    if (e.target.value === (lead.notes || '')) return;
                                    await updateLeadCrm(lead.id, {
                                      stage: lead.stage,
                                      estimatedValue: lead.estimatedValue,
                                      notes: e.target.value,
                                    });
                                    await loadOverviewAndPrivate();
                                  }}
                                  className="mt-2 w-full border border-slate-200 px-2 py-1 text-xs focus:border-[#2563EB] focus:outline-none"
                                />
                              )}
                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {tab === 'applications' && (
              <div className="space-y-6">
                <div className="flex flex-wrap items-center justify-between gap-4">
                  <h2 className="text-2xl font-bold tracking-tight text-brand-primary">Job Applications</h2>
                  <button
                    type="button"
                    onClick={() =>
                      exportRowsToCsv(
                        `applications-${new Date().toISOString().slice(0, 10)}.csv`,
                        ['Date', 'Role', 'Name', 'Email', 'Phone', 'LinkedIn', 'Status', 'Cover Letter'],
                        applications.map((a) => [
                          formatFirestoreDate(a.createdAt),
                          a.jobTitle,
                          a.fullName,
                          a.email,
                          a.phone,
                          a.linkedinUrl,
                          a.status,
                          a.coverLetter,
                        ]),
                      )
                    }
                    className="inline-flex items-center gap-2 bg-brand-primary px-4 py-2 text-sm font-semibold text-white"
                  >
                    <Download className="h-4 w-4" />
                    Export CSV
                  </button>
                </div>
                <div className="overflow-x-auto border border-slate-200 bg-white">
                  <table className="w-full border-collapse text-left text-sm">
                    <thead className="border-b border-slate-200 bg-brand-surface text-xs font-semibold text-slate-600">
                      <tr>
                        <th className="px-4 py-3">Date</th>
                        <th className="px-4 py-3">Candidate</th>
                        <th className="px-4 py-3">Position</th>
                        <th className="px-4 py-3">Status</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {applications.length === 0 ? (
                        <tr><td colSpan={4} className="px-4 py-8 text-center text-slate-500">No applications received yet.</td></tr>
                      ) : (
                        applications.map((app) => (
                          <tr key={app.id}>
                            <td className="px-4 py-3 font-mono text-xs tabular-nums text-slate-500">{formatFirestoreDate(app.createdAt)}</td>
                            <td className="px-4 py-3">
                              <div className="font-medium text-[#102A43]">{app.fullName}</div>
                              <div className="text-xs text-slate-500">{app.email}</div>
                            </td>
                            <td className="px-4 py-3">{app.jobTitle}</td>
                            <td className="px-4 py-3">
                              <select
                                disabled={!isEditor}
                                value={app.status}
                                onChange={async (e) => {
                                  await updateApplicationStatus(app.id, e.target.value as ApplicationStatus);
                                  await loadOverviewAndPrivate();
                                }}
                                className="border border-slate-300 bg-white px-2.5 py-1 text-xs"
                              >
                                {['New', 'Reviewing', 'Interview', 'Offer', 'Archived'].map((s) => (
                                  <option key={s} value={s}>{s}</option>
                                ))}
                              </select>
                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {tab === 'subscribers' && (
              <div className="space-y-6">
                <div className="flex flex-wrap items-center justify-between gap-4">
                  <h2 className="text-2xl font-bold tracking-tight text-brand-primary">Newsletter Subscribers</h2>
                  <button
                    type="button"
                    onClick={() =>
                      exportRowsToCsv(
                        `subscribers-${new Date().toISOString().slice(0, 10)}.csv`,
                        ['Date', 'Email', 'Source Page', 'Status'],
                        subscribers.map((s) => [formatFirestoreDate(s.createdAt), s.email, s.sourcePage, s.status]),
                      )
                    }
                    className="inline-flex items-center gap-2 bg-brand-primary px-4 py-2 text-sm font-semibold text-white"
                  >
                    <Download className="h-4 w-4" />
                    Export CSV
                  </button>
                </div>
                <div className="overflow-x-auto border border-slate-200 bg-white">
                  <table className="w-full border-collapse text-left text-sm">
                    <thead className="border-b border-slate-200 bg-brand-surface text-xs font-semibold text-slate-600">
                      <tr>
                        <th className="px-4 py-3">Date</th>
                        <th className="px-4 py-3">Email</th>
                        <th className="px-4 py-3">Source</th>
                        <th className="px-4 py-3">Status</th>
                        <th className="px-4 py-3 text-right">Action</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {subscribers.length === 0 ? (
                        <tr><td colSpan={5} className="px-4 py-8 text-center text-slate-500">No subscribers recorded yet.</td></tr>
                      ) : (
                        subscribers.map((sub) => (
                          <tr key={sub.id}>
                            <td className="px-4 py-3 font-mono text-xs tabular-nums text-slate-500">{formatFirestoreDate(sub.createdAt)}</td>
                            <td className="px-4 py-3 font-medium">{sub.email}</td>
                            <td className="px-4 py-3 text-xs text-slate-500">{sub.sourcePage || '—'}</td>
                            <td className="px-4 py-3 capitalize">{sub.status}</td>
                            <td className="px-4 py-3 text-right">
                              {isEditor && (
                                <button
                                  type="button"
                                  onClick={async () => {
                                    await updateSubscriberStatus(sub.id, sub.status === 'active' ? 'unsubscribed' : 'active');
                                    await loadOverviewAndPrivate();
                                  }}
                                  className="border border-slate-300 px-3 py-1 text-xs"
                                >
                                  {sub.status === 'active' ? 'Unsubscribe' : 'Reactivate'}
                                </button>
                              )}
                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {tab in CMS_CONFIGS && (
              <CmsCollectionManager
                config={CMS_CONFIGS[tab]}
                items={cmsItems}
                canEdit={isEditor}
                canDelete={isAdmin}
                onReload={async () => {
                  await loadCmsCollection(tab);
                  await refreshSiteData();
                }}
              />
            )}

            {tab === 'media' && (
              <MediaLibraryPanel
                assets={media}
                canEdit={isEditor}
                canDelete={isAdmin}
                onReload={loadOverviewAndPrivate}
              />
            )}

            {tab === 'settings' && (
              <BrandingSettingsPanel
                settings={settings}
                canEdit={isAdmin}
                onSaved={refreshSiteData}
              />
            )}

            {tab === 'users' && isAdmin && (
              <UserManagementPanel users={users} onReload={loadOverviewAndPrivate} />
            )}

            {tab === 'audit_logs' && isAdmin && <AuditLogsPanel logs={auditLogs} />}
          </main>
        </div>
      </div>
    </>
  );
}

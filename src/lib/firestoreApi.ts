import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  writeBatch,
} from 'firebase/firestore';
import {
  DEFAULT_SITE_SETTINGS,
  DEMO_BLOG_POSTS,
  DEMO_CASE_STUDIES,
  DEMO_FAQS,
  DEMO_INDUSTRIES,
  DEMO_JOBS,
  DEMO_MEDIA,
  DEMO_PARTNERS,
  DEMO_PORTFOLIO,
  DEMO_RESOURCES,
  DEMO_SEO_PAGES,
  DEMO_SERVICES,
  DEMO_TEAM,
  DEMO_TESTIMONIALS,
} from '../data/demoData';
import type {
  ApplicationStatus,
  AuditLogRecord,
  JobApplicationRecord,
  LeadRecord,
  LeadStage,
  LeadType,
  SiteSettings,
  SubscriberRecord,
  UserRoleRecord,
  UserRoleType,
} from '../types/cms';
import { auth, db, handleFirestoreError, OperationType } from './firebase';
import { clampText, generateDocId } from './validation';

export async function fetchSiteSettings(): Promise<SiteSettings | null> {
  const path = 'settings/site';
  try {
    const snap = await getDoc(doc(db, 'settings', 'site'));
    if (!snap.exists()) return null;
    return snap.data() as SiteSettings;
  } catch (error) {
    console.warn('Using default site settings:', error instanceof Error ? error.message : error);
    return null;
  }
}

export async function fetchPublicCollection<T>(collectionName: string, maxItems = 50): Promise<T[] | null> {
  try {
    const q = query(
      collection(db, collectionName),
      where('published', '==', true),
      limit(maxItems),
    );
    const snap = await getDocs(q);
    if (snap.empty) return [];
    return snap.docs.map((d) => ({ id: d.id, ...(d.data() as object) }) as T);
  } catch (error) {
    console.warn(`Fallback to demo data for ${collectionName}:`, error instanceof Error ? error.message : error);
    return null;
  }
}

export async function fetchSeoPages(): Promise<Array<{ id: string; routePath: string; title: string; description: string; ogImage?: string }> | null> {
  try {
    const q = query(collection(db, 'seo_pages'), limit(50));
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<{ id: string; routePath: string; title: string; description: string; ogImage?: string }, 'id'>) }));
  } catch {
    return null;
  }
}

export async function fetchAdminCollection<T>(collectionName: string, maxItems = 100): Promise<T[]> {
  try {
    const q = query(collection(db, collectionName), limit(maxItems));
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({ id: d.id, ...(d.data() as object) }) as T);
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, collectionName);
  }
}

export async function saveSiteSettings(settings: SiteSettings): Promise<void> {
  const path = 'settings/site';
  try {
    const payload: Record<string, unknown> = {
      companyName: clampText(settings.companyName, 120),
      shortName: clampText(settings.shortName, 40),
      tagline: clampText(settings.tagline || '', 200),
      industry: clampText(settings.industry || '', 80),
      logoUrl: clampText(settings.logoUrl || '', 500),
      faviconUrl: clampText(settings.faviconUrl || '', 500),
      primaryColor: settings.primaryColor,
      secondaryColor: settings.secondaryColor,
      accentColor: settings.accentColor,
      headingFont: clampText(settings.headingFont || 'Plus Jakarta Sans', 80),
      bodyFont: clampText(settings.bodyFont || 'DM Sans', 80),
      email: clampText(settings.email, 160),
      phone: clampText(settings.phone || '', 40),
      whatsapp: clampText(settings.whatsapp || '', 40),
      calendlyUrl: clampText(settings.calendlyUrl || '', 300),
      address: clampText(settings.address || '', 260),
      locationsSummary: clampText(settings.locationsSummary || '', 300),
      registrationNumber: clampText(settings.registrationNumber || '', 100),
      socialLinkedin: clampText(settings.socialLinkedin || '', 300),
      socialTwitter: clampText(settings.socialTwitter || '', 300),
      socialFacebook: clampText(settings.socialFacebook || '', 300),
      footerNote: clampText(settings.footerNote || '', 400),
      demoNotice: clampText(settings.demoNotice || '', 300),
      defaultSeoTitle: clampText(settings.defaultSeoTitle || '', 120),
      defaultSeoDescription: clampText(settings.defaultSeoDescription || '', 260),
      updatedAt: serverTimestamp(),
    };
    await setDoc(doc(db, 'settings', 'site'), payload);
    await writeAuditLog('update', 'settings', 'site', `Updated branding and settings for ${settings.companyName}`);
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function saveCmsDocument(
  collectionName: string,
  docId: string,
  data: Record<string, unknown>,
  isNew: boolean,
): Promise<void> {
  const path = `${collectionName}/${docId}`;
  try {
    const cleanData: Record<string, unknown> = { ...data, updatedAt: serverTimestamp() };
    delete cleanData.id;
    if (isNew) {
      await setDoc(doc(db, collectionName, docId), cleanData);
    } else {
      await updateDoc(doc(db, collectionName, docId), cleanData);
    }
    const label = String(data.title || data.name || data.question || data.routePath || docId);
    await writeAuditLog(isNew ? 'create' : 'update', collectionName, docId, `${isNew ? 'Created' : 'Updated'} ${label}`);
  } catch (error) {
    handleFirestoreError(error, isNew ? OperationType.CREATE : OperationType.UPDATE, path);
  }
}

export async function deleteCmsDocument(collectionName: string, docId: string, label: string): Promise<void> {
  const path = `${collectionName}/${docId}`;
  try {
    await deleteDoc(doc(db, collectionName, docId));
    await writeAuditLog('delete', collectionName, docId, `Deleted ${label}`);
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function saveMediaAsset(data: {
  title: string;
  url: string;
  category: string;
  altText: string;
  aspectRatio: string;
  sizeLabel: string;
}): Promise<string> {
  const id = generateDocId('med');
  const uid = auth.currentUser?.uid || 'unknown';
  try {
    await setDoc(doc(db, 'media', id), {
      title: clampText(data.title, 140),
      url: clampText(data.url, 600),
      category: clampText(data.category, 60),
      altText: clampText(data.altText, 240),
      aspectRatio: clampText(data.aspectRatio, 20),
      sizeLabel: clampText(data.sizeLabel, 40),
      uploadedBy: uid,
      createdAt: serverTimestamp(),
    });
    await writeAuditLog('create', 'media', id, `Added media asset ${data.title}`);
    return id;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, `media/${id}`);
  }
}

export async function submitPublicLead(input: {
  type: LeadType;
  fullName: string;
  email: string;
  phone?: string;
  company?: string;
  serviceSlug?: string;
  budget?: string;
  preferredDate?: string;
  message: string;
  sourcePage: string;
}): Promise<string> {
  const id = generateDocId('lead');
  const payload: Record<string, unknown> = {
    type: input.type,
    fullName: clampText(input.fullName, 120),
    email: clampText(input.email, 160),
    message: clampText(input.message, 3000),
    stage: 'New Lead',
    sourcePage: clampText(input.sourcePage, 200),
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };
  if (input.phone?.trim()) payload.phone = clampText(input.phone, 40);
  if (input.company?.trim()) payload.company = clampText(input.company, 140);
  if (input.serviceSlug?.trim()) payload.serviceSlug = clampText(input.serviceSlug, 100);
  if (input.budget?.trim()) payload.budget = clampText(input.budget, 80);
  if (input.preferredDate?.trim()) payload.preferredDate = clampText(input.preferredDate, 60);

  try {
    await setDoc(doc(db, 'leads', id), payload);
    return id;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, `leads/${id}`);
  }
}

export async function updateLeadCrm(
  leadId: string,
  updates: { stage: LeadStage; estimatedValue?: number; notes?: string },
): Promise<void> {
  const path = `leads/${leadId}`;
  try {
    const payload: Record<string, unknown> = {
      stage: updates.stage,
      updatedAt: serverTimestamp(),
    };
    if (typeof updates.estimatedValue === 'number' && !Number.isNaN(updates.estimatedValue)) {
      payload.estimatedValue = updates.estimatedValue;
    }
    if (typeof updates.notes === 'string') {
      payload.notes = clampText(updates.notes, 2000);
    }
    await updateDoc(doc(db, 'leads', leadId), payload);
    await writeAuditLog('update', 'leads', leadId, `Moved lead to stage ${updates.stage}`);
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function submitJobApplication(input: {
  jobId: string;
  jobTitle: string;
  fullName: string;
  email: string;
  phone?: string;
  linkedinUrl?: string;
  coverLetter: string;
}): Promise<string> {
  const id = generateDocId('app');
  const payload: Record<string, unknown> = {
    jobId: clampText(input.jobId, 128),
    jobTitle: clampText(input.jobTitle, 140),
    fullName: clampText(input.fullName, 120),
    email: clampText(input.email, 160),
    coverLetter: clampText(input.coverLetter, 3000),
    status: 'New',
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };
  if (input.phone?.trim()) payload.phone = clampText(input.phone, 40);
  if (input.linkedinUrl?.trim()) payload.linkedinUrl = clampText(input.linkedinUrl, 300);

  try {
    await setDoc(doc(db, 'job_applications', id), payload);
    return id;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, `job_applications/${id}`);
  }
}

export async function updateApplicationStatus(appId: string, status: ApplicationStatus): Promise<void> {
  try {
    await updateDoc(doc(db, 'job_applications', appId), {
      status,
      updatedAt: serverTimestamp(),
    });
    await writeAuditLog('update', 'job_applications', appId, `Updated application status to ${status}`);
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `job_applications/${appId}`);
  }
}

export async function submitNewsletterSubscriber(input: {
  email: string;
  name?: string;
  sourcePage: string;
}): Promise<string> {
  const id = generateDocId('sub');
  const payload: Record<string, unknown> = {
    email: clampText(input.email, 160),
    status: 'active',
    sourcePage: clampText(input.sourcePage, 200),
    createdAt: serverTimestamp(),
  };
  if (input.name?.trim()) payload.name = clampText(input.name, 120);

  try {
    await setDoc(doc(db, 'subscribers', id), payload);
    return id;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, `subscribers/${id}`);
  }
}

export async function updateSubscriberStatus(subId: string, status: 'active' | 'unsubscribed'): Promise<void> {
  try {
    await updateDoc(doc(db, 'subscribers', subId), { status });
    await writeAuditLog('update', 'subscribers', subId, `Updated subscriber status to ${status}`);
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `subscribers/${subId}`);
  }
}

export async function saveUserRoleRecord(input: {
  uid: string;
  email: string;
  displayName?: string;
  role: UserRoleType;
  active: boolean;
  isNew: boolean;
}): Promise<void> {
  const path = `users/${input.uid}`;
  try {
    if (input.isNew) {
      await setDoc(doc(db, 'users', input.uid), {
        uid: clampText(input.uid, 128),
        email: clampText(input.email, 160),
        displayName: clampText(input.displayName || '', 120),
        role: input.role,
        active: input.active,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    } else {
      await updateDoc(doc(db, 'users', input.uid), {
        displayName: clampText(input.displayName || '', 120),
        role: input.role,
        active: input.active,
        updatedAt: serverTimestamp(),
      });
    }
    await writeAuditLog(input.isNew ? 'create' : 'update', 'users', input.uid, `Set role ${input.role} for ${input.email}`);
  } catch (error) {
    handleFirestoreError(error, input.isNew ? OperationType.CREATE : OperationType.UPDATE, path);
  }
}

export async function writeAuditLog(
  action: string,
  entityType: string,
  entityId: string,
  summary: string,
): Promise<void> {
  const user = auth.currentUser;
  if (!user) return;
  const id = generateDocId('log');
  try {
    await setDoc(doc(db, 'audit_logs', id), {
      actorUid: user.uid,
      actorEmail: clampText(user.email || 'unknown', 160),
      action: clampText(action, 80),
      entityType: clampText(entityType, 80),
      entityId: clampText(entityId, 128),
      summary: clampText(summary, 400),
      createdAt: serverTimestamp(),
    });
  } catch (err) {
    console.warn('Audit log write skipped:', err instanceof Error ? err.message : err);
  }
}

export async function seedDemoContentToFirestore(): Promise<void> {
  const uid = auth.currentUser?.uid;
  if (!uid) throw new Error('Must be signed in as Administrator to seed demo data.');

  const batch1 = writeBatch(db);
  batch1.set(doc(db, 'settings', 'site'), {
    ...DEFAULT_SITE_SETTINGS,
    updatedAt: serverTimestamp(),
  });
  for (const s of DEMO_SERVICES) {
    const { id, ...rest } = s;
    batch1.set(doc(db, 'services', id), { ...rest, updatedAt: serverTimestamp() });
  }
  for (const ind of DEMO_INDUSTRIES) {
    const { id, ...rest } = ind;
    batch1.set(doc(db, 'industries', id), { ...rest, updatedAt: serverTimestamp() });
  }
  for (const p of DEMO_PORTFOLIO) {
    const { id, ...rest } = p;
    batch1.set(doc(db, 'portfolio', id), { ...rest, updatedAt: serverTimestamp() });
  }
  for (const cs of DEMO_CASE_STUDIES) {
    const { id, ...rest } = cs;
    batch1.set(doc(db, 'case_studies', id), { ...rest, updatedAt: serverTimestamp() });
  }
  await batch1.commit();

  const batch2 = writeBatch(db);
  for (const post of DEMO_BLOG_POSTS) {
    const { id, ...rest } = post;
    batch2.set(doc(db, 'blog_posts', id), { ...rest, updatedAt: serverTimestamp() });
  }
  for (const r of DEMO_RESOURCES) {
    const { id, ...rest } = r;
    batch2.set(doc(db, 'resources', id), { ...rest, updatedAt: serverTimestamp() });
  }
  for (const faq of DEMO_FAQS) {
    const { id, ...rest } = faq;
    batch2.set(doc(db, 'faqs', id), { ...rest, updatedAt: serverTimestamp() });
  }
  for (const tm of DEMO_TEAM) {
    const { id, ...rest } = tm;
    batch2.set(doc(db, 'team', id), { ...rest, updatedAt: serverTimestamp() });
  }
  for (const pt of DEMO_PARTNERS) {
    const { id, ...rest } = pt;
    batch2.set(doc(db, 'partners', id), { ...rest, updatedAt: serverTimestamp() });
  }
  for (const t of DEMO_TESTIMONIALS) {
    const { id, ...rest } = t;
    batch2.set(doc(db, 'testimonials', id), { ...rest, updatedAt: serverTimestamp() });
  }
  for (const job of DEMO_JOBS) {
    const { id, ...rest } = job;
    batch2.set(doc(db, 'jobs', id), { ...rest, updatedAt: serverTimestamp() });
  }
  for (const seo of DEMO_SEO_PAGES) {
    const { id, ...rest } = seo;
    batch2.set(doc(db, 'seo_pages', id), { ...rest, updatedAt: serverTimestamp() });
  }
  for (const med of DEMO_MEDIA) {
    const { id, ...rest } = med;
    batch2.set(doc(db, 'media', id), { ...rest, uploadedBy: uid, createdAt: serverTimestamp() });
  }
  await batch2.commit();

  await writeAuditLog('seed', 'database', 'demo', 'Initialised Meridian Business Solutions demonstration content in Firestore');
}

export type { AuditLogRecord, JobApplicationRecord, LeadRecord, SubscriberRecord, UserRoleRecord };

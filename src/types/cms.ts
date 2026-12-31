export type UserRoleType = 'admin' | 'editor' | 'viewer';

export type LeadType = 'contact' | 'quote' | 'consultation' | 'service';

export type LeadStage =
  | 'New Lead'
  | 'Contacted'
  | 'Qualified'
  | 'Quotation Sent'
  | 'Won'
  | 'Lost';

export const LEAD_STAGES: LeadStage[] = [
  'New Lead',
  'Contacted',
  'Qualified',
  'Quotation Sent',
  'Won',
  'Lost',
];

export type ApplicationStatus = 'New' | 'Reviewing' | 'Interview' | 'Offer' | 'Archived';

export interface SiteSettings {
  companyName: string;
  shortName: string;
  tagline?: string;
  industry?: string;
  logoUrl?: string;
  faviconUrl?: string;
  primaryColor: string;
  secondaryColor: string;
  accentColor: string;
  headingFont?: string;
  bodyFont?: string;
  email: string;
  phone?: string;
  whatsapp?: string;
  calendlyUrl?: string;
  address?: string;
  locationsSummary?: string;
  registrationNumber?: string;
  socialLinkedin?: string;
  socialTwitter?: string;
  socialFacebook?: string;
  footerNote?: string;
  demoNotice?: string;
  defaultSeoTitle?: string;
  defaultSeoDescription?: string;
  updatedAt?: unknown;
}

export interface ServiceItem {
  id: string;
  slug: string;
  title: string;
  summary: string;
  description: string;
  category?: string;
  pricingRange?: string;
  benefits?: string[];
  processSteps?: string[];
  imageUrl?: string;
  featured?: boolean;
  sortOrder?: number;
  published: boolean;
  updatedAt?: unknown;
}

export interface IndustryItem {
  id: string;
  slug: string;
  title: string;
  summary: string;
  description: string;
  challenges?: string[];
  solutions?: string[];
  imageUrl?: string;
  sortOrder?: number;
  published: boolean;
  updatedAt?: unknown;
}

export interface PortfolioProject {
  id: string;
  slug: string;
  title: string;
  clientName?: string;
  industrySlug?: string;
  summary: string;
  challenge?: string;
  solution?: string;
  results?: string;
  outcomeMetric?: string;
  imageUrl?: string;
  year?: string;
  featured?: boolean;
  published: boolean;
  updatedAt?: unknown;
}

export interface CaseStudy {
  id: string;
  slug: string;
  title: string;
  clientName?: string;
  industrySlug?: string;
  summary: string;
  challenge?: string;
  solution?: string;
  verifiedResults?: string;
  outcomeMetric?: string;
  quote?: string;
  quoteAuthor?: string;
  imageUrl?: string;
  featured?: boolean;
  published: boolean;
  updatedAt?: unknown;
}

export interface BlogPost {
  id: string;
  slug: string;
  title: string;
  excerpt: string;
  content: string;
  category?: string;
  authorName?: string;
  authorRole?: string;
  readTime?: string;
  imageUrl?: string;
  publishedAt?: string;
  published: boolean;
  updatedAt?: unknown;
}

export interface ResourceItem {
  id: string;
  title: string;
  description?: string;
  category: string;
  fileFormat?: string;
  fileSize?: string;
  downloadUrl?: string;
  published: boolean;
  updatedAt?: unknown;
}

export interface FaqItem {
  id: string;
  question: string;
  answer: string;
  category?: string;
  sortOrder?: number;
  published: boolean;
  updatedAt?: unknown;
}

export interface TeamMember {
  id: string;
  name: string;
  role: string;
  department?: string;
  bio?: string;
  imageUrl?: string;
  sortOrder?: number;
  published: boolean;
  updatedAt?: unknown;
}

export interface PartnerItem {
  id: string;
  name: string;
  type: 'client' | 'partner';
  industry?: string;
  description?: string;
  website?: string;
  published: boolean;
  updatedAt?: unknown;
}

export interface TestimonialItem {
  id: string;
  authorName: string;
  authorRole?: string;
  companyName: string;
  quote: string;
  outcomeMetric?: string;
  featured?: boolean;
  published: boolean;
  updatedAt?: unknown;
}

export interface JobListing {
  id: string;
  slug: string;
  title: string;
  department: string;
  location: string;
  employmentType?: string;
  salaryRange?: string;
  summary?: string;
  responsibilities?: string[];
  requirements?: string[];
  published: boolean;
  updatedAt?: unknown;
}

export interface MediaAsset {
  id: string;
  title: string;
  url: string;
  category?: string;
  altText?: string;
  aspectRatio?: string;
  sizeLabel?: string;
  uploadedBy: string;
  createdAt?: unknown;
}

export interface SeoPageRecord {
  id: string;
  routePath: string;
  title: string;
  description: string;
  ogImage?: string;
  updatedAt?: unknown;
}

export interface LeadRecord {
  id: string;
  type: LeadType;
  fullName: string;
  email: string;
  phone?: string;
  company?: string;
  serviceSlug?: string;
  budget?: string;
  preferredDate?: string;
  message: string;
  stage: LeadStage;
  estimatedValue?: number;
  notes?: string;
  sourcePage?: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface JobApplicationRecord {
  id: string;
  jobId: string;
  jobTitle: string;
  fullName: string;
  email: string;
  phone?: string;
  linkedinUrl?: string;
  coverLetter: string;
  status: ApplicationStatus;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface SubscriberRecord {
  id: string;
  email: string;
  name?: string;
  sourcePage?: string;
  status: 'active' | 'unsubscribed';
  createdAt?: unknown;
}

export interface UserRoleRecord {
  id: string;
  uid: string;
  email: string;
  displayName?: string;
  role: UserRoleType;
  active: boolean;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface AuditLogRecord {
  id: string;
  actorUid: string;
  actorEmail: string;
  action: string;
  entityType: string;
  entityId?: string;
  summary: string;
  createdAt?: unknown;
}

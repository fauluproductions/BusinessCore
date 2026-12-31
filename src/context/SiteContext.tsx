import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from 'react';
import {
  DEFAULT_SITE_SETTINGS,
  DEMO_BLOG_POSTS,
  DEMO_CASE_STUDIES,
  DEMO_FAQS,
  DEMO_INDUSTRIES,
  DEMO_JOBS,
  DEMO_PARTNERS,
  DEMO_PORTFOLIO,
  DEMO_RESOURCES,
  DEMO_SEO_PAGES,
  DEMO_SERVICES,
  DEMO_TEAM,
  DEMO_TESTIMONIALS,
} from '../data/demoData';
import { testFirestoreConnection } from '../lib/firebase';
import { fetchPublicCollection, fetchSeoPages, fetchSiteSettings } from '../lib/firestoreApi';
import type {
  BlogPost,
  CaseStudy,
  FaqItem,
  IndustryItem,
  JobListing,
  PartnerItem,
  PortfolioProject,
  ResourceItem,
  SeoPageRecord,
  ServiceItem,
  SiteSettings,
  TeamMember,
  TestimonialItem,
} from '../types/cms';

interface SiteContextValue {
  settings: SiteSettings;
  services: ServiceItem[];
  industries: IndustryItem[];
  portfolio: PortfolioProject[];
  caseStudies: CaseStudy[];
  blogPosts: BlogPost[];
  resources: ResourceItem[];
  faqs: FaqItem[];
  team: TeamMember[];
  partners: PartnerItem[];
  testimonials: TestimonialItem[];
  jobs: JobListing[];
  seoPages: SeoPageRecord[];
  isUsingLiveDb: boolean;
  isLoading: boolean;
  refreshSiteData: () => Promise<void>;
}

const SiteContext = createContext<SiteContextValue | null>(null);

function applyBrandVariables(settings: SiteSettings) {
  const root = document.documentElement;
  if (settings.primaryColor) root.style.setProperty('--brand-primary', settings.primaryColor);
  if (settings.secondaryColor) root.style.setProperty('--brand-secondary', settings.secondaryColor);
  if (settings.accentColor) root.style.setProperty('--brand-accent', settings.accentColor);
  if (settings.headingFont) {
    root.style.setProperty('--font-display', `"${settings.headingFont}", ui-sans-serif, system-ui, sans-serif`);
  }
  if (settings.bodyFont) {
    root.style.setProperty('--font-body', `"${settings.bodyFont}", ui-sans-serif, system-ui, sans-serif`);
  }
  if (settings.faviconUrl) {
    let link = document.querySelector<HTMLLinkElement>('link[rel="icon"]');
    if (!link) {
      link = document.createElement('link');
      link.rel = 'icon';
      document.head.appendChild(link);
    }
    link.href = settings.faviconUrl;
  }
}

export function SiteProvider({ children }: { children: ReactNode }) {
  const [settings, setSettings] = useState<SiteSettings>(DEFAULT_SITE_SETTINGS);
  const [services, setServices] = useState<ServiceItem[]>(DEMO_SERVICES);
  const [industries, setIndustries] = useState<IndustryItem[]>(DEMO_INDUSTRIES);
  const [portfolio, setPortfolio] = useState<PortfolioProject[]>(DEMO_PORTFOLIO);
  const [caseStudies, setCaseStudies] = useState<CaseStudy[]>(DEMO_CASE_STUDIES);
  const [blogPosts, setBlogPosts] = useState<BlogPost[]>(DEMO_BLOG_POSTS);
  const [resources, setResources] = useState<ResourceItem[]>(DEMO_RESOURCES);
  const [faqs, setFaqs] = useState<FaqItem[]>(DEMO_FAQS);
  const [team, setTeam] = useState<TeamMember[]>(DEMO_TEAM);
  const [partners, setPartners] = useState<PartnerItem[]>(DEMO_PARTNERS);
  const [testimonials, setTestimonials] = useState<TestimonialItem[]>(DEMO_TESTIMONIALS);
  const [jobs, setJobs] = useState<JobListing[]>(DEMO_JOBS);
  const [seoPages, setSeoPages] = useState<SeoPageRecord[]>(DEMO_SEO_PAGES);
  const [isUsingLiveDb, setIsUsingLiveDb] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  const loadData = useCallback(async () => {
    setIsLoading(true);
    try {
      const [
        liveSettings,
        liveServices,
        liveIndustries,
        livePortfolio,
        liveCases,
        liveBlog,
        liveResources,
        liveFaqs,
        liveTeam,
        livePartners,
        liveTestimonials,
        liveJobs,
        liveSeo,
      ] = await Promise.all([
        fetchSiteSettings(),
        fetchPublicCollection<ServiceItem>('services'),
        fetchPublicCollection<IndustryItem>('industries'),
        fetchPublicCollection<PortfolioProject>('portfolio'),
        fetchPublicCollection<CaseStudy>('case_studies'),
        fetchPublicCollection<BlogPost>('blog_posts'),
        fetchPublicCollection<ResourceItem>('resources'),
        fetchPublicCollection<FaqItem>('faqs'),
        fetchPublicCollection<TeamMember>('team'),
        fetchPublicCollection<PartnerItem>('partners'),
        fetchPublicCollection<TestimonialItem>('testimonials'),
        fetchPublicCollection<JobListing>('jobs'),
        fetchSeoPages(),
      ]);

      let hasLive = false;
      if (liveSettings) {
        hasLive = true;
        setSettings({ ...DEFAULT_SITE_SETTINGS, ...liveSettings });
        applyBrandVariables({ ...DEFAULT_SITE_SETTINGS, ...liveSettings });
      } else {
        applyBrandVariables(DEFAULT_SITE_SETTINGS);
      }

      if (liveServices && liveServices.length > 0) {
        hasLive = true;
        setServices([...liveServices].sort((a, b) => (a.sortOrder ?? 99) - (b.sortOrder ?? 99)));
      }
      if (liveIndustries && liveIndustries.length > 0) {
        setIndustries([...liveIndustries].sort((a, b) => (a.sortOrder ?? 99) - (b.sortOrder ?? 99)));
      }
      if (livePortfolio && livePortfolio.length > 0) setPortfolio(livePortfolio);
      if (liveCases && liveCases.length > 0) setCaseStudies(liveCases);
      if (liveBlog && liveBlog.length > 0) setBlogPosts(liveBlog);
      if (liveResources && liveResources.length > 0) setResources(liveResources);
      if (liveFaqs && liveFaqs.length > 0) {
        setFaqs([...liveFaqs].sort((a, b) => (a.sortOrder ?? 99) - (b.sortOrder ?? 99)));
      }
      if (liveTeam && liveTeam.length > 0) {
        setTeam([...liveTeam].sort((a, b) => (a.sortOrder ?? 99) - (b.sortOrder ?? 99)));
      }
      if (livePartners && livePartners.length > 0) setPartners(livePartners);
      if (liveTestimonials && liveTestimonials.length > 0) setTestimonials(liveTestimonials);
      if (liveJobs && liveJobs.length > 0) setJobs(liveJobs);
      if (liveSeo && liveSeo.length > 0) setSeoPages(liveSeo);

      setIsUsingLiveDb(hasLive);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    void testFirestoreConnection();
    void loadData();
  }, [loadData]);

  return (
    <SiteContext.Provider
      value={{
        settings,
        services,
        industries,
        portfolio,
        caseStudies,
        blogPosts,
        resources,
        faqs,
        team,
        partners,
        testimonials,
        jobs,
        seoPages,
        isUsingLiveDb,
        isLoading,
        refreshSiteData: loadData,
      }}
    >
      {children}
    </SiteContext.Provider>
  );
}

export function useSite(): SiteContextValue {
  const ctx = useContext(SiteContext);
  if (!ctx) throw new Error('useSite must be used inside SiteProvider');
  return ctx;
}

import { BrowserRouter, Route, Routes } from 'react-router-dom';
import { ErrorBoundary } from './components/ErrorBoundary';
import { PublicLayout } from './components/PublicLayout';
import { AuthProvider } from './context/AuthContext';
import { SiteProvider } from './context/SiteContext';
import {
  AboutOverviewPage,
  MissionVisionPage,
  OurStoryPage,
  TeamPage,
  WhyChooseUsPage,
} from './pages/AboutPages';
import { AdminPage } from './pages/AdminPage';
import {
  BookConsultationPage,
  CareerDetailPage,
  CareersListPage,
  PartnersPage,
  PricingPage,
  RequestQuotePage,
} from './pages/CommercialPages';
import {
  ContactPage,
  CookiePolicyPage,
  NotFoundPage,
  PrivacyPolicyPage,
  TermsPage,
} from './pages/ContactAndLegalPages';
import { HomePage } from './pages/HomePage';
import { IndustriesListPage, IndustryDetailPage } from './pages/IndustriesPages';
import { BlogDetailPage, BlogListPage, FaqPage, ResourcesPage } from './pages/InsightsPages';
import { LoginPage } from './pages/LoginPage';
import {
  CaseStudiesListPage,
  CaseStudyDetailPage,
  PortfolioDetailPage,
  PortfolioListPage,
} from './pages/PortfolioPages';
import { ServiceDetailPage, ServicesListPage } from './pages/ServicesPages';

export default function App() {
  return (
    <ErrorBoundary>
      <AuthProvider>
        <SiteProvider>
          <BrowserRouter>
            <Routes>
              {/* Administration routes (standalone workspace shell) */}
              <Route path="/admin" element={<AdminPage />} />
              <Route path="/login" element={<PublicLayout><LoginPage /></PublicLayout>} />

              {/* Public multi-page routes */}
              <Route path="/" element={<PublicLayout><HomePage /></PublicLayout>} />

              <Route path="/about" element={<PublicLayout><AboutOverviewPage /></PublicLayout>} />
              <Route path="/about/our-story" element={<PublicLayout><OurStoryPage /></PublicLayout>} />
              <Route path="/about/mission-vision" element={<PublicLayout><MissionVisionPage /></PublicLayout>} />
              <Route path="/about/team" element={<PublicLayout><TeamPage /></PublicLayout>} />
              <Route path="/about/why-choose-us" element={<PublicLayout><WhyChooseUsPage /></PublicLayout>} />

              <Route path="/services" element={<PublicLayout><ServicesListPage /></PublicLayout>} />
              <Route path="/services/:slug" element={<PublicLayout><ServiceDetailPage /></PublicLayout>} />

              <Route path="/industries" element={<PublicLayout><IndustriesListPage /></PublicLayout>} />
              <Route path="/industries/:slug" element={<PublicLayout><IndustryDetailPage /></PublicLayout>} />

              <Route path="/portfolio" element={<PublicLayout><PortfolioListPage /></PublicLayout>} />
              <Route path="/portfolio/:slug" element={<PublicLayout><PortfolioDetailPage /></PublicLayout>} />
              <Route path="/case-studies" element={<PublicLayout><CaseStudiesListPage /></PublicLayout>} />
              <Route path="/case-studies/:slug" element={<PublicLayout><CaseStudyDetailPage /></PublicLayout>} />

              <Route path="/blog" element={<PublicLayout><BlogListPage /></PublicLayout>} />
              <Route path="/blog/:slug" element={<PublicLayout><BlogDetailPage /></PublicLayout>} />
              <Route path="/resources" element={<PublicLayout><ResourcesPage /></PublicLayout>} />
              <Route path="/faq" element={<PublicLayout><FaqPage /></PublicLayout>} />

              <Route path="/request-quote" element={<PublicLayout><RequestQuotePage /></PublicLayout>} />
              <Route path="/book-consultation" element={<PublicLayout><BookConsultationPage /></PublicLayout>} />
              <Route path="/pricing" element={<PublicLayout><PricingPage /></PublicLayout>} />
              <Route path="/partners" element={<PublicLayout><PartnersPage /></PublicLayout>} />
              <Route path="/careers" element={<PublicLayout><CareersListPage /></PublicLayout>} />
              <Route path="/careers/:slug" element={<PublicLayout><CareerDetailPage /></PublicLayout>} />

              <Route path="/contact" element={<PublicLayout><ContactPage /></PublicLayout>} />
              <Route path="/privacy-policy" element={<PublicLayout><PrivacyPolicyPage /></PublicLayout>} />
              <Route path="/terms" element={<PublicLayout><TermsPage /></PublicLayout>} />
              <Route path="/cookie-policy" element={<PublicLayout><CookiePolicyPage /></PublicLayout>} />

              <Route path="*" element={<PublicLayout><NotFoundPage /></PublicLayout>} />
            </Routes>
          </BrowserRouter>
        </SiteProvider>
      </AuthProvider>
    </ErrorBoundary>
  );
}

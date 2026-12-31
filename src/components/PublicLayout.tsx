import { useEffect, useState, type ReactNode } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { ChevronDown, Menu, MessageCircle, X } from 'lucide-react';
import { useSite } from '../context/SiteContext';
import { isSafeHttpUrl, sanitizeWhatsAppNumber } from '../lib/validation';
import { NewsletterForm } from './NewsletterForm';

interface NavDropdownItem {
  label: string;
  to: string;
  desc?: string;
}

interface NavGroup {
  label: string;
  to: string;
  items?: NavDropdownItem[];
}

export function PublicLayout({ children }: { children: ReactNode }) {
  const { settings, services, industries } = useSite();
  const location = useLocation();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [openDropdown, setOpenDropdown] = useState<string | null>(null);

  useEffect(() => {
    setMobileOpen(false);
    setOpenDropdown(null);
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, [location.pathname]);

  const navGroups: NavGroup[] = [
    { label: 'Home', to: '/' },
    {
      label: 'About',
      to: '/about',
      items: [
        { label: 'About Overview', to: '/about', desc: 'Company profile and demonstration context' },
        { label: 'Our Story', to: '/about/our-story', desc: 'How the advisory practice evolved' },
        { label: 'Mission & Vision', to: '/about/mission-vision', desc: 'Operating principles and standards' },
        { label: 'Leadership Team', to: '/about/team', desc: 'Senior partners and specialists' },
        { label: 'Why Choose Us', to: '/about/why-choose-us', desc: 'Measurable delivery advantages' },
      ],
    },
    {
      label: 'Services',
      to: '/services',
      items: [
        { label: 'All Services', to: '/services', desc: 'Full directory of advisory capabilities' },
        ...services.slice(0, 5).map((s) => ({
          label: s.title.split('&')[0].trim(),
          to: `/services/${s.slug}`,
          desc: s.category,
        })),
      ],
    },
    {
      label: 'Industries',
      to: '/industries',
      items: [
        { label: 'All Industries', to: '/industries', desc: 'Sector coverage overview' },
        ...industries.slice(0, 6).map((ind) => ({
          label: ind.title.split('&')[0].trim(),
          to: `/industries/${ind.slug}`,
        })),
      ],
    },
    {
      label: 'Portfolio',
      to: '/portfolio',
      items: [
        { label: 'Project Portfolio', to: '/portfolio', desc: 'Selected demonstration engagements' },
        { label: 'Case Studies', to: '/case-studies', desc: 'Challenges, solutions, and outcomes' },
        { label: 'Pricing & Packages', to: '/pricing', desc: 'Indicative engagement models' },
        { label: 'Partners & Clients', to: '/partners', desc: 'Demo clients and alliances' },
      ],
    },
    {
      label: 'Insights',
      to: '/blog',
      items: [
        { label: 'Insights & Blog', to: '/blog', desc: 'Executive articles and commentary' },
        { label: 'Resources', to: '/resources', desc: 'Guides and downloadable profile' },
        { label: 'FAQ', to: '/faq', desc: 'Common questions answered' },
        { label: 'Careers', to: '/careers', desc: 'Open roles and applications' },
        { label: 'Book Consultation', to: '/book-consultation', desc: 'Schedule a discovery call' },
      ],
    },
    { label: 'Contact', to: '/contact' },
  ];

  const whatsappDigits = sanitizeWhatsAppNumber(settings.whatsapp);
  const whatsappUrl = whatsappDigits
    ? `https://wa.me/${whatsappDigits}?text=${encodeURIComponent(`Hello ${settings.shortName}, I would like to discuss a corporate enquiry.`)}`
    : null;

  return (
    <div className="flex min-h-screen flex-col bg-white text-[#102A43]">
      {/* Strict 3-Zone Top Bar */}
      <header className="sticky top-0 z-40 border-b border-slate-200 bg-white/95 backdrop-blur">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-8 px-6 lg:h-[72px] lg:px-8">
          {/* Zone 1: Single-line Brand Wordmark */}
          <Link
            to="/"
            className="font-brand-display shrink-0 whitespace-nowrap text-xl font-bold tracking-tight text-brand-primary"
          >
            {isSafeHttpUrl(settings.logoUrl) ? (
              <img src={settings.logoUrl} alt={settings.companyName} className="h-8 w-auto object-contain" />
            ) : (
              settings.shortName
            )}
          </Link>

          {/* Zone 2: Clean single-line navigation links */}
          <nav aria-label="Primary navigation" className="hidden items-center gap-6 lg:flex">
            {navGroups.map((group) => {
              const isActive =
                group.to === '/'
                  ? location.pathname === '/'
                  : location.pathname.startsWith(group.to) ||
                    Boolean(group.items?.some((item) => location.pathname.startsWith(item.to)));

              if (!group.items) {
                return (
                  <Link
                    key={group.label}
                    to={group.to}
                    className={`shrink-0 whitespace-nowrap border-b-2 py-1 text-sm font-medium transition-colors ${
                      isActive
                        ? 'border-brand-accent text-brand-primary'
                        : 'border-transparent text-slate-600 hover:border-slate-300 hover:text-brand-primary'
                    }`}
                  >
                    {group.label}
                  </Link>
                );
              }

              return (
                <div
                  key={group.label}
                  className="relative"
                  onMouseEnter={() => setOpenDropdown(group.label)}
                  onMouseLeave={() => setOpenDropdown(null)}
                >
                  <button
                    type="button"
                    onClick={() => setOpenDropdown(openDropdown === group.label ? null : group.label)}
                    aria-expanded={openDropdown === group.label}
                    className={`flex shrink-0 items-center gap-1 whitespace-nowrap border-b-2 py-1 text-sm font-medium transition-colors ${
                      isActive
                        ? 'border-brand-accent text-brand-primary'
                        : 'border-transparent text-slate-600 hover:border-slate-300 hover:text-brand-primary'
                    }`}
                  >
                    {group.label}
                    <ChevronDown className="h-3.5 w-3.5 opacity-70" />
                  </button>

                  {openDropdown === group.label && (
                    <div className="absolute left-0 top-full w-64 pt-2">
                      <div className="border border-slate-200 bg-white py-2 shadow-lg">
                        {group.items.map((item) => (
                          <Link
                            key={item.to}
                            to={item.to}
                            className="block px-4 py-2.5 transition-colors hover:bg-[#F4F6F8]"
                          >
                            <div className="text-sm font-medium text-[#102A43]">{item.label}</div>
                            {item.desc && <div className="mt-0.5 text-xs text-slate-500">{item.desc}</div>}
                          </Link>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </nav>

          {/* Zone 3: Single Primary Action (+ mobile menu button) */}
          <div className="flex shrink-0 items-center gap-3">
            <Link
              to="/request-quote"
              className="hidden shrink-0 whitespace-nowrap bg-brand-primary px-5 py-2.5 text-sm font-semibold text-white transition-opacity hover:opacity-90 lg:inline-flex"
            >
              Request a Quote
            </Link>
            <button
              type="button"
              onClick={() => setMobileOpen(!mobileOpen)}
              aria-label={mobileOpen ? 'Close menu' : 'Open menu'}
              aria-expanded={mobileOpen}
              className="inline-flex h-10 w-10 items-center justify-center border border-slate-200 text-[#102A43] lg:hidden"
            >
              {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>

        {/* Mobile Drawer */}
        {mobileOpen && (
          <div className="max-h-[calc(100vh-4rem)] overflow-y-auto border-t border-slate-200 bg-white px-6 py-5 lg:hidden">
            <div className="space-y-4">
              {navGroups.map((group) => (
                <div key={group.label} className="border-b border-slate-100 pb-3 last:border-b-0">
                  <Link
                    to={group.to}
                    className="block py-1 text-base font-semibold text-[#102A43]"
                  >
                    {group.label}
                  </Link>
                  {group.items && (
                    <div className="mt-1.5 grid grid-cols-1 gap-1 pl-3">
                      {group.items.map((item) => (
                        <Link
                          key={item.to}
                          to={item.to}
                          className="py-1.5 text-sm text-slate-600 hover:text-[#102A43]"
                        >
                          {item.label}
                        </Link>
                      ))}
                    </div>
                  )}
                </div>
              ))}
              <div className="pt-2">
                <Link
                  to="/request-quote"
                  className="block w-full bg-brand-primary px-5 py-3 text-center text-sm font-semibold text-white"
                >
                  Request a Quote
                </Link>
              </div>
            </div>
          </div>
        )}
      </header>

      <main className="flex-1">{children}</main>

      {/* Quiet Corporate Footer */}
      <footer className="border-t border-white/10 bg-brand-primary text-white">
        <div className="mx-auto max-w-7xl px-6 py-16 lg:px-8">
          <div className="grid gap-12 lg:grid-cols-12">
            <div className="lg:col-span-4">
              <Link to="/" className="font-brand-display text-2xl font-bold tracking-tight text-white">
                {settings.companyName}
              </Link>
              <p className="mt-4 max-w-sm text-sm leading-relaxed text-slate-300">
                {settings.tagline}
              </p>
              <div className="mt-6 space-y-1.5 text-sm text-slate-300">
                <p>{settings.address}</p>
                <p>{settings.email}</p>
                {settings.phone && <p className="tabular-nums">{settings.phone}</p>}
                {settings.registrationNumber && (
                  <p className="font-mono text-xs text-slate-400">Reg: {settings.registrationNumber}</p>
                )}
              </div>
              {whatsappUrl && (
                <a
                  href={whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-5 inline-flex items-center gap-2 border border-white/25 px-4 py-2 text-sm font-medium text-white transition-colors hover:border-[#F5A623] hover:text-[#F5A623]"
                >
                  <MessageCircle className="h-4 w-4" />
                  WhatsApp Enquiry
                </a>
              )}
            </div>

            <div className="grid grid-cols-2 gap-8 sm:grid-cols-3 lg:col-span-5">
              <div>
                <h3 className="text-sm font-semibold text-white">Company</h3>
                <ul className="mt-4 space-y-2.5 text-sm text-slate-300">
                  <li><Link to="/about" className="hover:text-white">About Us</Link></li>
                  <li><Link to="/about/our-story" className="hover:text-white">Our Story</Link></li>
                  <li><Link to="/about/team" className="hover:text-white">Leadership Team</Link></li>
                  <li><Link to="/partners" className="hover:text-white">Partners</Link></li>
                  <li><Link to="/careers" className="hover:text-white">Careers</Link></li>
                </ul>
              </div>
              <div>
                <h3 className="text-sm font-semibold text-white">Capabilities</h3>
                <ul className="mt-4 space-y-2.5 text-sm text-slate-300">
                  <li><Link to="/services" className="hover:text-white">Services</Link></li>
                  <li><Link to="/industries" className="hover:text-white">Industries</Link></li>
                  <li><Link to="/portfolio" className="hover:text-white">Portfolio</Link></li>
                  <li><Link to="/case-studies" className="hover:text-white">Case Studies</Link></li>
                  <li><Link to="/pricing" className="hover:text-white">Pricing</Link></li>
                </ul>
              </div>
              <div>
                <h3 className="text-sm font-semibold text-white">Resources</h3>
                <ul className="mt-4 space-y-2.5 text-sm text-slate-300">
                  <li><Link to="/blog" className="hover:text-white">Insights</Link></li>
                  <li><Link to="/resources" className="hover:text-white">Downloads</Link></li>
                  <li><Link to="/faq" className="hover:text-white">FAQ</Link></li>
                  <li><Link to="/book-consultation" className="hover:text-white">Book Consultation</Link></li>
                  <li><Link to="/contact" className="hover:text-white">Contact</Link></li>
                </ul>
              </div>
            </div>

            <div className="lg:col-span-3">
              <h3 className="text-sm font-semibold text-white">Quarterly Briefings</h3>
              <p className="mt-3 text-sm leading-relaxed text-slate-300">
                Receive operational guides and advisory insights. No spam.
              </p>
              <div className="mt-4">
                <NewsletterForm sourcePage="footer" />
              </div>
            </div>
          </div>

          <div className="mt-14 border-t border-white/15 pt-8 text-xs text-slate-300">
            <p className="mb-4 text-slate-400">{settings.demoNotice}</p>
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
              <p>
                © {new Date().getFullYear()} {settings.companyName}. {settings.footerNote}
              </p>
              <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
                <Link to="/privacy-policy" className="hover:text-white">Privacy Policy</Link>
                <Link to="/terms" className="hover:text-white">Terms</Link>
                <Link to="/cookie-policy" className="hover:text-white">Cookie Policy</Link>
                <Link to="/login" className="hover:text-white">Staff Portal</Link>
              </div>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}

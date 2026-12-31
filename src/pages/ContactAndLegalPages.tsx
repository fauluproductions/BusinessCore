import { Link } from 'react-router-dom';
import { Mail, MapPin, MessageCircle, Phone } from 'lucide-react';
import { LeadForm } from '../components/LeadForm';
import { PageHeader } from '../components/PageHeader';
import { SeoHead } from '../components/SeoHead';
import { useSite } from '../context/SiteContext';
import { sanitizeWhatsAppNumber } from '../lib/validation';

export function ContactPage() {
  const { settings } = useSite();
  const wa = sanitizeWhatsAppNumber(settings.whatsapp);

  return (
    <>
      <SeoHead
        title="Contact Us"
        description={`Reach ${settings.companyName} via contact form, email, phone, or WhatsApp.`}
        path="/contact"
      />
      <PageHeader
        title="Contact Us"
        description="Get in touch with our team for general enquiries, media requests, or regional office information."
        breadcrumbs={[{ label: 'Contact' }]}
        kicker="Direct Enquiries"
      />
      <section className="py-16 lg:py-24">
        <div className="mx-auto grid max-w-7xl gap-12 px-6 lg:grid-cols-12 lg:px-8">
          <div className="space-y-8 lg:col-span-5">
            <div>
              <h2 className="text-2xl font-bold text-brand-primary">Office & Contact Details</h2>
              <p className="mt-2 text-sm text-slate-600">
                All contact details below are editable from the Administration Dashboard.
              </p>
            </div>
            <div className="space-y-5 border-t border-slate-200 pt-6 text-sm text-slate-700">
              <div className="flex items-start gap-3">
                <MapPin className="mt-0.5 h-5 w-5 shrink-0 text-[#2563EB]" />
                <span>{settings.address}</span>
              </div>
              <div className="flex items-start gap-3">
                <Mail className="mt-0.5 h-5 w-5 shrink-0 text-[#2563EB]" />
                <span>{settings.email}</span>
              </div>
              {settings.phone && (
                <div className="flex items-start gap-3">
                  <Phone className="mt-0.5 h-5 w-5 shrink-0 text-[#2563EB]" />
                  <span className="tabular-nums">{settings.phone}</span>
                </div>
              )}
              {wa && (
                <a
                  href={`https://wa.me/${wa}?text=${encodeURIComponent(`Hello ${settings.shortName}, I have an enquiry.`)}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 bg-brand-primary px-5 py-2.5 text-sm font-semibold text-white hover:opacity-90"
                >
                  <MessageCircle className="h-4 w-4" />
                  Chat on WhatsApp
                </a>
              )}
            </div>
          </div>

          <div className="lg:col-span-7">
            <div className="border border-slate-200 bg-brand-surface p-8 lg:p-10">
              <h2 className="mb-6 text-xl font-bold text-brand-primary">Send a Message</h2>
              <LeadForm type="contact" sourcePage="/contact" submitLabel="Send Message" />
            </div>
          </div>
        </div>
      </section>
    </>
  );
}

function LegalShell({
  title,
  path,
  updated,
  sections,
}: {
  title: string;
  path: string;
  updated: string;
  sections: Array<{ heading: string; body: string }>;
}) {
  return (
    <>
      <SeoHead title={title} description={`${title} template for BusinessCore deployments.`} path={path} />
      <PageHeader
        title={title}
        description={`Template legal notice updated ${updated}. Review with qualified legal counsel prior to commercial deployment.`}
        breadcrumbs={[{ label: title }]}
        dark={false}
      />
      <section className="py-16">
        <div className="mx-auto max-w-3xl space-y-10 px-6 lg:px-8">
          {sections.map((s) => (
            <div key={s.heading}>
              <h2 className="text-xl font-bold text-brand-primary">{s.heading}</h2>
              <p className="mt-3 text-sm leading-relaxed text-slate-600">{s.body}</p>
            </div>
          ))}
        </div>
      </section>
    </>
  );
}

export function PrivacyPolicyPage() {
  return (
    <LegalShell
      title="Privacy Policy"
      path="/privacy-policy"
      updated="December 2026"
      sections={[
        { heading: '1. Data Controller & Template Notice', body: 'This privacy policy serves as a structured placeholder for organisations deploying BusinessCore by Olivier De Pro Digital Marketing Agency. Replace with your registered entity details before launch.' },
        { heading: '2. Information Collected', body: 'Enquiries, quotation requests, consultation bookings, newsletter subscriptions, and job applications collect only the contact and project details voluntarily submitted by visitors.' },
        { heading: '3. Access Control & Security', body: 'Submitted records are protected by strict server-enforced database security rules. Public visitors cannot read, modify, or export lead or applicant records.' },
        { heading: '4. Data Retention & Rights', body: 'Visitors may request access, correction, or deletion of submitted contact information by emailing the organisation contact address listed in the footer.' },
      ]}
    />
  );
}

export function TermsPage() {
  return (
    <LegalShell
      title="Terms of Use"
      path="/terms"
      updated="December 2026"
      sections={[
        { heading: '1. Demonstration Content', body: 'Meridian Business Solutions is a fictional demonstration company. Case study metrics, testimonials, pricing guides, and team profiles are illustrative only.' },
        { heading: '2. Acceptable Use', body: 'Users must not submit unlawful content, attempt unauthorised access to administration routes, or interfere with enquiry form validation controls.' },
        { heading: '3. Commercial Reuse', body: 'BusinessCore is architected for legitimate customisation and deployment by Olivier De Pro Digital Marketing Agency and authorised clients.' },
      ]}
    />
  );
}

export function CookiePolicyPage() {
  return (
    <LegalShell
      title="Cookie Policy"
      path="/cookie-policy"
      updated="December 2026"
      sections={[
        { heading: '1. Essential Storage', body: 'Authentication sessions for verified staff administrators use essential browser storage managed by the authentication provider to keep access secure.' },
        { heading: '2. Analytics & Third-Party Embeds', body: 'This demonstration template does not load intrusive advertising trackers by default. Clients integrating external analytics or Calendly embeds should update this notice accordingly.' },
      ]}
    />
  );
}

export function NotFoundPage() {
  return (
    <>
      <SeoHead title="Page Not Found" description="The requested page could not be found." noIndex />
      <section className="mx-auto flex max-w-2xl flex-col items-center justify-center px-6 py-28 text-center">
        <p className="font-mono text-sm font-semibold text-[#2563EB]">404</p>
        <h1 className="mt-3 text-4xl font-bold tracking-tight text-brand-primary">Page not found</h1>
        <p className="mt-4 text-base text-slate-600">
          The URL you requested does not match a published page on this website.
        </p>
        <div className="mt-8 flex flex-wrap gap-4">
          <Link to="/" className="bg-brand-primary px-6 py-3 text-sm font-semibold text-white hover:opacity-90">
            Return Home
          </Link>
          <Link to="/contact" className="border border-slate-300 px-6 py-3 text-sm font-semibold text-[#102A43]">
            Contact Support
          </Link>
        </div>
      </section>
    </>
  );
}

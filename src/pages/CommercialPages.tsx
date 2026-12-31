import { useState, type FormEvent } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowRight, Calendar, Check, CheckCircle2, ExternalLink } from 'lucide-react';
import { LeadForm } from '../components/LeadForm';
import { PageHeader } from '../components/PageHeader';
import { SeoHead } from '../components/SeoHead';
import { useSite } from '../context/SiteContext';
import { PRICING_TIERS } from '../data/demoData';
import { submitJobApplication } from '../lib/firestoreApi';
import { isSafeHttpUrl, isValidEmail } from '../lib/validation';

export function RequestQuotePage() {
  return (
    <>
      <SeoHead
        title="Request a Quote"
        description="Submit your project requirements, service area, and indicative budget to receive a structured commercial proposal."
        path="/request-quote"
      />
      <PageHeader
        title="Request a Quotation"
        description="Provide your project objectives and target scope. All submissions are securely stored in the CRM pipeline."
        breadcrumbs={[{ label: 'Request a Quote' }]}
        kicker="Commercial Intake"
      />
      <section className="py-16 lg:py-24">
        <div className="mx-auto grid max-w-7xl gap-12 px-6 lg:grid-cols-12 lg:px-8">
          <div className="lg:col-span-8">
            <div className="border border-slate-200 bg-white p-8 lg:p-10">
              <LeadForm
                type="quote"
                sourcePage="/request-quote"
                submitLabel="Submit Quotation Request"
                showBudget
              />
            </div>
          </div>
          <aside className="space-y-6 lg:col-span-4">
            <div className="border border-slate-200 bg-brand-surface p-7">
              <h2 className="text-lg font-bold text-brand-primary">What happens next</h2>
              <ol className="mt-4 space-y-4 text-sm text-slate-700">
                <li>
                  <span className="font-mono font-semibold text-[#2563EB]">01.</span> Enquiry logged under New Lead stage.
                </li>
                <li>
                  <span className="font-mono font-semibold text-[#2563EB]">02.</span> Assigned advisor reviews scope within 1 business day.
                </li>
                <li>
                  <span className="font-mono font-semibold text-[#2563EB]">03.</span> Tailored quotation or discovery call scheduled.
                </li>
              </ol>
            </div>
            <div className="border border-slate-200 bg-white p-7">
              <h3 className="text-base font-bold text-brand-primary">Prefer a direct conversation?</h3>
              <p className="mt-2 text-sm text-slate-600">Reserve an introductory consultation slot directly.</p>
              <Link
                to="/book-consultation"
                className="mt-4 inline-flex items-center gap-2 text-sm font-semibold text-[#2563EB] hover:underline"
              >
                Book Consultation
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </aside>
        </div>
      </section>
    </>
  );
}

export function BookConsultationPage() {
  const { settings } = useSite();
  const hasCalendly = isSafeHttpUrl(settings.calendlyUrl) && settings.calendlyUrl !== 'https://calendly.com/';

  return (
    <>
      <SeoHead
        title="Book a Consultation"
        description="Schedule an executive discovery consultation via our booking form or external Calendly link."
        path="/book-consultation"
      />
      <PageHeader
        title="Book a Consultation"
        description="Request a preferred date for a focused 30-minute scoping discussion with our advisory team."
        breadcrumbs={[{ label: 'Book Consultation' }]}
        kicker="Scheduling"
      />
      <section className="py-16 lg:py-24">
        <div className="mx-auto grid max-w-7xl gap-12 px-6 lg:grid-cols-12 lg:px-8">
          <div className="lg:col-span-7">
            <div className="border border-slate-200 bg-white p-8 lg:p-10">
              <h2 className="text-xl font-bold text-brand-primary">Request a Consultation Slot</h2>
              <p className="mt-2 mb-6 text-sm text-slate-600">
                Choose your preferred date and briefly outline your goals.
              </p>
              <LeadForm
                type="consultation"
                sourcePage="/book-consultation"
                submitLabel="Confirm Consultation Request"
                showPreferredDate
              />
            </div>
          </div>
          <aside className="lg:col-span-5">
            <div className="border border-slate-200 bg-brand-surface p-8">
              <Calendar className="h-6 w-6 text-[#2563EB]" />
              <h2 className="mt-4 text-xl font-bold text-brand-primary">Calendly Integration Ready</h2>
              <p className="mt-2.5 text-sm leading-relaxed text-slate-600">
                Administrators can configure a live Calendly scheduling URL in Settings to enable instant self-service booking for visitors.
              </p>
              {hasCalendly ? (
                <a
                  href={settings.calendlyUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-6 inline-flex items-center gap-2 bg-brand-primary px-5 py-3 text-sm font-semibold text-white"
                >
                  Open Live Scheduler
                  <ExternalLink className="h-4 w-4" />
                </a>
              ) : (
                <p className="mt-5 font-mono text-xs text-slate-500">
                  Set a live Calendly link inside Admin → Settings → Contact & Integrations.
                </p>
              )}
            </div>
          </aside>
        </div>
      </section>
    </>
  );
}

export function PricingPage() {
  return (
    <>
      <SeoHead
        title="Pricing & Engagement Models"
        description="Illustrative advisory packages, fixed diagnostics, and retained support models."
        path="/pricing"
      />
      <PageHeader
        title="Pricing & Packages"
        description="Transparent, illustrative engagement tiers designed for clear scoping and predictable budgeting."
        breadcrumbs={[{ label: 'Pricing' }]}
        kicker="Indicative Fees · Demonstration Rates"
      />
      <section className="py-16 lg:py-24">
        <div className="mx-auto max-w-7xl px-6 lg:px-8">
          <div className="grid gap-8 lg:grid-cols-3">
            {PRICING_TIERS.map((tier) => (
              <div
                key={tier.id}
                className={`flex flex-col border p-8 ${
                  tier.highlighted
                    ? 'border-brand-primary bg-brand-primary text-white'
                    : 'border-slate-200 bg-white text-[#102A43]'
                }`}
              >
                <div className="flex-1">
                  <p className={tier.highlighted ? 'text-xs font-medium text-[#F5A623]' : 'text-xs font-medium text-[#2563EB]'}>
                    {tier.audience}
                  </p>
                  <h2 className="mt-2 text-2xl font-bold">{tier.name}</h2>
                  <div className="mt-5 flex items-baseline gap-2">
                    <span className="font-mono text-3xl font-bold tabular-nums">{tier.price}</span>
                    <span className={tier.highlighted ? 'text-xs text-slate-300' : 'text-xs text-slate-500'}>
                      {tier.cadence}
                    </span>
                  </div>
                  <p className={`mt-4 text-sm leading-relaxed ${tier.highlighted ? 'text-slate-200' : 'text-slate-600'}`}>
                    {tier.summary}
                  </p>
                  <ul className="mt-6 space-y-3 border-t border-current/15 pt-6 text-sm">
                    {tier.features.map((feat) => (
                      <li key={feat} className="flex items-start gap-2.5">
                        <Check className={`mt-0.5 h-4 w-4 shrink-0 ${tier.highlighted ? 'text-[#F5A623]' : 'text-[#2563EB]'}`} />
                        <span>{feat}</span>
                      </li>
                    ))}
                  </ul>
                </div>
                <Link
                  to={tier.id === 'tier-advisory' ? '/book-consultation' : '/request-quote'}
                  className={`mt-8 block w-full py-3 text-center text-sm font-semibold transition-opacity hover:opacity-90 ${
                    tier.highlighted ? 'bg-[#F5A623] text-[#102A43]' : 'bg-brand-primary text-white'
                  }`}
                >
                  {tier.ctaLabel}
                </Link>
              </div>
            ))}
          </div>
          <p className="mt-8 text-xs text-slate-500">
            All pricing figures are illustrative placeholders for demonstration purposes. Final commercial proposals reflect project complexity and scope.
          </p>
        </div>
      </section>
    </>
  );
}

export function PartnersPage() {
  const { partners } = useSite();
  const clients = partners.filter((p) => p.type === 'client');
  const strategicPartners = partners.filter((p) => p.type === 'partner');

  return (
    <>
      <SeoHead
        title="Partners & Demo Clients"
        description="Fictional demonstration client accounts and strategic partners configured inside BusinessCore."
        path="/partners"
      />
      <PageHeader
        title="Partners & Clients"
        description="Clearly labelled fictional demonstration client organisations and ecosystem alliances."
        breadcrumbs={[{ label: 'Partners' }]}
        kicker="Ecosystem · Illustrative Records"
      />
      <section className="py-16 lg:py-24">
        <div className="mx-auto max-w-7xl space-y-16 px-6 lg:px-8">
          <div>
            <h2 className="text-2xl font-bold text-brand-primary">Demonstration Client Accounts</h2>
            <div className="mt-6 grid gap-6 md:grid-cols-3">
              {clients.map((item) => (
                <div key={item.id} className="border border-slate-200 bg-white p-7">
                  <p className="text-xs text-slate-500">{item.industry || 'Enterprise'}</p>
                  <h3 className="mt-2 text-lg font-bold text-brand-primary">{item.name}</h3>
                  <p className="mt-2.5 text-sm leading-relaxed text-slate-600">{item.description}</p>
                </div>
              ))}
            </div>
          </div>

          <div>
            <h2 className="text-2xl font-bold text-brand-primary">Strategic Partners</h2>
            <div className="mt-6 grid gap-6 md:grid-cols-3">
              {strategicPartners.map((item) => (
                <div key={item.id} className="border border-slate-200 bg-brand-surface p-7">
                  <p className="text-xs text-slate-500">{item.industry || 'Partner'}</p>
                  <h3 className="mt-2 text-lg font-bold text-brand-primary">{item.name}</h3>
                  <p className="mt-2.5 text-sm leading-relaxed text-slate-600">{item.description}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>
    </>
  );
}

export function CareersListPage() {
  const { jobs } = useSite();

  return (
    <>
      <SeoHead
        title="Careers"
        description="Explore open demonstration roles in advisory, technology, and programme governance."
        path="/careers"
      />
      <PageHeader
        title="Careers"
        description="Join a structured, high-accountability team. Explore illustrative open positions below."
        breadcrumbs={[{ label: 'Careers' }]}
        kicker="Open Positions · Demo Listings"
      />
      <section className="py-16 lg:py-24">
        <div className="mx-auto max-w-5xl px-6 lg:px-8">
          <div className="divide-y divide-slate-200 border-y border-slate-200">
            {jobs.map((job) => (
              <div key={job.id} className="flex flex-col justify-between gap-6 py-8 sm:flex-row sm:items-center">
                <div>
                  <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                    <span>{job.department}</span>
                    <span aria-hidden="true">·</span>
                    <span>{job.location}</span>
                    {job.employmentType && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span>{job.employmentType}</span>
                      </>
                    )}
                  </div>
                  <h2 className="mt-2 text-xl font-bold text-brand-primary">{job.title}</h2>
                  <p className="mt-1.5 max-w-2xl text-sm text-slate-600">{job.summary}</p>
                </div>
                <Link
                  to={`/careers/${job.slug}`}
                  className="inline-flex shrink-0 items-center gap-2 whitespace-nowrap bg-brand-primary px-5 py-2.5 text-sm font-semibold text-white hover:opacity-90"
                >
                  View & Apply
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}

export function CareerDetailPage() {
  const { slug } = useParams();
  const { jobs } = useSite();
  const job = jobs.find((j) => j.slug === slug);

  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [linkedinUrl, setLinkedinUrl] = useState('');
  const [coverLetter, setCoverLetter] = useState('');
  const [honeypot, setHoneypot] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState('');

  if (!job) {
    return (
      <section className="mx-auto max-w-4xl px-6 py-24 text-center">
        <h1 className="text-3xl font-bold text-brand-primary">Position not found</h1>
        <Link to="/careers" className="mt-6 inline-block bg-brand-primary px-6 py-3 text-sm font-semibold text-white">
          View Open Roles
        </Link>
      </section>
    );
  }

  const handleApply = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    if (honeypot.trim()) {
      setSubmitted(true);
      return;
    }
    if (fullName.trim().length < 2) {
      setError('Please enter your full name.');
      return;
    }
    if (!isValidEmail(email)) {
      setError('Please enter a valid email address.');
      return;
    }
    if (coverLetter.trim().length < 10) {
      setError('Please include a brief cover note (at least 10 characters).');
      return;
    }
    setSubmitting(true);
    try {
      await submitJobApplication({
        jobId: job.id,
        jobTitle: job.title,
        fullName,
        email,
        phone,
        linkedinUrl,
        coverLetter,
      });
      setSubmitted(true);
    } catch {
      setError('Your application could not be saved right now. Please try again later.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <>
      <SeoHead title={job.title} description={job.summary || job.title} path={`/careers/${job.slug}`} />
      <PageHeader
        title={job.title}
        description={job.summary || ''}
        breadcrumbs={[{ label: 'Careers', to: '/careers' }, { label: job.title }]}
        kicker={`${job.department} · ${job.location}${job.salaryRange ? ` · ${job.salaryRange}` : ''}`}
      />
      <section className="py-16 lg:py-24">
        <div className="mx-auto grid max-w-7xl gap-12 px-6 lg:grid-cols-12 lg:px-8">
          <div className="space-y-10 lg:col-span-6">
            {job.responsibilities && job.responsibilities.length > 0 && (
              <div>
                <h2 className="text-xl font-bold text-brand-primary">Key Responsibilities</h2>
                <ul className="mt-4 space-y-2.5 text-sm text-slate-700">
                  {job.responsibilities.map((r) => (
                    <li key={r} className="flex items-start gap-2.5">
                      <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#2563EB]" />
                      <span>{r}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
            {job.requirements && job.requirements.length > 0 && (
              <div>
                <h2 className="text-xl font-bold text-brand-primary">Candidate Profile</h2>
                <ul className="mt-4 space-y-2.5 text-sm text-slate-700">
                  {job.requirements.map((req) => (
                    <li key={req} className="flex items-start gap-2.5">
                      <span className="mt-1.5 h-1.5 w-1.5 shrink-0 bg-brand-accent" />
                      <span>{req}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>

          <div className="lg:col-span-6">
            <div className="border border-slate-200 bg-brand-surface p-8">
              <h2 className="text-xl font-bold text-brand-primary">Apply for this role</h2>
              {submitted ? (
                <div className="mt-5 flex items-start gap-3 border border-emerald-200 bg-emerald-50 p-5 text-sm text-[#102A43]">
                  <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-700" />
                  <span>Application submitted securely. Authorised recruitment staff can review it in the Admin Dashboard.</span>
                </div>
              ) : (
                <form onSubmit={handleApply} noValidate className="mt-6 space-y-4">
                  <div className="hidden" aria-hidden="true">
                    <input type="text" tabIndex={-1} value={honeypot} onChange={(e) => setHoneypot(e.target.value)} />
                  </div>
                  <div>
                    <label className="mb-1.5 block text-sm font-medium text-[#102A43]">Full Name *</label>
                    <input
                      type="text"
                      required
                      maxLength={120}
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      className="w-full border border-slate-300 bg-white px-3.5 py-2.5 text-sm focus:border-[#2563EB] focus:outline-none"
                    />
                  </div>
                  <div className="grid gap-4 sm:grid-cols-2">
                    <div>
                      <label className="mb-1.5 block text-sm font-medium text-[#102A43]">Email *</label>
                      <input
                        type="email"
                        required
                        maxLength={160}
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        className="w-full border border-slate-300 bg-white px-3.5 py-2.5 text-sm focus:border-[#2563EB] focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="mb-1.5 block text-sm font-medium text-[#102A43]">Phone</label>
                      <input
                        type="tel"
                        maxLength={40}
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        className="w-full border border-slate-300 bg-white px-3.5 py-2.5 text-sm focus:border-[#2563EB] focus:outline-none"
                      />
                    </div>
                  </div>
                  <div>
                    <label className="mb-1.5 block text-sm font-medium text-[#102A43]">LinkedIn / Portfolio URL</label>
                    <input
                      type="url"
                      maxLength={300}
                      value={linkedinUrl}
                      onChange={(e) => setLinkedinUrl(e.target.value)}
                      placeholder="https://linkedin.com/in/..."
                      className="w-full border border-slate-300 bg-white px-3.5 py-2.5 text-sm focus:border-[#2563EB] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="mb-1.5 block text-sm font-medium text-[#102A43]">Cover Note & Experience *</label>
                    <textarea
                      required
                      rows={4}
                      maxLength={3000}
                      value={coverLetter}
                      onChange={(e) => setCoverLetter(e.target.value)}
                      className="w-full border border-slate-300 bg-white px-3.5 py-2.5 text-sm focus:border-[#2563EB] focus:outline-none"
                    />
                  </div>
                  {error && <p className="text-sm text-red-700">{error}</p>}
                  <button
                    type="submit"
                    disabled={submitting}
                    className="w-full bg-brand-primary py-3 text-sm font-semibold text-white hover:opacity-90 disabled:opacity-60"
                  >
                    {submitting ? 'Submitting...' : 'Submit Application'}
                  </button>
                </form>
              )}
            </div>
          </div>
        </div>
      </section>
    </>
  );
}

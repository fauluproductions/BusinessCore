import { Link } from 'react-router-dom';
import { ArrowRight, Check } from 'lucide-react';
import { SafeImage } from '../components/SafeImage';
import { SeoHead } from '../components/SeoHead';
import { GENERATED_IMAGES } from '../config/images';
import { useSite } from '../context/SiteContext';

export function HomePage() {
  const { settings, services, industries, portfolio, caseStudies, testimonials } = useSite();
  const featuredServices = services.slice(0, 4);
  const featuredProjects = portfolio.filter((p) => p.featured).slice(0, 2);
  const featuredStudy = caseStudies[0];

  return (
    <>
      <SeoHead
        title={settings.defaultSeoTitle || settings.companyName}
        description={settings.defaultSeoDescription || settings.tagline || ''}
        path="/"
        ogImage={GENERATED_IMAGES.heroCorporate}
      />

      {/* Hero Section */}
      <section className="relative flex min-h-[600px] items-end bg-brand-primary text-white lg:min-h-[680px]">
        <div className="absolute inset-0">
          <SafeImage
            src={GENERATED_IMAGES.heroCorporate}
            alt="Modern corporate headquarters atrium"
            containerClassName="h-full w-full"
            priority
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#102A43]/95 via-[#102A43]/65 to-[#102A43]/25" />
        </div>

        <div className="relative mx-auto w-full max-w-7xl px-6 pb-16 pt-28 lg:px-8 lg:pb-24">
          <p className="mb-4 text-sm font-medium text-[#F5A623]">
            {settings.locationsSummary || 'London · Brussels · Dublin'} · Demonstration Template
          </p>
          <h1 className="max-w-3xl text-4xl font-bold leading-[1.1] tracking-tight sm:text-5xl lg:text-[56px]">
            Practical advisory and digital systems for resilient corporate growth.
          </h1>
          <p className="mt-6 max-w-2xl text-base leading-relaxed text-slate-200 sm:text-lg">
            {settings.tagline}
          </p>
          <div className="mt-9 flex flex-wrap items-center gap-6">
            <Link
              to="/request-quote"
              className="inline-flex items-center gap-2 whitespace-nowrap bg-[#F5A623] px-7 py-3.5 text-sm font-semibold text-[#102A43] transition-colors hover:bg-[#E0961A]"
            >
              Request a Quote
              <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              to="/services"
              className="whitespace-nowrap border-b border-white/50 pb-1 text-sm font-medium text-white transition-colors hover:border-[#F5A623] hover:text-[#F5A623]"
            >
              Explore Capabilities
            </Link>
          </div>
        </div>
      </section>

      {/* Proof & Company Overview Strip */}
      <section className="border-b border-slate-200 bg-brand-surface">
        <div className="mx-auto grid max-w-7xl grid-cols-2 divide-y divide-slate-200 px-6 lg:grid-cols-4 lg:divide-x lg:divide-y-0 lg:px-8">
          {[
            { value: '6', label: 'Core Advisory Practices', note: 'Configurable in CMS' },
            { value: '6', label: 'Sector Playbooks', note: 'Multi-industry template' },
            { value: '1 Business Day', label: 'Target Enquiry SLA', note: 'CRM-routed intake' },
            { value: '3 Roles', label: 'Admin Security Tiers', note: 'Admin · Editor · Viewer' },
          ].map((stat) => (
            <div key={stat.label} className="py-8 lg:px-8 lg:first:pl-0 lg:last:pr-0">
              <div className="font-mono text-2xl font-semibold tabular-nums text-brand-primary lg:text-3xl">
                {stat.value}
              </div>
              <div className="mt-1.5 text-sm font-medium text-[#102A43]">{stat.label}</div>
              <div className="mt-0.5 text-xs text-slate-500">{stat.note}</div>
            </div>
          ))}
        </div>
      </section>

      {/* Company Overview Split */}
      <section className="bg-white py-20 lg:py-28">
        <div className="mx-auto grid max-w-7xl items-stretch gap-12 px-6 lg:grid-cols-12 lg:px-8">
          <div className="flex flex-col justify-center lg:col-span-6">
            <p className="text-sm font-medium text-[#2563EB]">About {settings.shortName}</p>
            <h2 className="mt-3 text-3xl font-bold tracking-tight text-brand-primary sm:text-4xl">
              Built for leadership teams that value measurable execution over slide decks.
            </h2>
            <p className="mt-5 text-base leading-relaxed text-slate-600">
              {settings.companyName} is a clearly labelled fictional demonstration company powered by BusinessCore, developed by Olivier De Pro Digital Marketing Agency. Every page, service, project, and branding token shown across this site is editable from the secure Administration Dashboard.
            </p>
            <ul className="mt-7 space-y-3 text-sm text-[#102A43]">
              {[
                'Direct multi-page architecture with dedicated SEO metadata per URL',
                'Integrated lead capture, quote intake, consultation booking, and CRM pipeline',
                'Role-based access controls protecting private customer and applicant records',
              ].map((item) => (
                <li key={item} className="flex items-start gap-3">
                  <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#2563EB]" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
            <div className="mt-8">
              <Link
                to="/about/our-story"
                className="inline-flex items-center gap-2 text-sm font-semibold text-brand-primary hover:text-[#2563EB]"
              >
                Read our story
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </div>

          <div className="lg:col-span-6">
            <SafeImage
              src={GENERATED_IMAGES.aboutStrategy}
              alt="Advisors reviewing strategy documents in a sunlit boardroom"
              containerClassName="aspect-[4/3] w-full overflow-hidden lg:aspect-auto lg:h-full"
            />
          </div>
        </div>
      </section>

      {/* Featured Services (Editorial Numbered List) */}
      <section className="border-y border-slate-200 bg-brand-surface py-20 lg:py-28">
        <div className="mx-auto max-w-7xl px-6 lg:px-8">
          <div className="flex flex-col justify-between gap-6 sm:flex-row sm:items-end">
            <div>
              <p className="text-sm font-medium text-[#2563EB]">Core Capabilities</p>
              <h2 className="mt-2 text-3xl font-bold tracking-tight text-brand-primary sm:text-4xl">
                Advisory and operational services
              </h2>
            </div>
            <Link
              to="/services"
              className="inline-flex items-center gap-2 whitespace-nowrap text-sm font-semibold text-brand-primary hover:text-[#2563EB]"
            >
              View all services
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="mt-12 grid gap-px border border-slate-200 bg-slate-200 md:grid-cols-2">
            {featuredServices.map((service, idx) => (
              <Link
                key={service.id}
                to={`/services/${service.slug}`}
                className="group flex flex-col justify-between bg-white p-8 transition-colors hover:bg-slate-50 lg:p-10"
              >
                <div>
                  <div className="flex items-center gap-2 text-xs text-slate-500">
                    <span className="font-mono tabular-nums text-[#102A43]">0{idx + 1}.</span>
                    <span>{service.category || 'Advisory'}</span>
                    {service.pricingRange && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span className="tabular-nums">{service.pricingRange}</span>
                      </>
                    )}
                  </div>
                  <h3 className="mt-4 text-xl font-bold tracking-tight text-brand-primary group-hover:text-[#2563EB]">
                    {service.title}
                  </h3>
                  <p className="mt-3 text-sm leading-relaxed text-slate-600">{service.summary}</p>
                </div>
                <span className="mt-7 inline-flex items-center gap-2 text-sm font-semibold text-brand-primary">
                  Service details
                  <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                </span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Featured Portfolio & Case Study Proof */}
      <section className="bg-white py-20 lg:py-28">
        <div className="mx-auto max-w-7xl px-6 lg:px-8">
          <div className="flex flex-col justify-between gap-6 sm:flex-row sm:items-end">
            <div>
              <p className="text-sm font-medium text-[#2563EB]">Demonstrated Outcomes</p>
              <h2 className="mt-2 text-3xl font-bold tracking-tight text-brand-primary sm:text-4xl">
                Selected projects and case studies
              </h2>
            </div>
            <Link
              to="/portfolio"
              className="inline-flex items-center gap-2 whitespace-nowrap text-sm font-semibold text-brand-primary hover:text-[#2563EB]"
            >
              Browse portfolio
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="mt-12 grid gap-10 lg:grid-cols-2">
            {featuredProjects.map((project) => (
              <Link key={project.id} to={`/portfolio/${project.slug}`} className="group block">
                <SafeImage
                  src={project.imageUrl}
                  alt={project.title}
                  containerClassName="aspect-[16/9] w-full overflow-hidden bg-slate-100"
                  className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.02]"
                />
                <div className="mt-5 flex flex-wrap items-center gap-2 text-xs text-slate-500">
                  <span>{project.clientName}</span>
                  <span aria-hidden="true">·</span>
                  <span className="tabular-nums">{project.year}</span>
                  {project.outcomeMetric && (
                    <>
                      <span aria-hidden="true">·</span>
                      <span className="font-mono font-medium text-[#102A43]">{project.outcomeMetric}</span>
                    </>
                  )}
                </div>
                <h3 className="mt-2 text-2xl font-bold tracking-tight text-brand-primary group-hover:text-[#2563EB]">
                  {project.title}
                </h3>
                <p className="mt-2.5 text-sm leading-relaxed text-slate-600">{project.summary}</p>
              </Link>
            ))}
          </div>

          {featuredStudy && (
            <div className="mt-16 border-t border-slate-200 pt-12">
              <div className="grid items-center gap-8 lg:grid-cols-12">
                <div className="lg:col-span-8">
                  <p className="text-xs font-medium text-slate-500">
                    Featured Case Study · {featuredStudy.clientName}
                  </p>
                  <h3 className="mt-2 text-2xl font-bold text-brand-primary">{featuredStudy.title}</h3>
                  <p className="mt-3 max-w-2xl text-sm leading-relaxed text-slate-600">{featuredStudy.summary}</p>
                </div>
                <div className="flex flex-col items-start gap-3 lg:col-span-4 lg:items-end">
                  <span className="font-mono text-lg font-semibold text-brand-primary">
                    {featuredStudy.outcomeMetric}
                  </span>
                  <Link
                    to={`/case-studies/${featuredStudy.slug}`}
                    className="inline-flex items-center gap-2 border border-brand-primary px-5 py-2.5 text-sm font-semibold text-brand-primary transition-colors hover:bg-brand-primary hover:text-white"
                  >
                    Read case study
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                </div>
              </div>
            </div>
          )}
        </div>
      </section>

      {/* Testimonials */}
      <section className="border-t border-slate-200 bg-brand-surface py-20 lg:py-24">
        <div className="mx-auto max-w-7xl px-6 lg:px-8">
          <div className="max-w-2xl">
            <p className="text-sm font-medium text-[#2563EB]">Illustrative Client Perspectives</p>
            <h2 className="mt-2 text-3xl font-bold tracking-tight text-brand-primary">
              Fictional demonstration testimonials
            </h2>
          </div>

          <div className="mt-12 grid gap-8 lg:grid-cols-3">
            {testimonials.slice(0, 3).map((item) => (
              <figure key={item.id} className="flex h-full flex-col justify-between border border-slate-200 bg-white p-8">
                <div>
                  {item.outcomeMetric && (
                    <p className="mb-4 font-mono text-xs font-semibold text-[#2563EB]">{item.outcomeMetric}</p>
                  )}
                  <blockquote className="text-sm leading-relaxed text-slate-700">“{item.quote}”</blockquote>
                </div>
                <figcaption className="mt-6 border-t border-slate-100 pt-4 text-xs">
                  <div className="font-semibold text-[#102A43]">{item.authorName}</div>
                  <div className="mt-0.5 text-slate-500">
                    {item.authorRole ? `${item.authorRole} · ` : ''}
                    {item.companyName}
                  </div>
                </figcaption>
              </figure>
            ))}
          </div>
        </div>
      </section>

      {/* Industries Directory Strip */}
      <section className="bg-white py-20">
        <div className="mx-auto max-w-7xl px-6 lg:px-8">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <p className="text-sm font-medium text-[#2563EB]">Sector Expertise</p>
              <h2 className="mt-2 text-2xl font-bold tracking-tight text-brand-primary sm:text-3xl">
                Built to adapt across industries
              </h2>
            </div>
            <Link to="/industries" className="text-sm font-semibold text-brand-primary hover:text-[#2563EB]">
              All sectors →
            </Link>
          </div>
          <div className="mt-10 grid grid-cols-1 gap-x-8 gap-y-6 border-t border-slate-200 pt-8 sm:grid-cols-2 lg:grid-cols-3">
            {industries.map((ind) => (
              <Link key={ind.id} to={`/industries/${ind.slug}`} className="group block">
                <h3 className="text-base font-semibold text-brand-primary group-hover:text-[#2563EB]">
                  {ind.title}
                </h3>
                <p className="mt-1 text-sm text-slate-600">{ind.summary}</p>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Final CTA */}
      <section className="bg-brand-primary py-20 text-white">
        <div className="mx-auto flex max-w-7xl flex-col items-start justify-between gap-8 px-6 lg:flex-row lg:items-center lg:px-8">
          <div className="max-w-2xl">
            <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">
              Ready to scope a project or advisory engagement?
            </h2>
            <p className="mt-3 text-base text-slate-200">
              Submit your requirements through our structured quotation form or book a discovery consultation.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-4">
            <Link
              to="/request-quote"
              className="whitespace-nowrap bg-[#F5A623] px-7 py-3.5 text-sm font-semibold text-[#102A43] transition-colors hover:bg-[#E0961A]"
            >
              Request a Quote
            </Link>
            <Link
              to="/book-consultation"
              className="whitespace-nowrap border border-white/30 px-7 py-3.5 text-sm font-semibold text-white transition-colors hover:border-white"
            >
              Book Consultation
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}

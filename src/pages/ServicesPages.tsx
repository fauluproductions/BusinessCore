import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowRight, Check } from 'lucide-react';
import { LeadForm } from '../components/LeadForm';
import { PageHeader } from '../components/PageHeader';
import { SafeImage } from '../components/SafeImage';
import { SeoHead } from '../components/SeoHead';
import { useSite } from '../context/SiteContext';

export function ServicesListPage() {
  const { services } = useSite();
  const categories = ['All', ...Array.from(new Set(services.map((s) => s.category || 'Advisory')))];
  const [selectedCategory, setSelectedCategory] = useState('All');

  const filtered =
    selectedCategory === 'All'
      ? services
      : services.filter((s) => (s.category || 'Advisory') === selectedCategory);

  return (
    <>
      <SeoHead
        title="Services"
        description="Explore corporate strategy, digital operations, supply chain, commercial growth, and compliance services."
        path="/services"
      />
      <PageHeader
        title="Corporate Services"
        description="Editable service capabilities covering advisory, workflow engineering, procurement, and commercial growth."
        breadcrumbs={[{ label: 'Services' }]}
        kicker="Capabilities Directory"
      />

      <section className="py-16 lg:py-24">
        <div className="mx-auto max-w-7xl px-6 lg:px-8">
          <div className="mb-10 flex flex-wrap gap-2">
            {categories.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setSelectedCategory(cat)}
                className={`whitespace-nowrap border px-4 py-2 text-xs font-semibold transition-colors ${
                  selectedCategory === cat
                    ? 'border-brand-primary bg-brand-primary text-white'
                    : 'border-slate-300 bg-white text-slate-700 hover:border-brand-primary'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-3">
            {filtered.map((service, idx) => (
              <article key={service.id} className="flex flex-col border border-slate-200 bg-white">
                <SafeImage
                  src={service.imageUrl}
                  alt={service.title}
                  containerClassName="aspect-[4/3] w-full overflow-hidden bg-slate-100"
                />
                <div className="flex flex-1 flex-col p-7">
                  <div className="flex items-center gap-2 text-xs text-slate-500">
                    <span className="font-mono text-[#102A43]">0{idx + 1}.</span>
                    <span>{service.category || 'Advisory'}</span>
                  </div>
                  <h2 className="mt-3 text-xl font-bold tracking-tight text-brand-primary">{service.title}</h2>
                  <p className="mt-2.5 flex-1 text-sm leading-relaxed text-slate-600">{service.summary}</p>
                  {service.pricingRange && (
                    <p className="mt-4 font-mono text-xs font-medium text-[#2563EB] tabular-nums">
                      {service.pricingRange}
                    </p>
                  )}
                  <Link
                    to={`/services/${service.slug}`}
                    className="mt-6 inline-flex items-center gap-2 text-sm font-semibold text-brand-primary hover:text-[#2563EB]"
                  >
                    View service page
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}

export function ServiceDetailPage() {
  const { slug } = useParams();
  const { services } = useSite();
  const service = services.find((s) => s.slug === slug);

  if (!service) {
    return (
      <section className="mx-auto max-w-4xl px-6 py-24 text-center">
        <h1 className="text-3xl font-bold text-brand-primary">Service not found</h1>
        <p className="mt-3 text-slate-600">This service page may have been moved or unpublished.</p>
        <Link to="/services" className="mt-6 inline-block bg-brand-primary px-6 py-3 text-sm font-semibold text-white">
          Browse All Services
        </Link>
      </section>
    );
  }

  const related = services.filter((s) => s.id !== service.id).slice(0, 3);

  return (
    <>
      <SeoHead
        title={service.title}
        description={service.summary}
        path={`/services/${service.slug}`}
        ogImage={service.imageUrl}
      />
      <PageHeader
        title={service.title}
        description={service.summary}
        breadcrumbs={[{ label: 'Services', to: '/services' }, { label: service.title }]}
        kicker={`${service.category || 'Advisory'}${service.pricingRange ? ` · ${service.pricingRange}` : ''}`}
      />

      <section className="py-16 lg:py-24">
        <div className="mx-auto grid max-w-7xl gap-12 px-6 lg:grid-cols-12 lg:px-8">
          <div className="space-y-12 lg:col-span-7">
            <SafeImage
              src={service.imageUrl}
              alt={service.title}
              containerClassName="aspect-[16/9] w-full overflow-hidden bg-slate-100"
            />

            <div>
              <h2 className="text-2xl font-bold text-brand-primary">Overview</h2>
              <p className="mt-4 text-base leading-relaxed text-slate-600">{service.description}</p>
            </div>

            {service.benefits && service.benefits.length > 0 && (
              <div>
                <h2 className="text-2xl font-bold text-brand-primary">Key Deliverables & Benefits</h2>
                <ul className="mt-5 space-y-3">
                  {service.benefits.map((b) => (
                    <li key={b} className="flex items-start gap-3 text-sm text-slate-700">
                      <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#2563EB]" />
                      <span>{b}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {service.processSteps && service.processSteps.length > 0 && (
              <div>
                <h2 className="text-2xl font-bold text-brand-primary">Delivery Process</h2>
                <ol className="mt-6 divide-y divide-slate-200 border-y border-slate-200">
                  {service.processSteps.map((step, i) => (
                    <li key={step} className="flex items-start gap-4 py-4">
                      <span className="font-mono text-sm font-semibold text-[#2563EB]">0{i + 1}.</span>
                      <span className="text-sm font-medium text-[#102A43]">{step}</span>
                    </li>
                  ))}
                </ol>
              </div>
            )}
          </div>

          <aside className="lg:col-span-5">
            <div className="sticky top-24 border border-slate-200 bg-brand-surface p-8">
              <h2 className="text-xl font-bold text-brand-primary">Enquire about this service</h2>
              <p className="mt-2 text-sm text-slate-600">
                Share your timeline and scope. Enquiries go directly to our CRM pipeline.
              </p>
              <div className="mt-6">
                <LeadForm
                  type="service"
                  defaultServiceSlug={service.slug}
                  sourcePage={`/services/${service.slug}`}
                  submitLabel="Send Service Enquiry"
                  compact
                  showBudget
                />
              </div>
            </div>
          </aside>
        </div>
      </section>

      <section className="border-t border-slate-200 bg-brand-surface py-16">
        <div className="mx-auto max-w-7xl px-6 lg:px-8">
          <h2 className="text-2xl font-bold text-brand-primary">Related Services</h2>
          <div className="mt-8 grid gap-6 md:grid-cols-3">
            {related.map((item) => (
              <Link key={item.id} to={`/services/${item.slug}`} className="border border-slate-200 bg-white p-6 transition-colors hover:border-brand-primary">
                <p className="text-xs text-slate-500">{item.category || 'Advisory'}</p>
                <h3 className="mt-2 text-base font-bold text-brand-primary">{item.title}</h3>
                <p className="mt-2 text-sm text-slate-600">{item.summary}</p>
              </Link>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}

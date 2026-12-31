import { Link, useParams } from 'react-router-dom';
import { ArrowRight, Check } from 'lucide-react';
import { PageHeader } from '../components/PageHeader';
import { SafeImage } from '../components/SafeImage';
import { SeoHead } from '../components/SeoHead';
import { useSite } from '../context/SiteContext';

export function IndustriesListPage() {
  const { industries } = useSite();

  return (
    <>
      <SeoHead
        title="Industries"
        description="Industry-specific operational advisory for technology, construction, consulting, education, retail, and logistics."
        path="/industries"
      />
      <PageHeader
        title="Industries We Serve"
        description="BusinessCore adapts seamlessly across sectors. Explore our six demonstration industry verticals."
        breadcrumbs={[{ label: 'Industries' }]}
        kicker="Sector Coverage"
      />
      <section className="py-16 lg:py-24">
        <div className="mx-auto max-w-7xl px-6 lg:px-8">
          <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-3">
            {industries.map((ind) => (
              <Link key={ind.id} to={`/industries/${ind.slug}`} className="group flex flex-col border border-slate-200 bg-white transition-colors hover:border-brand-primary">
                <SafeImage
                  src={ind.imageUrl}
                  alt={ind.title}
                  containerClassName="aspect-[16/10] w-full overflow-hidden bg-slate-100"
                />
                <div className="flex flex-1 flex-col p-7">
                  <h2 className="text-xl font-bold text-brand-primary group-hover:text-[#2563EB]">{ind.title}</h2>
                  <p className="mt-2.5 flex-1 text-sm leading-relaxed text-slate-600">{ind.summary}</p>
                  <span className="mt-6 inline-flex items-center gap-2 text-sm font-semibold text-brand-primary">
                    Explore sector
                    <ArrowRight className="h-4 w-4" />
                  </span>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}

export function IndustryDetailPage() {
  const { slug } = useParams();
  const { industries, portfolio } = useSite();
  const industry = industries.find((i) => i.slug === slug);

  if (!industry) {
    return (
      <section className="mx-auto max-w-4xl px-6 py-24 text-center">
        <h1 className="text-3xl font-bold text-brand-primary">Industry not found</h1>
        <Link to="/industries" className="mt-6 inline-block bg-brand-primary px-6 py-3 text-sm font-semibold text-white">
          View All Industries
        </Link>
      </section>
    );
  }

  const relatedProjects = portfolio.filter((p) => p.industrySlug === industry.slug);

  return (
    <>
      <SeoHead
        title={industry.title}
        description={industry.summary}
        path={`/industries/${industry.slug}`}
        ogImage={industry.imageUrl}
      />
      <PageHeader
        title={industry.title}
        description={industry.summary}
        breadcrumbs={[{ label: 'Industries', to: '/industries' }, { label: industry.title }]}
        kicker="Sector Playbook"
      />
      <section className="py-16 lg:py-24">
        <div className="mx-auto max-w-7xl px-6 lg:px-8">
          <div className="grid items-stretch gap-12 lg:grid-cols-12">
            <div className="lg:col-span-7">
              <SafeImage
                src={industry.imageUrl}
                alt={industry.title}
                containerClassName="aspect-[16/9] w-full overflow-hidden bg-slate-100"
              />
              <h2 className="mt-8 text-2xl font-bold text-brand-primary">Sector Context</h2>
              <p className="mt-4 text-base leading-relaxed text-slate-600">{industry.description}</p>
            </div>
            <div className="space-y-8 lg:col-span-5">
              {industry.challenges && industry.challenges.length > 0 && (
                <div className="border border-slate-200 bg-brand-surface p-7">
                  <h3 className="text-base font-bold text-brand-primary">Common Operational Challenges</h3>
                  <ul className="mt-4 space-y-2.5 text-sm text-slate-700">
                    {industry.challenges.map((c) => (
                      <li key={c} className="flex items-start gap-2.5">
                        <span className="mt-1.5 h-1.5 w-1.5 shrink-0 bg-brand-accent" />
                        <span>{c}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
              {industry.solutions && industry.solutions.length > 0 && (
                <div className="border border-slate-200 bg-white p-7">
                  <h3 className="text-base font-bold text-brand-primary">Our Solutions</h3>
                  <ul className="mt-4 space-y-2.5 text-sm text-slate-700">
                    {industry.solutions.map((s) => (
                      <li key={s} className="flex items-start gap-2.5">
                        <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#2563EB]" />
                        <span>{s}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
              <Link
                to="/request-quote"
                className="block w-full bg-brand-primary px-6 py-3.5 text-center text-sm font-semibold text-white hover:opacity-90"
              >
                Discuss a {industry.title.split('&')[0].trim()} Project
              </Link>
            </div>
          </div>

          {relatedProjects.length > 0 && (
            <div className="mt-16 border-t border-slate-200 pt-12">
              <h2 className="text-2xl font-bold text-brand-primary">Related Demonstration Projects</h2>
              <div className="mt-6 grid gap-6 md:grid-cols-2">
                {relatedProjects.map((p) => (
                  <Link key={p.id} to={`/portfolio/${p.slug}`} className="border border-slate-200 p-6 hover:border-brand-primary">
                    <div className="text-xs text-slate-500">{p.clientName} · {p.year}</div>
                    <h3 className="mt-2 text-lg font-bold text-brand-primary">{p.title}</h3>
                    <p className="mt-2 text-sm text-slate-600">{p.summary}</p>
                  </Link>
                ))}
              </div>
            </div>
          )}
        </div>
      </section>
    </>
  );
}

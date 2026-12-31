import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { PageHeader } from '../components/PageHeader';
import { SafeImage } from '../components/SafeImage';
import { SeoHead } from '../components/SeoHead';
import { useSite } from '../context/SiteContext';

export function PortfolioListPage() {
  const { portfolio, industries } = useSite();
  const [filterIndustry, setFilterIndustry] = useState('all');

  const filtered =
    filterIndustry === 'all'
      ? portfolio
      : portfolio.filter((p) => p.industrySlug === filterIndustry);

  return (
    <>
      <SeoHead
        title="Portfolio"
        description="Illustrative corporate demonstration projects across logistics, construction, technology, and education."
        path="/portfolio"
      />
      <PageHeader
        title="Project Portfolio"
        description="Fictional demonstration projects showcasing operational improvements and structured programme delivery."
        breadcrumbs={[{ label: 'Portfolio' }]}
        kicker="Illustrative Projects · Demo Data"
      />

      <section className="py-16 lg:py-24">
        <div className="mx-auto max-w-7xl px-6 lg:px-8">
          <div className="mb-10 flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => setFilterIndustry('all')}
              className={`border px-4 py-2 text-xs font-semibold ${
                filterIndustry === 'all'
                  ? 'border-brand-primary bg-brand-primary text-white'
                  : 'border-slate-300 bg-white text-slate-700 hover:border-brand-primary'
              }`}
            >
              All Sectors
            </button>
            {industries.map((ind) => (
              <button
                key={ind.id}
                type="button"
                onClick={() => setFilterIndustry(ind.slug)}
                className={`border px-4 py-2 text-xs font-semibold ${
                  filterIndustry === ind.slug
                    ? 'border-brand-primary bg-brand-primary text-white'
                    : 'border-slate-300 bg-white text-slate-700 hover:border-brand-primary'
                }`}
              >
                {ind.title.split('&')[0].trim()}
              </button>
            ))}
          </div>

          {filtered.length === 0 ? (
            <div className="border border-slate-200 bg-brand-surface p-12 text-center text-sm text-slate-600">
              No projects match this sector filter yet.
            </div>
          ) : (
            <div className="grid gap-10 md:grid-cols-2">
              {filtered.map((project) => (
                <Link key={project.id} to={`/portfolio/${project.slug}`} className="group block border border-slate-200 bg-white">
                  <SafeImage
                    src={project.imageUrl}
                    alt={project.title}
                    containerClassName="aspect-[16/9] w-full overflow-hidden bg-slate-100"
                    className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.02]"
                  />
                  <div className="p-7">
                    <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                      <span>{project.clientName}</span>
                      <span aria-hidden="true">·</span>
                      <span className="tabular-nums">{project.year}</span>
                      {project.outcomeMetric && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span className="font-mono font-semibold text-[#2563EB]">{project.outcomeMetric}</span>
                        </>
                      )}
                    </div>
                    <h2 className="mt-2.5 text-xl font-bold text-brand-primary group-hover:text-[#2563EB]">
                      {project.title}
                    </h2>
                    <p className="mt-2 text-sm leading-relaxed text-slate-600">{project.summary}</p>
                    <span className="mt-5 inline-flex items-center gap-2 text-sm font-semibold text-brand-primary">
                      Read project brief
                      <ArrowRight className="h-4 w-4" />
                    </span>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>
      </section>
    </>
  );
}

export function PortfolioDetailPage() {
  const { slug } = useParams();
  const { portfolio } = useSite();
  const project = portfolio.find((p) => p.slug === slug);

  if (!project) {
    return (
      <section className="mx-auto max-w-4xl px-6 py-24 text-center">
        <h1 className="text-3xl font-bold text-brand-primary">Project not found</h1>
        <Link to="/portfolio" className="mt-6 inline-block bg-brand-primary px-6 py-3 text-sm font-semibold text-white">
          Return to Portfolio
        </Link>
      </section>
    );
  }

  return (
    <>
      <SeoHead
        title={project.title}
        description={project.summary}
        path={`/portfolio/${project.slug}`}
        ogImage={project.imageUrl}
      />
      <PageHeader
        title={project.title}
        description={project.summary}
        breadcrumbs={[{ label: 'Portfolio', to: '/portfolio' }, { label: project.title }]}
        kicker={`${project.clientName || 'Demo Client'} · ${project.year || '2026'}`}
      />
      <section className="py-16 lg:py-24">
        <div className="mx-auto max-w-5xl px-6 lg:px-8">
          <SafeImage
            src={project.imageUrl}
            alt={project.title}
            containerClassName="aspect-[16/9] w-full overflow-hidden bg-slate-100"
          />
          {project.outcomeMetric && (
            <div className="mt-8 border border-slate-200 bg-brand-surface px-6 py-5 flex flex-wrap items-center justify-between gap-4">
              <span className="text-sm font-medium text-slate-600">Headline Outcome (Illustrative Demo)</span>
              <span className="font-mono text-xl font-semibold text-brand-primary">{project.outcomeMetric}</span>
            </div>
          )}

          <div className="mt-12 grid gap-10 md:grid-cols-3">
            <div>
              <h2 className="text-lg font-bold text-brand-primary">Challenge</h2>
              <p className="mt-3 text-sm leading-relaxed text-slate-600">{project.challenge}</p>
            </div>
            <div>
              <h2 className="text-lg font-bold text-brand-primary">Proposed Solution</h2>
              <p className="mt-3 text-sm leading-relaxed text-slate-600">{project.solution}</p>
            </div>
            <div>
              <h2 className="text-lg font-bold text-brand-primary">Verified Results (Demo)</h2>
              <p className="mt-3 text-sm leading-relaxed text-slate-600">{project.results}</p>
            </div>
          </div>

          <div className="mt-14 border-t border-slate-200 pt-8 flex flex-wrap gap-4">
            <Link to="/request-quote" className="bg-brand-primary px-6 py-3 text-sm font-semibold text-white">
              Request Similar Scope
            </Link>
            <Link to="/case-studies" className="border border-slate-300 px-6 py-3 text-sm font-semibold text-[#102A43]">
              Explore Case Studies
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}

export function CaseStudiesListPage() {
  const { caseStudies } = useSite();

  return (
    <>
      <SeoHead
        title="Case Studies"
        description="In-depth fictional demonstration case studies covering logistics turnaround, capital governance, and quote-to-cash systems."
        path="/case-studies"
      />
      <PageHeader
        title="Case Studies"
        description="Deep-dive demonstration records outlining operational problems, deployed solutions, and illustrative metrics."
        breadcrumbs={[{ label: 'Case Studies' }]}
        kicker="Evidence Archive · Fictional Demo"
      />
      <section className="py-16 lg:py-24">
        <div className="mx-auto max-w-7xl space-y-12 px-6 lg:px-8">
          {caseStudies.map((cs) => (
            <article key={cs.id} className="grid items-stretch border border-slate-200 bg-white lg:grid-cols-12">
              <div className="lg:col-span-5">
                <SafeImage
                  src={cs.imageUrl}
                  alt={cs.title}
                  containerClassName="aspect-[16/10] w-full overflow-hidden lg:h-full"
                />
              </div>
              <div className="flex flex-col justify-between p-8 lg:col-span-7 lg:p-10">
                <div>
                  <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                    <span>{cs.clientName}</span>
                    {cs.outcomeMetric && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span className="font-mono font-semibold text-[#2563EB]">{cs.outcomeMetric}</span>
                      </>
                    )}
                  </div>
                  <h2 className="mt-3 text-2xl font-bold text-brand-primary">{cs.title}</h2>
                  <p className="mt-3 text-sm leading-relaxed text-slate-600">{cs.summary}</p>
                </div>
                <div className="mt-8">
                  <Link
                    to={`/case-studies/${cs.slug}`}
                    className="inline-flex items-center gap-2 text-sm font-semibold text-brand-primary hover:text-[#2563EB]"
                  >
                    Read full case study
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                </div>
              </div>
            </article>
          ))}
        </div>
      </section>
    </>
  );
}

export function CaseStudyDetailPage() {
  const { slug } = useParams();
  const { caseStudies } = useSite();
  const study = caseStudies.find((c) => c.slug === slug);

  if (!study) {
    return (
      <section className="mx-auto max-w-4xl px-6 py-24 text-center">
        <h1 className="text-3xl font-bold text-brand-primary">Case study not found</h1>
        <Link to="/case-studies" className="mt-6 inline-block bg-brand-primary px-6 py-3 text-sm font-semibold text-white">
          All Case Studies
        </Link>
      </section>
    );
  }

  return (
    <>
      <SeoHead
        title={study.title}
        description={study.summary}
        path={`/case-studies/${study.slug}`}
        ogImage={study.imageUrl}
      />
      <PageHeader
        title={study.title}
        description={study.summary}
        breadcrumbs={[{ label: 'Case Studies', to: '/case-studies' }, { label: study.title }]}
        kicker={study.clientName}
      />
      <section className="py-16 lg:py-24">
        <div className="mx-auto max-w-4xl px-6 lg:px-8">
          <SafeImage
            src={study.imageUrl}
            alt={study.title}
            containerClassName="aspect-[16/9] w-full overflow-hidden bg-slate-100"
          />

          <div className="mt-12 space-y-10">
            <div>
              <h2 className="text-xl font-bold text-brand-primary">01. The Challenge</h2>
              <p className="mt-3 text-base leading-relaxed text-slate-600">{study.challenge}</p>
            </div>
            <div>
              <h2 className="text-xl font-bold text-brand-primary">02. The Solution</h2>
              <p className="mt-3 text-base leading-relaxed text-slate-600">{study.solution}</p>
            </div>
            <div>
              <h2 className="text-xl font-bold text-brand-primary">03. Verified Results (Illustrative Demo)</h2>
              <p className="mt-3 text-base leading-relaxed text-slate-600">{study.verifiedResults}</p>
            </div>
            {study.quote && (
              <figure className="border border-slate-200 bg-brand-surface p-8">
                <blockquote className="text-base font-medium leading-relaxed text-[#102A43]">
                  “{study.quote}”
                </blockquote>
                <figcaption className="mt-4 text-xs text-slate-500">{study.quoteAuthor}</figcaption>
              </figure>
            )}
          </div>
        </div>
      </section>
    </>
  );
}

import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowRight, ChevronDown, Download } from 'lucide-react';
import { NewsletterForm } from '../components/NewsletterForm';
import { PageHeader } from '../components/PageHeader';
import { SafeImage } from '../components/SafeImage';
import { SeoHead } from '../components/SeoHead';
import { useSite } from '../context/SiteContext';
import { downloadTextAsset } from '../lib/validation';

export function BlogListPage() {
  const { blogPosts } = useSite();
  const categories = ['All', ...Array.from(new Set(blogPosts.map((p) => p.category || 'Insights')))];
  const [selected, setSelected] = useState('All');

  const filtered =
    selected === 'All'
      ? blogPosts
      : blogPosts.filter((p) => (p.category || 'Insights') === selected);

  return (
    <>
      <SeoHead
        title="Insights & Blog"
        description="Executive commentary on corporate strategy, commercial funnels, and operational discipline."
        path="/blog"
      />
      <PageHeader
        title="Insights & Briefings"
        description="Practical perspectives on strategy execution, digital systems, and resilient B2B operations."
        breadcrumbs={[{ label: 'Insights' }]}
        kicker="Editorial Archive"
      />
      <section className="py-16 lg:py-24">
        <div className="mx-auto max-w-7xl px-6 lg:px-8">
          <div className="mb-10 flex flex-wrap gap-2">
            {categories.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setSelected(cat)}
                className={`border px-4 py-2 text-xs font-semibold ${
                  selected === cat
                    ? 'border-brand-primary bg-brand-primary text-white'
                    : 'border-slate-300 bg-white text-slate-700 hover:border-brand-primary'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          <div className="grid gap-10 md:grid-cols-3">
            {filtered.map((post) => (
              <article key={post.id} className="flex flex-col border border-slate-200 bg-white">
                <SafeImage
                  src={post.imageUrl}
                  alt={post.title}
                  containerClassName="aspect-[16/10] w-full overflow-hidden bg-slate-100"
                />
                <div className="flex flex-1 flex-col p-6">
                  <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                    <span>{post.category || 'Insights'}</span>
                    <span aria-hidden="true">·</span>
                    <span className="tabular-nums">{post.publishedAt}</span>
                    {post.readTime && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span>{post.readTime}</span>
                      </>
                    )}
                  </div>
                  <h2 className="mt-3 text-lg font-bold leading-snug text-brand-primary">
                    <Link to={`/blog/${post.slug}`} className="hover:text-[#2563EB]">
                      {post.title}
                    </Link>
                  </h2>
                  <p className="mt-2.5 flex-1 text-sm leading-relaxed text-slate-600">{post.excerpt}</p>
                  <Link
                    to={`/blog/${post.slug}`}
                    className="mt-5 inline-flex items-center gap-2 text-sm font-semibold text-brand-primary hover:text-[#2563EB]"
                  >
                    Read article
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                </div>
              </article>
            ))}
          </div>

          <div className="mt-20 border border-slate-200 bg-brand-primary p-10 text-white">
            <div className="grid items-center gap-6 lg:grid-cols-12">
              <div className="lg:col-span-7">
                <h2 className="text-2xl font-bold">Subscribe to our quarterly briefings</h2>
                <p className="mt-2 text-sm text-slate-300">
                  Receive concise advisory notes and operational templates directly by email.
                </p>
              </div>
              <div className="lg:col-span-5">
                <NewsletterForm sourcePage="blog" />
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}

export function BlogDetailPage() {
  const { slug } = useParams();
  const { blogPosts } = useSite();
  const post = blogPosts.find((p) => p.slug === slug);

  if (!post) {
    return (
      <section className="mx-auto max-w-4xl px-6 py-24 text-center">
        <h1 className="text-3xl font-bold text-brand-primary">Article not found</h1>
        <Link to="/blog" className="mt-6 inline-block bg-brand-primary px-6 py-3 text-sm font-semibold text-white">
          All Articles
        </Link>
      </section>
    );
  }

  return (
    <>
      <SeoHead
        title={post.title}
        description={post.excerpt}
        path={`/blog/${post.slug}`}
        ogImage={post.imageUrl}
      />
      <PageHeader
        title={post.title}
        description={post.excerpt}
        breadcrumbs={[{ label: 'Insights', to: '/blog' }, { label: post.title }]}
        kicker={`${post.category || 'Insights'} · ${post.publishedAt || ''} · ${post.readTime || ''}`}
      />
      <article className="py-16 lg:py-24">
        <div className="mx-auto max-w-3xl px-6 lg:px-8">
          <SafeImage
            src={post.imageUrl}
            alt={post.title}
            containerClassName="aspect-[16/9] w-full overflow-hidden bg-slate-100"
          />
          <div className="mt-6 border-b border-slate-200 pb-6 text-sm text-slate-600">
            Written by <span className="font-semibold text-[#102A43]">{post.authorName || 'Editorial Team'}</span>
            {post.authorRole ? ` · ${post.authorRole}` : ''}
          </div>
          <div className="mt-8 space-y-5 text-base leading-relaxed text-slate-700">
            {post.content.split('\n\n').map((para, i) => (
              <p key={i}>{para}</p>
            ))}
          </div>
          <div className="mt-14 border-t border-slate-200 pt-8">
            <Link to="/blog" className="text-sm font-semibold text-brand-primary hover:text-[#2563EB]">
              ← Back to all insights
            </Link>
          </div>
        </div>
      </article>
    </>
  );
}

export function ResourcesPage() {
  const { resources, settings, services, industries } = useSite();

  const handleDownloadProfile = (title: string, category: string) => {
    const content = [
      `${settings.companyName} — ${title}`,
      `Category: ${category}`,
      `Generated from BusinessCore by Olivier De Pro Digital Marketing Agency`,
      '',
      'NOTICE: Fictional demonstration document.',
      settings.demoNotice || '',
      '',
      `Tagline: ${settings.tagline || ''}`,
      `Email: ${settings.email}`,
      `Phone: ${settings.phone || ''}`,
      `Address: ${settings.address || ''}`,
      `Registration: ${settings.registrationNumber || ''}`,
      '',
      'CORE SERVICES',
      ...services.map((s, i) => `${i + 1}. ${s.title} (${s.pricingRange || 'Custom'}) — ${s.summary}`),
      '',
      'INDUSTRIES',
      ...industries.map((ind) => `- ${ind.title}: ${ind.summary}`),
    ].join('\n');

    downloadTextAsset(
      `${settings.shortName.toLowerCase().replace(/[^a-z0-9]/g, '-')}-${title.toLowerCase().replace(/[^a-z0-9]+/g, '-').slice(0, 40)}.txt`,
      content,
    );
  };

  return (
    <>
      <SeoHead
        title="Resources & Company Profile"
        description="Download the company profile, operational templates, and RFP readiness checklists."
        path="/resources"
      />
      <PageHeader
        title="Resources & Downloads"
        description="Structured reference documents, checklists, and our downloadable corporate profile."
        breadcrumbs={[{ label: 'Resources' }]}
        kicker="Resource Library"
      />
      <section className="py-16 lg:py-24">
        <div className="mx-auto max-w-7xl px-6 lg:px-8">
          <div className="grid gap-6 md:grid-cols-2">
            {resources.map((res) => (
              <div key={res.id} className="flex flex-col justify-between border border-slate-200 bg-white p-8">
                <div>
                  <div className="flex items-center gap-2 text-xs text-slate-500">
                    <span>{res.category}</span>
                    {res.fileFormat && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span>{res.fileFormat}</span>
                      </>
                    )}
                    {res.fileSize && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span className="tabular-nums">{res.fileSize}</span>
                      </>
                    )}
                  </div>
                  <h2 className="mt-3 text-xl font-bold text-brand-primary">{res.title}</h2>
                  <p className="mt-2.5 text-sm leading-relaxed text-slate-600">{res.description}</p>
                </div>
                <div className="mt-6">
                  <button
                    type="button"
                    onClick={() => handleDownloadProfile(res.title, res.category)}
                    className="inline-flex items-center gap-2 border border-brand-primary px-5 py-2.5 text-sm font-semibold text-brand-primary transition-colors hover:bg-brand-primary hover:text-white"
                  >
                    <Download className="h-4 w-4" />
                    Download Profile Pack
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}

export function FaqPage() {
  const { faqs } = useSite();
  const [openId, setOpenId] = useState<string | null>(faqs[0]?.id || null);

  return (
    <>
      <SeoHead
        title="Frequently Asked Questions"
        description="Answers covering the BusinessCore template, security architecture, CMS roles, and enquiry workflows."
        path="/faq"
      />
      <PageHeader
        title="Frequently Asked Questions"
        description="Clear answers on our demonstration setup, security protections, and central customisation model."
        breadcrumbs={[{ label: 'FAQ' }]}
        kicker="Help & Reference"
      />
      <section className="py-16 lg:py-24">
        <div className="mx-auto max-w-4xl px-6 lg:px-8">
          <div className="divide-y divide-slate-200 border-y border-slate-200">
            {faqs.map((faq) => {
              const isOpen = openId === faq.id;
              return (
                <div key={faq.id}>
                  <button
                    type="button"
                    onClick={() => setOpenId(isOpen ? null : faq.id)}
                    aria-expanded={isOpen}
                    className="flex w-full items-center justify-between gap-4 py-6 text-left"
                  >
                    <div>
                      <span className="block text-xs text-slate-500">{faq.category || 'General'}</span>
                      <span className="mt-1 block text-lg font-semibold text-brand-primary">{faq.question}</span>
                    </div>
                    <ChevronDown className={`h-5 w-5 shrink-0 text-slate-500 transition-transform ${isOpen ? 'rotate-180' : ''}`} />
                  </button>
                  {isOpen && (
                    <div className="pb-6 pr-8 text-sm leading-relaxed text-slate-600">{faq.answer}</div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </section>
    </>
  );
}

import { Link } from 'react-router-dom';
import { ArrowRight, Check } from 'lucide-react';
import { PageHeader } from '../components/PageHeader';
import { SafeImage } from '../components/SafeImage';
import { SeoHead } from '../components/SeoHead';
import { GENERATED_IMAGES } from '../config/images';
import { useSite } from '../context/SiteContext';

function AboutSubNav({ current }: { current: string }) {
  const links = [
    { label: 'Overview', to: '/about' },
    { label: 'Our Story', to: '/about/our-story' },
    { label: 'Mission & Vision', to: '/about/mission-vision' },
    { label: 'Leadership Team', to: '/about/team' },
    { label: 'Why Choose Us', to: '/about/why-choose-us' },
  ];
  return (
    <div className="border-b border-slate-200 bg-white">
      <div className="mx-auto flex max-w-7xl gap-6 overflow-x-auto px-6 lg:px-8">
        {links.map((item) => (
          <Link
            key={item.to}
            to={item.to}
            className={`shrink-0 whitespace-nowrap border-b-2 py-4 text-sm font-medium transition-colors ${
              current === item.to
                ? 'border-brand-accent text-brand-primary'
                : 'border-transparent text-slate-600 hover:text-brand-primary'
            }`}
          >
            {item.label}
          </Link>
        ))}
      </div>
    </div>
  );
}

export function AboutOverviewPage() {
  const { settings } = useSite();
  return (
    <>
      <SeoHead
        title="About Us"
        description={`Overview of ${settings.companyName} and the BusinessCore template architecture.`}
        path="/about"
      />
      <PageHeader
        title={`About ${settings.companyName}`}
        description="Structured advisory, operational engineering, and commercial systems demonstrated on the reusable BusinessCore platform."
        breadcrumbs={[{ label: 'About Us' }]}
        kicker="Company Overview · Demonstration Profile"
      />
      <AboutSubNav current="/about" />
      <section className="py-16 lg:py-24">
        <div className="mx-auto grid max-w-7xl items-stretch gap-12 px-6 lg:grid-cols-12 lg:px-8">
          <div className="flex flex-col justify-center lg:col-span-6">
            <h2 className="text-3xl font-bold tracking-tight text-brand-primary">
              Designed for commercial credibility and rapid rebranding
            </h2>
            <p className="mt-5 text-base leading-relaxed text-slate-600">
              {settings.demoNotice}
            </p>
            <p className="mt-4 text-base leading-relaxed text-slate-600">
              In production client deployments, Olivier De Pro Digital Marketing Agency customises branding colours, typography, services, industry playbooks, photography, registration details, and SEO metadata directly inside the central CMS without rewriting page code.
            </p>
            <div className="mt-8 grid gap-4 border-t border-slate-200 pt-6 sm:grid-cols-2">
              <div>
                <div className="text-sm font-semibold text-brand-primary">Locations (Demo)</div>
                <p className="mt-1 text-sm text-slate-600">{settings.locationsSummary}</p>
              </div>
              <div>
                <div className="text-sm font-semibold text-brand-primary">Registration</div>
                <p className="mt-1 font-mono text-sm text-slate-600">{settings.registrationNumber}</p>
              </div>
            </div>
          </div>
          <div className="lg:col-span-6">
            <SafeImage
              src={GENERATED_IMAGES.aboutStrategy}
              alt="Executive advisors in conference meeting"
              containerClassName="aspect-[4/3] w-full overflow-hidden lg:h-full"
            />
          </div>
        </div>
      </section>
    </>
  );
}

export function OurStoryPage() {
  const { settings } = useSite();
  const chapters = [
    { year: 'Chapter 01', title: 'Foundations in operational discipline', text: 'Meridian Business Solutions was created as a fictional demonstration practice modelled after European mid-market advisories that combine strategic planning with hands-on systems implementation.' },
    { year: 'Chapter 02', title: 'Bridging operations and digital pipelines', text: 'Modern buyers expect responsive quotation workflows, transparent case evidence, and clear governance documentation before signing multi-quarter engagements.' },
    { year: 'Chapter 03', title: 'Powered by BusinessCore architecture', text: 'Built by Olivier De Pro Digital Marketing Agency, this multi-page website separates content, branding, and lead capture logic so agencies can deploy bespoke client portals cleanly.' },
  ];

  return (
    <>
      <SeoHead
        title="Our Story"
        description={`The story and template origins of ${settings.companyName}.`}
        path="/about/our-story"
      />
      <PageHeader
        title="Our Story"
        description="Illustrative corporate history demonstrating how editorial storytelling and template reusability come together."
        breadcrumbs={[{ label: 'About Us', to: '/about' }, { label: 'Our Story' }]}
      />
      <AboutSubNav current="/about/our-story" />
      <section className="py-16 lg:py-24">
        <div className="mx-auto max-w-4xl px-6 lg:px-8">
          <div className="space-y-12 divide-y divide-slate-200">
            {chapters.map((chapter) => (
              <div key={chapter.year} className="pt-10 first:pt-0">
                <p className="font-mono text-xs font-medium text-[#2563EB]">{chapter.year}</p>
                <h2 className="mt-2 text-2xl font-bold text-brand-primary">{chapter.title}</h2>
                <p className="mt-3 text-base leading-relaxed text-slate-600">{chapter.text}</p>
              </div>
            ))}
          </div>
          <div className="mt-12 border-t border-slate-200 pt-8">
            <Link to="/about/mission-vision" className="inline-flex items-center gap-2 text-sm font-semibold text-brand-primary hover:text-[#2563EB]">
              Read our Mission & Vision
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}

export function MissionVisionPage() {
  const principles = [
    { title: 'Clarity over jargon', desc: 'Recommendations are written in direct business language with explicit owners, budgets, and timelines.' },
    { title: 'Evidence-led prioritisation', desc: 'We map baseline cycle times and unit costs before proposing software or staffing changes.' },
    { title: 'Security by default', desc: 'Customer enquiries, applicant files, and internal controls respect strict role-based boundaries.' },
    { title: 'Sustainable handover', desc: 'Every engagement ships with clear documentation so internal teams remain self-sufficient.' },
  ];

  return (
    <>
      <SeoHead
        title="Mission & Vision"
        description="Our mission, vision, and operating principles."
        path="/about/mission-vision"
      />
      <PageHeader
        title="Mission & Vision"
        description="How we frame advisory decisions, commercial accountability, and client enablement."
        breadcrumbs={[{ label: 'About Us', to: '/about' }, { label: 'Mission & Vision' }]}
      />
      <AboutSubNav current="/about/mission-vision" />
      <section className="py-16 lg:py-24">
        <div className="mx-auto max-w-7xl px-6 lg:px-8">
          <div className="grid gap-px border border-slate-200 bg-slate-200 md:grid-cols-2">
            <div className="bg-white p-10">
              <p className="font-mono text-xs font-medium text-[#2563EB]">Mission</p>
              <h2 className="mt-3 text-2xl font-bold text-brand-primary">
                Turn complex operational challenges into repeatable, measurable systems.
              </h2>
              <p className="mt-4 text-sm leading-relaxed text-slate-600">
                We equip mid-market leadership teams with clean processes, dependable commercial pipelines, and practical governance frameworks that hold up under real growth pressure.
              </p>
            </div>
            <div className="bg-brand-surface p-10">
              <p className="font-mono text-xs font-medium text-[#2563EB]">Vision</p>
              <h2 className="mt-3 text-2xl font-bold text-brand-primary">
                Set the benchmark for transparent, accountable corporate advisory.
              </h2>
              <p className="mt-4 text-sm leading-relaxed text-slate-600">
                Every business deserves executive-grade digital presence and structured operational visibility without unnecessary enterprise bureaucracy.
              </p>
            </div>
          </div>

          <div className="mt-16 grid gap-8 md:grid-cols-2 lg:grid-cols-4">
            {principles.map((p, idx) => (
              <div key={p.title} className="border-t border-slate-200 pt-6">
                <span className="font-mono text-xs text-slate-500">0{idx + 1}.</span>
                <h3 className="mt-2 text-lg font-bold text-brand-primary">{p.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-600">{p.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}

export function TeamPage() {
  const { team } = useSite();
  return (
    <>
      <SeoHead
        title="Leadership Team"
        description="Meet the fictional demonstration leadership team of Meridian Business Solutions."
        path="/about/team"
      />
      <PageHeader
        title="Leadership Team"
        description="Fictional demonstration leadership profiles editable from the CMS Team module."
        breadcrumbs={[{ label: 'About Us', to: '/about' }, { label: 'Leadership Team' }]}
      />
      <AboutSubNav current="/about/team" />
      <section className="py-16 lg:py-24">
        <div className="mx-auto max-w-7xl px-6 lg:px-8">
          <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-4">
            {team.map((member) => (
              <article key={member.id} className="flex flex-col border border-slate-200 bg-white">
                {member.imageUrl ? (
                  <SafeImage
                    src={member.imageUrl}
                    alt={member.name}
                    containerClassName="aspect-[3/4] w-full overflow-hidden bg-slate-100"
                  />
                ) : (
                  <div className="flex aspect-[3/4] w-full flex-col items-center justify-center bg-gradient-to-br from-[#102A43] to-[#244E78] p-6 text-center text-white">
                    <span className="font-brand-display text-4xl font-bold tracking-tight text-[#F5A623]">
                      {member.name
                        .split(' ')
                        .map((n) => n[0])
                        .join('')
                        .slice(0, 2)}
                    </span>
                    <span className="mt-3 text-xs text-slate-200">{member.department || 'Advisory'}</span>
                  </div>
                )}
                <div className="flex flex-1 flex-col p-6">
                  <p className="text-xs text-slate-500">{member.department || 'Leadership'}</p>
                  <h2 className="mt-1 text-lg font-bold text-brand-primary">{member.name}</h2>
                  <p className="text-sm font-medium text-[#2563EB]">{member.role}</p>
                  {member.bio && <p className="mt-3 text-sm leading-relaxed text-slate-600">{member.bio}</p>}
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}

export function WhyChooseUsPage() {
  const advantages = [
    { title: 'Commercial-First Architecture', detail: 'Every page guides visitors toward concrete enquiry actions—requesting a quote, scheduling a consultation, or contacting via WhatsApp.' },
    { title: 'Centralised Brand Customisation', detail: 'Update company name, palette, typography, contact data, and SEO metadata once to propagate changes across all pages.' },
    { title: 'Role-Based CMS Security', detail: 'Administrative controls distinguish between Administrator, Editor, and Viewer accounts with server-enforced database rules.' },
    { title: 'Search-Ready Structure', detail: 'Dedicated URLs, clean heading hierarchy, canonical links, OpenGraph tags, and structured JSON-LD data on every public route.' },
    { title: 'Built-In CRM Pipeline', detail: 'Enquiries land directly in a six-stage sales pipeline with notes, estimated deal values, and one-click CSV export.' },
    { title: 'Reusable Deployment Model', detail: 'Clean separation between configuration, demo content, and application code makes client duplication straightforward.' },
  ];

  return (
    <>
      <SeoHead
        title="Why Choose Us"
        description="Operational, architectural, and commercial advantages of Meridian Business Solutions and BusinessCore."
        path="/about/why-choose-us"
      />
      <PageHeader
        title="Why Choose Us"
        description="Six practical advantages that distinguish our advisory delivery and digital platform architecture."
        breadcrumbs={[{ label: 'About Us', to: '/about' }, { label: 'Why Choose Us' }]}
      />
      <AboutSubNav current="/about/why-choose-us" />
      <section className="py-16 lg:py-24">
        <div className="mx-auto max-w-7xl px-6 lg:px-8">
          <div className="grid gap-10 md:grid-cols-2 lg:grid-cols-3">
            {advantages.map((adv) => (
              <div key={adv.title} className="border-t border-slate-200 pt-6">
                <div className="mb-3 flex h-8 w-8 items-center justify-center bg-[#F4F6F8] text-[#2563EB]">
                  <Check className="h-4 w-4" />
                </div>
                <h2 className="text-lg font-bold text-brand-primary">{adv.title}</h2>
                <p className="mt-2.5 text-sm leading-relaxed text-slate-600">{adv.detail}</p>
              </div>
            ))}
          </div>
          <div className="mt-14 border-t border-slate-200 pt-10">
            <Link
              to="/request-quote"
              className="inline-flex items-center gap-2 bg-brand-primary px-6 py-3 text-sm font-semibold text-white hover:opacity-90"
            >
              Request a Quote
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}

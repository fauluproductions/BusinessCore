import { Link } from 'react-router-dom';
import { ChevronRight } from 'lucide-react';

interface Breadcrumb {
  label: string;
  to?: string;
}

interface PageHeaderProps {
  title: string;
  description: string;
  breadcrumbs?: Breadcrumb[];
  kicker?: string;
  dark?: boolean;
}

export function PageHeader({ title, description, breadcrumbs = [], kicker, dark = true }: PageHeaderProps) {
  return (
    <section
      className={
        dark
          ? 'border-b border-white/10 bg-brand-primary py-14 text-white lg:py-20'
          : 'border-b border-slate-200 bg-brand-surface py-14 text-[#102A43] lg:py-20'
      }
    >
      <div className="mx-auto max-w-7xl px-6 lg:px-8">
        {breadcrumbs.length > 0 && (
          <nav aria-label="Breadcrumb" className="mb-6 flex flex-wrap items-center gap-2 text-xs">
            <Link to="/" className={dark ? 'text-slate-300 hover:text-white' : 'text-slate-600 hover:text-[#102A43]'}>
              Home
            </Link>
            {breadcrumbs.map((bc) => (
              <span key={bc.label} className="flex items-center gap-2">
                <ChevronRight className={dark ? 'h-3.5 w-3.5 text-slate-400' : 'h-3.5 w-3.5 text-slate-400'} />
                {bc.to ? (
                  <Link to={bc.to} className={dark ? 'text-slate-300 hover:text-white' : 'text-slate-600 hover:text-[#102A43]'}>
                    {bc.label}
                  </Link>
                ) : (
                  <span className={dark ? 'text-[#F5A623]' : 'font-medium text-[#102A43]'}>{bc.label}</span>
                )}
              </span>
            ))}
          </nav>
        )}

        {kicker && (
          <p className={dark ? 'mb-3 text-sm font-medium text-[#F5A623]' : 'mb-3 text-sm font-medium text-[#2563EB]'}>
            {kicker}
          </p>
        )}
        <h1 className="max-w-3xl text-3xl font-bold tracking-tight sm:text-4xl lg:text-5xl">{title}</h1>
        <p className={dark ? 'mt-4 max-w-2xl text-base leading-relaxed text-slate-200 lg:text-lg' : 'mt-4 max-w-2xl text-base leading-relaxed text-slate-600 lg:text-lg'}>
          {description}
        </p>
      </div>
    </section>
  );
}

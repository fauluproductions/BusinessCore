import { useState, type FormEvent } from 'react';
import { CheckCircle2 } from 'lucide-react';
import { submitNewsletterSubscriber } from '../lib/firestoreApi';
import { isValidEmail } from '../lib/validation';

export function NewsletterForm({ sourcePage = 'footer' }: { sourcePage?: string }) {
  const [email, setEmail] = useState('');
  const [companyTrap, setCompanyTrap] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError('');

    // Honeypot anti-spam trap
    if (companyTrap.trim()) {
      setSubmitted(true);
      return;
    }

    if (!isValidEmail(email)) {
      setError('Please enter a valid business email address.');
      return;
    }

    setSubmitting(true);
    try {
      await submitNewsletterSubscriber({
        email: email.trim(),
        sourcePage,
      });
      setSubmitted(true);
      setEmail('');
    } catch {
      setError('Subscription could not be saved right now. Please try again later.');
    } finally {
      setSubmitting(false);
    }
  };

  if (submitted) {
    return (
      <div className="flex items-center gap-2 text-sm text-emerald-300">
        <CheckCircle2 className="h-4 w-4 shrink-0" />
        <span>Subscribed to quarterly briefings.</span>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-2">
      <div className="hidden" aria-hidden="true">
        <label htmlFor="newsletter-company-trap">Leave blank</label>
        <input
          id="newsletter-company-trap"
          type="text"
          tabIndex={-1}
          autoComplete="off"
          value={companyTrap}
          onChange={(e) => setCompanyTrap(e.target.value)}
        />
      </div>
      <div className="flex flex-col gap-2 sm:flex-row">
        <label htmlFor={`newsletter-${sourcePage}`} className="sr-only">
          Email address
        </label>
        <input
          id={`newsletter-${sourcePage}`}
          type="email"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="you@company.com"
          className="min-w-0 flex-1 border border-white/20 bg-white/10 px-3.5 py-2 text-sm text-white placeholder:text-slate-300 focus:border-[#F5A623] focus:outline-none"
        />
        <button
          type="submit"
          disabled={submitting}
          className="shrink-0 whitespace-nowrap bg-[#F5A623] px-4 py-2 text-sm font-semibold text-[#102A43] transition-colors hover:bg-[#E0961A] disabled:opacity-60"
        >
          {submitting ? 'Saving...' : 'Subscribe'}
        </button>
      </div>
      {error && <p className="text-xs text-amber-300">{error}</p>}
    </form>
  );
}

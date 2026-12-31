import { useState, type FormEvent } from 'react';
import { CheckCircle2 } from 'lucide-react';
import { useSite } from '../context/SiteContext';
import { submitPublicLead } from '../lib/firestoreApi';
import { isValidEmail } from '../lib/validation';
import type { LeadType } from '../types/cms';

interface LeadFormProps {
  type: LeadType;
  defaultServiceSlug?: string;
  submitLabel?: string;
  sourcePage: string;
  compact?: boolean;
  showBudget?: boolean;
  showPreferredDate?: boolean;
}

export function LeadForm({
  type,
  defaultServiceSlug = '',
  submitLabel = 'Submit Enquiry',
  sourcePage,
  compact = false,
  showBudget = false,
  showPreferredDate = false,
}: LeadFormProps) {
  const { services } = useSite();
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [company, setCompany] = useState('');
  const [serviceSlug, setServiceSlug] = useState(defaultServiceSlug);
  const [budget, setBudget] = useState('');
  const [preferredDate, setPreferredDate] = useState('');
  const [message, setMessage] = useState('');
  const [honeypot, setHoneypot] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submittedRef, setSubmittedRef] = useState<string | null>(null);
  const [error, setError] = useState('');

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError('');

    if (honeypot.trim()) {
      setSubmittedRef('DEMO-RECEIVED');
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
    if (message.trim().length < 5) {
      setError('Please share a brief description of your enquiry (at least 5 characters).');
      return;
    }

    setSubmitting(true);
    try {
      const id = await submitPublicLead({
        type,
        fullName,
        email,
        phone,
        company,
        serviceSlug,
        budget,
        preferredDate,
        message,
        sourcePage,
      });
      setSubmittedRef(id.slice(0, 12).toUpperCase());
      setFullName('');
      setEmail('');
      setPhone('');
      setCompany('');
      setBudget('');
      setPreferredDate('');
      setMessage('');
    } catch {
      setError('Your enquiry could not be submitted right now. Please try again or reach us via email or WhatsApp.');
    } finally {
      setSubmitting(false);
    }
  };

  if (submittedRef) {
    return (
      <div className="border border-emerald-200 bg-emerald-50 p-6 text-[#102A43]">
        <div className="flex items-start gap-3">
          <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-700" />
          <div>
            <h3 className="text-base font-semibold">Enquiry received</h3>
            <p className="mt-1.5 text-sm leading-relaxed text-slate-700">
              Thank you for contacting our team. Reference{' '}
              <span className="font-mono text-xs font-semibold">{submittedRef}</span> has been recorded in our CRM pipeline. Our target response window is within 1 business day.
            </p>
            <button
              type="button"
              onClick={() => setSubmittedRef(null)}
              className="mt-4 text-sm font-medium text-[#2563EB] hover:underline"
            >
              Submit another enquiry
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-5">
      <div className="hidden" aria-hidden="true">
        <label htmlFor="website-url-trap">Website</label>
        <input
          id="website-url-trap"
          type="text"
          tabIndex={-1}
          autoComplete="off"
          value={honeypot}
          onChange={(e) => setHoneypot(e.target.value)}
        />
      </div>

      <div className={`grid gap-5 ${compact ? 'grid-cols-1' : 'sm:grid-cols-2'}`}>
        <div>
          <label className="mb-1.5 block text-sm font-medium text-[#102A43]">
            Full Name <span className="text-red-600">*</span>
          </label>
          <input
            type="text"
            required
            maxLength={120}
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
            placeholder="Alex Morgan"
            className="w-full border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-[#102A43] focus:border-[#2563EB] focus:outline-none"
          />
        </div>
        <div>
          <label className="mb-1.5 block text-sm font-medium text-[#102A43]">
            Business Email <span className="text-red-600">*</span>
          </label>
          <input
            type="email"
            required
            maxLength={160}
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="alex@company.com"
            className="w-full border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-[#102A43] focus:border-[#2563EB] focus:outline-none"
          />
        </div>
      </div>

      <div className={`grid gap-5 ${compact ? 'grid-cols-1' : 'sm:grid-cols-2'}`}>
        <div>
          <label className="mb-1.5 block text-sm font-medium text-[#102A43]">Company</label>
          <input
            type="text"
            maxLength={140}
            value={company}
            onChange={(e) => setCompany(e.target.value)}
            placeholder="Organisation name"
            className="w-full border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-[#102A43] focus:border-[#2563EB] focus:outline-none"
          />
        </div>
        <div>
          <label className="mb-1.5 block text-sm font-medium text-[#102A43]">Phone / WhatsApp</label>
          <input
            type="tel"
            maxLength={40}
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            placeholder="+44 ..."
            className="w-full border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-[#102A43] focus:border-[#2563EB] focus:outline-none"
          />
        </div>
      </div>

      {(showBudget || showPreferredDate || type === 'quote' || type === 'service' || type === 'consultation') && (
        <div className={`grid gap-5 ${compact ? 'grid-cols-1' : 'sm:grid-cols-2'}`}>
          <div>
            <label className="mb-1.5 block text-sm font-medium text-[#102A43]">Service Area</label>
            <select
              value={serviceSlug}
              onChange={(e) => setServiceSlug(e.target.value)}
              className="w-full border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-[#102A43] focus:border-[#2563EB] focus:outline-none"
            >
              <option value="">General Advisory / Unsure</option>
              {services.map((s) => (
                <option key={s.id} value={s.slug}>
                  {s.title}
                </option>
              ))}
            </select>
          </div>
          {showBudget && (
            <div>
              <label className="mb-1.5 block text-sm font-medium text-[#102A43]">Indicative Budget</label>
              <select
                value={budget}
                onChange={(e) => setBudget(e.target.value)}
                className="w-full border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-[#102A43] focus:border-[#2563EB] focus:outline-none"
              >
                <option value="">Select range</option>
                <option value="Under £10,000">Under £10,000</option>
                <option value="£10,000 – £25,000">£10,000 – £25,000</option>
                <option value="£25,000 – £60,000">£25,000 – £60,000</option>
                <option value="Over £60,000">Over £60,000</option>
              </select>
            </div>
          )}
          {showPreferredDate && (
            <div>
              <label className="mb-1.5 block text-sm font-medium text-[#102A43]">Preferred Consultation Date</label>
              <input
                type="date"
                value={preferredDate}
                onChange={(e) => setPreferredDate(e.target.value)}
                className="w-full border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-[#102A43] focus:border-[#2563EB] focus:outline-none"
              />
            </div>
          )}
        </div>
      )}

      <div>
        <label className="mb-1.5 block text-sm font-medium text-[#102A43]">
          Project Details & Objectives <span className="text-red-600">*</span>
        </label>
        <textarea
          required
          rows={compact ? 3 : 5}
          maxLength={3000}
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          placeholder="Outline your timeline, scope, and key operational goals."
          className="w-full border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-[#102A43] focus:border-[#2563EB] focus:outline-none"
        />
      </div>

      {error && (
        <div role="alert" className="border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">
          {error}
        </div>
      )}

      <div className="flex flex-wrap items-center justify-between gap-4 pt-1">
        <p className="text-xs text-slate-500">
          Protected by input validation and spam filtering. Records are private to authorised staff.
        </p>
        <button
          type="submit"
          disabled={submitting}
          className="whitespace-nowrap bg-brand-primary px-6 py-3 text-sm font-semibold text-white transition-opacity hover:opacity-90 disabled:opacity-60"
        >
          {submitting ? 'Submitting...' : submitLabel}
        </button>
      </div>
    </form>
  );
}

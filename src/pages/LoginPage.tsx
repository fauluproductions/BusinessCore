import { useState } from 'react';
import { Link, Navigate } from 'react-router-dom';
import { Lock, ShieldCheck } from 'lucide-react';
import { SeoHead } from '../components/SeoHead';
import { useAuth } from '../context/AuthContext';
import { useSite } from '../context/SiteContext';

export function LoginPage() {
  const { user, authReady, isStaff, signIn, signOutUser } = useAuth();
  const { settings } = useSite();
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  if (authReady && user && isStaff) {
    return <Navigate to="/admin" replace />;
  }

  const handleSignIn = async () => {
    setError('');
    setBusy(true);
    try {
      await signIn();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Sign-in could not be completed.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <>
      <SeoHead
        title="Staff Sign In"
        description="Secure administration portal sign-in for authorised editors and administrators."
        path="/login"
        noIndex
      />
      <section className="flex min-h-[75vh] items-center justify-center bg-brand-surface px-6 py-20">
        <div className="w-full max-w-md border border-slate-200 bg-white p-8 lg:p-10">
          <div className="mb-6 flex h-11 w-11 items-center justify-center bg-brand-primary text-white">
            <Lock className="h-5 w-5" />
          </div>
          <h1 className="text-2xl font-bold tracking-tight text-brand-primary">
            Administration Sign In
          </h1>
          <p className="mt-2 text-sm leading-relaxed text-slate-600">
            Sign in with an authorised Google account to access the {settings.shortName} CMS, CRM pipeline, and organisation settings.
          </p>

          {user && !isStaff ? (
            <div className="mt-6 space-y-4 border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900">
              <p>
                Signed in as <span className="font-semibold">{user.email}</span>, but this account does not have an active CMS role assigned yet. Contact an Administrator to grant access.
              </p>
              <button
                type="button"
                onClick={() => void signOutUser()}
                className="border border-amber-800 px-4 py-2 text-xs font-semibold text-amber-900 hover:bg-amber-100"
              >
                Sign out
              </button>
            </div>
          ) : (
            <div className="mt-8 space-y-4">
              <button
                type="button"
                onClick={handleSignIn}
                disabled={busy}
                className="flex w-full items-center justify-center gap-2 bg-brand-primary px-5 py-3 text-sm font-semibold text-white transition-opacity hover:opacity-90 disabled:opacity-60"
              >
                <ShieldCheck className="h-4 w-4" />
                {busy ? 'Opening Google Sign-In...' : 'Continue with Google'}
              </button>
              {error && (
                <div role="alert" className="border border-red-200 bg-red-50 px-4 py-3 text-xs text-red-800">
                  {error}
                </div>
              )}
            </div>
          )}

          <div className="mt-8 border-t border-slate-100 pt-5 text-xs text-slate-500">
            <Link to="/" className="hover:text-[#102A43]">
              ← Return to public website
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}

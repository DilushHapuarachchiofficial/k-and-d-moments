import { motion } from 'framer-motion';
import { ArrowLeft, Eye, EyeOff, Lock, ShieldCheck } from 'lucide-react';
import { useState } from 'react';
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom';
import { BrandMark } from '../components/BrandMark.jsx';
import { useAuth } from '../hooks/useAuth.jsx';

export function AdminLogin() {
  const { isAuthenticated, isSupabaseConfigured, signIn, enterPreviewMode } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const from = location.state?.from || '/admin';

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  if (isAuthenticated) {
    return <Navigate to={from} replace />;
  }

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    const res = await signIn({ email, password });
    setSubmitting(false);
    if (res.error) {
      setError(res.error);
      return;
    }
    navigate(from, { replace: true });
  };

  const handlePreviewEnter = () => {
    enterPreviewMode();
    navigate(from, { replace: true });
  };

  return (
    <div className="grid min-h-screen bg-ivory-warm lg:grid-cols-12">
      {/* Left Luxury Editorial Panel */}
      <aside className="relative hidden flex-col justify-between overflow-hidden bg-charcoal p-12 text-ivory-warm lg:col-span-5 lg:flex xl:p-16">
        <div className="pointer-events-none absolute inset-6 border border-gold/20" />
        <div className="pointer-events-none absolute -bottom-32 -right-32 h-96 w-96 rounded-full bg-gold/10 blur-3xl" />

        <div className="relative z-10">
          <BrandMark light showSubtitle />
        </div>

        <div className="relative z-10 max-w-md">
          <div className="mb-5 flex items-center gap-3">
            <span className="h-px w-8 bg-gold" />
            <span className="text-[11px] font-medium uppercase tracking-[0.26em] text-gold-light">
              Studio Portal
            </span>
          </div>
          <h1 className="font-serif text-5xl font-normal leading-[1.05]">
            Private <span className="italic text-gold-light">Atelier</span> Management
          </h1>
          <p className="mt-5 text-[14.5px] leading-[1.85] text-ivory/70">
            Curate event categories, publish digital invitation templates, adjust LKR package
            pricing, and oversee incoming customer orders from one calm workspace.
          </p>
        </div>

        <div className="relative z-10 flex items-center gap-3 border-t border-ivory-warm/10 pt-6 text-[12px] text-ivory/55">
          <ShieldCheck className="h-4 w-4 text-gold" />
          <span>Authorized K &amp; D Designs administrators only</span>
        </div>
      </aside>

      {/* Right Login Form Panel */}
      <main className="flex flex-col justify-between px-6 py-10 sm:px-12 lg:col-span-7 lg:px-16">
        <div className="flex items-center justify-between">
          <div className="lg:hidden">
            <BrandMark />
          </div>
          <Link
            to="/"
            className="inline-flex items-center gap-2 text-[11px] font-medium uppercase tracking-[0.2em] text-graphite transition-colors hover:text-bronze"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Back to Website</span>
          </Link>
        </div>

        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
          className="mx-auto my-12 w-full max-w-md"
        >
          <div className="mb-8">
            <div className="mb-4 flex h-11 w-11 items-center justify-center border border-gold/60 bg-ivory text-bronze">
              <Lock className="h-4 w-4" />
            </div>
            <p className="eyebrow">Administrator Access</p>
            <h2 className="mt-2 font-serif text-4xl font-normal text-charcoal">
              Sign in to <span className="italic text-bronze">Studio</span>
            </h2>
            <p className="mt-2 text-[14px] text-graphite">
              Use your authorised studio email and password to manage K &amp; D Moments.
            </p>
          </div>

          {!isSupabaseConfigured && (
            <div className="mb-6 border border-gold/50 bg-gold-soft/35 p-4 text-[12.5px] leading-relaxed text-charcoal">
              <p className="font-semibold uppercase tracking-[0.14em] text-bronze-deep">
                Local Preview Mode
              </p>
              <p className="mt-1 text-graphite">
                Supabase Auth isn&apos;t connected yet (configured in Phase 6). You can enter Local
                Preview Mode to add Categories, Templates, and Packages right now — changes save in
                your browser and appear immediately on the site.
              </p>
            </div>
          )}

          {error && (
            <div
              role="alert"
              className="mb-5 border border-status-rose/35 bg-status-rose/5 px-4 py-3 text-[13px] text-status-rose"
            >
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-5">
            <div className="space-y-1.5">
              <label
                htmlFor="admin-email"
                className="block text-[11px] font-medium uppercase tracking-[0.2em] text-charcoal/80"
              >
                Email Address
              </label>
              <input
                id="admin-email"
                type="email"
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@domain.com"
                className="w-full border border-beige-muted bg-white px-4 py-3 text-[14px] text-charcoal placeholder:text-graphite-muted/60 focus:border-gold focus:outline-none focus:ring-1 focus:ring-gold"
              />
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="admin-password"
                className="block text-[11px] font-medium uppercase tracking-[0.2em] text-charcoal/80"
              >
                Password
              </label>
              <div className="relative">
                <input
                  id="admin-password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter your password"
                  className="w-full border border-beige-muted bg-white px-4 py-3 pr-11 text-[14px] text-charcoal placeholder:text-graphite-muted/60 focus:border-gold focus:outline-none focus:ring-1 focus:ring-gold"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-graphite hover:text-charcoal"
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="btn-primary w-full disabled:cursor-not-allowed disabled:opacity-60"
            >
              {submitting ? 'Signing In…' : 'Sign In Securely'}
            </button>
          </form>

          {!isSupabaseConfigured && (
            <div className="mt-6">
              <div className="my-5 flex items-center gap-3 text-[11px] uppercase tracking-[0.2em] text-graphite-muted">
                <span className="h-px flex-1 bg-beige-muted" />
                <span>or</span>
                <span className="h-px flex-1 bg-beige-muted" />
              </div>
              <button
                type="button"
                onClick={handlePreviewEnter}
                className="btn-secondary w-full"
              >
                Enter Local Preview Dashboard
              </button>
            </div>
          )}
        </motion.div>

        <p className="text-center text-[11.5px] text-graphite-muted lg:text-left">
          Customers never need an account to order · Protected portal for K &amp; D Moments
        </p>
      </main>
    </div>
  );
}

import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowLeft,
  ArrowRight,
  Calendar,
  ExternalLink,
  MapPin,
  Monitor,
  RotateCcw,
  Smartphone,
  Sparkles,
} from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { PageTransition } from '../components/PageTransition.jsx';
import { useCatalog } from '../hooks/useCatalog.jsx';
import { formatLKR } from '../utils/currency.js';
import { getPackagePricing } from '../utils/pricing.js';

export function TemplatePreview() {
  const { slug } = useParams();
  const { templates, categories, packages } = useCatalog();
  const [device, setDevice] = useState('mobile');
  const [opened, setOpened] = useState(false);
  const [iframeKey, setIframeKey] = useState(0);
  const [iframeLoaded, setIframeLoaded] = useState(false);

  useEffect(() => {
    setIframeLoaded(false);
    setOpened(false);
  }, [slug]);

  const template = templates.find((t) => t.slug === slug && t.isActive);

  if (!template) {
    return (
      <PageTransition>
        <section className="paper-surface flex min-h-[70vh] items-center pb-24 pt-36">
          <div className="container-editorial max-w-xl text-center">
            <p className="eyebrow">Template Unavailable</p>
            <h1 className="mt-4 font-serif text-5xl text-charcoal">
              Design <span className="italic text-bronze">Not Found</span>
            </h1>
            <p className="mt-4 text-[14.5px] text-graphite">
              This template may have been hidden or removed from the collection.
            </p>
            <Link to="/templates" className="btn-primary mt-8">
              <ArrowLeft className="h-4 w-4" />
              <span>Browse Templates</span>
            </Link>
          </div>
        </section>
      </PageTransition>
    );
  }

  const category = categories.find((c) => c.id === template.categoryId);
  const availablePkgs = packages
    .filter(
      (p) =>
        p.isActive &&
        (!template.availablePackageIds?.length || template.availablePackageIds.includes(p.id))
    )
    .sort((a, b) => (a.sortOrder ?? 99) - (b.sortOrder ?? 99));

  const isDarkTheme = template.slug.includes('nocturne') || template.slug.includes('laurel');

  // Safely validate & normalize external live preview URL
  const safePreviewUrl = (() => {
    const raw = (template.previewUrl || '').trim();
    if (!raw) return '';
    try {
      const candidate = /^https?:\/\//i.test(raw) ? raw : `https://${raw}`;
      const parsed = new URL(candidate);
      if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
        return parsed.toString();
      }
      return '';
    } catch {
      return '';
    }
  })();

  const handleOpenPreview = () => {
    setOpened(true);
  };

  const handleReplay = () => {
    if (safePreviewUrl) {
      setIframeLoaded(false);
      setIframeKey((k) => k + 1);
      return;
    }
    setOpened(false);
    setTimeout(() => setOpened(true), 220);
  };

  return (
    <PageTransition>
      <section className="paper-surface pb-20 pt-28 sm:pb-24 sm:pt-32 lg:pb-28 lg:pt-36">
        <div className="container-editorial">
          <Link
            to="/templates"
            className="inline-flex items-center gap-2 text-[10.5px] font-medium uppercase tracking-[0.2em] text-graphite transition-colors hover:text-bronze sm:text-[11px]"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Back to Templates</span>
          </Link>

          <div className="mt-5 grid items-start gap-8 sm:mt-8 lg:grid-cols-12 lg:gap-12">
            {/* Interactive Live Invitation Stage */}
            <div className="lg:col-span-7">
              {/* Mobile Compact Header right above preview */}
              <div className="mb-4 lg:hidden">
                <p className="text-[10px] font-medium uppercase tracking-[0.22em] text-bronze">
                  {category?.title || 'Collection'}
                </p>
                <h2 className="mt-1 font-serif text-3xl leading-tight text-charcoal">
                  {template.name}
                </h2>
              </div>

              {/* ==================== MOBILE: DIRECT OPEN CARD (NO IFRAME) ==================== */}
              <div className="sm:hidden">
                {safePreviewUrl ? (
                  <a
                    href={safePreviewUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="group relative block aspect-[4/5] w-full overflow-hidden rounded-xl border border-gold/55 bg-charcoal shadow-editorial"
                  >
                    <img
                      src={template.previewImage}
                      alt={template.name}
                      className="h-full w-full object-cover opacity-80 transition-transform duration-700 group-active:scale-105"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-charcoal/90 via-charcoal/35 to-charcoal/20" />
                    <div className="absolute inset-0 flex flex-col items-center justify-center p-6 text-center text-ivory-warm">
                      <span className="mb-4 flex h-16 w-16 items-center justify-center rounded-full border border-gold bg-gold/90 text-charcoal shadow-gold">
                        <ExternalLink className="h-6 w-6 stroke-[1.75]" />
                      </span>
                      <p className="text-[10px] font-medium uppercase tracking-[0.26em] text-gold-light">
                        Interactive Live Experience
                      </p>
                      <p className="mt-2 font-serif text-3xl italic">
                        Open Live Preview
                      </p>
                      <p className="mt-2 max-w-[230px] text-[12.5px] leading-relaxed text-ivory/75">
                        Opens full screen in a new tab for the best mobile experience
                      </p>
                    </div>
                  </a>
                ) : (
                  <div className="relative overflow-hidden rounded-xl border border-gold/50 bg-ivory-warm shadow-card">
                    <div className="relative min-h-[420px] overflow-hidden">
                      <AnimatePresence mode="wait">
                        {!opened ? (
                          <motion.button
                            key="m-cover"
                            type="button"
                            onClick={handleOpenPreview}
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            className="relative flex min-h-[420px] w-full flex-col items-center justify-center p-8 text-center"
                          >
                            <img
                              src={template.previewImage}
                              alt={template.name}
                              className="absolute inset-0 h-full w-full object-cover opacity-35"
                            />
                            <div className="absolute inset-0 bg-ivory/75" />
                            <div className="relative z-10 flex flex-col items-center">
                              <div className="my-5 flex h-16 w-16 items-center justify-center rounded-full border border-gold bg-gold/90 text-charcoal shadow-gold">
                                <span className="font-serif text-lg">K&amp;D</span>
                              </div>
                              <p className="font-serif text-2xl italic text-charcoal">
                                Tap to Open Preview
                              </p>
                            </div>
                          </motion.button>
                        ) : (
                          <motion.div
                            key="m-open"
                            initial={{ opacity: 0, y: 16 }}
                            animate={{ opacity: 1, y: 0 }}
                            className="flex min-h-[420px] flex-col items-center justify-center p-8 text-center"
                          >
                            <span className="ornament-diamond mb-4" />
                            <h3 className="font-serif text-3xl text-charcoal">{template.name}</h3>
                            <p className="mt-2 text-[13px] text-graphite">
                              Personalised by K &amp; D Moments
                            </p>
                            <button
                              type="button"
                              onClick={() => setOpened(false)}
                              className="mt-6 inline-flex items-center gap-1.5 text-[11px] uppercase tracking-[0.18em] text-bronze"
                            >
                              <RotateCcw className="h-3.5 w-3.5" /> Replay
                            </button>
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </div>
                  </div>
                )}

                {/* Mobile Primary Actions */}
                <div className="mt-4 flex flex-col gap-2.5">
                  {safePreviewUrl && (
                    <a
                      href={safePreviewUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="btn-gold w-full py-3.5 text-[11px]"
                    >
                      <span>Open Live Preview</span>
                      <ExternalLink className="h-3.5 w-3.5" />
                    </a>
                  )}
                  <Link
                    to={`/order?template=${template.slug}`}
                    className="btn-primary w-full py-3.5 text-[11px]"
                  >
                    <span>Select This Template</span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </div>
              </div>

              {/* ==================== TABLET / DESKTOP: EMBEDDED PREVIEW STAGE ==================== */}
              <div className="hidden sm:block">
              <div className="mb-4 flex items-center justify-between gap-3">
                <div className="inline-flex items-center gap-1 border border-beige-muted bg-ivory-warm p-1">
                  <button
                    type="button"
                    onClick={() => setDevice('mobile')}
                    className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-[11px] font-medium uppercase tracking-[0.14em] transition-colors ${
                      device === 'mobile'
                        ? 'bg-charcoal text-gold-light'
                        : 'text-graphite hover:text-charcoal'
                    }`}
                  >
                    <Smartphone className="h-3.5 w-3.5" />
                    Mobile
                  </button>
                  <button
                    type="button"
                    onClick={() => setDevice('desktop')}
                    className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-[11px] font-medium uppercase tracking-[0.14em] transition-colors ${
                      device === 'desktop'
                        ? 'bg-charcoal text-gold-light'
                        : 'text-graphite hover:text-charcoal'
                    }`}
                  >
                    <Monitor className="h-3.5 w-3.5" />
                    Wide
                  </button>
                </div>

                <div className="flex items-center gap-4">
                  <button
                    type="button"
                    onClick={handleReplay}
                    className="inline-flex items-center gap-1.5 text-[11px] font-medium uppercase tracking-[0.18em] text-bronze hover:text-bronze-deep"
                  >
                    <RotateCcw className="h-3.5 w-3.5" />
                    <span>{safePreviewUrl ? 'Reload' : 'Replay Reveal'}</span>
                  </button>
                  {safePreviewUrl && (
                    <a
                      href={safePreviewUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1.5 text-[11px] font-medium uppercase tracking-[0.18em] text-charcoal hover:text-bronze"
                    >
                      <span>Fullscreen</span>
                      <ExternalLink className="h-3.5 w-3.5" />
                    </a>
                  )}
                </div>
              </div>

              <div className="flex flex-col items-center justify-center border border-beige-muted bg-ivory px-8 py-10">
                <div
                  className={`relative mx-auto w-full overflow-hidden rounded-xl border border-gold/50 shadow-card transition-all duration-500 sm:shadow-editorial ${
                    device === 'mobile'
                      ? 'max-w-[360px] sm:rounded-[32px] sm:border-[5px] sm:border-charcoal sm:ring-1 sm:ring-gold/60'
                      : 'sm:max-w-[680px] sm:rounded-lg sm:border sm:border-gold/50'
                  } ${
                    safePreviewUrl
                      ? 'bg-charcoal text-ivory-warm'
                      : isDarkTheme
                        ? 'bg-charcoal text-ivory-warm'
                        : 'bg-ivory-warm text-charcoal'
                  }`}
                >
                  {safePreviewUrl ? (
                    <div
                      className={`relative w-full overflow-hidden bg-charcoal ${
                        device === 'mobile'
                          ? 'aspect-[9/16]'
                          : 'aspect-[9/16] sm:aspect-auto sm:h-[540px]'
                      }`}
                    >
                      {!iframeLoaded && (
                        <div className="absolute inset-0 z-10 flex flex-col items-center justify-center bg-ivory-warm text-center">
                          <div className="h-8 w-8 animate-spin rounded-full border-2 border-gold/30 border-t-gold" />
                          <p className="mt-4 text-[10.5px] font-medium uppercase tracking-[0.22em] text-bronze">
                            Loading Live Preview
                          </p>
                        </div>
                      )}
                      <iframe
                        key={`${template.id}-${iframeKey}-${device}`}
                        src={safePreviewUrl}
                        title={`Live preview of ${template.name}`}
                        onLoad={() => setIframeLoaded(true)}
                        sandbox="allow-scripts allow-same-origin allow-forms allow-popups allow-popups-to-escape-sandbox"
                        referrerPolicy="no-referrer-when-downgrade"
                        scrolling="yes"
                        style={{
                          position: 'absolute',
                          top: 0,
                          left: 0,
                          width: '100%',
                          height: '100%',
                          display: 'block',
                          border: 0,
                        }}
                      />
                    </div>
                  ) : (
                  <div className="relative min-h-[540px] overflow-hidden">
                    <AnimatePresence mode="wait">
                      {!opened ? (
                        <motion.button
                          key="cover"
                          type="button"
                          onClick={handleOpenPreview}
                          initial={{ opacity: 0 }}
                          animate={{ opacity: 1 }}
                          exit={{ opacity: 0, scale: 1.05 }}
                          transition={{ duration: 0.45 }}
                          className="group relative flex min-h-[540px] w-full flex-col items-center justify-center p-8 text-center focus:outline-none"
                        >
                          <img
                            src={template.previewImage}
                            alt={template.name}
                            className="absolute inset-0 h-full w-full object-cover opacity-35 transition-transform duration-700 group-hover:scale-105"
                          />
                          <div
                            className={`absolute inset-0 ${
                              isDarkTheme ? 'bg-charcoal/80' : 'bg-ivory/75'
                            }`}
                          />
                          <div className="relative z-10 flex flex-col items-center">
                            <p
                              className={`text-[10px] font-medium uppercase tracking-[0.28em] ${
                                isDarkTheme ? 'text-gold-light' : 'text-bronze'
                              }`}
                            >
                              {category?.title || 'Digital Invitation'}
                            </p>
                            <div className="my-7 flex h-20 w-20 items-center justify-center rounded-full border border-gold bg-gold/90 text-charcoal shadow-gold transition-transform duration-500 group-hover:scale-110">
                              <span className="font-serif text-xl tracking-[0.06em]">K&amp;D</span>
                            </div>
                            <h3 className="font-serif text-3xl italic">
                              Tap to Open Preview
                            </h3>
                            <p
                              className={`mt-2 max-w-[220px] text-[12px] ${
                                isDarkTheme ? 'text-ivory/70' : 'text-graphite'
                              }`}
                            >
                              Interactive demonstration of {template.name}
                            </p>
                          </div>
                        </motion.button>
                      ) : (
                        <motion.div
                          key="invitation"
                          initial={{ opacity: 0, y: 24 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0 }}
                          transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
                          className="relative flex min-h-[540px] flex-col"
                        >
                          <div className="relative h-52 overflow-hidden">
                            <img
                              src={template.previewImage}
                              alt={template.name}
                              className="h-full w-full object-cover"
                            />
                            <div
                              className={`absolute inset-0 bg-gradient-to-t ${
                                isDarkTheme
                                  ? 'from-charcoal via-charcoal/20 to-transparent'
                                  : 'from-ivory-warm via-transparent to-transparent'
                              }`}
                            />
                          </div>

                          <div className="flex flex-1 flex-col items-center px-7 pb-10 pt-2 text-center">
                            <span className="ornament-diamond mb-4" />
                            <p
                              className={`text-[10px] font-medium uppercase tracking-[0.28em] ${
                                isDarkTheme ? 'text-gold-light' : 'text-bronze'
                              }`}
                            >
                              You Are Warmly Invited
                            </p>
                            <h3 className="mt-3 font-serif text-4xl font-normal leading-tight">
                              {template.name}
                            </h3>
                            <p
                              className={`mt-1 font-serif text-lg italic ${
                                isDarkTheme ? 'text-gold-light/90' : 'text-bronze'
                              }`}
                            >
                              Sample Celebration Preview
                            </p>
                            <div
                              className={`my-5 h-px w-20 ${
                                isDarkTheme ? 'bg-gold/50' : 'bg-gold/70'
                              }`}
                            />
                            <div className="space-y-2.5 text-[12.5px]">
                              <p className="inline-flex items-center gap-2">
                                <Calendar className="h-3.5 w-3.5 text-gold" />
                                <span>Your Event Date &amp; Time</span>
                              </p>
                              <br />
                              <p className="inline-flex items-center gap-2">
                                <MapPin className="h-3.5 w-3.5 text-gold" />
                                <span>Your Venue, Sri Lanka</span>
                              </p>
                            </div>
                            <p
                              className={`mt-6 text-[11px] uppercase tracking-[0.2em] ${
                                isDarkTheme ? 'text-ivory/50' : 'text-graphite-muted'
                              }`}
                            >
                              Personalised by K &amp; D Moments
                            </p>
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                  )}
                </div>
                {safePreviewUrl && (
                  <p className="mt-4 max-w-md text-center text-[11.5px] leading-relaxed text-graphite-muted">
                    If the preview doesn&apos;t load inside this box,{' '}
                    <a
                      href={safePreviewUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="font-medium text-bronze underline"
                    >
                      open it in full screen
                    </a>
                    .
                  </p>
                )}
              </div>
              </div>
            </div>

            {/* Template Details & Actions */}
            <div className="lg:col-span-5">
              <div className="hidden lg:block">
                <div className="flex flex-wrap items-center gap-2.5">
                  <span className="eyebrow">{category?.title || 'Collection'}</span>
                  {template.isFeatured && (
                    <span className="inline-flex items-center gap-1 bg-gold-soft px-2.5 py-0.5 text-[10px] font-medium uppercase tracking-[0.18em] text-bronze-deep">
                      <Sparkles className="h-3 w-3" />
                      Featured
                    </span>
                  )}
                </div>

                <h1 className="mt-3 font-serif text-5xl font-normal leading-[1.06] text-charcoal">
                  {template.name}
                </h1>
              </div>
              <p className="text-[14px] leading-[1.75] text-graphite lg:mt-4 lg:text-[15px] lg:leading-[1.8]">
                {template.shortDescription ||
                  'A refined digital invitation customised with your names, wording, event timeline, and venue link.'}
              </p>

              <div className="editorial-divider my-6 sm:my-8" />

              <div>
                <h2 className="text-[11px] font-medium uppercase tracking-[0.22em] text-charcoal">
                  Available Packages
                </h2>
                <div className="mt-3.5 space-y-2.5 sm:mt-4 sm:space-y-3">
                  {availablePkgs.map((pkg) => (
                    <Link
                      key={pkg.id}
                      to={`/order?template=${template.slug}&package=${pkg.slug}`}
                      className="flex items-center justify-between gap-3 border border-beige-muted bg-ivory-warm px-4 py-3.5 transition-colors hover:border-gold sm:px-5 sm:py-4"
                    >
                      <div className="min-w-0">
                        <p className="font-serif text-[22px] leading-tight text-charcoal sm:text-2xl">
                          {pkg.name}
                        </p>
                        {category?.title && (
                          <p className="mt-0.5 text-[9.5px] font-medium uppercase tracking-[0.18em] text-bronze sm:text-[10px] sm:tracking-[0.2em]">
                            {category.title}
                          </p>
                        )}
                        <p className="mt-1 truncate text-[11.5px] text-graphite-muted sm:text-[12px]">
                          {pkg.deliveryDetails}
                        </p>
                      </div>
                      <span className="shrink-0 text-right">
                        {(() => {
                          const pr = getPackagePricing(pkg);
                          if (pr.normalPrice <= 0) {
                            return <span className="font-serif text-lg text-bronze-deep sm:text-xl">Custom LKR</span>;
                          }
                          if (pr.hasOffer) {
                            return (
                              <>
                                <span className="block font-serif text-lg leading-tight text-bronze-deep sm:text-xl">
                                  {formatLKR(pr.offerPrice)}
                                </span>
                                <span className="mt-0.5 flex items-center justify-end gap-1.5 text-[10.5px]">
                                  <span className="text-graphite-muted line-through">
                                    {formatLKR(pr.normalPrice)}
                                  </span>
                                  <span className="rounded-full bg-charcoal px-2 py-0.5 text-[9.5px] font-semibold uppercase tracking-[0.1em] text-gold-light">
                                    {pr.discountPercent}% OFF
                                  </span>
                                </span>
                              </>
                            );
                          }
                          return <span className="font-serif text-lg text-bronze-deep sm:text-xl">{formatLKR(pr.normalPrice)}</span>;
                        })()}
                      </span>
                    </Link>
                  ))}
                </div>
              </div>

              <div className="mt-7 hidden flex-col gap-3 lg:flex">
                <Link to={`/order?template=${template.slug}`} className="btn-primary w-full">
                  <span>Select This Template</span>
                  <ArrowRight className="h-4 w-4" />
                </Link>
                {safePreviewUrl && (
                  <a
                    href={safePreviewUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="btn-secondary w-full"
                  >
                    <span>Open External Demo</span>
                    <ExternalLink className="h-4 w-4" />
                  </a>
                )}
              </div>
            </div>
          </div>
        </div>
      </section>
    </PageTransition>
  );
}

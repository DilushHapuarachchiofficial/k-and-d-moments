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
import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { PageTransition } from '../components/PageTransition.jsx';
import { useAudio } from '../hooks/useAudio.jsx';
import { useCatalog } from '../hooks/useCatalog.jsx';
import { formatLKR } from '../utils/currency.js';

export function TemplatePreview() {
  const { slug } = useParams();
  const { templates, categories, packages } = useCatalog();
  const { playChime } = useAudio();
  const [device, setDevice] = useState('mobile');
  const [opened, setOpened] = useState(false);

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

  const handleOpenPreview = () => {
    playChime(784);
    setOpened(true);
  };

  const handleReplay = () => {
    playChime(659);
    setOpened(false);
    setTimeout(() => setOpened(true), 220);
  };

  return (
    <PageTransition>
      <section className="paper-surface pb-24 pt-32 lg:pb-28 lg:pt-36">
        <div className="container-editorial">
          <Link
            to="/templates"
            className="inline-flex items-center gap-2 text-[11px] font-medium uppercase tracking-[0.2em] text-graphite transition-colors hover:text-bronze"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Back to Templates</span>
          </Link>

          <div className="mt-8 grid items-start gap-12 lg:grid-cols-12">
            {/* Interactive Live Invitation Stage */}
            <div className="lg:col-span-7">
              <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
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

                <button
                  type="button"
                  onClick={handleReplay}
                  className="inline-flex items-center gap-1.5 text-[11px] font-medium uppercase tracking-[0.18em] text-bronze hover:text-bronze-deep"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  <span>Replay Reveal</span>
                </button>
              </div>

              <div className="flex justify-center border border-beige-muted bg-ivory px-4 py-8 sm:px-8 sm:py-12">
                <div
                  className={`relative w-full overflow-hidden border shadow-editorial transition-all duration-500 ${
                    device === 'mobile' ? 'max-w-[340px] rounded-[28px]' : 'max-w-[600px] rounded-md'
                  } ${isDarkTheme ? 'border-gold/40 bg-charcoal text-ivory-warm' : 'border-gold/50 bg-ivory-warm text-charcoal'}`}
                >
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
                </div>
              </div>
            </div>

            {/* Template Details & Actions */}
            <div className="lg:col-span-5">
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
              <p className="mt-4 text-[15px] leading-[1.8] text-graphite">
                {template.shortDescription ||
                  'A refined digital invitation customised with your names, wording, event timeline, and venue link.'}
              </p>

              <div className="editorial-divider my-8" />

              <div>
                <h2 className="text-[11px] font-medium uppercase tracking-[0.22em] text-charcoal">
                  Available Packages
                </h2>
                <div className="mt-4 space-y-3">
                  {availablePkgs.map((pkg) => (
                    <Link
                      key={pkg.id}
                      to={`/order?template=${template.slug}&package=${pkg.slug}`}
                      className="flex items-center justify-between border border-beige-muted bg-ivory-warm px-5 py-4 transition-colors hover:border-gold"
                    >
                      <div>
                        <p className="font-serif text-2xl leading-tight text-charcoal">{pkg.name}</p>
                        {category?.title && (
                          <p className="mt-0.5 text-[10px] font-medium uppercase tracking-[0.2em] text-bronze">
                            {category.title}
                          </p>
                        )}
                        <p className="mt-1 text-[12px] text-graphite-muted">{pkg.deliveryDetails}</p>
                      </div>
                      <span className="font-serif text-xl text-bronze-deep">
                        {pkg.priceLkr > 0 ? formatLKR(pkg.priceLkr) : 'Custom LKR'}
                      </span>
                    </Link>
                  ))}
                </div>
              </div>

              <div className="mt-8 flex flex-col gap-3">
                <Link to={`/order?template=${template.slug}`} className="btn-primary w-full">
                  <span>Select This Template</span>
                  <ArrowRight className="h-4 w-4" />
                </Link>
                {template.previewUrl && (
                  <a
                    href={template.previewUrl}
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

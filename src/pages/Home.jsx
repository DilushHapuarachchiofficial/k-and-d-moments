import { motion } from 'framer-motion';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import {
  ArrowRight,
  ArrowUpRight,
  Feather,
  Gem,
  Mail,
  ShieldCheck,
  Smartphone,
  Sparkles,
} from 'lucide-react';
import { useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { PageTransition } from '../components/PageTransition.jsx';
import { SectionHeading } from '../components/SectionHeading.jsx';
import { SITE_CONFIG } from '../data/siteConfig.js';
import { useAudio } from '../hooks/useAudio.jsx';
import { useCatalog } from '../hooks/useCatalog.jsx';

gsap.registerPlugin(ScrollTrigger);

const HOW_IT_WORKS = [
  {
    number: '01',
    title: 'Choose Your Occasion',
    description:
      'Explore curated collections crafted for Sri Lankan weddings, homecomings, engagements, and milestone celebrations.',
  },
  {
    number: '02',
    title: 'Select a Design & Package',
    description:
      'Preview animated invitation layouts live, then select the package level that best suits your celebration.',
  },
  {
    number: '03',
    title: 'Submit Without Logging In',
    description:
      'Share your contact details and event notes effortlessly in under two minutes — no account required.',
  },
  {
    number: '04',
    title: 'Crafted & Ready to Share',
    description:
      'Our designers personally confirm your order, refine every typographic detail, and send your final digital link ready to share.',
  },
];

const WHY_CHOOSE = [
  {
    icon: Feather,
    title: 'Editorial Digital Craft',
    description:
      'Every digital invitation and thank you card is composed with balanced negative space, expressive typography, and smooth pacing.',
  },
  {
    icon: Smartphone,
    title: 'Mobile-First Storytelling',
    description:
      'Designed specifically for effortless viewing and sharing on smartphones across Sri Lanka and overseas guests.',
  },
  {
    icon: Gem,
    title: 'Bespoke Personalisation',
    description:
      'Tailored wording, colour palettes, and cultural touches thoughtfully adapted for your unique story.',
  },
  {
    icon: ShieldCheck,
    title: 'Seamless Guest Ordering',
    description:
      'No passwords or complicated portals. Instant order confirmation with dedicated follow-up from our studio.',
  },
];

export function Home() {
  const heroRef = useRef(null);
  const heroBgRef = useRef(null);
  const { playChime } = useAudio();
  const { categories, templates, settings } = useCatalog();

  const visibleCategories = [...categories]
    .filter((c) => c.isActive)
    .sort((a, b) => (a.sortOrder ?? 99) - (b.sortOrder ?? 99));
  const categoryMap = Object.fromEntries(categories.map((c) => [c.id, c]));
  const featuredTemplates = templates.filter((t) => t.isFeatured && t.isActive).slice(0, 4);

  useEffect(() => {
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced || !heroRef.current) return;

    const ctx = gsap.context(() => {
      gsap.from('.hero-reveal', {
        y: 34,
        opacity: 0,
        duration: 1.05,
        stagger: 0.12,
        ease: 'power3.out',
        clearProps: 'transform,opacity',
      });

      gsap.from('.hero-line', {
        scaleX: 0,
        transformOrigin: 'left center',
        duration: 1.1,
        delay: 0.25,
        ease: 'power3.inOut',
      });

      if (heroBgRef.current) {
        gsap.to(heroBgRef.current, {
          yPercent: 12,
          scale: 1.06,
          ease: 'none',
          scrollTrigger: {
            trigger: heroRef.current,
            start: 'top top',
            end: 'bottom top',
            scrub: true,
          },
        });
      }
    }, heroRef);

    return () => ctx.revert();
  }, []);

  return (
    <PageTransition>
      {/* ==================== HERO ==================== */}
      <section
        ref={heroRef}
        className="relative flex min-h-[100svh] items-end overflow-hidden bg-charcoal pb-16 pt-32 text-ivory-warm sm:items-center sm:pb-20 sm:pt-28"
      >
        {/* Background Editorial Photography + Luxury Gradient Scrim */}
        <div className="absolute inset-0 overflow-hidden">
          <img
            ref={heroBgRef}
            src="/images/hero-suite.jpg"
            alt="Luxury digital invitation and thank you card aesthetic by K & D Moments"
            className="h-full w-full scale-[1.02] object-cover object-center opacity-70"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-charcoal/90 via-charcoal/65 to-charcoal/35" />
          <div className="absolute inset-0 bg-gradient-to-t from-charcoal via-transparent to-charcoal/45" />
        </div>

        {/* Subtle Architectural Hairline Framing */}
        <div className="pointer-events-none absolute inset-x-5 bottom-6 top-24 hidden border border-gold/15 lg:inset-x-10 lg:block" />

        <div className="container-editorial relative z-10">
          <div className="max-w-3xl">
            <div className="hero-reveal mb-6 flex items-center gap-3.5">
              <span className="hero-line h-px w-10 bg-gold" />
              <p className="text-[11px] font-medium uppercase tracking-[0.28em] text-gold-light">
                {SITE_CONFIG.brandSubtitle}
              </p>
            </div>

            <h1 className="hero-reveal font-serif text-[clamp(3.2rem,7.2vw,6.2rem)] font-normal leading-[0.98] tracking-[-0.02em] text-ivory-warm">
              Celebrations, <br />
              Artfully <span className="italic text-gold-light">Invited</span>
            </h1>

            <p className="hero-reveal mt-7 max-w-xl text-[15px] leading-[1.85] text-ivory/80 sm:text-[16px]">
              Bespoke digital invitations and digital thank you cards designed for weddings,
              homecomings, engagements, birthdays, and celebrations across Sri Lanka — effortless to
              share on every screen.
            </p>

            <div className="hero-reveal mt-10 flex flex-col gap-3.5 sm:flex-row sm:items-center">
              <Link
                to="/templates"
                onClick={() => playChime(784)}
                className="btn-gold group"
              >
                <span>Explore Templates</span>
                <ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" />
              </Link>
              <Link
                to="/categories"
                onClick={() => playChime(659)}
                className="btn-outline-light"
              >
                Explore Categories
              </Link>
            </div>

            <div className="hero-reveal mt-12 flex flex-wrap items-center gap-x-8 gap-y-3 border-t border-ivory-warm/15 pt-6 text-[11px] uppercase tracking-[0.2em] text-ivory/60">
              <span>No Account Required</span>
              <span className="hidden h-1 w-1 rounded-full bg-gold/70 sm:inline-block" />
              <span>Sri Lanka · LKR</span>
              <span className="hidden h-1 w-1 rounded-full bg-gold/70 sm:inline-block" />
              <span>Bespoke Motion Design</span>
            </div>
          </div>
        </div>

        {/* Quiet Scroll Cue */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1.2, duration: 0.8 }}
          className="absolute bottom-6 left-1/2 hidden -translate-x-1/2 flex-col items-center gap-2 text-ivory/50 md:flex"
        >
          <span className="text-[9.5px] uppercase tracking-[0.28em]">Scroll</span>
          <span className="h-8 w-px bg-gradient-to-b from-gold to-transparent" />
        </motion.div>
      </section>

      {/* ==================== BRAND PHILOSOPHY STRIP ==================== */}
      <section className="paper-surface border-b border-beige py-20 lg:py-24">
        <div className="container-editorial">
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.3 }}
            transition={{ duration: 0.7 }}
            className="mx-auto max-w-3xl text-center"
          >
            <div className="mb-6 flex items-center justify-center gap-4">
              <span className="h-px w-12 bg-gold/60" />
              <span className="ornament-diamond" />
              <span className="h-px w-12 bg-gold/60" />
            </div>
            <p className="font-serif text-2xl font-normal leading-[1.45] text-charcoal sm:text-3xl lg:text-[2.1rem]">
              Every gathering begins long before the doors open — with an{' '}
              <span className="italic text-bronze">invitation</span> that sets the tone, honours
              your story, and lingers in memory.
            </p>
            <p className="mt-6 text-[11px] font-medium uppercase tracking-[0.28em] text-graphite-muted">
              {SITE_CONFIG.brandName} · {SITE_CONFIG.parentBusiness}
            </p>
          </motion.div>
        </div>
      </section>

      {/* ==================== EVENT CATEGORIES ==================== */}
      <section className="bg-ivory-warm py-24 lg:py-28">
        <div className="container-editorial">
          <div className="flex flex-col items-start justify-between gap-6 md:flex-row md:items-end">
            <SectionHeading
              align="left"
              eyebrow="Curated Collections"
              title="Every Chapter,"
              italicWord="Thoughtfully Framed"
              subtitle="Browse our bespoke digital invitation and digital thank you card categories tailored for Sri Lankan celebrations."
            />
            <Link to="/categories" className="luxury-link shrink-0 pb-1">
              <span>View All Categories</span>
              <ArrowUpRight className="h-4 w-4 text-gold" />
            </Link>
          </div>

          <div className="mt-14 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {visibleCategories.map((category, idx) => (
              <motion.div
                key={category.id}
                initial={{ opacity: 0, y: 24 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.15 }}
                transition={{ duration: 0.6, delay: (idx % 4) * 0.08 }}
                className="group"
              >
                <Link
                  to={`/templates?category=${category.slug}`}
                  onClick={() => playChime(698)}
                  className="flex h-full flex-col overflow-hidden border border-beige bg-ivory transition-all duration-500 hover:border-gold/70 hover:shadow-editorial"
                >
                  <div className="relative aspect-[4/5] overflow-hidden bg-beige/40">
                    <img
                      src={category.coverImage}
                      alt={category.title}
                      loading="lazy"
                      className="h-full w-full object-cover object-center transition-transform duration-700 ease-out group-hover:scale-105"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-charcoal/55 via-transparent to-transparent opacity-60 transition-opacity duration-500 group-hover:opacity-80" />
                    <span className="absolute left-4 top-4 bg-ivory-warm/90 px-2.5 py-1 text-[10px] font-medium uppercase tracking-[0.2em] text-charcoal backdrop-blur-sm">
                      0{idx + 1}
                    </span>
                  </div>
                  <div className="flex flex-1 flex-col p-6">
                    <h3 className="font-serif text-[23px] leading-snug text-charcoal transition-colors group-hover:text-bronze-deep">
                      {category.title}
                    </h3>
                    <p className="mt-2.5 flex-1 text-[13.5px] leading-[1.7] text-graphite">
                      {category.description}
                    </p>
                    <div className="mt-5 flex items-center justify-between border-t border-beige pt-4 text-[11px] font-medium uppercase tracking-[0.18em] text-charcoal">
                      <span>Browse Templates</span>
                      <ArrowRight className="h-3.5 w-3.5 text-bronze transition-transform duration-300 group-hover:translate-x-1" />
                    </div>
                  </div>
                </Link>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ==================== FEATURED TEMPLATES ==================== */}
      <section className="bg-ivory py-24 lg:py-28">
        <div className="container-editorial">
          <div className="flex flex-col items-start justify-between gap-6 md:flex-row md:items-end">
            <SectionHeading
              align="left"
              eyebrow="Featured Editions"
              title="Signature Digital"
              italicWord="Invitations"
              subtitle="Each design can be experienced live before ordering, then lovingly personalised with your names, imagery, and event details."
            />
            <Link to="/templates" className="luxury-link shrink-0 pb-1">
              <span>Explore All Templates</span>
              <ArrowUpRight className="h-4 w-4 text-gold" />
            </Link>
          </div>

          <div className="mt-14 grid gap-8 md:grid-cols-2">
            {featuredTemplates.map((tpl, idx) => {
              const cat = categoryMap[tpl.categoryId];
              return (
                <motion.article
                  key={tpl.id}
                  initial={{ opacity: 0, y: 24 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.2 }}
                  transition={{ duration: 0.65, delay: idx * 0.08 }}
                  className="group grid overflow-hidden border border-beige-muted/70 bg-ivory-warm transition-all duration-500 hover:border-gold/70 hover:shadow-editorial sm:grid-cols-12"
                >
                  <div className="relative aspect-[4/3] overflow-hidden sm:col-span-5 sm:aspect-auto">
                    <img
                      src={tpl.previewImage}
                      alt={`${tpl.name} digital invitation template preview`}
                      loading="lazy"
                      className="h-full w-full object-cover object-center transition-transform duration-700 group-hover:scale-105"
                    />
                    <span className="absolute left-4 top-4 inline-flex items-center gap-1.5 bg-charcoal/85 px-2.5 py-1 text-[10px] uppercase tracking-[0.2em] text-gold-light backdrop-blur-sm">
                      <Sparkles className="h-3 w-3" />
                      Featured
                    </span>
                  </div>
                  <div className="flex flex-col justify-between p-7 sm:col-span-7">
                    <div>
                      <p className="text-[10.5px] font-medium uppercase tracking-[0.22em] text-bronze">
                        {cat?.title || 'Collection'}
                      </p>
                      <h3 className="mt-2 font-serif text-3xl text-charcoal">{tpl.name}</h3>
                      <p className="mt-3 text-[14px] leading-[1.75] text-graphite">
                        {tpl.shortDescription}
                      </p>
                    </div>
                    <div className="mt-7 flex flex-wrap items-center gap-3 border-t border-beige pt-5">
                      <Link
                        to={`/templates/${tpl.slug}`}
                        className="inline-flex items-center gap-2 rounded-full border border-charcoal/20 px-5 py-2.5 text-[11px] font-medium uppercase tracking-[0.18em] text-charcoal transition-colors hover:border-gold hover:bg-gold-soft/40"
                      >
                        Live Preview
                      </Link>
                      <Link
                        to={`/order?template=${tpl.slug}`}
                        className="inline-flex items-center gap-1.5 rounded-full bg-charcoal px-5 py-2.5 text-[11px] font-medium uppercase tracking-[0.18em] text-ivory-warm transition-colors hover:bg-bronze-deep"
                      >
                        Select
                        <ArrowRight className="h-3.5 w-3.5" />
                      </Link>
                    </div>
                  </div>
                </motion.article>
              );
            })}
          </div>
        </div>
      </section>

      {/* ==================== HOW IT WORKS ==================== */}
      <section className="border-t border-beige bg-ivory-warm py-24 lg:py-28">
        <div className="container-editorial">
          <SectionHeading
            eyebrow="The Experience"
            title="How It"
            italicWord="Works"
            subtitle="Designed to feel effortless from your first browse to the moment you share your invitation with loved ones."
          />

          <div className="mt-16 grid gap-10 sm:grid-cols-2 lg:grid-cols-4">
            {HOW_IT_WORKS.map((step, idx) => (
              <motion.div
                key={step.number}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.6, delay: idx * 0.1 }}
                className="relative border-t border-gold/50 pt-7"
              >
                <span className="font-serif text-5xl font-normal leading-none text-gold/80">
                  {step.number}
                </span>
                <h3 className="mt-5 font-serif text-2xl text-charcoal">{step.title}</h3>
                <p className="mt-3 text-[14px] leading-[1.75] text-graphite">{step.description}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ==================== WHY CHOOSE K & D MOMENTS ==================== */}
      <section className="relative overflow-hidden bg-charcoal py-24 text-ivory-warm lg:py-28">
        <div className="pointer-events-none absolute -right-40 top-10 h-96 w-96 rounded-full bg-gold/5 blur-3xl" />
        <div className="pointer-events-none absolute -left-40 bottom-10 h-96 w-96 rounded-full bg-bronze/10 blur-3xl" />

        <div className="container-editorial relative z-10 grid items-start gap-14 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <SectionHeading
              light
              align="left"
              eyebrow="The Studio Standard"
              title="Why Choose"
              italicWord="K & D Moments"
              subtitle="Backed by K & D Designs, we craft every digital invitation and thank you card exclusively for modern screens — expressive, effortless to share, and unmistakably refined."
            />
            <div className="mt-9">
              <Link to="/order" className="btn-gold">
                Begin Your Invitation
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </div>

          <div className="grid gap-6 sm:grid-cols-2 lg:col-span-7">
            {WHY_CHOOSE.map(({ icon: Icon, title, description }, idx) => (
              <motion.div
                key={title}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.55, delay: idx * 0.08 }}
                className="border border-ivory-warm/10 bg-ivory-warm/[0.03] p-7 backdrop-blur-sm transition-colors duration-300 hover:border-gold/40"
              >
                <div className="flex h-11 w-11 items-center justify-center border border-gold/40 text-gold-light">
                  <Icon className="h-5 w-5 stroke-[1.5]" />
                </div>
                <h3 className="mt-5 font-serif text-2xl text-ivory-warm">{title}</h3>
                <p className="mt-2.5 text-[14px] leading-[1.75] text-ivory/65">{description}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ==================== TESTIMONIALS (REAL ONLY) ==================== */}
      <section className="bg-ivory py-24 lg:py-28">
        <div className="container-editorial">
          <SectionHeading
            eyebrow="Kind Words"
            title="Client"
            italicWord="Reflections"
            subtitle="We showcase only verified stories shared by real couples and hosts after their celebrations."
          />

          {SITE_CONFIG.testimonials.length > 0 ? (
            <div className="mt-14 grid gap-7 md:grid-cols-3">
              {SITE_CONFIG.testimonials.map((t) => (
                <blockquote
                  key={t.id}
                  className="border border-beige-muted bg-ivory-warm p-8 shadow-card"
                >
                  <p className="font-serif text-xl italic leading-relaxed text-charcoal">
                    &ldquo;{t.quote}&rdquo;
                  </p>
                  <footer className="mt-6 border-t border-beige pt-4">
                    <p className="text-[13px] font-medium text-charcoal">{t.author}</p>
                    <p className="text-[11px] uppercase tracking-[0.2em] text-bronze">{t.event}</p>
                  </footer>
                </blockquote>
              ))}
            </div>
          ) : (
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6 }}
              className="mx-auto mt-12 max-w-2xl border border-gold/40 bg-ivory-warm/80 px-8 py-12 text-center"
            >
              <span className="ornament-diamond mb-5" />
              <p className="font-serif text-2xl italic text-charcoal">
                Verified client stories will appear here as our celebrations unfold.
              </p>
              <p className="mt-3 text-[13.5px] leading-[1.75] text-graphite">
                At K &amp; D Moments, we never publish invented reviews. Have we recently crafted
                an invitation for your special day? We would be honoured to hear from you.
              </p>
              <Link to="/contact" className="luxury-link mt-6">
                <span>Share Your Story</span>
                <ArrowRight className="h-3.5 w-3.5 text-gold" />
              </Link>
            </motion.div>
          )}
        </div>
      </section>

      {/* ==================== CONTACT / FINAL CTA ==================== */}
      <section className="paper-surface border-t border-beige py-24 lg:py-28">
        <div className="container-editorial">
          <div className="relative overflow-hidden border border-gold/40 bg-ivory px-7 py-16 text-center sm:px-14 lg:py-20">
            <div className="pointer-events-none absolute inset-3 border border-gold/20" />
            <div className="relative z-10 mx-auto max-w-2xl">
              <p className="eyebrow">Start Something Memorable</p>
              <h2 className="mt-4 font-serif text-4xl font-normal leading-[1.08] text-charcoal sm:text-5xl">
                Ready to Craft Your <span className="italic text-bronze">Celebration</span>?
              </h2>
              <p className="mt-5 text-[15px] leading-[1.8] text-graphite">
                Browse our digital invitations and thank you cards, choose your preferred package,
                or reach our studio directly for bespoke enquiries in Sri Lanka.
              </p>
              <div className="mt-9 flex flex-col items-center justify-center gap-4 sm:flex-row">
                <Link to="/order" className="btn-primary">
                  Place an Order
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <a href={`mailto:${settings.email || SITE_CONFIG.email}`} className="btn-secondary">
                  <Mail className="h-4 w-4" />
                  <span>{settings.email || SITE_CONFIG.email}</span>
                </a>
              </div>
            </div>
          </div>
        </div>
      </section>
    </PageTransition>
  );
}

import { AnimatePresence, motion } from 'framer-motion';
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
import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { PageTransition } from '../components/PageTransition.jsx';
import { PetalRain } from '../components/PetalRain.jsx';
import { SectionHeading } from '../components/SectionHeading.jsx';
import { SITE_CONFIG } from '../data/siteConfig.js';
import { useCatalog } from '../hooks/useCatalog.jsx';

gsap.registerPlugin(ScrollTrigger);

const HERO_PHRASES = [
  { top: 'Celebrations,', bottom: 'Artfully', accent: 'Invited' },
  { top: 'Timeless Design,', bottom: 'Gracefully', accent: 'Shared' },
  { top: 'Precious Moments,', bottom: 'Beautifully', accent: 'Crafted' },
  { top: 'Every Milestone,', bottom: 'Elegantly', accent: 'Honoured' },
];

const heroContainerVariants = {
  hidden: {},
  visible: {
    transition: {
      staggerChildren: 0.045,
      delayChildren: 0.05,
    },
  },
  exit: {
    transition: {
      staggerChildren: 0.028,
      staggerDirection: 1,
    },
  },
};

const heroLetterVariants = {
  hidden: { opacity: 0, y: 12, filter: 'blur(4px)' },
  visible: {
    opacity: 1,
    y: 0,
    filter: 'blur(0px)',
    transition: {
      duration: 0.65,
      ease: [0.22, 1, 0.36, 1],
    },
  },
  exit: {
    opacity: 0,
    y: -10,
    filter: 'blur(4px)',
    transition: {
      duration: 0.42,
      ease: [0.22, 1, 0.36, 1],
    },
  },
};

function renderAnimatedWords(text, extraClass = '') {
  const words = text.split(' ');
  return words.map((word, wIdx) => (
    <span key={`${word}-${wIdx}`} className={`inline-block whitespace-nowrap ${extraClass}`}>
      {Array.from(word).map((char, cIdx) => (
        <motion.span
          key={`${wIdx}-${cIdx}`}
          variants={heroLetterVariants}
          className="inline-block will-change-transform"
        >
          {char}
        </motion.span>
      ))}
      {wIdx < words.length - 1 && <span className="inline-block">&nbsp;</span>}
    </span>
  ));
}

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
  const heroContentRef = useRef(null);
  const heroFrameRef = useRef(null);
  const heroCueRef = useRef(null);
  const [wordIndex, setWordIndex] = useState(0);
  const { categories, templates, settings } = useCatalog();

  const visibleCategories = [...categories]
    .filter((c) => c.isActive)
    .sort((a, b) => (a.sortOrder ?? 99) - (b.sortOrder ?? 99));
  const categoryMap = Object.fromEntries(categories.map((c) => [c.id, c]));
  const featuredTemplates = templates.filter((t) => t.isFeatured && t.isActive).slice(0, 4);

  useEffect(() => {
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    const timer = window.setInterval(() => {
      setWordIndex((prev) => (prev + 1) % HERO_PHRASES.length);
    }, 6400);

    return () => window.clearInterval(timer);
  }, []);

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
          yPercent: 18,
          scale: 1.08,
          ease: 'none',
          scrollTrigger: {
            trigger: heroRef.current,
            start: 'top top',
            end: 'bottom top',
            scrub: 0.5,
          },
        });
      }

      if (heroContentRef.current) {
        gsap.to(heroContentRef.current, {
          y: -68,
          opacity: 0,
          ease: 'none',
          scrollTrigger: {
            trigger: heroRef.current,
            start: 'top top',
            end: '70% top',
            scrub: 0.5,
          },
        });
      }

      if (heroFrameRef.current) {
        gsap.to(heroFrameRef.current, {
          scale: 1.035,
          opacity: 0,
          ease: 'none',
          scrollTrigger: {
            trigger: heroRef.current,
            start: 'top top',
            end: '55% top',
            scrub: 0.4,
          },
        });
      }

      if (heroCueRef.current) {
        gsap.to(heroCueRef.current, {
          opacity: 0,
          y: 12,
          ease: 'none',
          scrollTrigger: {
            trigger: heroRef.current,
            start: 'top top',
            end: '22% top',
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
        className="relative flex min-h-[100svh] items-center overflow-hidden bg-charcoal pb-14 pt-24 text-ivory-warm sm:pb-20 sm:pt-28"
      >
        {/* Background Editorial Photography + Luxury Gradient Scrim */}
        <div className="absolute inset-0 overflow-hidden">
          <div ref={heroBgRef} className="h-full w-full">
            <img
              src="/images/hero-suite.jpg"
              alt="Luxury digital invitation and thank you card aesthetic by K & D Moments"
              className="hero-cover-drift h-full w-full object-cover object-center opacity-70 sm:opacity-72"
            />
          </div>
          <div className="absolute inset-0 bg-gradient-to-b from-charcoal/70 via-charcoal/55 to-charcoal/88 sm:bg-gradient-to-r sm:from-charcoal/90 sm:via-charcoal/65 sm:to-charcoal/35" />
          <div className="absolute inset-0 bg-gradient-to-t from-charcoal/80 via-transparent to-charcoal/40" />
        </div>

        {/* Delicate Matching Flower Petal Rain */}
        <PetalRain />

        {/* Subtle Architectural Hairline Framing */}
        <div
          ref={heroFrameRef}
          className="pointer-events-none absolute inset-x-4 bottom-8 top-20 border border-gold/15 lg:inset-x-10 lg:bottom-10 lg:top-24"
        />

        <div ref={heroContentRef} className="container-editorial relative z-10 pb-8 sm:pb-10">
          <div className="mx-auto max-w-4xl text-center sm:mx-0 sm:text-left">
            <div className="hero-reveal mb-5 flex items-center justify-center gap-3 sm:mb-6 sm:justify-start sm:gap-3.5">
              <span className="hero-line hidden h-px w-10 bg-gold sm:inline-block" />
              <p className="text-[9.5px] font-medium uppercase tracking-[0.22em] text-gold-light sm:text-[11px] sm:tracking-[0.28em]">
                {SITE_CONFIG.brandSubtitle}
              </p>
            </div>

            <h1 className="hero-reveal min-h-[2.25em] font-serif text-[clamp(2.55rem,8.5vw,5.8rem)] font-normal leading-[1.06] tracking-[-0.02em] text-ivory-warm sm:min-h-[2.15em] sm:leading-[1.02]">
              <AnimatePresence mode="wait">
                <motion.span
                  key={wordIndex}
                  variants={heroContainerVariants}
                  initial="hidden"
                  animate="visible"
                  exit="exit"
                  className="block"
                  aria-label={`${HERO_PHRASES[wordIndex].top} ${HERO_PHRASES[wordIndex].bottom} ${HERO_PHRASES[wordIndex].accent}`}
                >
                  <span className="block" aria-hidden="true">
                    {renderAnimatedWords(HERO_PHRASES[wordIndex].top)}
                  </span>
                  <span className="block" aria-hidden="true">
                    {renderAnimatedWords(HERO_PHRASES[wordIndex].bottom)}
                    <span className="inline-block">&nbsp;</span>
                    {renderAnimatedWords(HERO_PHRASES[wordIndex].accent, 'italic text-gold-light pr-[0.06em]')}
                  </span>
                </motion.span>
              </AnimatePresence>
            </h1>

            {/* Concise, airy line on mobile; fuller editorial intro on tablet/desktop */}
            <p className="hero-reveal mx-auto mt-5 max-w-[300px] text-[14px] leading-[1.7] text-ivory/80 sm:hidden">
              Bespoke digital invitations &amp; thank you cards crafted for every celebration.
            </p>
            <p className="hero-reveal mt-7 hidden max-w-xl text-[16px] leading-[1.85] text-ivory/80 sm:block">
              Bespoke digital invitations and digital thank you cards designed for weddings,
              homecomings, engagements, birthdays, and celebrations across Sri Lanka — effortless to
              share on every screen.
            </p>

            <div className="hero-reveal mx-auto mt-9 flex max-w-[280px] flex-col gap-3 sm:mx-0 sm:mt-10 sm:max-w-none sm:flex-row sm:items-center sm:gap-3.5">
              <Link
                to="/templates"
                className="btn-gold group w-full py-3.5 text-[11px] sm:w-auto sm:text-[12px]"
              >
                <span>Explore Templates</span>
                <ArrowRight className="h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-x-1 sm:h-4 sm:w-4" />
              </Link>
              <Link
                to="/categories"
                className="btn-outline-light w-full py-3.5 text-[11px] sm:w-auto sm:text-[12px]"
              >
                Explore Categories
              </Link>
            </div>

            <div className="hero-reveal mt-10 hidden flex-wrap items-center gap-x-8 gap-y-3 border-t border-ivory-warm/15 pt-6 text-[11px] uppercase tracking-[0.2em] text-ivory/60 sm:mt-12 sm:flex">
              <span>No Account Required</span>
              <span className="h-1 w-1 rounded-full bg-gold/70" />
              <span>Sri Lanka · LKR</span>
              <span className="h-1 w-1 rounded-full bg-gold/70" />
              <span>Bespoke Motion Design</span>
            </div>
          </div>
        </div>

        {/* Quiet Scroll Cue */}
        <motion.div
          ref={heroCueRef}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1.2, duration: 0.8 }}
          className="absolute bottom-6 left-1/2 z-10 flex -translate-x-1/2 flex-col items-center gap-1.5 text-ivory/55 sm:bottom-8"
        >
          <span className="text-[9px] uppercase tracking-[0.28em]">Scroll</span>
          <motion.span
            animate={{ scaleY: [0.6, 1, 0.6], opacity: [0.45, 1, 0.45] }}
            transition={{ duration: 2.2, repeat: Infinity, ease: 'easeInOut' }}
            className="h-8 w-px origin-top bg-gradient-to-b from-gold to-transparent"
          />
        </motion.div>
      </section>

      {/* ==================== BRAND PHILOSOPHY STRIP ==================== */}
      <section className="paper-surface relative z-20 border-b border-beige py-14 sm:py-20 lg:py-24">
        {/* Shimmering champagne gold top hairline drawing open on scroll */}
        <motion.div
          initial={{ scaleX: 0, opacity: 0 }}
          whileInView={{ scaleX: 1, opacity: 1 }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ duration: 1.0, ease: [0.22, 1, 0.36, 1] }}
          className="mx-auto mb-10 h-px w-24 origin-center bg-gradient-to-r from-transparent via-gold to-transparent sm:mb-12 sm:w-44"
        />
        <div className="container-editorial">
          <motion.div
            initial={{ opacity: 0, y: 26 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.3 }}
            transition={{ duration: 0.85, ease: [0.22, 1, 0.36, 1] }}
            className="mx-auto max-w-3xl text-center"
          >
            <div className="mb-5 flex items-center justify-center gap-4 sm:mb-6">
              <span className="h-px w-10 bg-gold/60 sm:w-12" />
              <span className="ornament-diamond" />
              <span className="h-px w-10 bg-gold/60 sm:w-12" />
            </div>
            <p className="font-serif text-[1.45rem] font-normal leading-[1.42] text-charcoal sm:text-3xl lg:text-[2.1rem]">
              Every gathering begins long before the doors open — with an{' '}
              <span className="italic text-bronze">invitation</span> that honours your story and
              lingers in memory.
            </p>
            <p className="mt-5 text-[10px] font-medium uppercase tracking-[0.24em] text-graphite-muted sm:mt-6 sm:text-[11px] sm:tracking-[0.28em]">
              {SITE_CONFIG.brandName} · {SITE_CONFIG.parentBusiness}
            </p>
          </motion.div>
        </div>
      </section>

      {/* ==================== EVENT CATEGORIES ==================== */}
      <section className="bg-ivory-warm py-16 sm:py-24 lg:py-28">
        <div className="container-editorial">
          <div className="flex flex-col items-start justify-between gap-5 md:flex-row md:items-end">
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

          <div className="mt-10 grid grid-cols-2 gap-3.5 sm:mt-14 sm:gap-6 lg:grid-cols-4">
            {visibleCategories.map((category, idx) => (
              <motion.div
                key={category.id}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.12 }}
                transition={{ duration: 0.55, delay: (idx % 4) * 0.06 }}
                className="group"
              >
                <Link
                  to={`/templates?category=${category.slug}`}
                  className="flex h-full flex-col overflow-hidden border border-beige bg-ivory transition-all duration-500 hover:border-gold/70 hover:shadow-editorial"
                >
                  <div className="relative aspect-[3/4] overflow-hidden bg-beige/40 sm:aspect-[4/5]">
                    <img
                      src={category.coverImage}
                      alt={category.title}
                      loading="lazy"
                      className="h-full w-full object-cover object-center transition-transform duration-700 ease-out group-hover:scale-105"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-charcoal/65 via-transparent to-transparent opacity-70 transition-opacity duration-500 group-hover:opacity-85 sm:opacity-60" />
                    <span className="absolute left-2.5 top-2.5 bg-ivory-warm/90 px-2 py-0.5 text-[9px] font-medium uppercase tracking-[0.18em] text-charcoal backdrop-blur-sm sm:left-4 sm:top-4 sm:px-2.5 sm:py-1 sm:text-[10px]">
                      0{idx + 1}
                    </span>
                    {/* Clean bottom title overlay on mobile for airy magazine look */}
                    <h3 className="absolute inset-x-3 bottom-3 font-serif text-[17px] leading-snug text-ivory-warm sm:hidden">
                      {category.title}
                    </h3>
                  </div>
                  <div className="hidden flex-1 flex-col p-6 sm:flex">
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
      <section className="bg-ivory py-16 sm:py-24 lg:py-28">
        <div className="container-editorial">
          <div className="flex flex-col items-start justify-between gap-5 md:flex-row md:items-end">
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

          <div className="mt-10 grid gap-5 sm:mt-14 sm:gap-8 md:grid-cols-2">
            {featuredTemplates.map((tpl, idx) => {
              const cat = categoryMap[tpl.categoryId];
              return (
                <motion.article
                  key={tpl.id}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.15 }}
                  transition={{ duration: 0.55, delay: idx * 0.06 }}
                  className="group grid overflow-hidden border border-beige-muted/70 bg-ivory-warm transition-all duration-500 hover:border-gold/70 hover:shadow-editorial sm:grid-cols-12"
                >
                  <div className="relative aspect-[4/3] overflow-hidden sm:col-span-5 sm:aspect-auto">
                    <img
                      src={tpl.previewImage}
                      alt={`${tpl.name} digital invitation template preview`}
                      loading="lazy"
                      className="h-full w-full object-cover object-center transition-transform duration-700 group-hover:scale-105"
                    />
                    <span className="absolute left-3 top-3 inline-flex items-center gap-1.5 bg-charcoal/85 px-2.5 py-1 text-[9.5px] uppercase tracking-[0.18em] text-gold-light backdrop-blur-sm sm:left-4 sm:top-4 sm:text-[10px]">
                      <Sparkles className="h-3 w-3" />
                      Featured
                    </span>
                  </div>
                  <div className="flex flex-col justify-between p-5 sm:col-span-7 sm:p-7">
                    <div>
                      <p className="text-[10px] font-medium uppercase tracking-[0.2em] text-bronze sm:text-[10.5px] sm:tracking-[0.22em]">
                        {cat?.title || 'Collection'}
                      </p>
                      <h3 className="mt-1.5 font-serif text-[26px] leading-tight text-charcoal sm:mt-2 sm:text-3xl">
                        {tpl.name}
                      </h3>
                      <p className="mt-2 line-clamp-2 text-[13.5px] leading-[1.65] text-graphite sm:mt-3 sm:line-clamp-none sm:text-[14px] sm:leading-[1.75]">
                        {tpl.shortDescription}
                      </p>
                    </div>
                    <div className="mt-5 flex items-center gap-2.5 border-t border-beige pt-4 sm:mt-7 sm:gap-3 sm:pt-5">
                      <Link
                        to={`/templates/${tpl.slug}`}
                        className="inline-flex flex-1 items-center justify-center gap-2 rounded-full border border-charcoal/20 px-4 py-2.5 text-[10.5px] font-medium uppercase tracking-[0.16em] text-charcoal transition-colors hover:border-gold hover:bg-gold-soft/40 sm:flex-none sm:px-5 sm:text-[11px]"
                      >
                        Preview
                      </Link>
                      <Link
                        to={`/order?template=${tpl.slug}`}
                        className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-full bg-charcoal px-4 py-2.5 text-[10.5px] font-medium uppercase tracking-[0.16em] text-ivory-warm transition-colors hover:bg-bronze-deep sm:flex-none sm:px-5 sm:text-[11px]"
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
      <section className="border-t border-beige bg-ivory-warm py-16 sm:py-24 lg:py-28">
        <div className="container-editorial">
          <SectionHeading
            eyebrow="The Experience"
            title="How It"
            italicWord="Works"
            subtitle="Effortless from your first browse to sharing your finished digital design."
          />

          <div className="mt-10 grid grid-cols-2 gap-x-5 gap-y-8 sm:mt-16 sm:gap-10 lg:grid-cols-4">
            {HOW_IT_WORKS.map((step, idx) => (
              <motion.div
                key={step.number}
                initial={{ opacity: 0, y: 18 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.55, delay: idx * 0.08 }}
                className="relative border-t border-gold/50 pt-5 sm:pt-7"
              >
                <span className="font-serif text-4xl font-normal leading-none text-gold/80 sm:text-5xl">
                  {step.number}
                </span>
                <h3 className="mt-3 font-serif text-[19px] leading-snug text-charcoal sm:mt-5 sm:text-2xl">
                  {step.title}
                </h3>
                <p className="mt-2 hidden text-[14px] leading-[1.75] text-graphite sm:block">
                  {step.description}
                </p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ==================== WHY CHOOSE K & D MOMENTS ==================== */}
      <section className="relative overflow-hidden bg-charcoal py-16 text-ivory-warm sm:py-24 lg:py-28">
        <div className="pointer-events-none absolute -right-40 top-10 h-96 w-96 rounded-full bg-gold/5 blur-3xl" />
        <div className="pointer-events-none absolute -left-40 bottom-10 h-96 w-96 rounded-full bg-bronze/10 blur-3xl" />

        <div className="container-editorial relative z-10 grid items-start gap-10 lg:grid-cols-12 lg:gap-14">
          <div className="lg:col-span-5">
            <SectionHeading
              light
              align="left"
              eyebrow="The Studio Standard"
              title="Why Choose"
              italicWord="K & D Moments"
              subtitle="Backed by K & D Designs, we craft every digital invitation and thank you card exclusively for modern screens — expressive, effortless to share, and unmistakably refined."
            />
            <div className="mt-7 sm:mt-9">
              <Link to="/order" className="btn-gold">
                Begin Your Invitation
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3.5 sm:gap-6 lg:col-span-7">
            {WHY_CHOOSE.map(({ icon: Icon, title, description }, idx) => (
              <motion.div
                key={title}
                initial={{ opacity: 0, y: 18 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.5, delay: idx * 0.06 }}
                className="border border-ivory-warm/10 bg-ivory-warm/[0.03] p-4 backdrop-blur-sm transition-colors duration-300 hover:border-gold/40 sm:p-7"
              >
                <div className="flex h-9 w-9 items-center justify-center border border-gold/40 text-gold-light sm:h-11 sm:w-11">
                  <Icon className="h-4 w-4 stroke-[1.5] sm:h-5 sm:w-5" />
                </div>
                <h3 className="mt-3.5 font-serif text-[18px] leading-snug text-ivory-warm sm:mt-5 sm:text-2xl">
                  {title}
                </h3>
                <p className="mt-2 hidden text-[14px] leading-[1.75] text-ivory/65 sm:block">
                  {description}
                </p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ==================== TESTIMONIALS (REAL ONLY) ==================== */}
      <section className="bg-ivory py-16 sm:py-24 lg:py-28">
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

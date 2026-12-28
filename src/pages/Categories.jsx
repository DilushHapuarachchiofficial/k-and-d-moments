import { motion } from 'framer-motion';
import { ArrowRight, Search } from 'lucide-react';
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { PageTransition } from '../components/PageTransition.jsx';
import { SectionHeading } from '../components/SectionHeading.jsx';
import { useCatalog } from '../hooks/useCatalog.jsx';

export function Categories() {
  const { categories, templates } = useCatalog();
  const [query, setQuery] = useState('');

  const activeCategories = [...categories]
    .filter((c) => c.isActive)
    .sort((a, b) => (a.sortOrder ?? 99) - (b.sortOrder ?? 99));

  const filtered = activeCategories.filter(
    (c) =>
      c.title.toLowerCase().includes(query.trim().toLowerCase()) ||
      (c.description || '').toLowerCase().includes(query.trim().toLowerCase())
  );

  return (
    <PageTransition>
      <section className="paper-surface pb-24 pt-36 lg:pb-28 lg:pt-44">
        <div className="container-editorial">
          <SectionHeading
            eyebrow="Curated Collections"
            title="Event"
            italicWord="Categories"
            subtitle="Explore bespoke digital invitations and digital thank you cards crafted for every cherished occasion — from weddings and homecomings to milestone birthdays and private galas."
          />

          {/* Search */}
          <div className="mx-auto mt-10 max-w-md">
            <div className="relative">
              <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-graphite-muted" />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search event categories…"
                aria-label="Search event categories"
                className="w-full rounded-full border border-beige-muted bg-ivory-warm py-3 pl-11 pr-5 text-[14px] text-charcoal placeholder:text-graphite-muted/70 transition-colors focus:border-gold focus:outline-none focus:ring-1 focus:ring-gold"
              />
            </div>
          </div>

          {/* Grid */}
          {filtered.length === 0 ? (
            <div className="mx-auto mt-16 max-w-xl border border-beige-muted bg-ivory-warm px-8 py-16 text-center">
              <p className="font-serif text-3xl text-charcoal">No matching categories</p>
              <p className="mt-2.5 text-[14px] text-graphite">
                Try clearing your search or browse all templates directly.
              </p>
              <button
                type="button"
                onClick={() => setQuery('')}
                className="btn-secondary mt-7"
              >
                Show All Categories
              </button>
            </div>
          ) : (
            <div className="mt-10 grid grid-cols-2 gap-3.5 sm:mt-14 sm:gap-7 lg:grid-cols-4">
              {filtered.map((category, idx) => {
                const count = templates.filter(
                  (t) => t.isActive && t.categoryId === category.id
                ).length;

                return (
                  <motion.div
                    key={category.id}
                    initial={{ opacity: 0, y: 18 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.45, delay: Math.min(idx * 0.05, 0.3) }}
                    className="group"
                  >
                    <Link
                      to={`/templates?category=${category.slug}`}
                      className="flex h-full flex-col overflow-hidden border border-beige-muted bg-ivory-warm transition-all duration-500 hover:border-gold hover:shadow-editorial"
                    >
                      <div className="relative aspect-[3/4] overflow-hidden bg-beige/40 sm:aspect-[4/5]">
                        <img
                          src={category.coverImage}
                          alt={category.title}
                          loading="lazy"
                          className="h-full w-full object-cover object-center transition-transform duration-700 ease-out group-hover:scale-105"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-charcoal/70 via-transparent to-transparent opacity-70 transition-opacity duration-500 group-hover:opacity-85 sm:opacity-60" />
                        <span className="absolute left-2.5 top-2.5 bg-ivory-warm/90 px-2 py-0.5 text-[9px] font-medium uppercase tracking-[0.16em] text-charcoal backdrop-blur-sm sm:left-4 sm:top-4 sm:px-2.5 sm:py-1 sm:text-[10px]">
                          {count} {count === 1 ? 'Design' : 'Designs'}
                        </span>
                        <h2 className="absolute inset-x-3 bottom-3 font-serif text-[18px] leading-snug text-ivory-warm sm:hidden">
                          {category.title}
                        </h2>
                      </div>

                      <div className="hidden flex-1 flex-col p-6 sm:flex">
                        <h2 className="font-serif text-[25px] leading-snug text-charcoal transition-colors group-hover:text-bronze-deep">
                          {category.title}
                        </h2>
                        <p className="mt-2.5 flex-1 text-[13.5px] leading-[1.7] text-graphite">
                          {category.description || 'Explore digital invitations crafted for this occasion.'}
                        </p>
                        <div className="mt-5 flex items-center justify-between border-t border-beige pt-4 text-[11px] font-medium uppercase tracking-[0.18em] text-charcoal">
                          <span>Browse Templates</span>
                          <ArrowRight className="h-3.5 w-3.5 text-bronze transition-transform duration-300 group-hover:translate-x-1" />
                        </div>
                      </div>
                    </Link>
                  </motion.div>
                );
              })}
            </div>
          )}
        </div>
      </section>
    </PageTransition>
  );
}

import { motion } from 'framer-motion';
import { ArrowRight, ArrowUpRight, Check, ChevronDown, Clock, Minus } from 'lucide-react';
import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { PageTransition } from '../components/PageTransition.jsx';
import { SectionHeading } from '../components/SectionHeading.jsx';
import { useCatalog } from '../hooks/useCatalog.jsx';
import { formatLKR } from '../utils/currency.js';
import { getPackagePricing } from '../utils/pricing.js';

export function Packages() {
  const { packages, categories } = useCatalog();
  const [selectedCategoryId, setSelectedCategoryId] = useState('all');
  const [openCompareIds, setOpenCompareIds] = useState({});

  const activeCategories = useMemo(
    () =>
      [...categories]
        .filter((c) => c.isActive)
        .sort((a, b) => (a.sortOrder ?? 99) - (b.sortOrder ?? 99)),
    [categories]
  );

  const activePackages = useMemo(
    () =>
      [...packages]
        .filter((p) => p.isActive)
        .sort((a, b) => (a.sortOrder ?? 99) - (b.sortOrder ?? 99)),
    [packages]
  );

  // Build grouped sections: each category with its assigned active packages.
  // Packages without explicit categoryIds remain available across all categories
  // until assigned to specific categories inside Admin -> Packages.
  const categoryGroups = useMemo(() => {
    return activeCategories
      .map((cat) => {
        const items = activePackages.filter(
          (pkg) => !pkg.categoryIds?.length || pkg.categoryIds.includes(cat.id)
        );
        return { category: cat, packages: items };
      })
      .filter((group) => group.packages.length > 0);
  }, [activeCategories, activePackages]);

  const visibleGroups = useMemo(() => {
    if (selectedCategoryId === 'all') return categoryGroups;
    return categoryGroups.filter((g) => g.category.id === selectedCategoryId);
  }, [categoryGroups, selectedCategoryId]);

  const toggleCompare = (catId) => {
    setOpenCompareIds((prev) => ({ ...prev, [catId]: !prev[catId] }));
  };

  return (
    <PageTransition>
      <section className="paper-surface pb-24 pt-36 lg:pb-28 lg:pt-44">
        <div className="container-editorial">
          <SectionHeading
            eyebrow="Pricing by Occasion"
            title="Invitation"
            italicWord="Packages"
            subtitle="Explore our packages organised by category — compare tiers, turnaround times, and LKR pricing tailored for each digital invitation and thank you card collection."
          />

          {/* Category Jump / Filter Pills */}
          <div className="mt-12 flex flex-wrap justify-center gap-2 border-y border-beige py-5">
            <button
              type="button"
              onClick={() => setSelectedCategoryId('all')}
              className={`rounded-full border px-5 py-2 text-[11px] font-medium uppercase tracking-[0.18em] transition-colors ${
                selectedCategoryId === 'all'
                  ? 'border-charcoal bg-charcoal text-gold-light'
                  : 'border-beige-muted bg-ivory-warm text-graphite hover:border-gold hover:text-charcoal'
              }`}
            >
              All Categories ({categoryGroups.length})
            </button>
            {activeCategories.map((cat) => {
              const count = activePackages.filter(
                (p) => !p.categoryIds?.length || p.categoryIds.includes(cat.id)
              ).length;
              return (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => setSelectedCategoryId(cat.id)}
                  className={`rounded-full border px-4 py-2 text-[11.5px] font-medium transition-colors ${
                    selectedCategoryId === cat.id
                      ? 'border-gold bg-gold-soft/75 text-bronze-deep'
                      : 'border-beige-muted bg-ivory-warm text-graphite hover:border-gold hover:text-charcoal'
                  }`}
                >
                  {cat.title}
                  <span className="ml-1.5 opacity-60">({count})</span>
                </button>
              );
            })}
          </div>

          {/* Grouped Category Sections */}
          {visibleGroups.length === 0 ? (
            <div className="mx-auto mt-16 max-w-xl border border-beige-muted bg-ivory-warm px-8 py-16 text-center">
              <p className="font-serif text-3xl text-charcoal">No packages assigned yet</p>
              <p className="mt-2.5 text-[14px] text-graphite">
                Assign packages to this category inside the Admin Dashboard under Packages.
              </p>
              <button
                type="button"
                onClick={() => setSelectedCategoryId('all')}
                className="btn-secondary mt-7"
              >
                Show All Categories
              </button>
            </div>
          ) : (
            <div className="mt-16 space-y-24">
              {visibleGroups.map(({ category, packages: catPackages }, groupIdx) => {
                const allFeatures = Array.from(
                  new Set(catPackages.flatMap((p) => p.features || []))
                );
                const compareOpen = Boolean(openCompareIds[category.id]);

                return (
                  <motion.section
                    key={category.id}
                    id={`packages-${category.slug}`}
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, amount: 0.1 }}
                    transition={{ duration: 0.55 }}
                    className={groupIdx > 0 ? 'border-t border-beige pt-16' : ''}
                  >
                    {/* Category Group Header */}
                    <div className="flex flex-col items-start justify-between gap-6 md:flex-row md:items-end">
                      <div className="flex items-start gap-5">
                        <img
                          src={category.coverImage}
                          alt={category.title}
                          className="hidden h-20 w-16 shrink-0 border border-gold/40 object-cover sm:block"
                        />
                        <div>
                          <div className="mb-2 flex items-center gap-3">
                            <span className="h-px w-6 bg-gold" />
                            <span className="text-[11px] font-medium uppercase tracking-[0.24em] text-bronze">
                              0{groupIdx + 1} · {catPackages.length}{' '}
                              {catPackages.length === 1 ? 'Package' : 'Packages'}
                            </span>
                          </div>
                          <h2 className="font-serif text-4xl font-normal leading-tight text-charcoal sm:text-[2.6rem]">
                            {category.title}
                          </h2>
                          {category.description && (
                            <p className="mt-2 max-w-2xl text-[14.5px] leading-[1.7] text-graphite">
                              {category.description}
                            </p>
                          )}
                        </div>
                      </div>

                      <Link
                        to={`/templates?category=${category.slug}`}
                        className="luxury-link shrink-0 pb-1"
                      >
                        <span>Browse Templates</span>
                        <ArrowUpRight className="h-4 w-4 text-gold" />
                      </Link>
                    </div>

                    {/* Package Cards for This Category */}
                    <div className="mt-10 grid gap-7 lg:grid-cols-3">
                      {catPackages.map((pkg, idx) => {
                        const isDark = pkg.theme
                          ? pkg.theme === 'dark'
                          : Boolean(pkg.isHighlighted);
                        return (
                        <div
                          key={`${category.id}-${pkg.id}`}
                          className={`relative flex flex-col border p-8 sm:p-9 transition-all duration-500 ${
                            isDark
                              ? 'border-gold bg-charcoal text-ivory-warm shadow-editorial'
                              : 'border-beige-muted bg-ivory-warm text-charcoal hover:border-gold/70 hover:shadow-editorial'
                          }`}
                        >
                          {pkg.isHighlighted && (
                            <span className="absolute -top-3.5 left-8 bg-gold px-3.5 py-1 text-[10px] font-semibold uppercase tracking-[0.22em] text-charcoal">
                              Most Chosen
                            </span>
                          )}

                          <p
                            className={`text-[10.5px] uppercase tracking-[0.24em] ${
                              isDark ? 'text-gold-light' : 'text-bronze'
                            }`}
                          >
                            Tier 0{idx + 1}
                          </p>
                          <h3 className="mt-2 font-serif text-4xl font-normal">{pkg.name}</h3>
                          <p
                            className={`mt-1 text-[11px] font-medium uppercase tracking-[0.2em] ${
                              isDark ? 'text-gold-light/80' : 'text-bronze'
                            }`}
                          >
                            {category.title}
                          </p>

                          <div
                            className={`my-6 border-y py-5 ${
                              isDark ? 'border-ivory-warm/15' : 'border-beige'
                            }`}
                          >
                            {(() => {
                              const pricing = getPackagePricing(pkg);
                              if (pricing.normalPrice <= 0) {
                                return (
                                  <div>
                                    <p className="font-serif text-2xl italic">Custom LKR Pricing</p>
                                    <p
                                      className={`mt-1 text-[12px] ${
                                        isDark ? 'text-ivory/60' : 'text-graphite-muted'
                                      }`}
                                    >
                                      Set final LKR price inside Admin Dashboard
                                    </p>
                                  </div>
                                );
                              }
                              if (pricing.hasOffer) {
                                return (
                                  <div>
                                    <div className="mb-2 flex flex-wrap items-center gap-2.5">
                                      <span
                                        className={`text-[14px] line-through ${
                                          isDark ? 'text-ivory/50' : 'text-graphite-muted'
                                        }`}
                                      >
                                        {formatLKR(pricing.normalPrice)}
                                      </span>
                                      <span
                                        className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-[10.5px] font-semibold uppercase tracking-[0.14em] ${
                                          isDark
                                            ? 'bg-gold text-charcoal'
                                            : 'bg-charcoal text-gold-light'
                                        }`}
                                      >
                                        {pricing.discountPercent}% OFF
                                      </span>
                                    </div>
                                    <p className="font-serif text-4xl leading-none">
                                      {formatLKR(pricing.offerPrice)}
                                    </p>
                                    <p
                                      className={`mt-2 text-[12px] font-medium ${
                                        isDark ? 'text-gold-light/90' : 'text-status-sage'
                                      }`}
                                    >
                                      Save {formatLKR(pricing.savingsLkr)}
                                    </p>
                                  </div>
                                );
                              }
                              return <p className="font-serif text-4xl">{formatLKR(pricing.normalPrice)}</p>;
                            })()}
                          </div>

                          <p
                            className={`text-[14px] leading-[1.75] ${
                              isDark ? 'text-ivory/75' : 'text-graphite'
                            }`}
                          >
                            {pkg.description}
                          </p>

                          <ul className="mt-7 flex-1 space-y-3.5 text-[13.5px]">
                            {(pkg.features || []).map((feat) => (
                              <li key={feat} className="flex items-start gap-3">
                                <Check
                                  className={`mt-0.5 h-4 w-4 shrink-0 ${
                                    isDark ? 'text-gold-light' : 'text-bronze'
                                  }`}
                                />
                                <span
                                  className={
                                    isDark ? 'text-ivory/85' : 'text-charcoal/85'
                                  }
                                >
                                  {feat}
                                </span>
                              </li>
                            ))}
                          </ul>

                          <div
                            className={`mt-8 flex items-center gap-2 text-[12px] ${
                              isDark ? 'text-gold-light/90' : 'text-graphite-muted'
                            }`}
                          >
                            <Clock className="h-3.5 w-3.5 shrink-0" />
                            <span>{pkg.deliveryDetails}</span>
                          </div>

                          <Link
                            to={`/order?category=${category.slug}&package=${pkg.slug}`}
                            className={`mt-7 w-full ${
                              isDark ? 'btn-gold' : 'btn-primary'
                            }`}
                          >
                            <span>Select {pkg.name}</span>
                            <ArrowRight className="h-4 w-4" />
                          </Link>
                        </div>
                        );
                      })}
                    </div>

                    {/* Optional Expandable Comparison Table for This Category */}
                    {catPackages.length > 1 && allFeatures.length > 0 && (
                      <div className="mt-8">
                        <button
                          type="button"
                          onClick={() => toggleCompare(category.id)}
                          aria-expanded={compareOpen}
                          className="inline-flex items-center gap-2 border border-beige-muted bg-ivory-warm px-5 py-2.5 text-[11px] font-medium uppercase tracking-[0.18em] text-charcoal transition-colors hover:border-gold hover:text-bronze-deep"
                        >
                          <span>
                            {compareOpen ? 'Hide' : 'Compare'} {category.title} Packages
                          </span>
                          <ChevronDown
                            className={`h-4 w-4 text-bronze transition-transform duration-300 ${
                              compareOpen ? 'rotate-180' : ''
                            }`}
                          />
                        </button>

                        {compareOpen && (
                          <div className="mt-4 overflow-x-auto border border-beige-muted bg-ivory-warm">
                            <table className="w-full min-w-[600px] border-collapse text-left">
                              <thead>
                                <tr className="border-b border-beige bg-ivory">
                                  <th className="px-6 py-4 text-[11px] font-medium uppercase tracking-[0.2em] text-graphite">
                                    Feature
                                  </th>
                                  {catPackages.map((pkg) => (
                                    <th
                                      key={pkg.id}
                                      className="px-6 py-4 text-center font-serif text-xl font-normal text-charcoal"
                                    >
                                      {pkg.name}
                                      <span className="mt-0.5 block font-sans text-[11px] text-bronze">
                                        {(() => {
                                          const pr = getPackagePricing(pkg);
                                          if (pr.normalPrice <= 0) return 'Custom LKR';
                                          if (pr.hasOffer) {
                                            return `${formatLKR(pr.offerPrice)} (${pr.discountPercent}% OFF)`;
                                          }
                                          return formatLKR(pr.normalPrice);
                                        })()}
                                      </span>
                                    </th>
                                  ))}
                                </tr>
                              </thead>
                              <tbody className="divide-y divide-beige text-[13.5px]">
                                <tr className="bg-ivory-warm/60">
                                  <td className="px-6 py-3.5 font-medium text-charcoal">
                                    Ready In (Turnaround)
                                  </td>
                                  {catPackages.map((pkg) => (
                                    <td
                                      key={pkg.id}
                                      className="px-6 py-3.5 text-center text-graphite"
                                    >
                                      {pkg.deliveryDetails || '—'}
                                    </td>
                                  ))}
                                </tr>
                                {allFeatures.map((feat) => (
                                  <tr key={feat} className="hover:bg-white/60">
                                    <td className="px-6 py-3.5 text-charcoal/90">{feat}</td>
                                    {catPackages.map((pkg) => {
                                      const has = (pkg.features || []).includes(feat);
                                      return (
                                        <td key={pkg.id} className="px-6 py-3.5 text-center">
                                          {has ? (
                                            <Check className="mx-auto h-4 w-4 text-status-sage" />
                                          ) : (
                                            <Minus className="mx-auto h-4 w-4 text-beige-muted" />
                                          )}
                                        </td>
                                      );
                                    })}
                                  </tr>
                                ))}
                              </tbody>
                            </table>
                          </div>
                        )}
                      </div>
                    )}
                  </motion.section>
                );
              })}
            </div>
          )}
        </div>
      </section>
    </PageTransition>
  );
}

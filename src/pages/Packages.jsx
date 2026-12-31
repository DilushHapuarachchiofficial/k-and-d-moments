import { motion } from 'framer-motion';
import { ArrowRight, Check, ChevronDown, Clock, Minus } from 'lucide-react';
import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { PageTransition } from '../components/PageTransition.jsx';
import { SectionHeading } from '../components/SectionHeading.jsx';
import { useCatalog } from '../hooks/useCatalog.jsx';
import { formatLKR } from '../utils/currency.js';
import { getPackagePricing } from '../utils/pricing.js';

export function Packages() {
  const { packages } = useCatalog();
  const [compareOpen, setCompareOpen] = useState(false);

  const activePackages = useMemo(
    () =>
      [...packages]
        .filter((p) => p.isActive)
        .sort((a, b) => (a.sortOrder ?? 99) - (b.sortOrder ?? 99)),
    [packages]
  );

  const allFeatures = useMemo(
    () => Array.from(new Set(activePackages.flatMap((p) => p.features || []))),
    [activePackages]
  );

  return (
    <PageTransition>
      <section className="paper-surface pb-24 pt-36 lg:pb-28 lg:pt-44">
        <div className="container-editorial">
          <SectionHeading
            eyebrow="Simple, Transparent Pricing"
            title="Invitation"
            italicWord="Packages"
            subtitle="One clear set of packages crafted for every celebration — compare tiers, turnaround times, and LKR pricing across all our digital invitations and thank you cards."
          />

          {activePackages.length === 0 ? (
            <div className="mx-auto mt-16 max-w-xl border border-beige-muted bg-ivory-warm px-8 py-16 text-center">
              <p className="font-serif text-3xl text-charcoal">No packages available yet</p>
              <p className="mt-2.5 text-[14px] text-graphite">
                Active packages configured inside the Admin Dashboard will appear here.
              </p>
            </div>
          ) : (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55 }}
              className="mt-14"
            >
              {/* Unified Package Cards */}
              <div
                className={`grid gap-7 ${
                  activePackages.length === 1
                    ? 'mx-auto max-w-md'
                    : activePackages.length === 2
                      ? 'mx-auto max-w-4xl lg:grid-cols-2'
                      : 'lg:grid-cols-3'
                }`}
              >
                {activePackages.map((pkg, idx) => {
                  const isDark = pkg.theme ? pkg.theme === 'dark' : Boolean(pkg.isHighlighted);
                  const pricing = getPackagePricing(pkg);

                  return (
                    <div
                      key={pkg.id}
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

                      <div
                        className={`my-6 border-y py-5 ${
                          isDark ? 'border-ivory-warm/15' : 'border-beige'
                        }`}
                      >
                        {pricing.normalPrice <= 0 ? (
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
                        ) : pricing.hasOffer ? (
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
                        ) : (
                          <p className="font-serif text-4xl">{formatLKR(pricing.normalPrice)}</p>
                        )}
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
                            <span className={isDark ? 'text-ivory/85' : 'text-charcoal/85'}>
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
                        to={`/order?package=${pkg.slug}`}
                        className={`mt-7 w-full ${isDark ? 'btn-gold' : 'btn-primary'}`}
                      >
                        <span>Select {pkg.name}</span>
                        <ArrowRight className="h-4 w-4" />
                      </Link>
                    </div>
                  );
                })}
              </div>

              {/* Expandable Comparison Table */}
              {activePackages.length > 1 && allFeatures.length > 0 && (
                <div className="mt-10">
                  <div className="flex justify-center">
                    <button
                      type="button"
                      onClick={() => setCompareOpen((prev) => !prev)}
                      aria-expanded={compareOpen}
                      className="inline-flex items-center gap-2 border border-beige-muted bg-ivory-warm px-6 py-2.5 text-[11px] font-medium uppercase tracking-[0.18em] text-charcoal transition-colors hover:border-gold hover:text-bronze-deep"
                    >
                      <span>{compareOpen ? 'Hide' : 'Compare'} All Packages</span>
                      <ChevronDown
                        className={`h-4 w-4 text-bronze transition-transform duration-300 ${
                          compareOpen ? 'rotate-180' : ''
                        }`}
                      />
                    </button>
                  </div>

                  {compareOpen && (
                    <div className="mt-6 overflow-x-auto border border-beige-muted bg-ivory-warm">
                      <table className="w-full min-w-[600px] border-collapse text-left">
                        <thead>
                          <tr className="border-b border-beige bg-ivory">
                            <th className="px-6 py-4 text-[11px] font-medium uppercase tracking-[0.2em] text-graphite">
                              Feature
                            </th>
                            {activePackages.map((pkg) => {
                              const pr = getPackagePricing(pkg);
                              return (
                                <th
                                  key={pkg.id}
                                  className="px-6 py-4 text-center font-serif text-xl font-normal text-charcoal"
                                >
                                  {pkg.name}
                                  <span className="mt-0.5 block font-sans text-[11px] text-bronze">
                                    {pr.normalPrice <= 0
                                      ? 'Custom LKR'
                                      : pr.hasOffer
                                        ? `${formatLKR(pr.offerPrice)} (${pr.discountPercent}% OFF)`
                                        : formatLKR(pr.normalPrice)}
                                  </span>
                                </th>
                              );
                            })}
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-beige text-[13.5px]">
                          <tr className="bg-ivory-warm/60">
                            <td className="px-6 py-3.5 font-medium text-charcoal">
                              Ready In (Turnaround)
                            </td>
                            {activePackages.map((pkg) => (
                              <td key={pkg.id} className="px-6 py-3.5 text-center text-graphite">
                                {pkg.deliveryDetails || '—'}
                              </td>
                            ))}
                          </tr>
                          {allFeatures.map((feat) => (
                            <tr key={feat} className="hover:bg-white/60">
                              <td className="px-6 py-3.5 text-charcoal/90">{feat}</td>
                              {activePackages.map((pkg) => {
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
            </motion.div>
          )}
        </div>
      </section>
    </PageTransition>
  );
}

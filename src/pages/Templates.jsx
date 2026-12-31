import { motion } from 'framer-motion';
import { ArrowRight, Eye, Search, Sparkles, X } from 'lucide-react';
import { useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { PageTransition } from '../components/PageTransition.jsx';
import { SectionHeading } from '../components/SectionHeading.jsx';
import { useCatalog } from '../hooks/useCatalog.jsx';

export function Templates() {
  const { categories, templates, packages } = useCatalog();
  const [searchParams, setSearchParams] = useSearchParams();

  const activeCategorySlug = searchParams.get('category') || 'all';
  const [query, setQuery] = useState('');
  const [sortMode, setSortMode] = useState('all'); // 'all' | 'featured' | 'latest'

  const activeCategories = useMemo(
    () =>
      [...categories]
        .filter((c) => c.isActive)
        .sort((a, b) => (a.sortOrder ?? 99) - (b.sortOrder ?? 99)),
    [categories]
  );

  const categoryMap = useMemo(
    () => Object.fromEntries(categories.map((c) => [c.id, c])),
    [categories]
  );

  const packageMap = useMemo(
    () => Object.fromEntries(packages.filter((p) => p.isActive).map((p) => [p.id, p])),
    [packages]
  );

  const selectedCategoryObj = activeCategories.find((c) => c.slug === activeCategorySlug);

  const filteredTemplates = useMemo(() => {
    const q = query.trim().toLowerCase();
    let list = templates.filter((t) => {
      if (!t.isActive) return false;
      if (activeCategorySlug !== 'all') {
        const cat = categoryMap[t.categoryId];
        if (!cat || cat.slug !== activeCategorySlug) return false;
      }
      if (sortMode === 'featured' && !t.isFeatured) return false;
      if (q) {
        const catTitle = (categoryMap[t.categoryId]?.title || '').toLowerCase();
        return (
          t.name.toLowerCase().includes(q) ||
          (t.shortDescription || '').toLowerCase().includes(q) ||
          catTitle.includes(q)
        );
      }
      return true;
    });

    if (sortMode === 'latest') {
      list = [...list].sort(
        (a, b) => new Date(b.createdAt || 0).getTime() - new Date(a.createdAt || 0).getTime()
      );
    }

    return list;
  }, [templates, activeCategorySlug, sortMode, query, categoryMap]);

  const setCategoryFilter = (slug) => {
    if (slug === 'all') {
      searchParams.delete('category');
      setSearchParams(searchParams, { replace: true });
    } else {
      setSearchParams({ category: slug }, { replace: true });
    }
  };

  return (
    <PageTransition>
      <section className="paper-surface pb-24 pt-36 lg:pb-28 lg:pt-44">
        <div className="container-editorial">
          <SectionHeading
            eyebrow={selectedCategoryObj ? selectedCategoryObj.title : 'Template Marketplace'}
            title={selectedCategoryObj ? selectedCategoryObj.title : 'Digital Invitation'}
            italicWord={selectedCategoryObj ? 'Editions' : 'Templates'}
            subtitle={
              selectedCategoryObj?.description ||
              'Filter by occasion, search by style, experience interactive live previews, and select the design that speaks to your celebration.'
            }
          />

          {/* Search & Sort Controls */}
          <div className="mt-12 flex flex-col items-stretch justify-between gap-4 border-y border-beige py-5 lg:flex-row lg:items-center">
            <div className="relative flex-1 lg:max-w-sm">
              <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-graphite-muted" />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search templates or categories…"
                aria-label="Search templates"
                className="w-full rounded-full border border-beige-muted bg-ivory-warm py-2.5 pl-11 pr-9 text-[13.5px] text-charcoal placeholder:text-graphite-muted/70 focus:border-gold focus:outline-none focus:ring-1 focus:ring-gold"
              />
              {query && (
                <button
                  type="button"
                  onClick={() => setQuery('')}
                  aria-label="Clear search"
                  className="absolute right-3.5 top-1/2 -translate-y-1/2 text-graphite-muted hover:text-charcoal"
                >
                  <X className="h-4 w-4" />
                </button>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {[
                { id: 'all', label: 'All Designs' },
                { id: 'featured', label: 'Featured' },
                { id: 'latest', label: 'Latest' },
              ].map((mode) => (
                <button
                  key={mode.id}
                  type="button"
                  onClick={() => setSortMode(mode.id)}
                  className={`rounded-full border px-4 py-2 text-[11px] font-medium uppercase tracking-[0.18em] transition-colors ${
                    sortMode === mode.id
                      ? 'border-charcoal bg-charcoal text-gold-light'
                      : 'border-beige-muted bg-ivory-warm text-graphite hover:border-gold hover:text-charcoal'
                  }`}
                >
                  {mode.label}
                </button>
              ))}
            </div>
          </div>

          {/* Category Filter Pills */}
          <div className="mt-6 flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => setCategoryFilter('all')}
              className={`rounded-full border px-4 py-1.5 text-[11.5px] font-medium transition-colors ${
                activeCategorySlug === 'all'
                  ? 'border-gold bg-gold-soft/70 text-bronze-deep'
                  : 'border-beige-muted bg-white/70 text-graphite hover:border-gold'
              }`}
            >
              All Categories
            </button>
            {activeCategories.map((cat) => (
              <button
                key={cat.id}
                type="button"
                onClick={() => setCategoryFilter(cat.slug)}
                className={`rounded-full border px-4 py-1.5 text-[11.5px] font-medium transition-colors ${
                  activeCategorySlug === cat.slug
                    ? 'border-gold bg-gold-soft/70 text-bronze-deep'
                    : 'border-beige-muted bg-white/70 text-graphite hover:border-gold'
                }`}
              >
                {cat.title}
              </button>
            ))}
          </div>

          {/* Result Count */}
          <p className="mt-8 text-[12px] uppercase tracking-[0.2em] text-graphite-muted">
            Showing {filteredTemplates.length}{' '}
            {filteredTemplates.length === 1 ? 'template' : 'templates'}
          </p>

          {/* Grid */}
          {filteredTemplates.length === 0 ? (
            <div className="mx-auto mt-10 max-w-xl border border-beige-muted bg-ivory-warm px-8 py-16 text-center">
              <p className="font-serif text-3xl text-charcoal">No templates found</p>
              <p className="mt-2.5 text-[14px] text-graphite">
                Try choosing a different category filter or clearing your search query.
              </p>
              <button
                type="button"
                onClick={() => {
                  setQuery('');
                  setSortMode('all');
                  setCategoryFilter('all');
                }}
                className="btn-secondary mt-7"
              >
                Reset Filters
              </button>
            </div>
          ) : (
            <div className="mt-8 grid gap-7 sm:grid-cols-2 lg:grid-cols-3">
              {filteredTemplates.map((tpl, idx) => {
                const cat = categoryMap[tpl.categoryId];
                const catPkgIds = cat?.packageIds?.length ? cat.packageIds : null;
                const availablePkgs = Object.values(packageMap)
                  .filter((p) => {
                    if (!p?.isActive) return false;
                    const catMatch = !catPkgIds || catPkgIds.includes(p.id);
                    const tplMatch =
                      !tpl.availablePackageIds?.length || tpl.availablePackageIds.includes(p.id);
                    return catMatch && tplMatch;
                  })
                  .sort((a, b) => (a.sortOrder ?? 99) - (b.sortOrder ?? 99));

                return (
                  <motion.article
                    key={tpl.id}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.45, delay: Math.min(idx * 0.05, 0.3) }}
                    className="group flex flex-col overflow-hidden border border-beige-muted bg-ivory-warm transition-all duration-500 hover:border-gold hover:shadow-editorial"
                  >
                    <Link
                      to={`/templates/${tpl.slug}`}
                      className="relative aspect-[4/3] overflow-hidden bg-beige/40"
                    >
                      <img
                        src={tpl.previewImage}
                        alt={`${tpl.name} invitation preview`}
                        loading="lazy"
                        className="h-full w-full object-cover object-center transition-transform duration-700 ease-out group-hover:scale-105"
                      />
                      {tpl.isFeatured && (
                        <span className="absolute left-3.5 top-3.5 inline-flex items-center gap-1.5 bg-charcoal/85 px-2.5 py-1 text-[10px] uppercase tracking-[0.18em] text-gold-light backdrop-blur-sm">
                          <Sparkles className="h-3 w-3" />
                          Featured
                        </span>
                      )}
                    </Link>

                    <div className="flex flex-1 flex-col p-6">
                      <p className="text-[10.5px] font-medium uppercase tracking-[0.22em] text-bronze">
                        {cat?.title || 'Collection'}
                      </p>
                      <h2 className="mt-1.5 font-serif text-[28px] leading-tight text-charcoal">
                        {tpl.name}
                      </h2>
                      <p className="mt-2.5 flex-1 text-[13.5px] leading-[1.7] text-graphite">
                        {tpl.shortDescription || 'Customisable digital invitation template.'}
                      </p>

                      {availablePkgs.length > 0 && (
                        <div className="mt-4 flex flex-wrap gap-1.5">
                          {availablePkgs.map((p) => (
                            <span
                              key={p.id}
                              className="border border-beige-muted bg-ivory px-2.5 py-0.5 text-[10.5px] font-medium text-graphite"
                            >
                              {p.name}
                            </span>
                          ))}
                        </div>
                      )}

                      <div className="mt-6 flex items-center gap-2.5 border-t border-beige pt-5">
                        <Link
                          to={`/templates/${tpl.slug}`}
                          className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-full border border-charcoal/20 px-4 py-2.5 text-[11px] font-medium uppercase tracking-[0.16em] text-charcoal transition-colors hover:border-gold hover:bg-gold-soft/40"
                        >
                          <Eye className="h-3.5 w-3.5" />
                          <span>Preview</span>
                        </Link>
                        <Link
                          to={`/order?template=${tpl.slug}`}
                          className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-full bg-charcoal px-4 py-2.5 text-[11px] font-medium uppercase tracking-[0.16em] text-ivory-warm transition-colors hover:bg-bronze-deep"
                        >
                          <span>Select</span>
                          <ArrowRight className="h-3.5 w-3.5" />
                        </Link>
                      </div>
                    </div>
                  </motion.article>
                );
              })}
            </div>
          )}
        </div>
      </section>
    </PageTransition>
  );
}

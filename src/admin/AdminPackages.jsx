import {
  ArrowDown,
  ArrowUp,
  Check,
  Clock,
  Pencil,
  Plus,
  Trash2,
  X,
} from 'lucide-react';
import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useCatalog } from '../hooks/useCatalog.jsx';
import { slugify } from '../utils/adminHelpers.js';
import { formatLKR } from '../utils/currency.js';
import { computeOfferPrice, getPackagePricing } from '../utils/pricing.js';
import {
  AdminField,
  AdminModal,
  AdminToast,
  AdminToggle,
  ConfirmDialog,
  StatusPill,
  adminInputClass,
} from './components/AdminUI.jsx';

const EMPTY_FORM = {
  name: '',
  slug: '',
  priceLkr: '',
  offerPriceLkr: '',
  description: '',
  deliveryDetails: 'Ready to share within 3–5 business days',
  isHighlighted: false,
  theme: 'light',
  isActive: true,
  sortOrder: 1,
  features: [''],
  categoryIds: [],
};

export function AdminPackages() {
  const { packages, categories, addPackage, updatePackage, deletePackage, movePackage } =
    useCatalog();
  const [searchParams, setSearchParams] = useSearchParams();
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [errors, setErrors] = useState({});
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [toast, setToast] = useState(null);

  const showToast = (message, type = 'success') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3200);
  };

  useEffect(() => {
    if (searchParams.get('new') === '1') {
      openCreate();
      setSearchParams({}, { replace: true });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchParams]);

  const sorted = [...packages].sort((a, b) => (a.sortOrder ?? 99) - (b.sortOrder ?? 99));

  const openCreate = () => {
    setEditing(null);
    setForm({
      ...EMPTY_FORM,
      sortOrder: packages.length + 1,
      categoryIds: categories.map((c) => c.id),
      features: ['Customised names, date & wording', 'Mobile-optimised digital format'],
    });
    setErrors({});
    setModalOpen(true);
  };

  const openEdit = (pkg) => {
    setEditing(pkg);
    setForm({
      name: pkg.name,
      slug: pkg.slug,
      priceLkr: pkg.priceLkr > 0 ? String(pkg.priceLkr) : '',
      offerPriceLkr:
        pkg.offerPriceLkr !== null && pkg.offerPriceLkr !== undefined && pkg.offerPriceLkr > 0
          ? String(pkg.offerPriceLkr)
          : '',
      description: pkg.description || '',
      deliveryDetails: pkg.deliveryDetails || '',
      isHighlighted: Boolean(pkg.isHighlighted),
      theme: pkg.theme || (pkg.isHighlighted ? 'dark' : 'light'),
      isActive: Boolean(pkg.isActive),
      sortOrder: pkg.sortOrder ?? 1,
      features: pkg.features?.length ? [...pkg.features] : [''],
      categoryIds: pkg.categoryIds?.length ? [...pkg.categoryIds] : categories.map((c) => c.id),
    });
    setErrors({});
    setModalOpen(true);
  };

  const updateFeature = (index, value) => {
    setForm((prev) => {
      const next = [...prev.features];
      next[index] = value;
      return { ...prev, features: next };
    });
  };

  const addFeatureRow = () => {
    setForm((prev) => ({ ...prev, features: [...prev.features, ''] }));
  };

  const removeFeatureRow = (index) => {
    setForm((prev) => ({
      ...prev,
      features: prev.features.filter((_, i) => i !== index),
    }));
  };

  const toggleCategory = (catId) => {
    setForm((prev) => {
      const exists = prev.categoryIds.includes(catId);
      return {
        ...prev,
        categoryIds: exists
          ? prev.categoryIds.filter((id) => id !== catId)
          : [...prev.categoryIds, catId],
      };
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const nextErrors = {};
    if (!form.name.trim()) nextErrors.name = 'Package name is required.';
    if (form.priceLkr !== '' && (Number.isNaN(Number(form.priceLkr)) || Number(form.priceLkr) < 0)) {
      nextErrors.priceLkr = 'Enter a valid non-negative LKR amount.';
    }
    if (form.offerPriceLkr !== '') {
      const base = Number(form.priceLkr || 0);
      const off = Number(form.offerPriceLkr);
      if (Number.isNaN(off) || off <= 0) {
        nextErrors.offerPriceLkr = 'Enter a valid positive offer price or leave blank.';
      } else if (base <= 0) {
        nextErrors.offerPriceLkr = 'Enter a Normal Price first before adding an Offer Price.';
      } else if (off >= base) {
        nextErrors.offerPriceLkr = 'Offer price must be lower than the normal price.';
      }
    }

    if (Object.keys(nextErrors).length) {
      setErrors(nextErrors);
      return;
    }

    const payload = {
      ...form,
      priceLkr: form.priceLkr === '' ? 0 : Number(form.priceLkr),
      offerPriceLkr: form.offerPriceLkr === '' ? null : Number(form.offerPriceLkr),
      features: form.features.map((f) => f.trim()).filter(Boolean),
    };

    const result = editing
      ? await updatePackage(editing.id, payload)
      : await addPackage(payload);

    if (result?.error) {
      showToast(result.error, 'error');
      return;
    }

    showToast(
      editing
        ? `Updated "${form.name.trim()}" package.`
        : `Added "${form.name.trim()}" package.`
    );
    setModalOpen(false);
  };

  const confirmDelete = () => {
    if (!deleteTarget) return;
    deletePackage(deleteTarget.id);
    showToast(`Deleted "${deleteTarget.name}" package.`);
    setDeleteTarget(null);
  };

  return (
    <div className="space-y-7">
      <div className="flex flex-col justify-between gap-4 border-b border-beige pb-6 sm:flex-row sm:items-end">
        <div>
          <p className="eyebrow">Pricing &amp; Tiers</p>
          <h1 className="mt-2 font-serif text-4xl font-normal text-charcoal">
            Studio <span className="italic text-bronze">Packages</span>
          </h1>
          <p className="mt-1.5 text-[14px] text-graphite">
            Create or edit packages, set prices in LKR, define included features, and assign event
            categories without touching code.
          </p>
        </div>
        <button type="button" onClick={openCreate} className="btn-primary shrink-0">
          <Plus className="h-4 w-4" />
          <span>Add Package</span>
        </button>
      </div>

      {/* Packages Grid */}
      <div className="grid gap-6 lg:grid-cols-3">
        {sorted.map((pkg, idx) => {
          const isDark = pkg.theme ? pkg.theme === 'dark' : Boolean(pkg.isHighlighted);
          return (
          <div
            key={pkg.id}
            className={`relative flex flex-col border p-7 transition-all ${
              isDark
                ? 'border-gold bg-charcoal text-ivory-warm shadow-editorial'
                : 'border-beige-muted bg-ivory-warm text-charcoal hover:border-gold/70'
            }`}
          >
            {pkg.isHighlighted && (
              <span className="absolute -top-3 left-6 bg-gold px-3 py-0.5 text-[10px] font-semibold uppercase tracking-[0.2em] text-charcoal">
                Most Chosen
              </span>
            )}

            <div className="flex items-start justify-between gap-3">
              <div>
                <p
                  className={`text-[10.5px] uppercase tracking-[0.22em] ${
                    isDark ? 'text-gold-light' : 'text-bronze'
                  }`}
                >
                  Order #{pkg.sortOrder} · {isDark ? 'Dark' : 'Light'}
                </p>
                <h3 className="mt-1 font-serif text-3xl">{pkg.name}</h3>
                <p
                  className={`mt-1 text-[10.5px] uppercase tracking-[0.16em] ${
                    isDark ? 'text-gold-light/80' : 'text-bronze'
                  }`}
                >
                  {pkg.categoryIds?.length
                    ? pkg.categoryIds
                        .map((cid) => categories.find((c) => c.id === cid)?.title)
                        .filter(Boolean)
                        .join(' · ') || 'Unassigned'
                    : 'All Categories'}
                </p>
              </div>
              <StatusPill active={pkg.isActive} />
            </div>

            <div
              className={`my-5 border-y py-4 ${
                isDark ? 'border-ivory-warm/15' : 'border-beige'
              }`}
            >
              {(() => {
                const pricing = getPackagePricing(pkg);
                if (pricing.normalPrice <= 0) {
                  return (
                    <p className="font-serif text-2xl italic">
                      Price Not Set{' '}
                      <span
                        className={`block font-sans text-[11px] not-italic ${
                          isDark ? 'text-ivory/55' : 'text-graphite-muted'
                        }`}
                      >
                        Click Edit to set LKR price
                      </span>
                    </p>
                  );
                }
                if (pricing.hasOffer) {
                  return (
                    <div>
                      <div className="mb-1.5 flex items-center gap-2.5">
                        <span
                          className={`text-[13px] line-through ${
                            isDark ? 'text-ivory/50' : 'text-graphite-muted'
                          }`}
                        >
                          {formatLKR(pricing.normalPrice)}
                        </span>
                        <span
                          className={`rounded-full px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-[0.14em] ${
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
                    </div>
                  );
                }
                return <p className="font-serif text-4xl">{formatLKR(pricing.normalPrice)}</p>;
              })()}
            </div>

            <p
              className={`text-[13.5px] leading-relaxed ${
                isDark ? 'text-ivory/75' : 'text-graphite'
              }`}
            >
              {pkg.description || 'No description added.'}
            </p>

            <ul className="mt-5 flex-1 space-y-2.5 text-[13px]">
              {(pkg.features || []).map((f) => (
                <li key={f} className="flex items-start gap-2.5">
                  <Check
                    className={`mt-0.5 h-3.5 w-3.5 shrink-0 ${
                      isDark ? 'text-gold-light' : 'text-bronze'
                    }`}
                  />
                  <span className={isDark ? 'text-ivory/85' : 'text-charcoal/85'}>
                    {f}
                  </span>
                </li>
              ))}
            </ul>

            <div
              className={`mt-5 flex items-center gap-2 text-[12px] ${
                isDark ? 'text-gold-light/85' : 'text-graphite-muted'
              }`}
            >
              <Clock className="h-3.5 w-3.5 shrink-0" />
              <span>{pkg.deliveryDetails}</span>
            </div>

            <div
              className={`mt-6 flex items-center justify-between border-t pt-4 ${
                isDark ? 'border-ivory-warm/15' : 'border-beige'
              }`}
            >
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => movePackage(pkg.id, -1)}
                  disabled={idx === 0}
                  aria-label={`Move ${pkg.name} left`}
                  className={`flex h-8 w-8 items-center justify-center border transition-colors disabled:opacity-30 ${
                    isDark
                      ? 'border-ivory-warm/20 text-ivory-warm hover:border-gold'
                      : 'border-beige-muted bg-white text-graphite hover:border-gold'
                  }`}
                >
                  <ArrowUp className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => movePackage(pkg.id, 1)}
                  disabled={idx === sorted.length - 1}
                  aria-label={`Move ${pkg.name} right`}
                  className={`flex h-8 w-8 items-center justify-center border transition-colors disabled:opacity-30 ${
                    isDark
                      ? 'border-ivory-warm/20 text-ivory-warm hover:border-gold'
                      : 'border-beige-muted bg-white text-graphite hover:border-gold'
                  }`}
                >
                  <ArrowDown className="h-3.5 w-3.5" />
                </button>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => openEdit(pkg)}
                  aria-label={`Edit ${pkg.name}`}
                  className={`inline-flex h-8 items-center gap-1.5 border px-3 text-[11px] uppercase tracking-[0.14em] transition-colors ${
                    isDark
                      ? 'border-gold/60 text-gold-light hover:bg-gold hover:text-charcoal'
                      : 'border-charcoal/20 bg-white text-charcoal hover:border-gold'
                  }`}
                >
                  <Pencil className="h-3 w-3" />
                  Edit
                </button>
                <button
                  type="button"
                  onClick={() => setDeleteTarget(pkg)}
                  aria-label={`Delete ${pkg.name}`}
                  className="flex h-8 w-8 items-center justify-center border border-status-rose/40 text-status-rose hover:bg-status-rose hover:text-white"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          </div>
          );
        })}
      </div>

      {/* Add / Edit Modal */}
      <AdminModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? 'Edit Package' : 'Add Package Tier'}
        subtitle="Set your own LKR price, turnaround time, and included features."
      >
        <form onSubmit={handleSubmit} className="space-y-5">
          <AdminField label="Package Name" required error={errors.name}>
            <input
              type="text"
              value={form.name}
              onChange={(e) => {
                const val = e.target.value;
                setForm((prev) => ({
                  ...prev,
                  name: val,
                  slug: editing ? prev.slug : slugify(val),
                }));
              }}
              placeholder="e.g., Signature Suite"
              className={adminInputClass}
            />
          </AdminField>

          <div className="grid gap-5 sm:grid-cols-2">
            <AdminField
              label="Normal Price (LKR)"
              hint={
                form.priceLkr && Number(form.priceLkr) > 0
                  ? `Regular: ${formatLKR(Number(form.priceLkr))}`
                  : 'Leave empty to display "Custom LKR Pricing"'
              }
              error={errors.priceLkr}
            >
              <input
                type="number"
                min={0}
                step="1"
                inputMode="numeric"
                value={form.priceLkr}
                onChange={(e) => {
                  setForm((prev) => ({ ...prev, priceLkr: e.target.value }));
                  setErrors((prev) => ({ ...prev, priceLkr: undefined, offerPriceLkr: undefined }));
                }}
                placeholder="e.g., 2000 or 12500"
                className={adminInputClass}
              />
            </AdminField>

            <AdminField
              label="Offer Price (LKR) — Optional"
              hint="Fill in only when running a discount"
              error={errors.offerPriceLkr}
            >
              <input
                type="number"
                min={0}
                step="1"
                inputMode="numeric"
                value={form.offerPriceLkr}
                onChange={(e) => {
                  setForm((prev) => ({ ...prev, offerPriceLkr: e.target.value }));
                  setErrors((prev) => ({ ...prev, offerPriceLkr: undefined }));
                }}
                placeholder="e.g., 1600"
                className={adminInputClass}
              />
            </AdminField>
          </div>

          {/* Quick Discount Shortcut Buttons */}
          {(() => {
            const livePricing = getPackagePricing({
              priceLkr: form.priceLkr,
              offerPriceLkr: form.offerPriceLkr,
            });
            const hasBase = livePricing.normalPrice > 0;
            return (
              <div className="border border-beige bg-ivory/65 p-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <p className="text-[10.5px] font-medium uppercase tracking-[0.2em] text-bronze">
                      Quick Offer Shortcuts
                    </p>
                    <p className="mt-0.5 text-[11.5px] text-graphite-muted">
                      {hasBase
                        ? 'Click a percentage to auto-calculate the offer price from the normal price.'
                        : 'Enter a Normal Price above to enable discount shortcuts.'}
                    </p>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    {[10, 20, 50].map((pct) => {
                      const calcPrice = computeOfferPrice(livePricing.normalPrice, pct);
                      const isSelected =
                        livePricing.hasOffer && livePricing.offerPrice === calcPrice;
                      return (
                        <button
                          key={pct}
                          type="button"
                          disabled={!hasBase}
                          onClick={() => {
                            setForm((prev) => ({
                              ...prev,
                              offerPriceLkr: String(calcPrice),
                            }));
                            setErrors((prev) => ({ ...prev, offerPriceLkr: undefined }));
                          }}
                          className={`rounded-full border px-3.5 py-1.5 text-[11.5px] font-semibold tracking-[0.06em] transition-colors disabled:cursor-not-allowed disabled:opacity-40 ${
                            isSelected
                              ? 'border-charcoal bg-charcoal text-gold-light'
                              : 'border-gold/60 bg-white text-bronze-deep hover:border-charcoal hover:bg-gold-soft/50'
                          }`}
                        >
                          {pct}% OFF
                        </button>
                      );
                    })}
                    {form.offerPriceLkr !== '' && (
                      <button
                        type="button"
                        onClick={() => {
                          setForm((prev) => ({ ...prev, offerPriceLkr: '' }));
                          setErrors((prev) => ({ ...prev, offerPriceLkr: undefined }));
                        }}
                        className="rounded-full border border-beige-muted bg-white px-3 py-1.5 text-[11px] font-medium text-graphite hover:border-status-rose hover:text-status-rose"
                      >
                        Clear
                      </button>
                    )}
                  </div>
                </div>

                {livePricing.hasOffer && (
                  <div className="mt-3.5 flex flex-wrap items-center justify-between gap-2 border-t border-beige pt-3 text-[12.5px]">
                    <div className="flex items-center gap-2.5">
                      <span className="rounded-full bg-charcoal px-2.5 py-0.5 text-[10.5px] font-semibold uppercase tracking-[0.14em] text-gold-light">
                        {livePricing.discountPercent}% OFF
                      </span>
                      <span className="text-graphite line-through">
                        {formatLKR(livePricing.normalPrice)}
                      </span>
                      <span className="font-semibold text-charcoal">
                        → {formatLKR(livePricing.offerPrice)}
                      </span>
                    </div>
                    <span className="text-[12px] font-medium text-status-sage">
                      Customer saves {formatLKR(livePricing.savingsLkr)}
                    </span>
                  </div>
                )}
              </div>
            );
          })()}

          <AdminField label="Package Description">
            <textarea
              rows={2}
              value={form.description}
              onChange={(e) => setForm((prev) => ({ ...prev, description: e.target.value }))}
              placeholder="Summarize who this tier is crafted for…"
              className={adminInputClass}
            />
          </AdminField>

          <AdminField label="Turnaround / Ready Time">
            <input
              type="text"
              value={form.deliveryDetails}
              onChange={(e) => setForm((prev) => ({ ...prev, deliveryDetails: e.target.value }))}
              placeholder="e.g., Ready to share within 4–6 business days"
              className={adminInputClass}
            />
          </AdminField>

          <AdminField label="Included Features">
            <div className="space-y-2.5">
              {form.features.map((feat, i) => (
                <div key={i} className="flex items-center gap-2">
                  <input
                    type="text"
                    value={feat}
                    onChange={(e) => updateFeature(i, e.target.value)}
                    placeholder={`Feature ${i + 1}`}
                    className={`${adminInputClass} flex-1`}
                  />
                  {form.features.length > 1 && (
                    <button
                      type="button"
                      onClick={() => removeFeatureRow(i)}
                      aria-label="Remove feature"
                      className="flex h-10 w-10 shrink-0 items-center justify-center border border-beige-muted bg-white text-graphite hover:border-status-rose hover:text-status-rose"
                    >
                      <X className="h-4 w-4" />
                    </button>
                  )}
                </div>
              ))}
              <button
                type="button"
                onClick={addFeatureRow}
                className="inline-flex items-center gap-1.5 text-[11.5px] font-medium uppercase tracking-[0.16em] text-bronze hover:text-bronze-deep"
              >
                <Plus className="h-3.5 w-3.5" />
                <span>Add Feature</span>
              </button>
            </div>
          </AdminField>

          <AdminField
            label="Assign to Event Categories"
            hint="On the Packages page, this package will appear grouped under each selected category."
          >
            <div className="flex flex-wrap gap-2">
              {categories.map((cat) => {
                const selected = form.categoryIds.includes(cat.id);
                return (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => toggleCategory(cat.id)}
                    className={`rounded-full border px-3.5 py-1.5 text-[11.5px] font-medium transition-colors ${
                      selected
                        ? 'border-charcoal bg-charcoal text-gold-light'
                        : 'border-beige-muted bg-white text-graphite hover:border-gold'
                    }`}
                  >
                    {cat.title}
                  </button>
                );
              })}
            </div>
          </AdminField>

          <AdminField
            label="Card Theme"
            hint="Choose whether this package card appears in the Ivory White theme or Charcoal Dark theme."
          >
            <div className="grid gap-3 sm:grid-cols-2">
              <button
                type="button"
                onClick={() => setForm((prev) => ({ ...prev, theme: 'light' }))}
                aria-pressed={form.theme === 'light'}
                className={`flex items-center gap-3.5 border p-4 text-left transition-all ${
                  form.theme === 'light'
                    ? 'border-gold bg-ivory-warm ring-1 ring-gold'
                    : 'border-beige-muted bg-white hover:border-gold/60'
                }`}
              >
                <span className="flex h-12 w-10 shrink-0 flex-col justify-between border border-beige-muted bg-ivory-warm p-1.5">
                  <span className="h-1 w-5 bg-bronze/70" />
                  <span className="h-2.5 w-full rounded-full bg-charcoal" />
                </span>
                <div>
                  <p className="text-[13px] font-medium text-charcoal">White / Ivory Theme</p>
                  <p className="text-[11.5px] text-graphite">Clean light card with charcoal button</p>
                </div>
              </button>

              <button
                type="button"
                onClick={() => setForm((prev) => ({ ...prev, theme: 'dark' }))}
                aria-pressed={form.theme === 'dark'}
                className={`flex items-center gap-3.5 border p-4 text-left transition-all ${
                  form.theme === 'dark'
                    ? 'border-gold bg-charcoal text-ivory-warm ring-1 ring-gold'
                    : 'border-beige-muted bg-white text-charcoal hover:border-gold/60'
                }`}
              >
                <span className="flex h-12 w-10 shrink-0 flex-col justify-between border border-gold/60 bg-charcoal p-1.5">
                  <span className="h-1 w-5 bg-gold-light" />
                  <span className="h-2.5 w-full rounded-full bg-gold" />
                </span>
                <div>
                  <p className="text-[13px] font-medium">Dark / Charcoal Theme</p>
                  <p
                    className={`text-[11.5px] ${
                      form.theme === 'dark' ? 'text-ivory/65' : 'text-graphite'
                    }`}
                  >
                    Luxury dark card with champagne gold button
                  </p>
                </div>
              </button>
            </div>
          </AdminField>

          <div className="grid gap-4 sm:grid-cols-2">
            <AdminToggle
              checked={form.isHighlighted}
              onChange={(val) => setForm((prev) => ({ ...prev, isHighlighted: val }))}
              label="Show 'Most Chosen' Badge"
              description="Adds the gold ribbon above the card"
            />
            <AdminToggle
              checked={form.isActive}
              onChange={(val) => setForm((prev) => ({ ...prev, isActive: val }))}
              label="Active on Website"
              description="Available for customers to select"
            />
          </div>

          <div className="flex items-center justify-end gap-3 border-t border-beige pt-5">
            <button
              type="button"
              onClick={() => setModalOpen(false)}
              className="rounded-full border border-charcoal/20 px-6 py-2.5 text-[11px] font-medium uppercase tracking-[0.18em] text-charcoal hover:border-gold"
            >
              Cancel
            </button>
            <button type="submit" className="btn-primary">
              {editing ? 'Save Changes' : 'Create Package'}
            </button>
          </div>
        </form>
      </AdminModal>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete Package"
        message={`Are you sure you want to delete the "${deleteTarget?.name}" package?`}
        onConfirm={confirmDelete}
        onCancel={() => setDeleteTarget(null)}
      />

      <AdminToast toast={toast} onDismiss={() => setToast(null)} />
    </div>
  );
}

import {
  ArrowDown,
  ArrowUp,
  Check,
  Eye,
  EyeOff,
  Pencil,
  Plus,
  Search,
  Trash2,
} from 'lucide-react';
import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useCatalog } from '../hooks/useCatalog.jsx';
import { slugify } from '../utils/adminHelpers.js';
import {
  AdminField,
  AdminImageInput,
  AdminModal,
  AdminToast,
  AdminToggle,
  ConfirmDialog,
  StatusPill,
  adminInputClass,
} from './components/AdminUI.jsx';

const EMPTY_FORM = {
  title: '',
  slug: '',
  description: '',
  coverImage: '/images/hero-suite.jpg',
  sortOrder: 1,
  isActive: true,
  packageIds: [],
};

export function AdminCategories() {
  const {
    categories,
    templates,
    packages,
    addCategory,
    updateCategory,
    deleteCategory,
    moveCategory,
  } = useCatalog();
  const [searchParams, setSearchParams] = useSearchParams();
  const [query, setQuery] = useState('');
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

  const sorted = [...categories].sort((a, b) => (a.sortOrder ?? 99) - (b.sortOrder ?? 99));
  const sortedPackages = [...packages].sort((a, b) => (a.sortOrder ?? 99) - (b.sortOrder ?? 99));
  const filtered = sorted.filter(
    (c) =>
      c.title.toLowerCase().includes(query.toLowerCase()) ||
      c.slug.toLowerCase().includes(query.toLowerCase())
  );

  const openCreate = () => {
    setEditing(null);
    setForm({
      ...EMPTY_FORM,
      sortOrder: categories.length + 1,
      packageIds: sortedPackages.filter((p) => p.isActive).map((p) => p.id),
    });
    setErrors({});
    setModalOpen(true);
  };

  const openEdit = (cat) => {
    setEditing(cat);
    const existingPkgIds = Array.isArray(cat.packageIds) ? cat.packageIds : [];
    setForm({
      title: cat.title,
      slug: cat.slug,
      description: cat.description || '',
      coverImage: cat.coverImage || '',
      sortOrder: cat.sortOrder ?? 1,
      isActive: Boolean(cat.isActive),
      packageIds:
        existingPkgIds.length > 0
          ? existingPkgIds
          : sortedPackages.filter((p) => p.isActive).map((p) => p.id),
    });
    setErrors({});
    setModalOpen(true);
  };

  const togglePackage = (pkgId) => {
    setForm((prev) => {
      const exists = prev.packageIds.includes(pkgId);
      const next = exists
        ? prev.packageIds.filter((id) => id !== pkgId)
        : [...prev.packageIds, pkgId];
      return { ...prev, packageIds: next };
    });
    setErrors((prev) => ({ ...prev, packageIds: undefined }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const nextErrors = {};
    if (!form.title.trim()) nextErrors.title = 'Category title is required.';
    if (!form.coverImage.trim()) nextErrors.coverImage = 'Please provide a cover image URL or upload one.';
    if (sortedPackages.length > 0 && form.packageIds.length === 0) {
      nextErrors.packageIds = 'Select at least one package for this category.';
    }

    if (Object.keys(nextErrors).length) {
      setErrors(nextErrors);
      return;
    }

    const result = editing
      ? await updateCategory(editing.id, form)
      : await addCategory(form);

    if (result?.error) {
      showToast(result.error, 'error');
      return;
    }

    showToast(
      editing
        ? `Updated "${form.title.trim()}" category.`
        : `Added "${form.title.trim()}" category.`
    );
    setModalOpen(false);
  };

  const confirmDelete = () => {
    if (!deleteTarget) return;
    deleteCategory(deleteTarget.id);
    showToast(`Deleted "${deleteTarget.title}".`);
    setDeleteTarget(null);
  };

  return (
    <div className="space-y-7">
      <div className="flex flex-col justify-between gap-4 border-b border-beige pb-6 sm:flex-row sm:items-end">
        <div>
          <p className="eyebrow">Catalog Management</p>
          <h1 className="mt-2 font-serif text-4xl font-normal text-charcoal">
            Event <span className="italic text-bronze">Categories</span>
          </h1>
          <p className="mt-1.5 text-[14px] text-graphite">
            Add, edit, reorder, or hide event categories displayed on K &amp; D Moments.
          </p>
        </div>
        <button type="button" onClick={openCreate} className="btn-primary shrink-0">
          <Plus className="h-4 w-4" />
          <span>Add Category</span>
        </button>
      </div>

      {/* Search Bar */}
      <div className="relative max-w-md">
        <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-graphite-muted" />
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search categories…"
          className={`${adminInputClass} pl-10`}
        />
      </div>

      {/* Categories Table / List */}
      <div className="overflow-hidden border border-beige-muted bg-ivory-warm">
        {filtered.length === 0 ? (
          <div className="px-6 py-16 text-center">
            <p className="font-serif text-2xl text-charcoal">No categories found</p>
            <p className="mt-2 text-[13.5px] text-graphite">
              Try a different search or create a new event category.
            </p>
          </div>
        ) : (
          <div className="divide-y divide-beige">
            {filtered.map((cat, idx) => {
              const tplCount = templates.filter((t) => t.categoryId === cat.id).length;
              const assignedPkgNames = (cat.packageIds || [])
                .map((pid) => sortedPackages.find((p) => p.id === pid)?.name)
                .filter(Boolean);
              return (
                <div
                  key={cat.id}
                  className="flex flex-col gap-4 p-5 transition-colors hover:bg-white/60 sm:flex-row sm:items-center sm:justify-between"
                >
                  <div className="flex items-start gap-4">
                    <img
                      src={cat.coverImage}
                      alt={cat.title}
                      className="h-20 w-16 shrink-0 border border-beige-muted object-cover"
                    />
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2.5">
                        <h3 className="font-serif text-2xl leading-tight text-charcoal">
                          {cat.title}
                        </h3>
                        <StatusPill active={cat.isActive} />
                      </div>
                      <p className="mt-1 line-clamp-2 max-w-xl text-[13px] text-graphite">
                        {cat.description || 'No description added.'}
                      </p>
                      <p className="mt-1.5 text-[11.5px] uppercase tracking-[0.14em] text-graphite-muted">
                        Slug: {cat.slug} · {tplCount} {tplCount === 1 ? 'template' : 'templates'} ·
                        Order #{cat.sortOrder}
                      </p>
                      <div className="mt-2 flex flex-wrap items-center gap-1.5">
                        <span className="text-[10px] font-medium uppercase tracking-[0.16em] text-bronze">
                          Packages:
                        </span>
                        {assignedPkgNames.length > 0 ? (
                          assignedPkgNames.map((name) => (
                            <span
                              key={name}
                              className="rounded-full border border-gold/45 bg-gold-soft/45 px-2.5 py-0.5 text-[10.5px] font-medium text-bronze-deep"
                            >
                              {name}
                            </span>
                          ))
                        ) : (
                          <span className="text-[11px] text-graphite-muted">All active</span>
                        )}
                      </div>
                    </div>
                  </div>

                  <div className="flex shrink-0 flex-wrap items-center gap-2">
                    {!query && (
                      <>
                        <button
                          type="button"
                          onClick={() => moveCategory(cat.id, -1)}
                          disabled={idx === 0}
                          aria-label={`Move ${cat.title} up`}
                          className="flex h-9 w-9 items-center justify-center border border-beige-muted bg-white text-graphite transition-colors hover:border-gold hover:text-charcoal disabled:opacity-35"
                        >
                          <ArrowUp className="h-4 w-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => moveCategory(cat.id, 1)}
                          disabled={idx === filtered.length - 1}
                          aria-label={`Move ${cat.title} down`}
                          className="flex h-9 w-9 items-center justify-center border border-beige-muted bg-white text-graphite transition-colors hover:border-gold hover:text-charcoal disabled:opacity-35"
                        >
                          <ArrowDown className="h-4 w-4" />
                        </button>
                      </>
                    )}
                    <button
                      type="button"
                      onClick={() => {
                        updateCategory(cat.id, { isActive: !cat.isActive });
                        showToast(
                          `${cat.title} is now ${!cat.isActive ? 'visible' : 'hidden'} on site.`
                        );
                      }}
                      title={cat.isActive ? 'Hide category' : 'Show category'}
                      className="flex h-9 w-9 items-center justify-center border border-beige-muted bg-white text-graphite transition-colors hover:border-gold hover:text-charcoal"
                    >
                      {cat.isActive ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                    </button>
                    <button
                      type="button"
                      onClick={() => openEdit(cat)}
                      aria-label={`Edit ${cat.title}`}
                      className="flex h-9 w-9 items-center justify-center border border-beige-muted bg-white text-charcoal transition-colors hover:border-gold"
                    >
                      <Pencil className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setDeleteTarget(cat)}
                      aria-label={`Delete ${cat.title}`}
                      className="flex h-9 w-9 items-center justify-center border border-status-rose/30 bg-white text-status-rose transition-colors hover:bg-status-rose hover:text-white"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Add / Edit Modal */}
      <AdminModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? 'Edit Category' : 'Add Event Category'}
        subtitle="Changes update the live homepage categories immediately."
      >
        <form onSubmit={handleSubmit} className="space-y-5">
          <div className="grid gap-5 sm:grid-cols-2">
            <AdminField label="Category Title" required error={errors.title}>
              <input
                type="text"
                value={form.title}
                onChange={(e) => {
                  const val = e.target.value;
                  setForm((prev) => ({
                    ...prev,
                    title: val,
                    slug: editing ? prev.slug : slugify(val),
                  }));
                }}
                placeholder="e.g., Bridal Shower Invitations"
                className={adminInputClass}
              />
            </AdminField>

            <AdminField label="URL Slug" hint="Used in /templates?category=slug">
              <input
                type="text"
                value={form.slug}
                onChange={(e) => setForm((prev) => ({ ...prev, slug: e.target.value }))}
                placeholder="bridal-shower-invitations"
                className={adminInputClass}
              />
            </AdminField>
          </div>

          <AdminField label="Short Description">
            <textarea
              rows={3}
              value={form.description}
              onChange={(e) => setForm((prev) => ({ ...prev, description: e.target.value }))}
              placeholder="Write a concise, elegant description for this occasion…"
              className={adminInputClass}
            />
          </AdminField>

          <AdminField label="Cover Image" required error={errors.coverImage}>
            <AdminImageInput
              value={form.coverImage}
              onChange={(val) => setForm((prev) => ({ ...prev, coverImage: val }))}
              onError={(msg) => showToast(msg, 'error')}
            />
          </AdminField>

          <AdminField
            label="Available Packages for This Category"
            required={sortedPackages.length > 0}
            hint="Only selected packages will appear when customers view or order templates in this category."
            error={errors.packageIds}
          >
            {sortedPackages.length === 0 ? (
              <p className="text-[12.5px] text-graphite-muted">
                No packages created yet. Add packages inside Admin → Packages first.
              </p>
            ) : (
              <div className="flex flex-wrap gap-2">
                {sortedPackages.map((pkg) => {
                  const selected = form.packageIds.includes(pkg.id);
                  return (
                    <button
                      key={pkg.id}
                      type="button"
                      onClick={() => togglePackage(pkg.id)}
                      aria-pressed={selected}
                      className={`inline-flex items-center gap-1.5 rounded-full border px-4 py-2 text-[12px] font-medium transition-colors ${
                        selected
                          ? 'border-charcoal bg-charcoal text-gold-light'
                          : 'border-beige-muted bg-white text-graphite hover:border-gold hover:text-charcoal'
                      }`}
                    >
                      {selected && <Check className="h-3.5 w-3.5" />}
                      <span>{pkg.name}</span>
                      {!pkg.isActive && (
                        <span className="text-[10px] opacity-65">(Hidden)</span>
                      )}
                    </button>
                  );
                })}
              </div>
            )}
          </AdminField>

          <div className="grid gap-5 sm:grid-cols-2">
            <AdminField label="Display Order">
              <input
                type="number"
                min={1}
                value={form.sortOrder}
                onChange={(e) => setForm((prev) => ({ ...prev, sortOrder: e.target.value }))}
                className={adminInputClass}
              />
            </AdminField>
            <div className="flex items-end">
              <div className="w-full">
                <AdminToggle
                  checked={form.isActive}
                  onChange={(val) => setForm((prev) => ({ ...prev, isActive: val }))}
                  label="Active on Website"
                  description="Hide to keep as draft"
                />
              </div>
            </div>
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
              {editing ? 'Save Changes' : 'Create Category'}
            </button>
          </div>
        </form>
      </AdminModal>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete Category"
        message={`Are you sure you want to delete "${deleteTarget?.title}"? Templates linked to it will remain saved as unassigned.`}
        onConfirm={confirmDelete}
        onCancel={() => setDeleteTarget(null)}
      />

      <AdminToast toast={toast} onDismiss={() => setToast(null)} />
    </div>
  );
}

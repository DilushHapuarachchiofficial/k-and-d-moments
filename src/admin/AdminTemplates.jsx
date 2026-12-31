import { Eye, EyeOff, Pencil, Plus, Search, Sparkles, Trash2 } from 'lucide-react';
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
  name: '',
  slug: '',
  categoryId: '',
  shortDescription: '',
  previewImage: '/images/cat-wedding.jpg',
  previewUrl: '',
  isFeatured: false,
  isActive: true,
  availablePackageIds: [],
};

export function AdminTemplates() {
  const { categories, templates, packages, addTemplate, updateTemplate, deleteTemplate } =
    useCatalog();
  const [searchParams, setSearchParams] = useSearchParams();
  const [query, setQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('all');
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

  const categoryMap = Object.fromEntries(categories.map((c) => [c.id, c]));

  const filtered = templates.filter((t) => {
    const matchesCat = categoryFilter === 'all' || t.categoryId === categoryFilter;
    const matchesQuery =
      t.name.toLowerCase().includes(query.toLowerCase()) ||
      t.shortDescription?.toLowerCase().includes(query.toLowerCase());
    return matchesCat && matchesQuery;
  });

  const openCreate = () => {
    setEditing(null);
    setForm({
      ...EMPTY_FORM,
      categoryId: categories[0]?.id || '',
      availablePackageIds: packages.filter((p) => p.isActive).map((p) => p.id),
    });
    setErrors({});
    setModalOpen(true);
  };

  const openEdit = (tpl) => {
    setEditing(tpl);
    setForm({
      name: tpl.name,
      slug: tpl.slug,
      categoryId: tpl.categoryId || categories[0]?.id || '',
      shortDescription: tpl.shortDescription || '',
      previewImage: tpl.previewImage || '',
      previewUrl: tpl.previewUrl || '',
      isFeatured: Boolean(tpl.isFeatured),
      isActive: Boolean(tpl.isActive),
      availablePackageIds: tpl.availablePackageIds || [],
    });
    setErrors({});
    setModalOpen(true);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const nextErrors = {};
    if (!form.name.trim()) nextErrors.name = 'Template name is required.';
    if (!form.categoryId) nextErrors.categoryId = 'Please select an event category.';
    if (!form.previewImage.trim()) nextErrors.previewImage = 'Preview image is required.';

    if (Object.keys(nextErrors).length) {
      setErrors(nextErrors);
      return;
    }

    if (editing) {
      updateTemplate(editing.id, form);
      showToast(`Updated "${form.name.trim()}" template.`);
    } else {
      addTemplate(form);
      showToast(`Added "${form.name.trim()}" template.`);
    }
    setModalOpen(false);
  };

  const confirmDelete = () => {
    if (!deleteTarget) return;
    deleteTemplate(deleteTarget.id);
    showToast(`Deleted "${deleteTarget.name}".`);
    setDeleteTarget(null);
  };

  return (
    <div className="space-y-7">
      <div className="flex flex-col justify-between gap-4 border-b border-beige pb-6 sm:flex-row sm:items-end">
        <div>
          <p className="eyebrow">Catalog Management</p>
          <h1 className="mt-2 font-serif text-4xl font-normal text-charcoal">
            Invitation <span className="italic text-bronze">Templates</span>
          </h1>
          <p className="mt-1.5 text-[14px] text-graphite">
            Publish digital invitation templates and feature favourites on the homepage. Packages
            are managed automatically from each template&apos;s category.
          </p>
        </div>
        <button type="button" onClick={openCreate} className="btn-primary shrink-0">
          <Plus className="h-4 w-4" />
          <span>Add Template</span>
        </button>
      </div>

      {/* Filters */}
      <div className="flex flex-col gap-3 sm:flex-row">
        <div className="relative flex-1 max-w-md">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-graphite-muted" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search templates…"
            className={`${adminInputClass} pl-10`}
          />
        </div>
        <select
          value={categoryFilter}
          onChange={(e) => setCategoryFilter(e.target.value)}
          className={`${adminInputClass} sm:w-64`}
          aria-label="Filter templates by category"
        >
          <option value="all">All Categories ({templates.length})</option>
          {categories.map((c) => (
            <option key={c.id} value={c.id}>
              {c.title}
            </option>
          ))}
        </select>
      </div>

      {/* Grid */}
      {filtered.length === 0 ? (
        <div className="border border-beige-muted bg-ivory-warm px-6 py-16 text-center">
          <p className="font-serif text-2xl text-charcoal">No templates match your filter</p>
          <p className="mt-2 text-[13.5px] text-graphite">
            Create a new template or switch the category filter.
          </p>
        </div>
      ) : (
        <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
          {filtered.map((tpl) => {
            const cat = categoryMap[tpl.categoryId];
            return (
              <article
                key={tpl.id}
                className="flex flex-col overflow-hidden border border-beige-muted bg-ivory-warm transition-all hover:border-gold/70 hover:shadow-card"
              >
                <div className="relative aspect-[4/3] overflow-hidden bg-beige/40">
                  <img
                    src={tpl.previewImage}
                    alt={tpl.name}
                    className="h-full w-full object-cover object-center"
                  />
                  {tpl.isFeatured && (
                    <span className="absolute left-3 top-3 inline-flex items-center gap-1 bg-charcoal/85 px-2.5 py-1 text-[10px] uppercase tracking-[0.18em] text-gold-light">
                      <Sparkles className="h-3 w-3" />
                      Featured
                    </span>
                  )}
                </div>
                <div className="flex flex-1 flex-col p-5">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <p className="text-[10.5px] font-medium uppercase tracking-[0.2em] text-bronze">
                        {cat?.title || 'Unassigned'}
                      </p>
                      <h3 className="mt-1 font-serif text-2xl text-charcoal">{tpl.name}</h3>
                    </div>
                    <StatusPill active={tpl.isActive} />
                  </div>
                  <p className="mt-2.5 line-clamp-2 flex-1 text-[13px] leading-relaxed text-graphite">
                    {tpl.shortDescription || 'No description added.'}
                  </p>
                  <p className="mt-3 text-[11.5px] text-graphite-muted">
                    {(() => {
                      const catPkgIds = cat?.packageIds?.length ? cat.packageIds : null;
                      const count = packages.filter(
                        (p) => p.isActive && (!catPkgIds || catPkgIds.includes(p.id))
                      ).length;
                      return `${count} package${count === 1 ? '' : 's'} from ${cat?.title || 'category'}`;
                    })()}
                  </p>
                  <div className="mt-4 flex items-center justify-end gap-2 border-t border-beige pt-4">
                    <button
                      type="button"
                      onClick={() => {
                        updateTemplate(tpl.id, { isFeatured: !tpl.isFeatured });
                        showToast(
                          !tpl.isFeatured
                            ? `"${tpl.name}" marked as featured.`
                            : `"${tpl.name}" removed from featured.`
                        );
                      }}
                      title={tpl.isFeatured ? 'Remove featured' : 'Feature on homepage'}
                      className={`flex h-9 w-9 items-center justify-center border transition-colors ${
                        tpl.isFeatured
                          ? 'border-gold bg-gold-soft/60 text-bronze-deep'
                          : 'border-beige-muted bg-white text-graphite hover:border-gold'
                      }`}
                    >
                      <Sparkles className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        updateTemplate(tpl.id, { isActive: !tpl.isActive });
                        showToast(
                          `"${tpl.name}" is now ${!tpl.isActive ? 'active' : 'hidden'}.`
                        );
                      }}
                      title={tpl.isActive ? 'Hide template' : 'Activate template'}
                      className="flex h-9 w-9 items-center justify-center border border-beige-muted bg-white text-graphite hover:border-gold hover:text-charcoal"
                    >
                      {tpl.isActive ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                    </button>
                    <button
                      type="button"
                      onClick={() => openEdit(tpl)}
                      aria-label={`Edit ${tpl.name}`}
                      className="flex h-9 w-9 items-center justify-center border border-beige-muted bg-white text-charcoal hover:border-gold"
                    >
                      <Pencil className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setDeleteTarget(tpl)}
                      aria-label={`Delete ${tpl.name}`}
                      className="flex h-9 w-9 items-center justify-center border border-status-rose/30 bg-white text-status-rose hover:bg-status-rose hover:text-white"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* Add / Edit Modal */}
      <AdminModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? 'Edit Template' : 'Add Invitation Template'}
        subtitle="Featured active templates appear in the homepage spotlight."
      >
        <form onSubmit={handleSubmit} className="space-y-5">
          <div className="grid gap-5 sm:grid-cols-2">
            <AdminField label="Template Name" required error={errors.name}>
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
                placeholder="e.g., Pearl Garden"
                className={adminInputClass}
              />
            </AdminField>

            <AdminField label="Event Category" required error={errors.categoryId}>
              <select
                value={form.categoryId}
                onChange={(e) => setForm((prev) => ({ ...prev, categoryId: e.target.value }))}
                className={adminInputClass}
              >
                <option value="">Select category…</option>
                {categories.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.title}
                  </option>
                ))}
              </select>
            </AdminField>
          </div>

          <AdminField label="Short Description">
            <textarea
              rows={3}
              value={form.shortDescription}
              onChange={(e) => setForm((prev) => ({ ...prev, shortDescription: e.target.value }))}
              placeholder="Describe the mood, typography, and animation style…"
              className={adminInputClass}
            />
          </AdminField>

          <AdminField label="Preview Image" required error={errors.previewImage}>
            <AdminImageInput
              value={form.previewImage}
              onChange={(val) => setForm((prev) => ({ ...prev, previewImage: val }))}
              onError={(msg) => showToast(msg, 'error')}
            />
          </AdminField>

          <AdminField
            label="Live Preview Website Link"
            hint="Paste your live invitation URL (e.g., https://...). It will display directly inside the Mobile & Wide preview frames on the template preview page."
          >
            <input
              type="url"
              value={form.previewUrl}
              onChange={(e) => setForm((prev) => ({ ...prev, previewUrl: e.target.value }))}
              placeholder="https://your-live-invitation.vercel.app"
              className={adminInputClass}
            />
          </AdminField>

          <AdminField label="Packages for This Template">
            <div className="border border-beige bg-ivory/70 px-4 py-3 text-[12.5px] text-graphite">
              {(() => {
                const selectedCat = categoryMap[form.categoryId];
                const catPkgIds = selectedCat?.packageIds?.length ? selectedCat.packageIds : null;
                const inherited = packages.filter(
                  (p) => p.isActive && (!catPkgIds || catPkgIds.includes(p.id))
                );
                if (!selectedCat) {
                  return 'Choose a category above to inherit its packages automatically.';
                }
                return (
                  <>
                    Inherited automatically from{' '}
                    <span className="font-medium text-charcoal">{selectedCat.title}</span>:{' '}
                    <span className="text-bronze-deep">
                      {inherited.length > 0
                        ? inherited.map((p) => p.name).join(', ')
                        : 'No active packages assigned'}
                    </span>
                    . Manage this in Admin → Categories.
                  </>
                );
              })()}
            </div>
          </AdminField>

          <div className="grid gap-4 sm:grid-cols-2">
            <AdminToggle
              checked={form.isFeatured}
              onChange={(val) => setForm((prev) => ({ ...prev, isFeatured: val }))}
              label="Featured Template"
              description="Highlight on the homepage"
            />
            <AdminToggle
              checked={form.isActive}
              onChange={(val) => setForm((prev) => ({ ...prev, isActive: val }))}
              label="Active on Website"
              description="Visible to customers"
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
              {editing ? 'Save Changes' : 'Create Template'}
            </button>
          </div>
        </form>
      </AdminModal>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete Template"
        message={`Are you sure you want to delete "${deleteTarget?.name}"?`}
        onConfirm={confirmDelete}
        onCancel={() => setDeleteTarget(null)}
      />

      <AdminToast toast={toast} onDismiss={() => setToast(null)} />
    </div>
  );
}

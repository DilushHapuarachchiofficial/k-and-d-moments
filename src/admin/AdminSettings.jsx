import { RotateCcw, Save } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useCatalog } from '../hooks/useCatalog.jsx';
import {
  AdminField,
  AdminToast,
  ConfirmDialog,
  adminInputClass,
} from './components/AdminUI.jsx';

export function AdminSettings() {
  const { settings, updateSettings, resetToSeed, isRemote } = useCatalog();
  const [form, setForm] = useState(settings);
  const [resetOpen, setResetOpen] = useState(false);
  const [toast, setToast] = useState(null);

  useEffect(() => {
    setForm(settings);
  }, [settings]);

  const showToast = (message, type = 'success') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3200);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    const res = await updateSettings(form);
    if (res?.error) {
      showToast(res.error, 'error');
      return;
    }
    showToast('Studio settings saved.');
  };

  const handleReset = () => {
    resetToSeed();
    setResetOpen(false);
    showToast('Sample catalog reset to default.');
  };

  return (
    <div className="space-y-8">
      <div className="border-b border-beige pb-6">
        <p className="eyebrow">Studio Configuration</p>
        <h1 className="mt-2 font-serif text-4xl font-normal text-charcoal">
          Brand <span className="italic text-bronze">Settings</span>
        </h1>
        <p className="mt-1.5 text-[14px] text-graphite">
          Update business contact details, order notification email, and social media profiles.
        </p>
      </div>

      <form
        onSubmit={handleSave}
        className="space-y-6 border border-beige-muted bg-ivory-warm p-6 sm:p-8"
      >
        <div className="grid gap-5 sm:grid-cols-2">
          <AdminField label="Brand Name">
            <input
              type="text"
              value={form.brandName}
              onChange={(e) => setForm((p) => ({ ...p, brandName: e.target.value }))}
              className={adminInputClass}
            />
          </AdminField>
          <AdminField label="Parent Business">
            <input
              type="text"
              value={form.parentBusiness}
              onChange={(e) => setForm((p) => ({ ...p, parentBusiness: e.target.value }))}
              className={adminInputClass}
            />
          </AdminField>
        </div>

        <AdminField label="Brand Subtitle">
          <input
            type="text"
            value={form.brandSubtitle}
            onChange={(e) => setForm((p) => ({ ...p, brandSubtitle: e.target.value }))}
            className={adminInputClass}
          />
        </AdminField>

        <div className="grid gap-5 sm:grid-cols-2">
          <AdminField
            label="Order Notification Email"
            hint="Resend API sends new order alerts here"
          >
            <input
              type="email"
              value={form.email}
              onChange={(e) => setForm((p) => ({ ...p, email: e.target.value }))}
              className={adminInputClass}
            />
          </AdminField>
          <AdminField label="WhatsApp Contact Number" hint="Optional — e.g., +94 77 123 4567">
            <input
              type="text"
              value={form.whatsappNumber}
              onChange={(e) => setForm((p) => ({ ...p, whatsappNumber: e.target.value }))}
              placeholder="Leave empty until ready"
              className={adminInputClass}
            />
          </AdminField>
        </div>

        <div className="border-t border-beige pt-5">
          <p className="mb-4 text-[11px] font-medium uppercase tracking-[0.22em] text-bronze">
            Social Media Links (Optional)
          </p>
          <div className="grid gap-5 sm:grid-cols-3">
            <AdminField label="Instagram URL">
              <input
                type="url"
                value={form.instagram}
                onChange={(e) => setForm((p) => ({ ...p, instagram: e.target.value }))}
                placeholder="https://instagram.com/..."
                className={adminInputClass}
              />
            </AdminField>
            <AdminField label="Facebook URL">
              <input
                type="url"
                value={form.facebook}
                onChange={(e) => setForm((p) => ({ ...p, facebook: e.target.value }))}
                placeholder="https://facebook.com/..."
                className={adminInputClass}
              />
            </AdminField>
            <AdminField label="TikTok URL">
              <input
                type="url"
                value={form.tiktok}
                onChange={(e) => setForm((p) => ({ ...p, tiktok: e.target.value }))}
                placeholder="https://tiktok.com/@..."
                className={adminInputClass}
              />
            </AdminField>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-4 border-t border-beige pt-5">
          {!isRemote ? (
            <button
              type="button"
              onClick={() => setResetOpen(true)}
              className="inline-flex items-center gap-2 text-[11.5px] font-medium uppercase tracking-[0.16em] text-status-rose hover:underline"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>Reset Preview Catalog</span>
            </button>
          ) : (
            <span />
          )}

          <button type="submit" className="btn-primary">
            <Save className="h-4 w-4" />
            <span>Save Settings</span>
          </button>
        </div>
      </form>

      <ConfirmDialog
        open={resetOpen}
        title="Reset Preview Data"
        message="This will restore the default sample categories, templates, and packages in your browser storage. Are you sure?"
        confirmLabel="Reset Data"
        onConfirm={handleReset}
        onCancel={() => setResetOpen(false)}
      />

      <AdminToast toast={toast} onDismiss={() => setToast(null)} />
    </div>
  );
}

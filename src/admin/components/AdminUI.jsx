import { AnimatePresence, motion } from 'framer-motion';
import { AlertCircle, CheckCircle2, ImagePlus, X } from 'lucide-react';
import { useRef } from 'react';
import { readImageFileAsDataUrl } from '../../utils/adminHelpers.js';

export function AdminModal({ open, onClose, title, subtitle, children, width = 'max-w-2xl' }) {
  return (
    <AnimatePresence>
      {open && (
        <div className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-charcoal/70 px-4 py-8 backdrop-blur-sm sm:items-center">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0"
          />
          <motion.div
            initial={{ opacity: 0, y: 18, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.98 }}
            transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
            role="dialog"
            aria-modal="true"
            aria-label={title}
            className={`relative z-10 w-full ${width} overflow-hidden border border-gold/40 bg-ivory-warm shadow-editorial`}
          >
            <div className="flex items-start justify-between gap-4 border-b border-beige bg-ivory px-6 py-5 sm:px-8">
              <div>
                <h2 className="font-serif text-3xl font-normal text-charcoal">{title}</h2>
                {subtitle && <p className="mt-1 text-[13px] text-graphite">{subtitle}</p>}
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close modal"
                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-charcoal/15 text-graphite transition-colors hover:border-gold hover:text-charcoal"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="max-h-[75vh] overflow-y-auto px-6 py-6 sm:px-8">{children}</div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}

export function AdminField({ label, required = false, hint, error, children }) {
  return (
    <div className="space-y-1.5">
      <label className="block text-[11px] font-medium uppercase tracking-[0.2em] text-charcoal/80">
        {label} {required && <span className="text-status-rose">*</span>}
      </label>
      {children}
      {hint && !error && <p className="text-[11.5px] text-graphite-muted">{hint}</p>}
      {error && <p className="text-[12px] text-status-rose">{error}</p>}
    </div>
  );
}

export const adminInputClass =
  'w-full border border-beige-muted bg-white px-4 py-2.5 text-[14px] text-charcoal placeholder:text-graphite-muted/60 transition-colors focus:border-gold focus:outline-none focus:ring-1 focus:ring-gold';

export function AdminToggle({ checked, onChange, label, description }) {
  return (
    <label className="flex cursor-pointer items-center justify-between gap-4 border border-beige bg-ivory/60 px-4 py-3 transition-colors hover:border-gold/50">
      <div>
        <span className="block text-[13px] font-medium text-charcoal">{label}</span>
        {description && <span className="block text-[11.5px] text-graphite">{description}</span>}
      </div>
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        onClick={() => onChange(!checked)}
        className={`relative h-6 w-11 shrink-0 rounded-full transition-colors duration-200 ${
          checked ? 'bg-charcoal' : 'bg-beige-muted'
        }`}
      >
        <span
          className={`absolute left-0.5 top-0.5 h-5 w-5 rounded-full transition-transform duration-200 ${
            checked ? 'translate-x-5 bg-gold' : 'translate-x-0 bg-white'
          }`}
        />
      </button>
    </label>
  );
}

export function AdminImageInput({ value, onChange, label = 'Image URL or Upload', onError }) {
  const fileRef = useRef(null);

  const handleFile = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const dataUrl = await readImageFileAsDataUrl(file, 2);
      onChange(dataUrl);
    } catch (err) {
      onError?.(err.message);
    } finally {
      e.target.value = '';
    }
  };

  return (
    <div className="space-y-3">
      <div className="flex flex-col gap-3 sm:flex-row">
        <input
          type="text"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder="/images/cat-wedding.jpg or https://..."
          className={`${adminInputClass} flex-1`}
        />
        <input
          ref={fileRef}
          type="file"
          accept="image/jpeg,image/png,image/webp"
          className="hidden"
          onChange={handleFile}
        />
        <button
          type="button"
          onClick={() => fileRef.current?.click()}
          className="inline-flex shrink-0 items-center justify-center gap-2 border border-charcoal/20 bg-ivory px-4 py-2.5 text-[11px] font-medium uppercase tracking-[0.18em] text-charcoal transition-colors hover:border-gold hover:bg-gold-soft/40"
        >
          <ImagePlus className="h-4 w-4 text-bronze" />
          <span>Upload</span>
        </button>
      </div>
      {value && (
        <div className="flex items-center gap-4 border border-beige bg-ivory/50 p-2.5">
          <img
            src={value}
            alt={label}
            className="h-16 w-16 shrink-0 border border-beige-muted object-cover"
          />
          <p className="truncate text-[12px] text-graphite">
            {value.startsWith('data:') ? 'Uploaded local preview image (Cloudinary wired in Phase 6)' : value}
          </p>
        </div>
      )}
    </div>
  );
}

export function AdminToast({ toast, onDismiss }) {
  return (
    <AnimatePresence>
      {toast && (
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 16 }}
          className={`fixed bottom-6 right-6 z-50 flex items-center gap-3 border px-5 py-3.5 shadow-editorial ${
            toast.type === 'error'
              ? 'border-status-rose/40 bg-white text-status-rose'
              : 'border-gold bg-charcoal text-ivory-warm'
          }`}
        >
          {toast.type === 'error' ? (
            <AlertCircle className="h-4 w-4 shrink-0" />
          ) : (
            <CheckCircle2 className="h-4 w-4 shrink-0 text-gold-light" />
          )}
          <span className="text-[13px]">{toast.message}</span>
          <button
            type="button"
            onClick={onDismiss}
            className="ml-2 opacity-65 hover:opacity-100"
            aria-label="Dismiss notification"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

export function StatusPill({ active, activeLabel = 'Active', inactiveLabel = 'Hidden' }) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[10.5px] font-medium uppercase tracking-[0.14em] ${
        active
          ? 'bg-status-sage/12 text-status-sage'
          : 'bg-charcoal/8 text-graphite-muted'
      }`}
    >
      <span
        className={`h-1.5 w-1.5 rounded-full ${active ? 'bg-status-sage' : 'bg-graphite-muted'}`}
      />
      {active ? activeLabel : inactiveLabel}
    </span>
  );
}

export function ConfirmDialog({ open, title, message, confirmLabel = 'Delete', onConfirm, onCancel }) {
  return (
    <AdminModal open={open} onClose={onCancel} title={title} width="max-w-md">
      <p className="text-[14px] leading-relaxed text-graphite">{message}</p>
      <div className="mt-7 flex items-center justify-end gap-3">
        <button
          type="button"
          onClick={onCancel}
          className="rounded-full border border-charcoal/20 px-5 py-2.5 text-[11px] font-medium uppercase tracking-[0.18em] text-charcoal hover:border-gold"
        >
          Cancel
        </button>
        <button
          type="button"
          onClick={onConfirm}
          className="rounded-full bg-status-rose px-5 py-2.5 text-[11px] font-medium uppercase tracking-[0.18em] text-white transition-opacity hover:opacity-90"
        >
          {confirmLabel}
        </button>
      </div>
    </AdminModal>
  );
}

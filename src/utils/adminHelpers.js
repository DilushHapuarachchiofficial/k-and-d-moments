export function slugify(text = '') {
  return String(text)
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '');
}

export function generateId(prefix = 'item') {
  const rand =
    typeof crypto !== 'undefined' && crypto.randomUUID
      ? crypto.randomUUID().slice(0, 8)
      : Math.random().toString(36).slice(2, 10);
  return `${prefix}-${rand}`;
}

/**
 * Validates image file type & size for local preview DataURL reading.
 * In production (Phase 6+), uploads go directly to Cloudinary via signed params.
 */
export function readImageFileAsDataUrl(file, maxSizeMB = 2) {
  return new Promise((resolve, reject) => {
    if (!file) return reject(new Error('No file selected.'));
    if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) {
      return reject(new Error('Please choose a JPG, PNG, or WebP image.'));
    }
    if (file.size > maxSizeMB * 1024 * 1024) {
      return reject(new Error(`Image must be smaller than ${maxSizeMB} MB for local preview.`));
    }
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = () => reject(new Error('Failed to read image file.'));
    reader.readAsDataURL(file);
  });
}

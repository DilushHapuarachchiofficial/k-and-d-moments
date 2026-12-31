/**
 * Builds a clean WhatsApp wa.me direct chat URL from Sri Lankan or international numbers.
 * Example: "075 097 8444" or "+94750978444" -> "https://wa.me/94750978444?text=..."
 */
export function buildWhatsAppUrl(
  rawNumber,
  message = 'Hello K & D Moments, I would like to enquire about your digital invitations.'
) {
  const digits = String(rawNumber || '').replace(/[^\d]/g, '');
  if (digits.length < 7) return '';

  let normalized = digits;
  // Convert Sri Lankan local format (07XXXXXXXX -> 947XXXXXXXX)
  if (/^0[1-9]\d{8}$/.test(digits)) {
    normalized = `94${digits.slice(1)}`;
  } else if (digits.startsWith('00')) {
    normalized = digits.slice(2);
  }

  const encodedText = encodeURIComponent(message);
  return `https://wa.me/${normalized}?text=${encodedText}`;
}

/**
 * Safely validates and normalizes social media URLs (http/https only).
 */
export function normalizeSocialUrl(rawUrl) {
  const trimmed = String(rawUrl || '').trim();
  if (!trimmed) return '';
  try {
    const candidate = /^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`;
    const parsed = new URL(candidate);
    if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
      return parsed.toString();
    }
    return '';
  } catch {
    return '';
  }
}

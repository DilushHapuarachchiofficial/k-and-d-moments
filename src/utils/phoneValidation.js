/**
 * Validates Sri Lankan and legitimate international phone numbers.
 * Accepts formats such as:
 * - 0771234567 / 077 123 4567 / 011-234-5678
 * - +94771234567 / +94 77 123 4567 / 0094771234567
 * - International E.164 numbers (+44 7911 123456, +1 212 555 0198, etc.)
 */
export function normalizePhone(raw = '') {
  return String(raw).trim().replace(/[\s\-().]/g, '');
}

export function isValidPhoneNumber(raw) {
  const cleaned = normalizePhone(raw);
  if (!cleaned) return false;

  // Sri Lankan local format: starts with 0 followed by 9 digits (10 digits total)
  if (/^0[1-9]\d{8}$/.test(cleaned)) {
    return true;
  }

  // Sri Lankan international format: +94 or 94 or 0094 followed by 9 digits
  if (/^(\+94|0094|94)[1-9]\d{8}$/.test(cleaned)) {
    return true;
  }

  // General international E.164-compatible format: + or 00 followed by 7–15 digits
  if (/^(\+|00)[1-9]\d{6,14}$/.test(cleaned)) {
    return true;
  }

  return false;
}

export function getPhoneValidationMessage(raw, label = 'Phone number') {
  const trimmed = String(raw ?? '').trim();
  if (!trimmed) return `${label} is required.`;
  if (!isValidPhoneNumber(trimmed)) {
    return `Please enter a valid Sri Lankan (e.g., 077 123 4567 or +94 77 123 4567) or international ${label.toLowerCase()}.`;
  }
  return null;
}

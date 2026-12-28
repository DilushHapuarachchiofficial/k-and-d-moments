import { z } from 'zod';

export function normalizePhone(raw = '') {
  return String(raw).trim().replace(/[\s\-().]/g, '');
}

export function isValidPhoneNumber(raw) {
  const cleaned = normalizePhone(raw);
  if (!cleaned) return false;
  if (/^0[1-9]\d{8}$/.test(cleaned)) return true;
  if (/^(\+94|0094|94)[1-9]\d{8}$/.test(cleaned)) return true;
  if (/^(\+|00)[1-9]\d{6,14}$/.test(cleaned)) return true;
  return false;
}

export function escapeHtml(str = '') {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export const serverOrderSchema = z.object({
  idempotencyKey: z.string().min(8).max(120),
  categoryId: z.string().uuid('Invalid category selected.'),
  templateId: z.string().uuid('Invalid template selected.'),
  packageId: z.string().uuid('Invalid package selected.'),
  customerName: z.string().trim().min(2).max(120),
  phonePrimary: z.string().trim().min(1).refine(isValidPhoneNumber, 'Invalid primary phone number.'),
  phoneSecondary: z.string().trim().min(1).refine(isValidPhoneNumber, 'Invalid secondary phone number.'),
  customerEmail: z
    .string()
    .trim()
    .max(160)
    .optional()
    .or(z.literal(''))
    .refine((v) => !v || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v), 'Invalid email address.'),
  additionalRequirements: z.string().trim().max(1500).optional().or(z.literal('')),
  honeypot: z.string().max(0).optional(),
  turnstileToken: z.string().optional(),
});

import { z } from 'zod';
import { isValidPhoneNumber } from '../utils/phoneValidation.js';

export const ORDER_STATUSES = [
  'New',
  'Contacted',
  'Confirmed',
  'In Progress',
  'Completed',
  'Cancelled',
];

export const orderSubmissionSchema = z.object({
  idempotencyKey: z.string().min(8).max(120),
  categoryId: z.string().min(1, 'Please select an event category.'),
  templateId: z.string().min(1, 'Please select a template.'),
  packageId: z.string().min(1, 'Please select a package.'),
  customerName: z
    .string()
    .trim()
    .min(2, 'Please enter your full name.')
    .max(120, 'Name must be under 120 characters.'),
  phonePrimary: z
    .string()
    .trim()
    .min(1, 'Primary contact phone number is required.')
    .refine(
      isValidPhoneNumber,
      'Enter a valid Sri Lankan (e.g., 077 123 4567 or +94 77 123 4567) or international phone number.'
    ),
  phoneSecondary: z
    .string()
    .trim()
    .min(1, 'Second contact phone number is required.')
    .refine(
      isValidPhoneNumber,
      'Enter a valid Sri Lankan (e.g., 071 234 5678 or +94 71 234 5678) or international phone number.'
    ),
  customerEmail: z
    .string()
    .trim()
    .max(160)
    .optional()
    .or(z.literal(''))
    .refine((val) => !val || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val), {
      message: 'Please enter a valid email address or leave this blank.',
    }),
  additionalRequirements: z.string().trim().max(1500, 'Please keep notes under 1500 characters.').optional(),
  honeypot: z.string().max(0).optional(),
  turnstileToken: z.string().optional(),
});

/**
 * Standalone Resend email test script.
 * Usage (PowerShell):
 *   $env:RESEND_API_KEY="re_your_key"
 *   $env:RESEND_FROM_EMAIL="K & D Moments <onboarding@resend.dev>"
 *   node scripts/test-email.js
 *
 * NOTE: Resend's sandbox sender (onboarding@resend.dev) can only deliver to
 * the email address registered to your Resend account until you verify your own domain.
 */
import { buildOrderNotificationEmail, sendResendEmail } from '../api/_lib/emailTemplate.js';

const to = process.env.ORDER_NOTIFICATION_EMAIL || 'kd123dvlps@gmail.com';
const payload = buildOrderNotificationEmail({
  order_ref: 'KDM-TEST',
  created_at: new Date().toISOString(),
  customer_name: 'Sample Test Customer',
  phone_primary: '077 123 4567',
  phone_secondary: '071 234 5678',
  customer_email: 'sample@example.com',
  category_title_snapshot: 'Wedding Invitations',
  template_name_snapshot: 'Ivory Atelier',
  package_name_snapshot: 'Premium',
  package_price_lkr_snapshot: 3800,
  additional_requirements: 'Test email confirming Resend integration works.',
});

const result = await sendResendEmail({
  to,
  subject: payload.subject,
  html: payload.html,
  text: payload.text,
});

if (!result.ok) {
  console.error('EMAIL SEND FAILED:', result.error);
  process.exit(1);
}

console.log('EMAIL SENT SUCCESSFULLY! Provider Message ID:', result.id);

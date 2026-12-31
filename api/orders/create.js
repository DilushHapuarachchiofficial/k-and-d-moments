import { buildOrderNotificationEmail, sendResendEmail } from '../_lib/emailTemplate.js';
import { checkRateLimit, getClientIp } from '../_lib/rateLimit.js';
import { getSupabaseAdmin } from '../_lib/supabaseAdmin.js';
import { verifyTurnstileToken } from '../_lib/turnstile.js';
import { serverOrderSchema } from '../_lib/validators.js';

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).json({ error: 'Method not allowed.' });
  }

  // Basic request size guard
  const contentLength = Number(req.headers['content-length'] || 0);
  if (contentLength > 25_000) {
    return res.status(413).json({ error: 'Request payload is too large.' });
  }

  const clientIp = getClientIp(req);
  const rate = checkRateLimit(`order:${clientIp}`, { limit: 12, windowMs: 15 * 60 * 1000 });
  if (!rate.allowed) {
    return res.status(429).json({
      error: 'Too many order attempts. Please wait a few minutes and try again.',
    });
  }

  const parsed = serverOrderSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({
      error: parsed.error.issues[0]?.message || 'Please review your order details and try again.',
    });
  }

  const data = parsed.data;

  // Honeypot spam trap
  if (data.honeypot && data.honeypot.length > 0) {
    return res.status(400).json({ error: 'Invalid submission detected.' });
  }

  // Optional Turnstile CAPTCHA check
  const turnstile = await verifyTurnstileToken(data.turnstileToken, clientIp);
  if (!turnstile.ok) {
    return res.status(403).json({ error: turnstile.error });
  }

  let supabase;
  try {
    supabase = getSupabaseAdmin();
  } catch {
    return res.status(503).json({ error: 'Order service is temporarily unavailable.' });
  }

  try {
    // 1. Idempotency check (prevent duplicate orders and duplicate emails)
    const { data: existingOrder } = await supabase
      .from('orders')
      .select(
        'id, order_ref, created_at, customer_name, phone_primary, phone_secondary, customer_email, additional_requirements, category_title_snapshot, template_name_snapshot, package_name_snapshot, package_price_lkr_snapshot, email_logs ( status )'
      )
      .eq('idempotency_key', data.idempotencyKey)
      .maybeSingle();

    if (existingOrder) {
      const existingEmailStatus = existingOrder.email_logs?.[0]?.status || 'pending';
      return res.status(200).json({
        orderRef: existingOrder.order_ref,
        createdAt: existingOrder.created_at,
        emailStatus: existingEmailStatus,
        duplicate: true,
        summary: {
          categoryTitle: existingOrder.category_title_snapshot,
          templateName: existingOrder.template_name_snapshot,
          packageName: existingOrder.package_name_snapshot,
          packagePriceLkr: Number(existingOrder.package_price_lkr_snapshot),
          customerName: existingOrder.customer_name,
          phonePrimary: existingOrder.phone_primary,
          phoneSecondary: existingOrder.phone_secondary,
          customerEmail: existingOrder.customer_email || '',
          additionalRequirements: existingOrder.additional_requirements || '',
        },
      });
    }

    // 2. Verify active catalog entities & compute authoritative server-side price snapshot
    const [catRes, tplRes, pkgRes] = await Promise.all([
      supabase
        .from('event_categories')
        .select('id, title, is_active')
        .eq('id', data.categoryId)
        .maybeSingle(),
      supabase
        .from('templates')
        .select('id, name, category_id, is_active')
        .eq('id', data.templateId)
        .maybeSingle(),
      supabase
        .from('packages')
        .select('id, name, price_lkr, offer_price_lkr, is_active')
        .eq('id', data.packageId)
        .maybeSingle(),
    ]);

    if (!catRes.data || !catRes.data.is_active) {
      return res.status(400).json({ error: 'Selected event category is not available.' });
    }
    if (!tplRes.data || !tplRes.data.is_active) {
      return res.status(400).json({ error: 'Selected template is not available.' });
    }
    if (!pkgRes.data || !pkgRes.data.is_active) {
      return res.status(400).json({ error: 'Selected package is not available.' });
    }

    const normalPrice = Number(pkgRes.data.price_lkr || 0);
    const rawOffer =
      pkgRes.data.offer_price_lkr !== null && pkgRes.data.offer_price_lkr !== undefined
        ? Number(pkgRes.data.offer_price_lkr)
        : 0;
    const effectivePrice =
      normalPrice > 0 && Number.isFinite(rawOffer) && rawOffer > 0 && rawOffer < normalPrice
        ? rawOffer
        : normalPrice;

    // 3. Insert order with immutable snapshot
    const { data: insertedOrder, error: insertError } = await supabase
      .from('orders')
      .insert({
        idempotency_key: data.idempotencyKey,
        customer_name: data.customerName,
        phone_primary: data.phonePrimary,
        phone_secondary: data.phoneSecondary,
        customer_email: data.customerEmail || null,
        category_id: catRes.data.id,
        template_id: tplRes.data.id,
        package_id: pkgRes.data.id,
        category_title_snapshot: catRes.data.title,
        template_name_snapshot: tplRes.data.name,
        package_name_snapshot: pkgRes.data.name,
        package_price_lkr_snapshot: effectivePrice,
        additional_requirements: data.additionalRequirements || null,
        status: 'New',
      })
      .select()
      .single();

    if (insertError || !insertedOrder) {
      console.error('Order insert failed:', insertError?.code || 'unknown');
      return res.status(500).json({ error: 'Could not save your order. Please try again.' });
    }

    await supabase.from('order_items').insert({
      order_id: insertedOrder.id,
      item_type: 'package',
      item_name_snapshot: `${tplRes.data.name} — ${pkgRes.data.name}`,
      unit_price_lkr: effectivePrice,
      quantity: 1,
    });

    // 4. Send branded HTML email notification via Resend (never lose order if email fails)
    const recipient = process.env.ORDER_NOTIFICATION_EMAIL || 'kd123dvlps@gmail.com';
    const emailPayload = buildOrderNotificationEmail(insertedOrder);
    const emailResult = await sendResendEmail({
      to: recipient,
      subject: emailPayload.subject,
      html: emailPayload.html,
      text: emailPayload.text,
    });

    await supabase.from('email_logs').insert({
      order_id: insertedOrder.id,
      recipient_email: recipient,
      subject: emailPayload.subject,
      status: emailResult.ok ? 'sent' : 'failed',
      provider_message_id: emailResult.ok ? emailResult.id : null,
      error_message: emailResult.ok ? null : emailResult.error,
      attempt_count: 1,
      last_attempted_at: new Date().toISOString(),
    });

    return res.status(201).json({
      orderRef: insertedOrder.order_ref,
      createdAt: insertedOrder.created_at,
      emailStatus: emailResult.ok ? 'sent' : 'failed',
      summary: {
        categoryTitle: insertedOrder.category_title_snapshot,
        templateName: insertedOrder.template_name_snapshot,
        packageName: insertedOrder.package_name_snapshot,
        packagePriceLkr: Number(insertedOrder.package_price_lkr_snapshot),
        customerName: insertedOrder.customer_name,
        phonePrimary: insertedOrder.phone_primary,
        phoneSecondary: insertedOrder.phone_secondary,
        customerEmail: insertedOrder.customer_email || '',
        additionalRequirements: insertedOrder.additional_requirements || '',
      },
    });
  } catch (err) {
    console.error('Order API unexpected error:', err?.message || 'unknown');
    return res.status(500).json({ error: 'An unexpected error occurred. Please try again.' });
  }
}

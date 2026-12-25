import { buildOrderNotificationEmail, sendResendEmail } from '../_lib/emailTemplate.js';
import { getSupabaseAdmin } from '../_lib/supabaseAdmin.js';

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).json({ error: 'Method not allowed.' });
  }

  const authHeader = req.headers.authorization || '';
  const token = authHeader.startsWith('Bearer ') ? authHeader.slice(7).trim() : '';
  if (!token) {
    return res.status(401).json({ error: 'Authentication required.' });
  }

  const { orderId } = req.body || {};
  if (!orderId || typeof orderId !== 'string') {
    return res.status(400).json({ error: 'Valid orderId is required.' });
  }

  let supabase;
  try {
    supabase = getSupabaseAdmin();
  } catch {
    return res.status(503).json({ error: 'Server configuration incomplete.' });
  }

  // Verify caller is an active admin
  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser(token);

  if (authError || !user) {
    return res.status(401).json({ error: 'Invalid session.' });
  }

  const { data: adminProfile } = await supabase
    .from('admin_profiles')
    .select('id, role, is_active')
    .eq('id', user.id)
    .maybeSingle();

  if (!adminProfile || !adminProfile.is_active || !['owner', 'admin'].includes(adminProfile.role)) {
    return res.status(403).json({ error: 'Administrator privileges required.' });
  }

  const { data: order, error: orderError } = await supabase
    .from('orders')
    .select('*')
    .eq('id', orderId)
    .maybeSingle();

  if (orderError || !order) {
    return res.status(404).json({ error: 'Order not found.' });
  }

  const recipient = process.env.ORDER_NOTIFICATION_EMAIL || 'kd123dvlps@gmail.com';
  const emailPayload = buildOrderNotificationEmail(order);
  const emailResult = await sendResendEmail({
    to: recipient,
    subject: emailPayload.subject,
    html: emailPayload.html,
    text: emailPayload.text,
  });

  // Update latest log or insert a fresh retry log
  const { data: existingLog } = await supabase
    .from('email_logs')
    .select('id, attempt_count')
    .eq('order_id', order.id)
    .order('created_at', { ascending: false })
    .limit(1)
    .maybeSingle();

  if (existingLog) {
    await supabase
      .from('email_logs')
      .update({
        status: emailResult.ok ? 'sent' : 'failed',
        provider_message_id: emailResult.ok ? emailResult.id : null,
        error_message: emailResult.ok ? null : emailResult.error,
        attempt_count: (existingLog.attempt_count || 1) + 1,
        last_attempted_at: new Date().toISOString(),
      })
      .eq('id', existingLog.id);
  } else {
    await supabase.from('email_logs').insert({
      order_id: order.id,
      recipient_email: recipient,
      subject: emailPayload.subject,
      status: emailResult.ok ? 'sent' : 'failed',
      provider_message_id: emailResult.ok ? emailResult.id : null,
      error_message: emailResult.ok ? null : emailResult.error,
      attempt_count: 1,
      last_attempted_at: new Date().toISOString(),
    });
  }

  if (!emailResult.ok) {
    return res.status(502).json({ error: emailResult.error || 'Email retry failed.' });
  }

  return res.status(200).json({ ok: true, messageId: emailResult.id });
}

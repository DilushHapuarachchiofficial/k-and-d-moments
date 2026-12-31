import { escapeHtml } from './validators.js';

function formatLkrServer(amount) {
  const num = Number(amount);
  if (!Number.isFinite(num) || num <= 0) return 'Custom LKR Pricing';
  return `LKR ${new Intl.NumberFormat('en-LK', {
    maximumFractionDigits: 0,
  }).format(num)}`;
}

function formatColomboTime(isoString) {
  try {
    return new Intl.DateTimeFormat('en-LK', {
      timeZone: 'Asia/Colombo',
      year: 'numeric',
      month: 'long',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
      hour12: true,
    }).format(new Date(isoString));
  } catch {
    return String(isoString);
  }
}

export function buildOrderNotificationEmail(order) {
  const subject = `New Order Received – K & D Moments – ${order.order_ref}`;
  const submittedAt = formatColomboTime(order.created_at);
  const priceDisplay = formatLkrServer(order.package_price_lkr_snapshot);

  const safeRef = escapeHtml(order.order_ref);
  const safeName = escapeHtml(order.customer_name);
  const safePhone1 = escapeHtml(order.phone_primary);
  const safePhone2 = escapeHtml(order.phone_secondary);
  const safeEmail = order.customer_email ? escapeHtml(order.customer_email) : 'Not provided';
  const safeCategory = escapeHtml(order.category_title_snapshot);
  const safeTemplate = escapeHtml(order.template_name_snapshot);
  const safePackage = escapeHtml(order.package_name_snapshot);
  const safeNotes = order.additional_requirements
    ? escapeHtml(order.additional_requirements).replace(/\n/g, '<br />')
    : 'None provided';

  const html = `<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>${escapeHtml(subject)}</title>
  </head>
  <body style="margin:0;padding:0;background-color:#F5EFE6;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;color:#1E1D1B;">
    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background-color:#F5EFE6;padding:32px 16px;">
      <tr>
        <td align="center">
          <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width:620px;background-color:#FCFBF8;border:1px solid #C6A46C;">
            <!-- Header -->
            <tr>
              <td style="background-color:#1E1D1B;padding:32px 36px;text-align:center;border-bottom:2px solid #C6A46C;">
                <p style="margin:0;font-family:Georgia,serif;font-size:28px;letter-spacing:0.06em;color:#FCFBF8;">
                  K <span style="color:#C6A46C;font-style:italic;">&amp;</span> D Moments
                </p>
                <p style="margin:8px 0 0;font-size:10px;letter-spacing:0.26em;text-transform:uppercase;color:#DFC79C;">
                  A Creative Experience by K &amp; D Designs
                </p>
              </td>
            </tr>

            <!-- Reference Banner -->
            <tr>
              <td style="padding:28px 36px 12px;text-align:center;">
                <p style="margin:0;font-size:11px;letter-spacing:0.22em;text-transform:uppercase;color:#8E6D43;">
                  New Order Notification
                </p>
                <h1 style="margin:10px 0 6px;font-family:Georgia,serif;font-size:34px;font-weight:normal;color:#1E1D1B;">
                  ${safeRef}
                </h1>
                <p style="margin:0;font-size:13px;color:#5B564E;">
                  Submitted on ${escapeHtml(submittedAt)} (Sri Lanka Time)
                </p>
              </td>
            </tr>

            <!-- Prominent Customer Contact Box -->
            <tr>
              <td style="padding:16px 36px;">
                <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background-color:#F5EFE6;border:1px solid #D9CCB9;padding:20px;">
                  <tr>
                    <td>
                      <p style="margin:0 0 12px;font-size:10px;font-weight:600;letter-spacing:0.22em;text-transform:uppercase;color:#8E6D43;">
                        Customer Information
                      </p>
                      <p style="margin:0 0 10px;font-family:Georgia,serif;font-size:22px;color:#1E1D1B;">
                        ${safeName}
                      </p>
                      <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="font-size:14px;color:#1E1D1B;">
                        <tr>
                          <td style="padding:5px 0;color:#5B564E;width:44%;">Primary Phone Number:</td>
                          <td style="padding:5px 0;font-weight:700;font-size:15px;">
                            <a href="tel:${safePhone1}" style="color:#1E1D1B;text-decoration:none;">${safePhone1}</a>
                          </td>
                        </tr>
                        <tr>
                          <td style="padding:5px 0;color:#5B564E;">Secondary Phone Number:</td>
                          <td style="padding:5px 0;font-weight:700;font-size:15px;">
                            <a href="tel:${safePhone2}" style="color:#1E1D1B;text-decoration:none;">${safePhone2}</a>
                          </td>
                        </tr>
                        <tr>
                          <td style="padding:5px 0;color:#5B564E;">Email Address:</td>
                          <td style="padding:5px 0;">${safeEmail}</td>
                        </tr>
                      </table>
                    </td>
                  </tr>
                </table>
              </td>
            </tr>

            <!-- Order Details -->
            <tr>
              <td style="padding:8px 36px 20px;">
                <p style="margin:0 0 10px;font-size:10px;font-weight:600;letter-spacing:0.22em;text-transform:uppercase;color:#8E6D43;">
                  Order Information
                </p>
                <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="border-collapse:collapse;font-size:14px;">
                  <tr style="border-bottom:1px solid #E9DFD1;">
                    <td style="padding:10px 0;color:#5B564E;">Order Reference</td>
                    <td style="padding:10px 0;text-align:right;font-weight:600;">${safeRef}</td>
                  </tr>
                  <tr style="border-bottom:1px solid #E9DFD1;">
                    <td style="padding:10px 0;color:#5B564E;">Event Category</td>
                    <td style="padding:10px 0;text-align:right;font-weight:600;">${safeCategory}</td>
                  </tr>
                  <tr style="border-bottom:1px solid #E9DFD1;">
                    <td style="padding:10px 0;color:#5B564E;">Selected Template</td>
                    <td style="padding:10px 0;text-align:right;font-weight:600;">${safeTemplate}</td>
                  </tr>
                  <tr style="border-bottom:1px solid #E9DFD1;">
                    <td style="padding:10px 0;color:#5B564E;">Selected Package</td>
                    <td style="padding:10px 0;text-align:right;font-weight:600;">${safePackage}</td>
                  </tr>
                  <tr style="border-bottom:1px solid #E9DFD1;">
                    <td style="padding:10px 0;color:#5B564E;">Package Price</td>
                    <td style="padding:10px 0;text-align:right;font-family:Georgia,serif;font-size:20px;color:#8E6D43;">
                      ${escapeHtml(priceDisplay)}
                    </td>
                  </tr>
                  <tr>
                    <td style="padding:10px 0;color:#5B564E;">Order Status</td>
                    <td style="padding:10px 0;text-align:right;">
                      <span style="display:inline-block;background-color:#EFE3CC;color:#6D5231;padding:4px 12px;border-radius:999px;font-size:11px;font-weight:600;letter-spacing:0.12em;text-transform:uppercase;">
                        New Order
                      </span>
                    </td>
                  </tr>
                </table>
              </td>
            </tr>

            <!-- Special Instructions -->
            <tr>
              <td style="padding:0 36px 28px;">
                <p style="margin:0 0 8px;font-size:10px;font-weight:600;letter-spacing:0.22em;text-transform:uppercase;color:#8E6D43;">
                  Additional Requirements
                </p>
                <div style="background-color:#FFFFFF;border:1px solid #E9DFD1;padding:14px 16px;font-size:13.5px;line-height:1.65;color:#1E1D1B;">
                  ${safeNotes}
                </div>
              </td>
            </tr>

            <!-- Footer -->
            <tr>
              <td style="background-color:#1E1D1B;padding:20px 36px;text-align:center;font-size:11px;color:#CFC7BA;">
                K &amp; D Moments · A Creative Experience by K &amp; D Designs · Sri Lanka
              </td>
            </tr>
          </table>
        </td>
      </tr>
    </table>
  </body>
</html>`;

  const text = [
    `NEW ORDER RECEIVED – K & D MOMENTS – ${order.order_ref}`,
    `A Creative Experience by K & D Designs`,
    ``,
    `Submitted: ${submittedAt} (Sri Lanka Time)`,
    `Status: New Order`,
    ``,
    `ORDER DETAILS`,
    `Reference: ${order.order_ref}`,
    `Category: ${order.category_title_snapshot}`,
    `Template: ${order.template_name_snapshot}`,
    `Package: ${order.package_name_snapshot}`,
    `Price: ${priceDisplay}`,
    ``,
    `CUSTOMER INFORMATION`,
    `Full Name: ${order.customer_name}`,
    `Primary Phone: ${order.phone_primary}`,
    `Secondary Phone: ${order.phone_secondary}`,
    `Email: ${order.customer_email || 'Not provided'}`,
    ``,
    `ADDITIONAL REQUIREMENTS`,
    order.additional_requirements || 'None provided',
  ].join('\n');

  return { subject, html, text };
}

export async function sendResendEmail({ to, subject, html, text }) {
  const apiKey = (process.env.RESEND_API_KEY || '').trim().replace(/^["']|["']$/g, '');
  const from = (process.env.RESEND_FROM_EMAIL || '').trim().replace(/^["']|["']$/g, '');
  const cleanTo = String(to || '').trim().replace(/^["']|["']$/g, '');

  if (!apiKey || !from || !cleanTo) {
    return {
      ok: false,
      error: 'Resend API key or verified RESEND_FROM_EMAIL is not configured on the server.',
    };
  }

  try {
    const resp = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        from,
        to: [cleanTo],
        subject,
        html,
        text,
      }),
    });

    const data = await resp.json().catch(() => ({}));
    if (!resp.ok) {
      return {
        ok: false,
        error: data?.message || `Email provider responded with HTTP ${resp.status}.`,
      };
    }

    return { ok: true, id: data?.id || null };
  } catch {
    return { ok: false, error: 'Network error while contacting the email provider.' };
  }
}

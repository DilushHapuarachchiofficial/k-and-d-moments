import { formatLKR } from './currency.js';
import { formatSriLankaDateTime } from './datetime.js';

function wrapText(ctx, text, maxWidth) {
  const words = String(text || '').split(/\s+/).filter(Boolean);
  const lines = [];
  let line = '';
  for (const word of words) {
    const test = line ? `${line} ${word}` : word;
    if (ctx.measureText(test).width > maxWidth && line) {
      lines.push(line);
      line = word;
    } else {
      line = test;
    }
  }
  if (line) lines.push(line);
  return lines;
}

/**
 * Generates and downloads a high-resolution PNG order confirmation receipt
 * matching the K & D Moments luxury brand identity. Zero external libraries needed.
 */
export async function downloadOrderReceiptImage(confirmation) {
  // Wait briefly for Google Fonts so Cormorant Garamond & Plus Jakarta Sans render crisply
  if (typeof document !== 'undefined' && document.fonts?.ready) {
    try {
      await Promise.race([
        document.fonts.ready,
        new Promise((resolve) => setTimeout(resolve, 1200)),
      ]);
    } catch {
      // fallback fonts work cleanly
    }
  }

  const width = 920;
  const height = 1140;
  const scale = 2; // Crisp Retina PNG

  const canvas = document.createElement('canvas');
  canvas.width = width * scale;
  canvas.height = height * scale;
  const ctx = canvas.getContext('2d');
  ctx.scale(scale, scale);

  const colors = {
    bg: '#F5EFE6',
    card: '#FCFBF8',
    gold: '#C6A46C',
    goldLight: '#DFC79C',
    goldSoft: '#EFE3CC',
    bronze: '#8E6D43',
    charcoal: '#1E1D1B',
    graphite: '#5B564E',
    muted: '#7E786E',
    divider: '#E9DFD1',
  };

  // Outer warm ivory backdrop
  ctx.fillStyle = colors.bg;
  ctx.fillRect(0, 0, width, height);

  // Main luxury card
  const pad = 44;
  const cardX = pad;
  const cardY = pad;
  const cardW = width - pad * 2;
  const cardH = height - pad * 2;

  ctx.fillStyle = colors.card;
  ctx.fillRect(cardX, cardY, cardW, cardH);

  // Double hairline champagne gold border
  ctx.strokeStyle = colors.gold;
  ctx.lineWidth = 2;
  ctx.strokeRect(cardX, cardY, cardW, cardH);
  ctx.strokeStyle = 'rgba(198, 164, 108, 0.35)';
  ctx.lineWidth = 1;
  ctx.strokeRect(cardX + 12, cardY + 12, cardW - 24, cardH - 24);

  const centerX = width / 2;

  ctx.textAlign = 'center';
  // Brand header: draw official logo-dark.png cleanly (fallback to text if unavailable)
  const logoLoaded = await new Promise((resolve) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = () => resolve(null);
    img.src = '/images/logo-dark.png';
  });

  if (logoLoaded) {
    const targetH = 82;
    const targetW = (logoLoaded.naturalWidth / logoLoaded.naturalHeight) * targetH;
    ctx.drawImage(logoLoaded, centerX - targetW / 2, 74, targetW, targetH);
    ctx.fillStyle = colors.bronze;
    ctx.font = '500 11px "Plus Jakarta Sans", system-ui, sans-serif';
    ctx.fillText('A CREATIVE EXPERIENCE BY K & D DESIGNS', centerX, 174);
  } else {
    ctx.fillStyle = colors.charcoal;
    ctx.font = '500 32px "Cormorant Garamond", Georgia, serif';
    ctx.fillText('K & D Moments', centerX, 118);

    ctx.fillStyle = colors.bronze;
    ctx.font = '500 12px "Plus Jakarta Sans", system-ui, sans-serif';
    ctx.fillText('A CREATIVE EXPERIENCE BY K & D DESIGNS', centerX, 146);
  }

  // Checkmark circle badge
  const iconY = 218;
  ctx.beginPath();
  ctx.arc(centerX, iconY, 34, 0, Math.PI * 2);
  ctx.fillStyle = colors.goldSoft;
  ctx.fill();
  ctx.strokeStyle = colors.gold;
  ctx.lineWidth = 1.5;
  ctx.stroke();

  // Checkmark stroke
  ctx.beginPath();
  ctx.moveTo(centerX - 12, iconY + 1);
  ctx.lineTo(centerX - 3, iconY + 10);
  ctx.lineTo(centerX + 13, iconY - 9);
  ctx.strokeStyle = colors.bronze;
  ctx.lineWidth = 3;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.stroke();

  // Eyebrow + Thank You heading
  ctx.fillStyle = colors.bronze;
  ctx.font = '500 13px "Plus Jakarta Sans", system-ui, sans-serif';
  ctx.fillText('ORDER RECEIVED', centerX, 294);

  ctx.fillStyle = colors.charcoal;
  ctx.font = '400 50px "Cormorant Garamond", Georgia, serif';
  const greeting = `Thank You, ${confirmation.summary.customerName}`;
  const greetingLines = wrapText(ctx, greeting, cardW - 100).slice(0, 2);
  let y = 354;
  greetingLines.forEach((line) => {
    ctx.fillText(line, centerX, y);
    y += 54;
  });

  // Confirmation message
  ctx.fillStyle = colors.graphite;
  ctx.font = '400 18px "Plus Jakarta Sans", system-ui, sans-serif';
  const msg =
    'Your digital invitation order has been received. One of our representatives will contact you shortly on the phone numbers you provided to confirm the details.';
  const msgLines = wrapText(ctx, msg, cardW - 150);
  y += 4;
  msgLines.forEach((line) => {
    ctx.fillText(line, centerX, y);
    y += 28;
  });

  // Charcoal Reference Box
  const refBoxW = 490;
  const refBoxH = 152;
  const refBoxX = centerX - refBoxW / 2;
  const refBoxY = Math.max(y + 24, 480);

  ctx.fillStyle = colors.charcoal;
  ctx.fillRect(refBoxX, refBoxY, refBoxW, refBoxH);
  ctx.strokeStyle = colors.gold;
  ctx.lineWidth = 1.5;
  ctx.strokeRect(refBoxX, refBoxY, refBoxW, refBoxH);

  ctx.fillStyle = colors.goldLight;
  ctx.font = '500 12px "Plus Jakarta Sans", system-ui, sans-serif';
  ctx.fillText('ORDER REFERENCE NUMBER', centerX, refBoxY + 42);

  ctx.fillStyle = colors.card;
  ctx.font = '500 52px "Cormorant Garamond", Georgia, serif';
  ctx.fillText(confirmation.orderRef, centerX, refBoxY + 98);

  ctx.fillStyle = 'rgba(245, 239, 230, 0.72)';
  ctx.font = '400 14px "Plus Jakarta Sans", system-ui, sans-serif';
  ctx.fillText(
    `${formatSriLankaDateTime(confirmation.createdAt)} (Sri Lanka Time)`,
    centerX,
    refBoxY + 130
  );

  // Details divider & rows
  const rowStartY = refBoxY + refBoxH + 56;
  const leftX = cardX + 76;
  const rightX = cardX + cardW - 76;

  ctx.strokeStyle = colors.divider;
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(leftX, rowStartY - 24);
  ctx.lineTo(rightX, rowStartY - 24);
  ctx.stroke();

  const priceText =
    Number(confirmation.summary.packagePriceLkr) > 0
      ? formatLKR(confirmation.summary.packagePriceLkr)
      : 'Custom LKR Pricing';

  const rows = [
    ['Category', confirmation.summary.categoryTitle, false],
    ['Template', confirmation.summary.templateName, false],
    ['Package', confirmation.summary.packageName, false],
    ['Package Price', priceText, true],
    [
      'Contact Numbers',
      `${confirmation.summary.phonePrimary} / ${confirmation.summary.phoneSecondary}`,
      false,
    ],
  ];

  let rowY = rowStartY + 10;
  rows.forEach(([label, value, highlight]) => {
    ctx.textAlign = 'left';
    ctx.fillStyle = colors.muted;
    ctx.font = '400 17px "Plus Jakarta Sans", system-ui, sans-serif';
    ctx.fillText(label, leftX, rowY);

    ctx.textAlign = 'right';
    ctx.fillStyle = highlight ? colors.bronze : colors.charcoal;
    ctx.font = highlight
      ? '600 20px "Plus Jakarta Sans", system-ui, sans-serif'
      : '500 18px "Plus Jakarta Sans", system-ui, sans-serif';
    ctx.fillText(String(value || '—'), rightX, rowY);

    rowY += 52;
  });

  // Bottom divider & studio footer
  const footerLineY = cardY + cardH - 102;
  ctx.strokeStyle = colors.divider;
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(leftX, footerLineY);
  ctx.lineTo(rightX, footerLineY);
  ctx.stroke();

  ctx.textAlign = 'center';
  ctx.fillStyle = colors.muted;
  ctx.font = '400 14px "Plus Jakarta Sans", system-ui, sans-serif';
  ctx.fillText('Please keep this receipt for reference · Sri Lanka', centerX, footerLineY + 34);
  ctx.fillStyle = colors.bronze;
  ctx.font = '500 13px "Plus Jakarta Sans", system-ui, sans-serif';
  ctx.fillText('K & D Moments · kd123dvlps@gmail.com', centerX, footerLineY + 60);

  // Trigger download
  const blob = await new Promise((resolve) => canvas.toBlob(resolve, 'image/png'));
  if (!blob) throw new Error('Unable to generate receipt image.');

  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `K&D-Moments-${confirmation.orderRef}.png`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  setTimeout(() => URL.revokeObjectURL(url), 1500);
}

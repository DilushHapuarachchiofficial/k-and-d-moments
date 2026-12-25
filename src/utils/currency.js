/**
 * Format numeric amounts in Sri Lankan Rupees (LKR).
 * Example: formatLKR(15000) -> "LKR 15,000"
 */
export function formatLKR(amount, { showDecimals = false } = {}) {
  const num = Number(amount);
  if (!Number.isFinite(num)) return 'LKR —';
  return `LKR ${new Intl.NumberFormat('en-LK', {
    minimumFractionDigits: showDecimals ? 2 : 0,
    maximumFractionDigits: showDecimals ? 2 : 0,
  }).format(num)}`;
}

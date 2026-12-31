/**
 * Shared offer pricing utilities for K & D Moments packages.
 * Normal price is stored in `priceLkr` (DB: `price_lkr`).
 * Optional discounted price is stored in `offerPriceLkr` (DB: `offer_price_lkr`).
 */
export function computeOfferPrice(normalPrice, discountPercent) {
  const base = Number(normalPrice);
  const pct = Number(discountPercent);
  if (!Number.isFinite(base) || base <= 0 || !Number.isFinite(pct) || pct <= 0 || pct >= 100) {
    return 0;
  }
  return Math.round(base * (1 - pct / 100));
}

export function getPackagePricing(pkg) {
  const rawNormal = Number(pkg?.priceLkr ?? pkg?.price_lkr ?? 0);
  const normalPrice = Number.isFinite(rawNormal) && rawNormal > 0 ? rawNormal : 0;

  const rawOfferVal = pkg?.offerPriceLkr ?? pkg?.offer_price_lkr;
  const rawOffer =
    rawOfferVal === '' || rawOfferVal === null || rawOfferVal === undefined
      ? 0
      : Number(rawOfferVal);
  const offerPrice = Number.isFinite(rawOffer) && rawOffer > 0 ? rawOffer : 0;

  const hasOffer = normalPrice > 0 && offerPrice > 0 && offerPrice < normalPrice;
  const discountPercent = hasOffer
    ? Math.max(1, Math.round(((normalPrice - offerPrice) / normalPrice) * 100))
    : 0;
  const savingsLkr = hasOffer ? normalPrice - offerPrice : 0;
  const effectivePrice = hasOffer ? offerPrice : normalPrice;

  return {
    normalPrice,
    offerPrice: hasOffer ? offerPrice : 0,
    hasOffer,
    discountPercent,
    savingsLkr,
    effectivePrice,
  };
}

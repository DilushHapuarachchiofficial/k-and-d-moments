-- ==============================================================================
-- K & D Moments — Add Optional Offer Price Support to Packages
-- Run in Supabase SQL Editor. Safe to re-run (uses IF NOT EXISTS).
-- ==============================================================================

ALTER TABLE public.packages
  ADD COLUMN IF NOT EXISTS offer_price_lkr NUMERIC(12, 2)
  CHECK (offer_price_lkr IS NULL OR offer_price_lkr >= 0);

GRANT ALL ON TABLE public.packages TO authenticated, service_role;
GRANT SELECT ON TABLE public.packages TO anon;

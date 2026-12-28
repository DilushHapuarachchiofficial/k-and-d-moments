-- ==============================================================================
-- K & D Moments — Initial PostgreSQL Schema & Row Level Security (RLS)
-- Run in Supabase SQL Editor. All timestamps stored in UTC (TIMESTAMPTZ).
-- ==============================================================================

CREATE EXTENSION IF NOT EXISTS pgcrypto;

-- ---------- ORDER REFERENCE SEQUENCE (KDM-0001, KDM-0002, ...) ----------
CREATE SEQUENCE IF NOT EXISTS order_ref_seq START 1;

CREATE OR REPLACE FUNCTION generate_order_ref()
RETURNS TEXT AS $$
BEGIN
  RETURN 'KDM-' || LPAD(nextval('order_ref_seq')::TEXT, 4, '0');
END;
$$ LANGUAGE plpgsql;

-- ---------- ADMIN PROFILES ----------
CREATE TABLE IF NOT EXISTS admin_profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email TEXT UNIQUE NOT NULL,
  full_name TEXT NOT NULL,
  role TEXT NOT NULL DEFAULT 'admin' CHECK (role IN ('owner', 'admin')),
  is_active BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE OR REPLACE FUNCTION is_active_admin()
RETURNS BOOLEAN
LANGUAGE sql
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1 FROM admin_profiles
    WHERE id = auth.uid()
      AND is_active = true
      AND role IN ('owner', 'admin')
  );
$$;

-- ---------- EVENT CATEGORIES ----------
CREATE TABLE IF NOT EXISTS event_categories (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  slug TEXT UNIQUE NOT NULL,
  title TEXT NOT NULL,
  description TEXT DEFAULT '',
  cover_image_url TEXT NOT NULL,
  sort_order INT NOT NULL DEFAULT 1,
  is_active BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- ---------- TEMPLATES ----------
CREATE TABLE IF NOT EXISTS templates (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  category_id UUID REFERENCES event_categories(id) ON DELETE SET NULL,
  slug TEXT UNIQUE NOT NULL,
  name TEXT NOT NULL,
  short_description TEXT DEFAULT '',
  preview_image_url TEXT NOT NULL,
  demo_key TEXT DEFAULT '',
  preview_url TEXT DEFAULT '',
  available_package_ids UUID[] NOT NULL DEFAULT '{}',
  is_featured BOOLEAN NOT NULL DEFAULT false,
  is_active BOOLEAN NOT NULL DEFAULT true,
  sort_order INT NOT NULL DEFAULT 1,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- ---------- PACKAGES ----------
CREATE TABLE IF NOT EXISTS packages (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  slug TEXT UNIQUE NOT NULL,
  name TEXT NOT NULL,
  description TEXT DEFAULT '',
  price_lkr NUMERIC(12, 2) NOT NULL DEFAULT 0 CHECK (price_lkr >= 0),
  delivery_details TEXT DEFAULT 'Ready to share within 3–5 business days',
  card_theme TEXT NOT NULL DEFAULT 'light' CHECK (card_theme IN ('light', 'dark')),
  is_highlighted BOOLEAN NOT NULL DEFAULT false,
  is_active BOOLEAN NOT NULL DEFAULT true,
  sort_order INT NOT NULL DEFAULT 1,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS package_features (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  package_id UUID NOT NULL REFERENCES packages(id) ON DELETE CASCADE,
  feature_text TEXT NOT NULL,
  sort_order INT NOT NULL DEFAULT 1
);

CREATE TABLE IF NOT EXISTS package_categories (
  package_id UUID NOT NULL REFERENCES packages(id) ON DELETE CASCADE,
  category_id UUID NOT NULL REFERENCES event_categories(id) ON DELETE CASCADE,
  PRIMARY KEY (package_id, category_id)
);

-- ---------- ORDERS (Immutable Snapshots) ----------
CREATE TABLE IF NOT EXISTS orders (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  order_ref TEXT UNIQUE NOT NULL DEFAULT generate_order_ref(),
  idempotency_key TEXT UNIQUE NOT NULL,
  customer_name TEXT NOT NULL,
  phone_primary TEXT NOT NULL,
  phone_secondary TEXT NOT NULL,
  customer_email TEXT,
  category_id UUID REFERENCES event_categories(id) ON DELETE SET NULL,
  template_id UUID REFERENCES templates(id) ON DELETE SET NULL,
  package_id UUID REFERENCES packages(id) ON DELETE SET NULL,
  category_title_snapshot TEXT NOT NULL,
  template_name_snapshot TEXT NOT NULL,
  package_name_snapshot TEXT NOT NULL,
  package_price_lkr_snapshot NUMERIC(12, 2) NOT NULL DEFAULT 0,
  additional_requirements TEXT,
  internal_notes TEXT DEFAULT '',
  status TEXT NOT NULL DEFAULT 'New'
    CHECK (status IN ('New', 'Contacted', 'Confirmed', 'In Progress', 'Completed', 'Cancelled')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS order_items (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  order_id UUID NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
  item_type TEXT NOT NULL DEFAULT 'package',
  item_name_snapshot TEXT NOT NULL,
  unit_price_lkr NUMERIC(12, 2) NOT NULL DEFAULT 0,
  quantity INT NOT NULL DEFAULT 1 CHECK (quantity > 0)
);

-- ---------- EMAIL LOGS ----------
CREATE TABLE IF NOT EXISTS email_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  order_id UUID NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
  recipient_email TEXT NOT NULL,
  subject TEXT NOT NULL,
  status TEXT NOT NULL CHECK (status IN ('pending', 'sent', 'failed')),
  provider_message_id TEXT,
  error_message TEXT,
  attempt_count INT NOT NULL DEFAULT 1,
  last_attempted_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- ---------- SITE SETTINGS ----------
CREATE TABLE IF NOT EXISTS site_settings (
  key TEXT PRIMARY KEY,
  value JSONB NOT NULL DEFAULT '{}'::jsonb,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- ---------- INDEXES ----------
CREATE INDEX IF NOT EXISTS idx_templates_category ON templates(category_id);
CREATE INDEX IF NOT EXISTS idx_orders_status ON orders(status);
CREATE INDEX IF NOT EXISTS idx_orders_created_at ON orders(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_email_logs_order ON email_logs(order_id);

-- ---------- ENABLE ROW LEVEL SECURITY ----------
ALTER TABLE admin_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE event_categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE templates ENABLE ROW LEVEL SECURITY;
ALTER TABLE packages ENABLE ROW LEVEL SECURITY;
ALTER TABLE package_features ENABLE ROW LEVEL SECURITY;
ALTER TABLE package_categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE order_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE email_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE site_settings ENABLE ROW LEVEL SECURITY;

-- Public read-only access ONLY to active catalog records
CREATE POLICY "Public read active categories" ON event_categories
  FOR SELECT TO anon, authenticated USING (is_active = true);

CREATE POLICY "Public read active templates" ON templates
  FOR SELECT TO anon, authenticated USING (is_active = true);

CREATE POLICY "Public read active packages" ON packages
  FOR SELECT TO anon, authenticated USING (is_active = true);

CREATE POLICY "Public read package features" ON package_features
  FOR SELECT TO anon, authenticated USING (
    EXISTS (SELECT 1 FROM packages p WHERE p.id = package_id AND p.is_active = true)
  );

CREATE POLICY "Public read package categories" ON package_categories
  FOR SELECT TO anon, authenticated USING (
    EXISTS (SELECT 1 FROM packages p WHERE p.id = package_id AND p.is_active = true)
  );

-- Admin full management policies (strictly active admins only)
CREATE POLICY "Admin read own profile" ON admin_profiles
  FOR SELECT TO authenticated USING (id = auth.uid() AND is_active = true);

CREATE POLICY "Admin manage categories" ON event_categories
  FOR ALL TO authenticated USING (is_active_admin()) WITH CHECK (is_active_admin());

CREATE POLICY "Admin manage templates" ON templates
  FOR ALL TO authenticated USING (is_active_admin()) WITH CHECK (is_active_admin());

CREATE POLICY "Admin manage packages" ON packages
  FOR ALL TO authenticated USING (is_active_admin()) WITH CHECK (is_active_admin());

CREATE POLICY "Admin manage package features" ON package_features
  FOR ALL TO authenticated USING (is_active_admin()) WITH CHECK (is_active_admin());

CREATE POLICY "Admin manage package categories" ON package_categories
  FOR ALL TO authenticated USING (is_active_admin()) WITH CHECK (is_active_admin());

-- Orders, order_items, and email_logs: ZERO public access; admins read/update only.
-- Creation happens exclusively via server-side Vercel function using SERVICE_ROLE key.
CREATE POLICY "Admin read orders" ON orders
  FOR SELECT TO authenticated USING (is_active_admin());

CREATE POLICY "Admin update orders" ON orders
  FOR UPDATE TO authenticated USING (is_active_admin()) WITH CHECK (is_active_admin());

CREATE POLICY "Admin read order items" ON order_items
  FOR SELECT TO authenticated USING (is_active_admin());

CREATE POLICY "Admin read email logs" ON email_logs
  FOR SELECT TO authenticated USING (is_active_admin());

CREATE POLICY "Public read brand settings" ON site_settings
  FOR SELECT TO anon, authenticated USING (key = 'brand_profile');

CREATE POLICY "Admin manage site settings" ON site_settings
  FOR ALL TO authenticated USING (is_active_admin()) WITH CHECK (is_active_admin());

-- Enable Supabase Realtime for live Admin Dashboard order notifications
ALTER PUBLICATION supabase_realtime ADD TABLE orders;

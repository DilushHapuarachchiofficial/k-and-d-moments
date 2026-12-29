-- ==============================================================================
-- K & D Moments — Initial Catalog Seed Data for Supabase
-- Safe to run once (uses ON CONFLICT DO NOTHING).
-- After running, every category, template, and package appears live on the
-- website AND is fully editable/deletable inside the Admin Dashboard (/admin).
-- ==============================================================================

-- 1. EVENT CATEGORIES (8)
INSERT INTO public.event_categories (slug, title, description, cover_image_url, sort_order, is_active)
VALUES
  ('wedding-invitations', 'Wedding Invitations', 'Timeless digital wedding invitations crafted with graceful motion, interactive details, and bespoke typography.', '/images/cat-wedding.jpg', 1, true),
  ('wedding-thank-you-cards', 'Wedding Thank You Cards', 'Graceful digital thank you cards designed to echo the warmth and sophistication of your celebration.', '/images/cat-thankyou.jpg', 2, true),
  ('birthday-invitations', 'Birthday Invitations', 'Elevated milestone invitations tailored for intimate dinners, garden soirées, and grand celebrations.', '/images/cat-birthday.jpg', 3, true),
  ('engagement-invitations', 'Engagement Invitations', 'Romantic digital announcements that capture the quiet anticipation of your next chapter together.', '/images/hero-couple.jpg', 4, true),
  ('homecoming-invitations', 'Homecoming Invitations', 'Refined Sri Lankan homecoming invitations blending cultural heritage with modern editorial minimalism.', '/images/cat-homecoming.jpg', 5, true),
  ('anniversary-cards', 'Anniversary Cards', 'Refined digital keepsake cards celebrating enduring love across every milestone year.', '/images/cat-anniversary.jpg', 6, true),
  ('graduation-invitations', 'Graduation Invitations', 'Clean modern digital invitations celebrating academic achievement with quiet confidence and warmth.', '/images/cat-graduation.jpg', 7, true),
  ('event-invitations', 'Event Invitations', 'Distinctive digital invitations for private galas, bridal showers, launches, and bespoke gatherings.', '/images/hero-suite.jpg', 8, true)
ON CONFLICT (slug) DO NOTHING;

-- 2. PACKAGES (3 configurable sample tiers — edit LKR prices anytime in /admin/packages)
INSERT INTO public.packages (slug, name, description, price_lkr, delivery_details, card_theme, is_highlighted, is_active, sort_order)
VALUES
  ('essential', 'Essential', 'An understated, beautifully paced digital invitation ideal for intimate celebrations.', 0, 'Ready to share within 3–4 business days', 'light', false, true, 1),
  ('premium', 'Premium', 'Our signature animated experience crafted with editorial transitions and bespoke styling.', 0, 'Ready to share within 4–6 business days', 'dark', true, true, 2),
  ('luxury', 'Luxury', 'A completely tailored digital suite with gallery storytelling and concierge design care.', 0, 'Priority completion within 5–7 business days', 'light', false, true, 3)
ON CONFLICT (slug) DO NOTHING;

-- 3. PACKAGE FEATURES (idempotent insert per package if empty)
INSERT INTO public.package_features (package_id, feature_text, sort_order)
SELECT p.id, f.feature_text, f.sort_order
FROM public.packages p
JOIN (VALUES
  ('essential', 'Customised event wording, names & date', 1),
  ('essential', 'Mobile-optimised digital invitation card', 2),
  ('essential', 'Interactive venue location link', 3),
  ('essential', '1 round of complimentary text revisions', 4),
  ('essential', 'Shareable format for WhatsApp & social media', 5),
  ('premium', 'Everything in Essential', 1),
  ('premium', 'Animated invitation reveal & motion styling', 2),
  ('premium', 'Custom colour & typography harmonisation', 3),
  ('premium', 'Live countdown timer & calendar save link', 4),
  ('premium', 'Up to 3 rounds of guided revisions', 5),
  ('luxury', 'Everything in Premium', 1),
  ('luxury', 'Curated multi-section story & photo gallery', 2),
  ('luxury', 'Optional curated background music integration', 3),
  ('luxury', 'Matching digital Thank You or Save-the-Date card', 4),
  ('luxury', 'Dedicated priority revisions until approval', 5)
) AS f(slug, feature_text, sort_order) ON p.slug = f.slug
WHERE NOT EXISTS (
  SELECT 1 FROM public.package_features pf
  WHERE pf.package_id = p.id AND pf.feature_text = f.feature_text
);

-- 4. ASSIGN ALL SAMPLE PACKAGES TO ALL 8 CATEGORIES (editable anytime in /admin/packages)
INSERT INTO public.package_categories (package_id, category_id)
SELECT p.id, c.id
FROM public.packages p
CROSS JOIN public.event_categories c
ON CONFLICT (package_id, category_id) DO NOTHING;

-- 5. TEMPLATES (8 linked cleanly to categories & packages)
INSERT INTO public.templates (
  slug, category_id, name, short_description, preview_image_url, demo_key, preview_url,
  available_package_ids, is_featured, is_active, sort_order
)
SELECT
  t.slug,
  (SELECT id FROM public.event_categories WHERE slug = t.cat_slug),
  t.name,
  t.short_description,
  t.preview_image_url,
  t.slug,
  '',
  ARRAY(SELECT id FROM public.packages WHERE slug = ANY(t.pkg_slugs)),
  t.is_featured,
  true,
  t.sort_order
FROM (VALUES
  ('ivory-atelier', 'wedding-invitations', 'Ivory Atelier', 'Fine serif typography layered over warm ivory textures with a smooth digital reveal.', '/images/cat-wedding.jpg', ARRAY['essential','premium','luxury'], true, 1),
  ('champagne-vows', 'engagement-invitations', 'Champagne Vows', 'A romantic vertical narrative styled with champagne borders and delicate fading motion.', '/images/hero-couple.jpg', ARRAY['essential','premium','luxury'], true, 2),
  ('ceylon-grace', 'homecoming-invitations', 'Ceylon Grace', 'A graceful homecoming composition echoing heritage jasmine warmth and subtle bronze lines.', '/images/cat-homecoming.jpg', ARRAY['essential','premium','luxury'], true, 3),
  ('nocturne-soiree', 'event-invitations', 'Nocturne Soirée', 'Deep charcoal editorial contrast brightened by champagne gold monograms for evening galas.', '/images/hero-suite.jpg', ARRAY['premium','luxury'], true, 4),
  ('linen-gratitude', 'wedding-thank-you-cards', 'Linen Gratitude', 'Minimalist digital thank you card expressing heartfelt appreciation with timeless restraint.', '/images/cat-thankyou.jpg', ARRAY['essential','premium'], false, 5),
  ('golden-hour', 'birthday-invitations', 'Golden Hour', 'Sunlit celebratory minimalism crafted for intimate milestone dinners and rooftop gatherings.', '/images/cat-birthday.jpg', ARRAY['essential','premium','luxury'], false, 6),
  ('timeless-years', 'anniversary-cards', 'Timeless Years', 'Warm candlelit digital palette pairing italic serif typography with milestone year highlights.', '/images/cat-anniversary.jpg', ARRAY['essential','premium','luxury'], false, 7),
  ('laurel-edit', 'graduation-invitations', 'Laurel Edit', 'Architectural simplicity combining deep charcoal ink with subtle laurel accents.', '/images/cat-graduation.jpg', ARRAY['essential','premium'], false, 8)
) AS t(slug, cat_slug, name, short_description, preview_image_url, pkg_slugs, is_featured, sort_order)
ON CONFLICT (slug) DO NOTHING;

-- 6. INITIAL BRAND SETTINGS
INSERT INTO public.site_settings (key, value)
VALUES (
  'brand_profile',
  jsonb_build_object(
    'brandName', 'K & D Moments',
    'brandSubtitle', 'A Creative Experience by K & D Designs',
    'parentBusiness', 'K & D Designs',
    'email', 'kd123dvlps@gmail.com',
    'whatsappNumber', '',
    'instagram', '',
    'facebook', '',
    'tiktok', ''
  )
)
ON CONFLICT (key) DO NOTHING;

import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import {
  INITIAL_CATEGORIES,
  INITIAL_PACKAGES,
  INITIAL_TEMPLATES,
} from '../data/seedCatalog.js';
import { SITE_CONFIG } from '../data/siteConfig.js';
import { isSupabaseConfigured, supabase } from '../services/supabaseClient.js';
import { generateId, slugify } from '../utils/adminHelpers.js';

const STORAGE_KEYS = {
  categories: 'kd_moments_categories_v1',
  templates: 'kd_moments_templates_v1',
  packages: 'kd_moments_packages_v1',
  settings: 'kd_moments_settings_v1',
};

const DEFAULT_SETTINGS = {
  brandName: SITE_CONFIG.brandName,
  brandSubtitle: SITE_CONFIG.brandSubtitle,
  parentBusiness: SITE_CONFIG.parentBusiness,
  email: SITE_CONFIG.email,
  whatsappNumber: SITE_CONFIG.whatsappNumber,
  instagram: SITE_CONFIG.socials.instagram,
  facebook: SITE_CONFIG.socials.facebook,
  tiktok: SITE_CONFIG.socials.tiktok,
};

function upgradeLegacyCopy(value) {
  if (!Array.isArray(value)) return value;
  const textMap = {
    'Delivered within 3–4 business days': 'Ready to share within 3–4 business days',
    'Delivered within 4–6 business days': 'Ready to share within 4–6 business days',
    'Priority delivery within 5–7 business days': 'Priority completion within 5–7 business days',
    'Timeless editorial wedding suites crafted with cinematic motion, RSVP elegance, and bespoke typography.':
      'Timeless digital wedding invitations crafted with graceful motion, interactive details, and bespoke typography.',
    'Graceful digital gratitude notes designed to echo the warmth and sophistication of your celebration.':
      'Graceful digital thank you cards designed to echo the warmth and sophistication of your celebration.',
    'Heirloom-inspired digital keepsakes celebrating enduring love across every milestone year.':
      'Refined digital keepsake cards celebrating enduring love across every milestone year.',
    'Clean architectural stationery celebrating academic achievement with quiet confidence and warmth.':
      'Clean modern digital invitations celebrating academic achievement with quiet confidence and warmth.',
    'Fine serif typography layered over warm cotton textures with an animated wax seal reveal.':
      'Fine serif typography layered over warm ivory textures with a smooth digital reveal.',
    'Minimalist folded-card elegance expressing heartfelt appreciation with timeless restraint.':
      'Minimalist digital thank you card expressing heartfelt appreciation with timeless restraint.',
    'Warm candlelit palette pairing italic serif poetry with subtle anniversary timeline markers.':
      'Warm candlelit digital palette pairing italic serif typography with milestone year highlights.',
  };

  return value.map((item) => {
    const next = { ...item };
    if (next.deliveryDetails && textMap[next.deliveryDetails]) {
      next.deliveryDetails = textMap[next.deliveryDetails];
    }
    if (next.description && textMap[next.description]) {
      next.description = textMap[next.description];
    }
    if (next.shortDescription && textMap[next.shortDescription]) {
      next.shortDescription = textMap[next.shortDescription];
    }
    return next;
  });
}

function readLocal(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw);
    return parsed ? upgradeLegacyCopy(parsed) : fallback;
  } catch {
    return fallback;
  }
}

function writeLocal(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // ignore storage quota errors
  }
}

const CatalogContext = createContext(null);

export function CatalogProvider({ children }) {
  const [categories, setCategories] = useState(() =>
    isSupabaseConfigured ? [] : readLocal(STORAGE_KEYS.categories, INITIAL_CATEGORIES)
  );
  const [templates, setTemplates] = useState(() =>
    isSupabaseConfigured ? [] : readLocal(STORAGE_KEYS.templates, INITIAL_TEMPLATES)
  );
  const [packages, setPackages] = useState(() =>
    isSupabaseConfigured ? [] : readLocal(STORAGE_KEYS.packages, INITIAL_PACKAGES)
  );
  const [settings, setSettings] = useState(() =>
    isSupabaseConfigured ? DEFAULT_SETTINGS : readLocal(STORAGE_KEYS.settings, DEFAULT_SETTINGS)
  );
  const [loading, setLoading] = useState(isSupabaseConfigured);
  const [storageWarning, setStorageWarning] = useState('');

  const loadRemote = useCallback(async () => {
    if (!isSupabaseConfigured || !supabase) return;
    setLoading(true);
    try {
      const [catRes, tplRes, pkgRes, featRes, pkgCatRes, settingsRes] = await Promise.all([
        supabase.from('event_categories').select('*').order('sort_order', { ascending: true }),
        supabase.from('templates').select('*').order('sort_order', { ascending: true }),
        supabase.from('packages').select('*').order('sort_order', { ascending: true }),
        supabase.from('package_features').select('*').order('sort_order', { ascending: true }),
        supabase.from('package_categories').select('*'),
        supabase.from('site_settings').select('value').eq('key', 'brand_profile').maybeSingle(),
      ]);

      const pkgsByCat = {};
      if (!pkgCatRes.error && pkgCatRes.data) {
        pkgCatRes.data.forEach((pc) => {
          pkgsByCat[pc.category_id] = pkgsByCat[pc.category_id] || [];
          pkgsByCat[pc.category_id].push(pc.package_id);
        });
      }

      if (!catRes.error && catRes.data) {
        setCategories(
          catRes.data.map((c) => ({
            id: c.id,
            slug: c.slug,
            title: c.title,
            description: c.description || '',
            coverImage: c.cover_image_url || '/images/hero-suite.jpg',
            sortOrder: c.sort_order ?? 1,
            isActive: Boolean(c.is_active),
            packageIds: pkgsByCat[c.id] || [],
          }))
        );
      }

      if (!tplRes.error && tplRes.data) {
        setTemplates(
          tplRes.data.map((t) => ({
            id: t.id,
            slug: t.slug,
            categoryId: t.category_id,
            name: t.name,
            shortDescription: t.short_description || '',
            previewImage: t.preview_image_url || '/images/hero-suite.jpg',
            demoKey: t.demo_key || t.slug,
            previewUrl: t.preview_url || '',
            isFeatured: Boolean(t.is_featured),
            isActive: Boolean(t.is_active),
            sortOrder: t.sort_order ?? 1,
            createdAt: t.created_at,
            availablePackageIds: Array.isArray(t.available_package_ids)
              ? t.available_package_ids
              : [],
          }))
        );
      }

      if (!pkgRes.error && pkgRes.data) {
        const featuresByPkg = {};
        (featRes.data || []).forEach((f) => {
          featuresByPkg[f.package_id] = featuresByPkg[f.package_id] || [];
          featuresByPkg[f.package_id].push(f.feature_text);
        });
        const catsByPkg = {};
        (pkgCatRes.data || []).forEach((pc) => {
          catsByPkg[pc.package_id] = catsByPkg[pc.package_id] || [];
          catsByPkg[pc.package_id].push(pc.category_id);
        });

        setPackages(
          pkgRes.data.map((p) => ({
            id: p.id,
            slug: p.slug,
            name: p.name,
            description: p.description || '',
            priceLkr: Number(p.price_lkr ?? 0),
            offerPriceLkr:
              p.offer_price_lkr !== null && p.offer_price_lkr !== undefined && Number(p.offer_price_lkr) > 0
                ? Number(p.offer_price_lkr)
                : null,
            isPriceSample: Number(p.price_lkr ?? 0) === 0,
            deliveryDetails: p.delivery_details || '',
            isHighlighted: Boolean(p.is_highlighted),
            theme: p.card_theme || (p.is_highlighted ? 'dark' : 'light'),
            isActive: Boolean(p.is_active),
            sortOrder: p.sort_order ?? 1,
            features: featuresByPkg[p.id] || [],
            categoryIds: catsByPkg[p.id] || [],
          }))
        );
      }

      if (!settingsRes.error && settingsRes.data?.value) {
        setSettings({ ...DEFAULT_SETTINGS, ...settingsRes.data.value });
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (isSupabaseConfigured) {
      loadRemote().catch(() => {});
    }
  }, [loadRemote]);

  // Persist local preview edits
  useEffect(() => {
    if (isSupabaseConfigured) return;
    try {
      localStorage.setItem(STORAGE_KEYS.categories, JSON.stringify(categories));
      localStorage.setItem(STORAGE_KEYS.templates, JSON.stringify(templates));
      localStorage.setItem(STORAGE_KEYS.packages, JSON.stringify(packages));
      localStorage.setItem(STORAGE_KEYS.settings, JSON.stringify(settings));
      setStorageWarning('');
    } catch {
      setStorageWarning(
        'Browser storage is full (likely due to large uploaded preview images). Use smaller images or external image URLs until Cloudinary is connected.'
      );
    }
  }, [categories, templates, packages, settings]);

  // ---------- CATEGORIES CRUD ----------
  const addCategory = useCallback(
    async (payload) => {
      const slug = slugify(payload.slug || payload.title) || generateId('cat');
      const sortOrder = Number(payload.sortOrder) || categories.length + 1;
      const packageIds = Array.isArray(payload.packageIds) ? payload.packageIds : [];

      if (isSupabaseConfigured && supabase) {
        const { data: inserted, error } = await supabase
          .from('event_categories')
          .insert({
            slug,
            title: payload.title.trim(),
            description: payload.description?.trim() || '',
            cover_image_url: payload.coverImage?.trim() || '/images/hero-suite.jpg',
            sort_order: sortOrder,
            is_active: payload.isActive ?? true,
          })
          .select('id')
          .single();
        if (error || !inserted) {
          const msg = error?.message || 'Could not save category to Supabase.';
          setStorageWarning(msg);
          return { error: msg };
        }
        if (packageIds.length) {
          const { error: linkError } = await supabase.from('package_categories').insert(
            packageIds.map((pkgId) => ({
              package_id: pkgId,
              category_id: inserted.id,
            }))
          );
          if (linkError) {
            const msg = linkError.message || 'Category saved, but could not assign packages.';
            setStorageWarning(msg);
            await loadRemote();
            return { error: msg };
          }
        }
        await loadRemote();
        setStorageWarning('');
        return { error: null };
      }

      const newId = generateId('cat');
      setCategories((prev) => {
        const next = {
          id: newId,
          slug,
          title: payload.title.trim(),
          description: payload.description?.trim() || '',
          coverImage: payload.coverImage?.trim() || '/images/hero-suite.jpg',
          sortOrder,
          isActive: payload.isActive ?? true,
          packageIds,
        };
        return [...prev, next].sort((a, b) => (a.sortOrder ?? 99) - (b.sortOrder ?? 99));
      });
      return { error: null };
    },
    [categories.length, loadRemote]
  );

  const updateCategory = useCallback(
    async (id, payload) => {
      if (isSupabaseConfigured && supabase) {
        const dbPatch = { updated_at: new Date().toISOString() };
        if (payload.title !== undefined) dbPatch.title = payload.title.trim();
        if (payload.slug) dbPatch.slug = slugify(payload.slug);
        if (payload.description !== undefined) dbPatch.description = payload.description.trim();
        if (payload.coverImage !== undefined) dbPatch.cover_image_url = payload.coverImage.trim();
        if (payload.sortOrder !== undefined) dbPatch.sort_order = Number(payload.sortOrder) || 1;
        if (payload.isActive !== undefined) dbPatch.is_active = Boolean(payload.isActive);

        const { error } = await supabase.from('event_categories').update(dbPatch).eq('id', id);
        if (error) {
          const msg = error.message || 'Could not update category in Supabase.';
          setStorageWarning(msg);
          return { error: msg };
        }

        if (payload.packageIds !== undefined) {
          const { error: delError } = await supabase
            .from('package_categories')
            .delete()
            .eq('category_id', id);
          if (delError) {
            const msg = delError.message || 'Could not update assigned packages.';
            setStorageWarning(msg);
            return { error: msg };
          }
          if (payload.packageIds.length) {
            const { error: insError } = await supabase.from('package_categories').insert(
              payload.packageIds.map((pkgId) => ({
                package_id: pkgId,
                category_id: id,
              }))
            );
            if (insError) {
              const msg = insError.message || 'Could not save assigned packages.';
              setStorageWarning(msg);
              return { error: msg };
            }
          }
        }

        await loadRemote();
        setStorageWarning('');
        return { error: null };
      }

      setCategories((prev) =>
        prev
          .map((c) =>
            c.id === id
              ? {
                  ...c,
                  ...payload,
                  title: payload.title !== undefined ? payload.title.trim() : c.title,
                  slug: payload.slug ? slugify(payload.slug) : c.slug,
                  description:
                    payload.description !== undefined ? payload.description.trim() : c.description,
                  coverImage: payload.coverImage?.trim() || c.coverImage,
                  sortOrder:
                    payload.sortOrder !== undefined
                      ? Number(payload.sortOrder) || c.sortOrder
                      : c.sortOrder,
                  packageIds:
                    payload.packageIds !== undefined ? payload.packageIds : c.packageIds || [],
                }
              : c
          )
          .sort((a, b) => (a.sortOrder ?? 99) - (b.sortOrder ?? 99))
      );
      return { error: null };
    },
    [loadRemote]
  );

  const deleteCategory = useCallback(
    async (id) => {
      if (isSupabaseConfigured && supabase) {
        const { error } = await supabase.from('event_categories').delete().eq('id', id);
        if (error) {
          setStorageWarning(error.message || 'Could not delete category from Supabase.');
          return;
        }
        await loadRemote();
        return;
      }
      setCategories((prev) => prev.filter((c) => c.id !== id));
    },
    [loadRemote]
  );

  const moveCategory = useCallback(
    async (id, direction) => {
      const sorted = [...categories].sort((a, b) => (a.sortOrder ?? 99) - (b.sortOrder ?? 99));
      const idx = sorted.findIndex((c) => c.id === id);
      const swapIdx = idx + direction;
      if (idx < 0 || swapIdx < 0 || swapIdx >= sorted.length) return;
      [sorted[idx], sorted[swapIdx]] = [sorted[swapIdx], sorted[idx]];
      const updated = sorted.map((item, i) => ({ ...item, sortOrder: i + 1 }));
      setCategories(updated);

      if (isSupabaseConfigured && supabase) {
        await Promise.all([
          supabase.from('event_categories').update({ sort_order: updated[idx].sortOrder }).eq('id', updated[idx].id),
          supabase.from('event_categories').update({ sort_order: updated[swapIdx].sortOrder }).eq('id', updated[swapIdx].id),
        ]);
      }
    },
    [categories]
  );

  // ---------- TEMPLATES CRUD ----------
  const addTemplate = useCallback(
    async (payload) => {
      const slug = slugify(payload.slug || payload.name) || generateId('tpl');
      if (isSupabaseConfigured && supabase) {
        const { error } = await supabase.from('templates').insert({
          slug,
          category_id: payload.categoryId || null,
          name: payload.name.trim(),
          short_description: payload.shortDescription?.trim() || '',
          preview_image_url: payload.previewImage?.trim() || '/images/cat-wedding.jpg',
          demo_key: payload.demoKey?.trim() || slug,
          preview_url: payload.previewUrl?.trim() || '',
          available_package_ids: Array.isArray(payload.availablePackageIds)
            ? payload.availablePackageIds
            : [],
          is_featured: Boolean(payload.isFeatured),
          is_active: payload.isActive ?? true,
          sort_order: Number(payload.sortOrder) || templates.length + 1,
        });
        if (error) {
          setStorageWarning(error.message || 'Could not save template to Supabase.');
          return;
        }
        await loadRemote();
        return;
      }

      setTemplates((prev) => {
        const next = {
          id: generateId('tpl'),
          slug,
          categoryId: payload.categoryId,
          name: payload.name.trim(),
          shortDescription: payload.shortDescription?.trim() || '',
          previewImage: payload.previewImage?.trim() || '/images/cat-wedding.jpg',
          demoKey: payload.demoKey?.trim() || slug,
          previewUrl: payload.previewUrl?.trim() || '',
          isFeatured: Boolean(payload.isFeatured),
          isActive: payload.isActive ?? true,
          sortOrder: Number(payload.sortOrder) || prev.length + 1,
          createdAt: new Date().toISOString(),
          availablePackageIds: Array.isArray(payload.availablePackageIds)
            ? payload.availablePackageIds
            : [],
        };
        return [next, ...prev];
      });
    },
    [templates.length, loadRemote]
  );

  const updateTemplate = useCallback(
    async (id, payload) => {
      if (isSupabaseConfigured && supabase) {
        const dbPatch = { updated_at: new Date().toISOString() };
        if (payload.name !== undefined) dbPatch.name = payload.name.trim();
        if (payload.slug) dbPatch.slug = slugify(payload.slug);
        if (payload.categoryId !== undefined) dbPatch.category_id = payload.categoryId || null;
        if (payload.shortDescription !== undefined)
          dbPatch.short_description = payload.shortDescription.trim();
        if (payload.previewImage !== undefined)
          dbPatch.preview_image_url = payload.previewImage.trim();
        if (payload.previewUrl !== undefined) dbPatch.preview_url = payload.previewUrl.trim();
        if (payload.availablePackageIds !== undefined)
          dbPatch.available_package_ids = payload.availablePackageIds;
        if (payload.isFeatured !== undefined) dbPatch.is_featured = Boolean(payload.isFeatured);
        if (payload.isActive !== undefined) dbPatch.is_active = Boolean(payload.isActive);

        const { error } = await supabase.from('templates').update(dbPatch).eq('id', id);
        if (error) {
          setStorageWarning(error.message || 'Could not update template in Supabase.');
          return;
        }
        await loadRemote();
        return;
      }

      setTemplates((prev) =>
        prev.map((t) =>
          t.id === id
            ? {
                ...t,
                ...payload,
                name: payload.name !== undefined ? payload.name.trim() : t.name,
                slug: payload.slug ? slugify(payload.slug) : t.slug,
                shortDescription:
                  payload.shortDescription !== undefined
                    ? payload.shortDescription.trim()
                    : t.shortDescription,
                previewImage: payload.previewImage?.trim() || t.previewImage,
              }
            : t
        )
      );
    },
    [loadRemote]
  );

  const deleteTemplate = useCallback(
    async (id) => {
      if (isSupabaseConfigured && supabase) {
        const { error } = await supabase.from('templates').delete().eq('id', id);
        if (error) {
          setStorageWarning(error.message || 'Could not delete template from Supabase.');
          return;
        }
        await loadRemote();
        return;
      }
      setTemplates((prev) => prev.filter((t) => t.id !== id));
    },
    [loadRemote]
  );

  // ---------- PACKAGES CRUD ----------
  const addPackage = useCallback(
    async (payload) => {
      const numericPrice = Number(payload.priceLkr);
      const safePrice = Number.isFinite(numericPrice) && numericPrice >= 0 ? numericPrice : 0;
      const numericOffer =
        payload.offerPriceLkr !== '' &&
        payload.offerPriceLkr !== null &&
        payload.offerPriceLkr !== undefined
          ? Number(payload.offerPriceLkr)
          : 0;
      const safeOffer =
        safePrice > 0 && Number.isFinite(numericOffer) && numericOffer > 0 && numericOffer < safePrice
          ? numericOffer
          : null;
      const slug = slugify(payload.slug || payload.name) || generateId('pkg');
      const features = (payload.features || []).map((f) => String(f).trim()).filter(Boolean);
      const categoryIds = Array.isArray(payload.categoryIds) ? payload.categoryIds : [];

      if (isSupabaseConfigured && supabase) {
        const { data: inserted, error } = await supabase
          .from('packages')
          .insert({
            slug,
            name: payload.name.trim(),
            description: payload.description?.trim() || '',
            price_lkr: safePrice,
            offer_price_lkr: safeOffer,
            delivery_details:
              payload.deliveryDetails?.trim() || 'Ready to share within 3–5 business days',
            card_theme: payload.theme === 'dark' ? 'dark' : 'light',
            is_highlighted: Boolean(payload.isHighlighted),
            is_active: payload.isActive ?? true,
            sort_order: Number(payload.sortOrder) || packages.length + 1,
          })
          .select('id')
          .single();

        if (error || !inserted) {
          const msg = error?.message || 'Could not save package to Supabase.';
          setStorageWarning(msg);
          return { error: msg };
        }

        if (features.length) {
          await supabase.from('package_features').insert(
            features.map((text, idx) => ({
              package_id: inserted.id,
              feature_text: text,
              sort_order: idx + 1,
            }))
          );
        }
        if (categoryIds.length) {
          await supabase.from('package_categories').insert(
            categoryIds.map((catId) => ({
              package_id: inserted.id,
              category_id: catId,
            }))
          );
        }
        await loadRemote();
        setStorageWarning('');
        return { error: null };
      }

      setPackages((prev) => {
        const next = {
          id: generateId('pkg'),
          slug,
          name: payload.name.trim(),
          description: payload.description?.trim() || '',
          priceLkr: safePrice,
          offerPriceLkr: safeOffer,
          isPriceSample: safePrice === 0,
          deliveryDetails:
            payload.deliveryDetails?.trim() || 'Ready to share within 3–5 business days',
          isHighlighted: Boolean(payload.isHighlighted),
          theme: payload.theme === 'dark' ? 'dark' : 'light',
          isActive: payload.isActive ?? true,
          sortOrder: Number(payload.sortOrder) || prev.length + 1,
          features,
          categoryIds,
        };
        return [...prev, next].sort((a, b) => (a.sortOrder ?? 99) - (b.sortOrder ?? 99));
      });
    },
    [packages.length, loadRemote]
  );

  const updatePackage = useCallback(
    async (id, payload) => {
      if (isSupabaseConfigured && supabase) {
        const dbPatch = { updated_at: new Date().toISOString() };
        if (payload.name !== undefined) dbPatch.name = payload.name.trim();
        if (payload.slug) dbPatch.slug = slugify(payload.slug);
        if (payload.description !== undefined) dbPatch.description = payload.description.trim();
        if (payload.priceLkr !== undefined) {
          const n = Number(payload.priceLkr);
          dbPatch.price_lkr = Number.isFinite(n) && n >= 0 ? n : 0;
        }
        if (payload.offerPriceLkr !== undefined) {
          const rawOff =
            payload.offerPriceLkr === '' || payload.offerPriceLkr === null
              ? 0
              : Number(payload.offerPriceLkr);
          const effectiveBase =
            dbPatch.price_lkr !== undefined
              ? dbPatch.price_lkr
              : Number(packages.find((pkg) => pkg.id === id)?.priceLkr || 0);
          dbPatch.offer_price_lkr =
            effectiveBase > 0 && Number.isFinite(rawOff) && rawOff > 0 && rawOff < effectiveBase
              ? rawOff
              : null;
        }
        if (payload.deliveryDetails !== undefined)
          dbPatch.delivery_details = payload.deliveryDetails.trim();
        if (payload.theme !== undefined)
          dbPatch.card_theme = payload.theme === 'dark' ? 'dark' : 'light';
        if (payload.isHighlighted !== undefined)
          dbPatch.is_highlighted = Boolean(payload.isHighlighted);
        if (payload.isActive !== undefined) dbPatch.is_active = Boolean(payload.isActive);
        if (payload.sortOrder !== undefined) dbPatch.sort_order = Number(payload.sortOrder) || 1;

        const { error } = await supabase.from('packages').update(dbPatch).eq('id', id);
        if (error) {
          const msg = error.message || 'Could not update package in Supabase.';
          setStorageWarning(msg);
          return { error: msg };
        }

        if (payload.features !== undefined) {
          const cleanFeatures = payload.features.map((f) => String(f).trim()).filter(Boolean);
          await supabase.from('package_features').delete().eq('package_id', id);
          if (cleanFeatures.length) {
            await supabase.from('package_features').insert(
              cleanFeatures.map((text, idx) => ({
                package_id: id,
                feature_text: text,
                sort_order: idx + 1,
              }))
            );
          }
        }

        if (payload.categoryIds !== undefined) {
          await supabase.from('package_categories').delete().eq('package_id', id);
          if (payload.categoryIds.length) {
            await supabase.from('package_categories').insert(
              payload.categoryIds.map((catId) => ({
                package_id: id,
                category_id: catId,
              }))
            );
          }
        }
        await loadRemote();
        setStorageWarning('');
        return { error: null };
      }

      setPackages((prev) =>
        prev
          .map((p) => {
            if (p.id !== id) return p;
            const numericPrice =
              payload.priceLkr !== undefined ? Number(payload.priceLkr) : p.priceLkr;
            const safePrice = Number.isFinite(numericPrice) && numericPrice >= 0 ? numericPrice : 0;
            const rawOffVal =
              payload.offerPriceLkr !== undefined ? payload.offerPriceLkr : p.offerPriceLkr;
            const numericOffer =
              rawOffVal === '' || rawOffVal === null || rawOffVal === undefined
                ? 0
                : Number(rawOffVal);
            const safeOffer =
              safePrice > 0 &&
              Number.isFinite(numericOffer) &&
              numericOffer > 0 &&
              numericOffer < safePrice
                ? numericOffer
                : null;
            return {
              ...p,
              ...payload,
              name: payload.name !== undefined ? payload.name.trim() : p.name,
              slug: payload.slug ? slugify(payload.slug) : p.slug,
              description:
                payload.description !== undefined ? payload.description.trim() : p.description,
              priceLkr: safePrice,
              offerPriceLkr: safeOffer,
              isPriceSample: safePrice === 0,
              deliveryDetails:
                payload.deliveryDetails !== undefined
                  ? payload.deliveryDetails.trim()
                  : p.deliveryDetails,
              features:
                payload.features !== undefined
                  ? payload.features.map((f) => String(f).trim()).filter(Boolean)
                  : p.features,
              isHighlighted:
                payload.isHighlighted !== undefined
                  ? Boolean(payload.isHighlighted)
                  : p.isHighlighted,
              theme:
                payload.theme !== undefined
                  ? payload.theme === 'dark'
                    ? 'dark'
                    : 'light'
                  : p.theme,
              sortOrder:
                payload.sortOrder !== undefined
                  ? Number(payload.sortOrder) || p.sortOrder
                  : p.sortOrder,
            };
          })
          .sort((a, b) => (a.sortOrder ?? 99) - (b.sortOrder ?? 99))
      );
    },
    [loadRemote, packages]
  );

  const deletePackage = useCallback(
    async (id) => {
      if (isSupabaseConfigured && supabase) {
        const { error } = await supabase.from('packages').delete().eq('id', id);
        if (error) {
          setStorageWarning(error.message || 'Could not delete package from Supabase.');
          return;
        }
        await loadRemote();
        return;
      }
      setPackages((prev) => prev.filter((p) => p.id !== id));
    },
    [loadRemote]
  );

  const movePackage = useCallback(
    async (id, direction) => {
      const sorted = [...packages].sort((a, b) => (a.sortOrder ?? 99) - (b.sortOrder ?? 99));
      const idx = sorted.findIndex((p) => p.id === id);
      const swapIdx = idx + direction;
      if (idx < 0 || swapIdx < 0 || swapIdx >= sorted.length) return;
      [sorted[idx], sorted[swapIdx]] = [sorted[swapIdx], sorted[idx]];
      const updated = sorted.map((item, i) => ({ ...item, sortOrder: i + 1 }));
      setPackages(updated);

      if (isSupabaseConfigured && supabase) {
        await Promise.all([
          supabase.from('packages').update({ sort_order: updated[idx].sortOrder }).eq('id', updated[idx].id),
          supabase.from('packages').update({ sort_order: updated[swapIdx].sortOrder }).eq('id', updated[swapIdx].id),
        ]);
      }
    },
    [packages]
  );

  // ---------- SETTINGS ----------
  const updateSettings = useCallback(
    async (payload) => {
      const next = { ...settings, ...payload };
      if (isSupabaseConfigured && supabase) {
        const { error } = await supabase.from('site_settings').upsert({
          key: 'brand_profile',
          value: next,
          updated_at: new Date().toISOString(),
        });
        if (error) {
          const msg = error.message || 'Could not save settings to Supabase.';
          setStorageWarning(msg);
          return { error: msg };
        }
        setStorageWarning('');
      }
      setSettings(next);
      return { error: null };
    },
    [settings]
  );

  const resetToSeed = useCallback(() => {
    if (isSupabaseConfigured) return;
    setCategories(INITIAL_CATEGORIES);
    setTemplates(INITIAL_TEMPLATES);
    setPackages(INITIAL_PACKAGES);
    setSettings(DEFAULT_SETTINGS);
    Object.values(STORAGE_KEYS).forEach((k) => localStorage.removeItem(k));
    writeLocal(STORAGE_KEYS.categories, INITIAL_CATEGORIES);
    writeLocal(STORAGE_KEYS.templates, INITIAL_TEMPLATES);
    writeLocal(STORAGE_KEYS.packages, INITIAL_PACKAGES);
    writeLocal(STORAGE_KEYS.settings, DEFAULT_SETTINGS);
  }, []);

  return (
    <CatalogContext.Provider
      value={{
        categories,
        templates,
        packages,
        settings,
        loading,
        storageWarning,
        isRemote: isSupabaseConfigured,
        refreshCatalog: loadRemote,
        addCategory,
        updateCategory,
        deleteCategory,
        moveCategory,
        addTemplate,
        updateTemplate,
        deleteTemplate,
        addPackage,
        updatePackage,
        deletePackage,
        movePackage,
        updateSettings,
        resetToSeed,
      }}
    >
      {children}
    </CatalogContext.Provider>
  );
}

export function useCatalog() {
  const ctx = useContext(CatalogContext);
  if (!ctx) throw new Error('useCatalog must be used inside CatalogProvider');
  return ctx;
}

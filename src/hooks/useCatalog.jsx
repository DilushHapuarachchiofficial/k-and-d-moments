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
    // Handle quota exceeded gracefully (e.g., large DataURL images in local preview)
  }
}

const CatalogContext = createContext(null);

export function CatalogProvider({ children }) {
  const [categories, setCategories] = useState(() =>
    isSupabaseConfigured ? INITIAL_CATEGORIES : readLocal(STORAGE_KEYS.categories, INITIAL_CATEGORIES)
  );
  const [templates, setTemplates] = useState(() =>
    isSupabaseConfigured ? INITIAL_TEMPLATES : readLocal(STORAGE_KEYS.templates, INITIAL_TEMPLATES)
  );
  const [packages, setPackages] = useState(() =>
    isSupabaseConfigured ? INITIAL_PACKAGES : readLocal(STORAGE_KEYS.packages, INITIAL_PACKAGES)
  );
  const [settings, setSettings] = useState(() =>
    isSupabaseConfigured ? DEFAULT_SETTINGS : readLocal(STORAGE_KEYS.settings, DEFAULT_SETTINGS)
  );
  const [storageWarning, setStorageWarning] = useState('');

  // Load from Supabase when configured (Phase 6 migration will supply matching tables)
  useEffect(() => {
    if (!isSupabaseConfigured || !supabase) return;
    let active = true;

    async function loadRemote() {
      const [catRes, tplRes, pkgRes, featRes, pkgCatRes] = await Promise.all([
        supabase.from('event_categories').select('*').order('sort_order', { ascending: true }),
        supabase.from('templates').select('*').order('sort_order', { ascending: true }),
        supabase.from('packages').select('*').order('sort_order', { ascending: true }),
        supabase.from('package_features').select('*').order('sort_order', { ascending: true }),
        supabase.from('package_categories').select('*'),
      ]);

      if (!active) return;

      if (!catRes.error && catRes.data?.length) {
        setCategories(
          catRes.data.map((c) => ({
            id: c.id,
            slug: c.slug,
            title: c.title,
            description: c.description || '',
            coverImage: c.cover_image_url || '/images/hero-suite.jpg',
            sortOrder: c.sort_order ?? 1,
            isActive: Boolean(c.is_active),
          }))
        );
      }

      if (!tplRes.error && tplRes.data?.length) {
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
            availablePackageIds: t.available_package_ids || [],
          }))
        );
      }

      if (!pkgRes.error && pkgRes.data?.length) {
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
    }

    loadRemote().catch(() => {});
    return () => {
      active = false;
    };
  }, []);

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
  const addCategory = useCallback((payload) => {
    setCategories((prev) => {
      const next = {
        id: generateId('cat'),
        slug: slugify(payload.slug || payload.title) || generateId('cat'),
        title: payload.title.trim(),
        description: payload.description?.trim() || '',
        coverImage: payload.coverImage?.trim() || '/images/hero-suite.jpg',
        sortOrder: Number(payload.sortOrder) || prev.length + 1,
        isActive: payload.isActive ?? true,
      };
      return [...prev, next].sort((a, b) => (a.sortOrder ?? 99) - (b.sortOrder ?? 99));
    });
  }, []);

  const updateCategory = useCallback((id, payload) => {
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
                  payload.sortOrder !== undefined ? Number(payload.sortOrder) || c.sortOrder : c.sortOrder,
              }
            : c
        )
        .sort((a, b) => (a.sortOrder ?? 99) - (b.sortOrder ?? 99))
    );
  }, []);

  const deleteCategory = useCallback((id) => {
    setCategories((prev) => prev.filter((c) => c.id !== id));
  }, []);

  const moveCategory = useCallback((id, direction) => {
    setCategories((prev) => {
      const sorted = [...prev].sort((a, b) => (a.sortOrder ?? 99) - (b.sortOrder ?? 99));
      const idx = sorted.findIndex((c) => c.id === id);
      const swapIdx = idx + direction;
      if (idx < 0 || swapIdx < 0 || swapIdx >= sorted.length) return prev;
      [sorted[idx], sorted[swapIdx]] = [sorted[swapIdx], sorted[idx]];
      return sorted.map((item, i) => ({ ...item, sortOrder: i + 1 }));
    });
  }, []);

  // ---------- TEMPLATES CRUD ----------
  const addTemplate = useCallback((payload) => {
    setTemplates((prev) => {
      const next = {
        id: generateId('tpl'),
        slug: slugify(payload.slug || payload.name) || generateId('tpl'),
        categoryId: payload.categoryId,
        name: payload.name.trim(),
        shortDescription: payload.shortDescription?.trim() || '',
        previewImage: payload.previewImage?.trim() || '/images/cat-wedding.jpg',
        demoKey: payload.demoKey?.trim() || slugify(payload.name),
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
  }, []);

  const updateTemplate = useCallback((id, payload) => {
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
  }, []);

  const deleteTemplate = useCallback((id) => {
    setTemplates((prev) => prev.filter((t) => t.id !== id));
  }, []);

  // ---------- PACKAGES CRUD ----------
  const addPackage = useCallback((payload) => {
    setPackages((prev) => {
      const numericPrice = Number(payload.priceLkr);
      const safePrice = Number.isFinite(numericPrice) && numericPrice >= 0 ? numericPrice : 0;
      const next = {
        id: generateId('pkg'),
        slug: slugify(payload.slug || payload.name) || generateId('pkg'),
        name: payload.name.trim(),
        description: payload.description?.trim() || '',
        priceLkr: safePrice,
        isPriceSample: safePrice === 0,
        deliveryDetails: payload.deliveryDetails?.trim() || 'Ready to share within 3–5 business days',
        isHighlighted: Boolean(payload.isHighlighted),
        theme: payload.theme === 'dark' ? 'dark' : 'light',
        isActive: payload.isActive ?? true,
        sortOrder: Number(payload.sortOrder) || prev.length + 1,
        features: (payload.features || []).map((f) => String(f).trim()).filter(Boolean),
        categoryIds: Array.isArray(payload.categoryIds) ? payload.categoryIds : [],
      };
      return [...prev, next].sort((a, b) => (a.sortOrder ?? 99) - (b.sortOrder ?? 99));
    });
  }, []);

  const updatePackage = useCallback((id, payload) => {
    setPackages((prev) =>
      prev
        .map((p) => {
          if (p.id !== id) return p;
          const numericPrice =
            payload.priceLkr !== undefined ? Number(payload.priceLkr) : p.priceLkr;
          const safePrice = Number.isFinite(numericPrice) && numericPrice >= 0 ? numericPrice : 0;
          return {
            ...p,
            ...payload,
            name: payload.name !== undefined ? payload.name.trim() : p.name,
            slug: payload.slug ? slugify(payload.slug) : p.slug,
            description:
              payload.description !== undefined ? payload.description.trim() : p.description,
            priceLkr: safePrice,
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
              payload.isHighlighted !== undefined ? Boolean(payload.isHighlighted) : p.isHighlighted,
            theme: payload.theme !== undefined ? (payload.theme === 'dark' ? 'dark' : 'light') : p.theme,
            sortOrder:
              payload.sortOrder !== undefined ? Number(payload.sortOrder) || p.sortOrder : p.sortOrder,
          };
        })
        .sort((a, b) => (a.sortOrder ?? 99) - (b.sortOrder ?? 99))
    );
  }, []);

  const deletePackage = useCallback((id) => {
    setPackages((prev) => prev.filter((p) => p.id !== id));
  }, []);

  const movePackage = useCallback((id, direction) => {
    setPackages((prev) => {
      const sorted = [...prev].sort((a, b) => (a.sortOrder ?? 99) - (b.sortOrder ?? 99));
      const idx = sorted.findIndex((p) => p.id === id);
      const swapIdx = idx + direction;
      if (idx < 0 || swapIdx < 0 || swapIdx >= sorted.length) return prev;
      [sorted[idx], sorted[swapIdx]] = [sorted[swapIdx], sorted[idx]];
      return sorted.map((item, i) => ({ ...item, sortOrder: i + 1 }));
    });
  }, []);

  // ---------- SETTINGS ----------
  const updateSettings = useCallback((payload) => {
    setSettings((prev) => ({ ...prev, ...payload }));
  }, []);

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
        storageWarning,
        isRemote: isSupabaseConfigured,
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

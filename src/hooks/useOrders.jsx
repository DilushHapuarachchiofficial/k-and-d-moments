import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { SITE_CONFIG } from '../data/siteConfig.js';
import { isSupabaseConfigured, supabase } from '../services/supabaseClient.js';

const OrdersContext = createContext(null);
const LOCAL_ORDERS_KEY = 'kd_moments_orders_v1';
const LOCAL_SEQ_KEY = 'kd_moments_order_seq_v1';
const READ_IDS_KEY = 'kd_moments_read_order_ids_v1';
const SOUND_PREF_KEY = 'kd_moments_admin_alert_sound_v1';

function readLocalOrders() {
  try {
    const raw = localStorage.getItem(LOCAL_ORDERS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function readLocalReadIds() {
  try {
    const raw = localStorage.getItem(READ_IDS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function nextLocalOrderRef() {
  try {
    const current = Number(localStorage.getItem(LOCAL_SEQ_KEY) || '0') || 0;
    const next = current + 1;
    localStorage.setItem(LOCAL_SEQ_KEY, String(next));
    return `KDM-${String(next).padStart(4, '0')}`;
  } catch {
    return `KDM-${String(Math.floor(1000 + Math.random() * 9000))}`;
  }
}

function playNotificationChime() {
  try {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    const ctx = new AC();
    const notes = [587.33, 880]; // Gentle luxury two-note chime (D5 -> A5)
    notes.forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, ctx.currentTime + i * 0.14);
      gain.gain.setValueAtTime(0.0001, ctx.currentTime + i * 0.14);
      gain.gain.exponentialRampToValueAtTime(0.06, ctx.currentTime + i * 0.14 + 0.03);
      gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + i * 0.14 + 0.5);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(ctx.currentTime + i * 0.14);
      osc.stop(ctx.currentTime + i * 0.14 + 0.55);
    });
  } catch {
    // Browser autoplay policies may block audio until user gesture
  }
}

function mapSupabaseOrder(o) {
  const latestEmail = (o.email_logs || []).sort(
    (a, b) => new Date(b.last_attempted_at || 0) - new Date(a.last_attempted_at || 0)
  )[0];
  return {
    id: o.id,
    orderRef: o.order_ref,
    customerName: o.customer_name,
    phonePrimary: o.phone_primary,
    phoneSecondary: o.phone_secondary,
    customerEmail: o.customer_email || '',
    categoryId: o.category_id,
    templateId: o.template_id,
    packageId: o.package_id,
    categoryTitleSnapshot: o.category_title_snapshot,
    templateNameSnapshot: o.template_name_snapshot,
    packageNameSnapshot: o.package_name_snapshot,
    packagePriceLkrSnapshot: Number(o.package_price_lkr_snapshot ?? 0),
    additionalRequirements: o.additional_requirements || '',
    internalNotes: o.internal_notes || '',
    status: o.status,
    createdAt: o.created_at,
    emailStatus: latestEmail?.status || 'none',
    emailError: latestEmail?.error_message || '',
    emailAttempts: latestEmail?.attempt_count || 0,
  };
}

export function OrdersProvider({ children }) {
  const [orders, setOrders] = useState(() => (isSupabaseConfigured ? [] : readLocalOrders()));
  const [readOrderIds, setReadOrderIds] = useState(() => readLocalReadIds());
  const [loading, setLoading] = useState(false);
  const [latestAlert, setLatestAlert] = useState(null);
  const [soundAlertsEnabled, setSoundAlertsEnabled] = useState(() => {
    try {
      return localStorage.getItem(SOUND_PREF_KEY) === 'true';
    } catch {
      return false;
    }
  });
  const [desktopPermission, setDesktopPermission] = useState(() => {
    if (typeof window === 'undefined' || !('Notification' in window)) return 'unsupported';
    return Notification.permission;
  });

  const soundRef = useRef(soundAlertsEnabled);
  soundRef.current = soundAlertsEnabled;

  // Trigger a live admin notification when a brand-new order arrives
  const triggerIncomingAlert = useCallback((order) => {
    if (!order) return;
    setLatestAlert(order);

    if (soundRef.current) {
      playNotificationChime();
    }

    if (
      typeof window !== 'undefined' &&
      'Notification' in window &&
      Notification.permission === 'granted'
    ) {
      try {
        new Notification(`New Order — ${order.orderRef}`, {
          body: `${order.customerName} · ${order.templateNameSnapshot} (${order.packageNameSnapshot})`,
          icon: '/icons/favicon.svg',
          tag: order.orderRef,
        });
      } catch {
        // ignore notification errors on unsupported browsers
      }
    }
  }, []);

  const dismissAlert = useCallback(() => setLatestAlert(null), []);

  // Persist local preview orders
  useEffect(() => {
    if (isSupabaseConfigured) return;
    try {
      localStorage.setItem(LOCAL_ORDERS_KEY, JSON.stringify(orders));
    } catch {
      // ignore storage quota error
    }
  }, [orders]);

  // Persist read state
  useEffect(() => {
    try {
      localStorage.setItem(READ_IDS_KEY, JSON.stringify(readOrderIds));
    } catch {
      // ignore
    }
  }, [readOrderIds]);

  // Persist sound preference
  useEffect(() => {
    try {
      localStorage.setItem(SOUND_PREF_KEY, String(soundAlertsEnabled));
    } catch {
      // ignore
    }
  }, [soundAlertsEnabled]);

  const toggleSoundAlerts = useCallback(() => {
    setSoundAlertsEnabled((prev) => {
      const next = !prev;
      if (next) playNotificationChime();
      return next;
    });
  }, []);

  const requestDesktopPermission = useCallback(async () => {
    if (typeof window === 'undefined' || !('Notification' in window)) {
      setDesktopPermission('unsupported');
      return 'unsupported';
    }
    try {
      const res = await Notification.requestPermission();
      setDesktopPermission(res);
      return res;
    } catch {
      return desktopPermission;
    }
  }, [desktopPermission]);

  const refreshOrders = useCallback(async () => {
    if (!isSupabaseConfigured || !supabase) {
      setOrders(readLocalOrders());
      return;
    }
    setLoading(true);
    try {
      const { data, error } = await supabase
        .from('orders')
        .select(
          `
          id,
          order_ref,
          customer_name,
          phone_primary,
          phone_secondary,
          customer_email,
          category_id,
          template_id,
          package_id,
          category_title_snapshot,
          template_name_snapshot,
          package_name_snapshot,
          package_price_lkr_snapshot,
          additional_requirements,
          internal_notes,
          status,
          created_at,
          email_logs (
            id,
            status,
            error_message,
            attempt_count,
            last_attempted_at
          )
        `
        )
        .order('created_at', { ascending: false });

      if (!error && data) {
        setOrders(data.map(mapSupabaseOrder));
      }
    } finally {
      setLoading(false);
    }
  }, []);

  // Cross-tab real-time listener in Local Preview Mode
  useEffect(() => {
    if (isSupabaseConfigured) return;
    const onStorage = (e) => {
      if (e.key === LOCAL_ORDERS_KEY) {
        const nextList = readLocalOrders();
        setOrders((prev) => {
          const prevIds = new Set(prev.map((o) => o.id));
          const brandNew = nextList.find((o) => !prevIds.has(o.id));
          if (brandNew) {
            triggerIncomingAlert(brandNew);
          }
          return nextList;
        });
      }
      if (e.key === READ_IDS_KEY) {
        setReadOrderIds(readLocalReadIds());
      }
    };
    window.addEventListener('storage', onStorage);
    return () => window.removeEventListener('storage', onStorage);
  }, [triggerIncomingAlert]);

  // Supabase Realtime listener when connected (admin sessions only via RLS)
  useEffect(() => {
    if (!isSupabaseConfigured || !supabase) return;
    const channel = supabase
      .channel('kd-moments-orders-realtime')
      .on(
        'postgres_changes',
        { event: 'INSERT', schema: 'public', table: 'orders' },
        (payload) => {
          if (payload?.new) {
            const mapped = mapSupabaseOrder(payload.new);
            setOrders((prev) => {
              if (prev.some((o) => o.id === mapped.id)) return prev;
              return [mapped, ...prev];
            });
            triggerIncomingAlert(mapped);
          }
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [triggerIncomingAlert]);

  const markOrderAsRead = useCallback((orderId) => {
    if (!orderId) return;
    setReadOrderIds((prev) => (prev.includes(orderId) ? prev : [...prev, orderId]));
  }, []);

  const markAllAsRead = useCallback(() => {
    setReadOrderIds(orders.map((o) => o.id));
    setLatestAlert(null);
  }, [orders]);

  const unreadOrders = useMemo(
    () => orders.filter((o) => !readOrderIds.includes(o.id)),
    [orders, readOrderIds]
  );

  const unreadCount = unreadOrders.length;

  /**
   * Submits a guest order (no login required).
   */
  const submitOrder = useCallback(async (payload, snapshot) => {
    if (isSupabaseConfigured) {
      const response = await fetch('/api/orders/create', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      const body = await response.json().catch(() => ({}));
      if (!response.ok) {
        throw new Error(body?.error || 'Could not submit your order. Please try again.');
      }
      return body;
    }

    // Duplicate submission protection via idempotencyKey
    const existing = readLocalOrders().find((o) => o.idempotencyKey === payload.idempotencyKey);
    if (existing) {
      return {
        orderRef: existing.orderRef,
        createdAt: existing.createdAt,
        emailStatus: existing.emailStatus,
        emailRecipient: SITE_CONFIG.email,
        duplicate: true,
        summary: {
          categoryTitle: existing.categoryTitleSnapshot,
          templateName: existing.templateNameSnapshot,
          packageName: existing.packageNameSnapshot,
          packagePriceLkr: existing.packagePriceLkrSnapshot,
          customerName: existing.customerName,
          phonePrimary: existing.phonePrimary,
          phoneSecondary: existing.phoneSecondary,
          customerEmail: existing.customerEmail,
          additionalRequirements: existing.additionalRequirements,
        },
      };
    }

    const orderRef = nextLocalOrderRef();
    const createdAt = new Date().toISOString();
    const newOrder = {
      id:
        typeof crypto !== 'undefined' && crypto.randomUUID
          ? crypto.randomUUID()
          : `ord-${Date.now()}`,
      orderRef,
      idempotencyKey: payload.idempotencyKey,
      customerName: payload.customerName.trim(),
      phonePrimary: payload.phonePrimary.trim(),
      phoneSecondary: payload.phoneSecondary.trim(),
      customerEmail: payload.customerEmail?.trim() || '',
      categoryId: payload.categoryId,
      templateId: payload.templateId,
      packageId: payload.packageId,
      categoryTitleSnapshot: snapshot.categoryTitle,
      templateNameSnapshot: snapshot.templateName,
      packageNameSnapshot: snapshot.packageName,
      packagePriceLkrSnapshot: Number(snapshot.packagePriceLkr || 0),
      additionalRequirements: payload.additionalRequirements?.trim() || '',
      internalNotes: '',
      status: 'New',
      createdAt,
      emailStatus: 'none',
      emailError: '',
      emailAttempts: 0,
    };

    setOrders((prev) => [newOrder, ...prev]);

    return {
      orderRef,
      createdAt,
      emailStatus: 'none',
      emailRecipient: SITE_CONFIG.email,
      duplicate: false,
      summary: {
        categoryTitle: newOrder.categoryTitleSnapshot,
        templateName: newOrder.templateNameSnapshot,
        packageName: newOrder.packageNameSnapshot,
        packagePriceLkr: newOrder.packagePriceLkrSnapshot,
        customerName: newOrder.customerName,
        phonePrimary: newOrder.phonePrimary,
        phoneSecondary: newOrder.phoneSecondary,
        customerEmail: newOrder.customerEmail,
        additionalRequirements: newOrder.additionalRequirements,
      },
    };
  }, []);

  const updateOrderStatus = useCallback(
    async (orderId, status) => {
      setOrders((prev) => prev.map((o) => (o.id === orderId ? { ...o, status } : o)));
      if (isSupabaseConfigured && supabase) {
        const { error } = await supabase
          .from('orders')
          .update({ status, updated_at: new Date().toISOString() })
          .eq('id', orderId);
        if (error) {
          await refreshOrders();
          throw new Error('Could not update order status.');
        }
      }
    },
    [refreshOrders]
  );

  const updateOrderNotes = useCallback(
    async (orderId, internalNotes) => {
      setOrders((prev) => prev.map((o) => (o.id === orderId ? { ...o, internalNotes } : o)));
      if (isSupabaseConfigured && supabase) {
        const { error } = await supabase
          .from('orders')
          .update({ internal_notes: internalNotes, updated_at: new Date().toISOString() })
          .eq('id', orderId);
        if (error) {
          await refreshOrders();
          throw new Error('Could not save internal note.');
        }
      }
    },
    [refreshOrders]
  );

  const retryOrderEmail = useCallback(
    async (orderId) => {
      if (!isSupabaseConfigured || !supabase) {
        throw new Error('Email notifications are optional and require Resend setup on Vercel.');
      }
      const {
        data: { session },
      } = await supabase.auth.getSession();
      const res = await fetch('/api/admin/retry-email', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${session?.access_token || ''}`,
        },
        body: JSON.stringify({ orderId }),
      });
      const body = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(body?.error || 'Failed to retry email notification.');
      }
      await refreshOrders();
      return body;
    },
    [refreshOrders]
  );

  return (
    <OrdersContext.Provider
      value={{
        orders,
        readOrderIds,
        unreadOrders,
        unreadCount,
        loading,
        latestAlert,
        soundAlertsEnabled,
        desktopPermission,
        refreshOrders,
        markOrderAsRead,
        markAllAsRead,
        dismissAlert,
        toggleSoundAlerts,
        requestDesktopPermission,
        submitOrder,
        updateOrderStatus,
        updateOrderNotes,
        retryOrderEmail,
      }}
    >
      {children}
    </OrdersContext.Provider>
  );
}

export function useOrders() {
  const ctx = useContext(OrdersContext);
  if (!ctx) throw new Error('useOrders must be used inside OrdersProvider');
  return ctx;
}

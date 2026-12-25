import {
  AlertTriangle,
  CheckCheck,
  CheckCircle2,
  Eye,
  Phone,
  RefreshCw,
  Save,
  Search,
  ShoppingBag,
} from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useOrders } from '../hooks/useOrders.jsx';
import { isSupabaseConfigured } from '../services/supabaseClient.js';
import { formatLKR } from '../utils/currency.js';
import { formatSriLankaDateTime } from '../utils/datetime.js';
import { ORDER_STATUSES } from '../utils/orderSchema.js';
import {
  AdminModal,
  AdminToast,
  adminInputClass,
} from './components/AdminUI.jsx';

const STATUS_BADGE = {
  New: 'bg-gold-soft text-bronze-deep border-gold/60',
  Contacted: 'bg-status-amber/12 text-status-amber border-status-amber/30',
  Confirmed: 'bg-status-sage/12 text-status-sage border-status-sage/30',
  'In Progress': 'bg-charcoal/10 text-charcoal border-charcoal/20',
  Completed: 'bg-status-sage text-white border-status-sage',
  Cancelled: 'bg-status-rose/10 text-status-rose border-status-rose/30',
};

export function AdminOrders() {
  const {
    orders,
    readOrderIds,
    unreadCount,
    loading,
    refreshOrders,
    markOrderAsRead,
    markAllAsRead,
    updateOrderStatus,
    updateOrderNotes,
    retryOrderEmail,
  } = useOrders();
  const [searchParams, setSearchParams] = useSearchParams();
  const [statusFilter, setStatusFilter] = useState('All');
  const [categoryFilter, setCategoryFilter] = useState('All');
  const [query, setQuery] = useState('');
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [noteDraft, setNoteDraft] = useState('');
  const [retryingId, setRetryingId] = useState(null);
  const [toast, setToast] = useState(null);

  const showToast = (message, type = 'success') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3500);
  };

  useEffect(() => {
    refreshOrders();
  }, [refreshOrders]);

  // Deep-link from notification bell: /admin/orders?order=KDM-0001
  useEffect(() => {
    const ref = searchParams.get('order');
    if (!ref || !orders.length) return;
    const target = orders.find((o) => o.orderRef === ref);
    if (target) {
      openOrder(target);
      searchParams.delete('order');
      setSearchParams(searchParams, { replace: true });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchParams, orders]);

  const categoriesList = useMemo(() => {
    const set = new Set(orders.map((o) => o.categoryTitleSnapshot).filter(Boolean));
    return Array.from(set);
  }, [orders]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return orders.filter((o) => {
      if (statusFilter !== 'All' && o.status !== statusFilter) return false;
      if (categoryFilter !== 'All' && o.categoryTitleSnapshot !== categoryFilter) return false;
      if (q) {
        return (
          o.orderRef?.toLowerCase().includes(q) ||
          o.customerName?.toLowerCase().includes(q) ||
          o.phonePrimary?.toLowerCase().includes(q) ||
          o.phoneSecondary?.toLowerCase().includes(q) ||
          o.templateNameSnapshot?.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [orders, statusFilter, categoryFilter, query]);

  const openOrder = (order) => {
    markOrderAsRead(order.id);
    setSelectedOrder(order);
    setNoteDraft(order.internalNotes || '');
  };

  const handleStatusChange = async (orderId, nextStatus) => {
    try {
      await updateOrderStatus(orderId, nextStatus);
      setSelectedOrder((prev) => (prev?.id === orderId ? { ...prev, status: nextStatus } : prev));
      showToast(`Order status updated to "${nextStatus}".`);
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const handleSaveNote = async () => {
    if (!selectedOrder) return;
    try {
      await updateOrderNotes(selectedOrder.id, noteDraft);
      setSelectedOrder((prev) => ({ ...prev, internalNotes: noteDraft }));
      showToast('Internal note saved.');
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const handleRetryEmail = async (order) => {
    setRetryingId(order.id);
    try {
      await retryOrderEmail(order.id);
      showToast(`Notification email re-sent for ${order.orderRef}.`);
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setRetryingId(null);
    }
  };

  const renderEmailStatus = (order) => {
    if (order.emailStatus === 'sent') {
      return (
        <span className="inline-flex items-center gap-1 text-[11px] font-medium text-status-sage">
          <CheckCircle2 className="h-3.5 w-3.5" /> Email Sent
        </span>
      );
    }
    if (order.emailStatus === 'failed') {
      return (
        <span className="inline-flex items-center gap-1 text-[11px] font-medium text-status-rose">
          <AlertTriangle className="h-3.5 w-3.5" /> Email Failed
        </span>
      );
    }
    return null;
  };

  return (
    <div className="space-y-7">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-beige pb-6">
        <div>
          <p className="eyebrow">Order Management</p>
          <h1 className="mt-2 font-serif text-4xl font-normal text-charcoal">
            Customer <span className="italic text-bronze">Orders</span>
          </h1>
          <p className="mt-1.5 text-[14px] text-graphite">
            Manage incoming customer orders, view both phone numbers, update status, and add studio
            notes.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {unreadCount > 0 && (
            <button
              type="button"
              onClick={markAllAsRead}
              className="inline-flex items-center gap-2 border border-gold bg-gold-soft/50 px-4 py-2.5 text-[11px] font-medium uppercase tracking-[0.18em] text-bronze-deep hover:bg-gold-soft"
            >
              <CheckCheck className="h-3.5 w-3.5" />
              <span>Mark All Read ({unreadCount})</span>
            </button>
          )}
          <button
            type="button"
            onClick={refreshOrders}
            className="inline-flex items-center gap-2 border border-charcoal/20 bg-ivory-warm px-4 py-2.5 text-[11px] font-medium uppercase tracking-[0.18em] text-charcoal hover:border-gold"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`} />
            <span>Refresh</span>
          </button>
        </div>
      </div>

      {/* Filters */}
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
        <div className="relative flex-1 max-w-md">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-graphite-muted" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search reference, customer name, or phone…"
            className={`${adminInputClass} pl-10`}
          />
        </div>
        {categoriesList.length > 0 && (
          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            className={`${adminInputClass} sm:w-56`}
            aria-label="Filter by category"
          >
            <option value="All">All Categories</option>
            {categoriesList.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
        )}
      </div>

      <div className="flex flex-wrap gap-2">
        {['All', ...ORDER_STATUSES].map((st) => (
          <button
            key={st}
            type="button"
            onClick={() => setStatusFilter(st)}
            className={`rounded-full border px-4 py-1.5 text-[11px] font-medium uppercase tracking-[0.16em] transition-colors ${
              statusFilter === st
                ? 'border-charcoal bg-charcoal text-gold-light'
                : 'border-beige-muted bg-ivory-warm text-graphite hover:border-gold'
            }`}
          >
            {st}
          </button>
        ))}
      </div>

      {/* Orders List */}
      {filtered.length === 0 ? (
        <div className="border border-beige-muted bg-ivory-warm px-6 py-20 text-center">
          <div className="mx-auto flex h-12 w-12 items-center justify-center border border-gold/50 bg-ivory text-bronze">
            <ShoppingBag className="h-5 w-5 stroke-[1.5]" />
          </div>
          <h2 className="mt-5 font-serif text-3xl text-charcoal">
            {orders.length === 0 ? 'No orders submitted yet' : 'No matching orders'}
          </h2>
          <p className="mx-auto mt-3 max-w-lg text-[14px] leading-relaxed text-graphite">
            {orders.length === 0
              ? 'Orders placed through the Guest Order Studio (/order) will appear right here with both phone numbers, selected template, package price snapshot, and email status.'
              : 'Try adjusting your search or status filter.'}
          </p>
        </div>
      ) : (
        <div className="overflow-hidden border border-beige-muted bg-ivory-warm">
          <div className="divide-y divide-beige">
            {filtered.map((order) => {
              const isUnread = !readOrderIds.includes(order.id);
              return (
              <div
                key={order.id}
                className={`flex flex-col gap-4 p-5 transition-colors hover:bg-white/70 lg:flex-row lg:items-center lg:justify-between ${
                  isUnread ? 'bg-gold-soft/25 border-l-2 border-l-gold' : ''
                }`}
              >
                <div className="space-y-1.5">
                  <div className="flex flex-wrap items-center gap-2.5">
                    {isUnread && (
                      <span
                        title="Unread order"
                        className="h-2.5 w-2.5 rounded-full bg-status-rose"
                      />
                    )}
                    <span className="font-serif text-2xl text-charcoal">{order.orderRef}</span>
                    {isUnread && (
                      <span className="rounded-full bg-status-rose px-2 py-0.5 text-[9.5px] font-semibold uppercase tracking-[0.14em] text-white">
                        Unread
                      </span>
                    )}
                    <span
                      className={`rounded-full border px-2.5 py-0.5 text-[10px] font-medium uppercase tracking-[0.14em] ${
                        STATUS_BADGE[order.status] || STATUS_BADGE.New
                      }`}
                    >
                      {order.status}
                    </span>
                    {renderEmailStatus(order)}
                  </div>
                  <p className="text-[14.5px] font-medium text-charcoal">
                    {order.customerName}{' '}
                    <span className="font-normal text-graphite">
                      · {order.categoryTitleSnapshot} — {order.templateNameSnapshot} (
                      {order.packageNameSnapshot})
                    </span>
                  </p>
                  <div className="flex flex-wrap items-center gap-x-5 gap-y-1 text-[12.5px] text-graphite">
                    <span className="inline-flex items-center gap-1.5">
                      <Phone className="h-3.5 w-3.5 text-bronze" />
                      {order.phonePrimary} / {order.phoneSecondary}
                    </span>
                    <span>
                      {order.packagePriceLkrSnapshot > 0
                        ? formatLKR(order.packagePriceLkrSnapshot)
                        : 'Custom LKR'}
                    </span>
                    <span className="text-graphite-muted">
                      {formatSriLankaDateTime(order.createdAt)}
                    </span>
                  </div>
                </div>

                <div className="flex shrink-0 flex-wrap items-center gap-2">
                  <select
                    value={order.status}
                    onChange={(e) => handleStatusChange(order.id, e.target.value)}
                    aria-label={`Change status for ${order.orderRef}`}
                    className="border border-beige-muted bg-white px-3 py-2 text-[12px] text-charcoal focus:border-gold focus:outline-none"
                  >
                    {ORDER_STATUSES.map((st) => (
                      <option key={st} value={st}>
                        {st}
                      </option>
                    ))}
                  </select>
                  <button
                    type="button"
                    onClick={() => openOrder(order)}
                    className="inline-flex items-center gap-1.5 border border-charcoal/20 bg-white px-3.5 py-2 text-[11px] font-medium uppercase tracking-[0.16em] text-charcoal hover:border-gold"
                  >
                    <Eye className="h-3.5 w-3.5" />
                    Details
                  </button>
                </div>
              </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Order Details Modal */}
      <AdminModal
        open={Boolean(selectedOrder)}
        onClose={() => setSelectedOrder(null)}
        title={selectedOrder ? `Order ${selectedOrder.orderRef}` : 'Order Details'}
        subtitle={
          selectedOrder ? `Placed ${formatSriLankaDateTime(selectedOrder.createdAt)} (Sri Lanka)` : ''
        }
      >
        {selectedOrder && (
          <div className="space-y-6">
            <div className="grid gap-5 border border-beige bg-ivory/70 p-5 sm:grid-cols-2">
              <div className="space-y-2.5">
                <p className="text-[10.5px] font-medium uppercase tracking-[0.22em] text-bronze">
                  Customer Information
                </p>
                <p className="font-serif text-2xl text-charcoal">{selectedOrder.customerName}</p>
                <p className="text-[13.5px] text-charcoal">
                  <strong>Phone 1:</strong> {selectedOrder.phonePrimary}
                </p>
                <p className="text-[13.5px] text-charcoal">
                  <strong>Phone 2:</strong> {selectedOrder.phoneSecondary}
                </p>
                {selectedOrder.customerEmail && (
                  <p className="break-all text-[13px] text-graphite">
                    <strong>Email:</strong> {selectedOrder.customerEmail}
                  </p>
                )}
              </div>

              <div className="space-y-2.5">
                <p className="text-[10.5px] font-medium uppercase tracking-[0.22em] text-bronze">
                  Order Snapshot
                </p>
                <p className="text-[13.5px] text-charcoal">
                  <strong>Category:</strong> {selectedOrder.categoryTitleSnapshot}
                </p>
                <p className="text-[13.5px] text-charcoal">
                  <strong>Template:</strong> {selectedOrder.templateNameSnapshot}
                </p>
                <p className="text-[13.5px] text-charcoal">
                  <strong>Package:</strong> {selectedOrder.packageNameSnapshot}
                </p>
                <p className="font-serif text-2xl text-bronze-deep">
                  {selectedOrder.packagePriceLkrSnapshot > 0
                    ? formatLKR(selectedOrder.packagePriceLkrSnapshot)
                    : 'Custom LKR'}
                </p>
              </div>
            </div>

            {selectedOrder.additionalRequirements && (
              <div>
                <p className="text-[10.5px] font-medium uppercase tracking-[0.2em] text-graphite">
                  Customer Special Instructions
                </p>
                <p className="mt-1.5 border border-beige bg-white p-4 text-[13.5px] leading-relaxed text-charcoal">
                  {selectedOrder.additionalRequirements}
                </p>
              </div>
            )}

            {/* Email Status & Retry (shown only when email integration is active) */}
            {selectedOrder.emailStatus !== 'none' && (
              <div className="flex flex-wrap items-center justify-between gap-3 border border-beige bg-white p-4">
                <div>
                  <p className="text-[10.5px] font-medium uppercase tracking-[0.2em] text-graphite">
                    Owner Email Notification
                  </p>
                  <div className="mt-1">{renderEmailStatus(selectedOrder)}</div>
                  {selectedOrder.emailError && (
                    <p className="mt-1 max-w-md text-[11.5px] text-graphite-muted">
                      {selectedOrder.emailError}
                    </p>
                  )}
                </div>
                {isSupabaseConfigured && selectedOrder.emailStatus === 'failed' && (
                  <button
                    type="button"
                    disabled={retryingId === selectedOrder.id}
                    onClick={() => handleRetryEmail(selectedOrder)}
                    className="inline-flex items-center gap-1.5 rounded-full bg-charcoal px-4 py-2 text-[11px] font-medium uppercase tracking-[0.16em] text-ivory-warm hover:bg-bronze-deep disabled:opacity-60"
                  >
                    <RefreshCw
                      className={`h-3.5 w-3.5 ${retryingId === selectedOrder.id ? 'animate-spin' : ''}`}
                    />
                    <span>Retry Email</span>
                  </button>
                )}
              </div>
            )}

            {/* Internal Notes */}
            <div className="space-y-2">
              <label
                htmlFor="internal-notes"
                className="block text-[10.5px] font-medium uppercase tracking-[0.2em] text-graphite"
              >
                Internal Studio Notes
              </label>
              <textarea
                id="internal-notes"
                rows={3}
                value={noteDraft}
                onChange={(e) => setNoteDraft(e.target.value)}
                placeholder="Notes visible only to K & D Designs staff…"
                className={adminInputClass}
              />
              <button type="button" onClick={handleSaveNote} className="btn-primary">
                <Save className="h-4 w-4" />
                <span>Save Note</span>
              </button>
            </div>
          </div>
        )}
      </AdminModal>

      <AdminToast toast={toast} onDismiss={() => setToast(null)} />
    </div>
  );
}

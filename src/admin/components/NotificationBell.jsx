import { AnimatePresence, motion } from 'framer-motion';
import { Bell, BellRing, CheckCheck, Monitor, Volume2, VolumeX } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useOrders } from '../../hooks/useOrders.jsx';
import { formatSriLankaDateTime } from '../../utils/datetime.js';

export function NotificationBell() {
  const {
    orders,
    readOrderIds,
    unreadCount,
    soundAlertsEnabled,
    desktopPermission,
    markOrderAsRead,
    markAllAsRead,
    toggleSoundAlerts,
    requestDesktopPermission,
  } = useOrders();

  const [open, setOpen] = useState(false);
  const wrapRef = useRef(null);
  const navigate = useNavigate();

  useEffect(() => {
    const onOutside = (e) => {
      if (wrapRef.current && !wrapRef.current.contains(e.target)) {
        setOpen(false);
      }
    };
    document.addEventListener('mousedown', onOutside);
    return () => document.removeEventListener('mousedown', onOutside);
  }, []);

  const handleOpenOrder = (order) => {
    markOrderAsRead(order.id);
    setOpen(false);
    navigate(`/admin/orders?order=${encodeURIComponent(order.orderRef)}`);
  };

  const recentList = orders.slice(0, 8);

  return (
    <div ref={wrapRef} className="relative">
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-label={`Order notifications (${unreadCount} unread)`}
        aria-expanded={open}
        className={`relative flex h-10 w-10 items-center justify-center border transition-colors ${
          unreadCount > 0
            ? 'border-gold bg-gold-soft/50 text-charcoal hover:bg-gold-soft'
            : 'border-beige-muted bg-white text-graphite hover:border-gold hover:text-charcoal'
        }`}
      >
        {unreadCount > 0 ? (
          <BellRing className="h-4 w-4 text-bronze-deep" />
        ) : (
          <Bell className="h-4 w-4" />
        )}
        {unreadCount > 0 && (
          <span className="absolute -right-1.5 -top-1.5 flex h-5 min-w-[20px] items-center justify-center rounded-full bg-status-rose px-1 text-[10px] font-semibold text-white shadow-sm">
            {unreadCount > 99 ? '99+' : unreadCount}
          </span>
        )}
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: 10, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 6, scale: 0.98 }}
            transition={{ duration: 0.18 }}
            className="absolute right-0 z-50 mt-2 w-[340px] max-w-[calc(100vw-2rem)] overflow-hidden border border-gold/50 bg-ivory-warm shadow-editorial"
          >
            {/* Header */}
            <div className="flex items-center justify-between border-b border-beige bg-ivory px-4 py-3.5">
              <div>
                <p className="font-serif text-xl leading-none text-charcoal">Notifications</p>
                <p className="mt-1 text-[11px] uppercase tracking-[0.16em] text-bronze">
                  {unreadCount} unread {unreadCount === 1 ? 'order' : 'orders'}
                </p>
              </div>
              {unreadCount > 0 && (
                <button
                  type="button"
                  onClick={markAllAsRead}
                  className="inline-flex items-center gap-1 text-[11px] font-medium text-bronze hover:text-bronze-deep"
                >
                  <CheckCheck className="h-3.5 w-3.5" />
                  <span>Mark all read</span>
                </button>
              )}
            </div>

            {/* Notification List */}
            <div className="max-h-80 divide-y divide-beige overflow-y-auto">
              {recentList.length === 0 ? (
                <div className="px-5 py-10 text-center">
                  <p className="font-serif text-xl text-charcoal">All quiet for now</p>
                  <p className="mt-1 text-[12.5px] text-graphite-muted">
                    New customer orders will appear here instantly.
                  </p>
                </div>
              ) : (
                recentList.map((order) => {
                  const isUnread = !readOrderIds.includes(order.id);
                  return (
                    <button
                      key={order.id}
                      type="button"
                      onClick={() => handleOpenOrder(order)}
                      className={`flex w-full items-start gap-3 px-4 py-3.5 text-left transition-colors hover:bg-white ${
                        isUnread ? 'bg-gold-soft/30' : ''
                      }`}
                    >
                      <span
                        className={`mt-1.5 h-2 w-2 shrink-0 rounded-full ${
                          isUnread ? 'bg-status-rose' : 'bg-transparent'
                        }`}
                      />
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-serif text-lg leading-tight text-charcoal">
                            {order.orderRef}
                          </span>
                          {isUnread && (
                            <span className="rounded-full bg-gold-soft px-2 py-0.5 text-[9px] font-semibold uppercase tracking-[0.14em] text-bronze-deep">
                              New
                            </span>
                          )}
                        </div>
                        <p className="mt-0.5 truncate text-[13px] font-medium text-charcoal">
                          {order.customerName}
                        </p>
                        <p className="truncate text-[12px] text-graphite">
                          {order.templateNameSnapshot} · {order.packageNameSnapshot}
                        </p>
                        <p className="mt-1 text-[11px] text-graphite-muted">
                          {formatSriLankaDateTime(order.createdAt)}
                        </p>
                      </div>
                    </button>
                  );
                })
              )}
            </div>

            {/* Alert Controls Footer */}
            <div className="flex flex-wrap items-center justify-between gap-2 border-t border-beige bg-ivory px-4 py-2.5 text-[11px]">
              <button
                type="button"
                onClick={toggleSoundAlerts}
                className={`inline-flex items-center gap-1.5 font-medium transition-colors ${
                  soundAlertsEnabled ? 'text-bronze-deep' : 'text-graphite hover:text-charcoal'
                }`}
              >
                {soundAlertsEnabled ? (
                  <Volume2 className="h-3.5 w-3.5 text-bronze" />
                ) : (
                  <VolumeX className="h-3.5 w-3.5" />
                )}
                <span>{soundAlertsEnabled ? 'Alert Chime On' : 'Alert Chime Off'}</span>
              </button>

              {desktopPermission !== 'unsupported' && desktopPermission !== 'granted' && (
                <button
                  type="button"
                  onClick={requestDesktopPermission}
                  className="inline-flex items-center gap-1.5 font-medium text-bronze hover:text-bronze-deep"
                >
                  <Monitor className="h-3.5 w-3.5" />
                  <span>
                    {desktopPermission === 'denied' ? 'Alerts Blocked' : 'Enable Desktop Alerts'}
                  </span>
                </button>
              )}
              {desktopPermission === 'granted' && (
                <span className="inline-flex items-center gap-1 text-status-sage">
                  <Monitor className="h-3.5 w-3.5" />
                  <span>Desktop Alerts On</span>
                </span>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

import { AnimatePresence, motion } from 'framer-motion';
import {
  AlertTriangle,
  BellRing,
  ExternalLink,
  FolderKanban,
  LayoutDashboard,
  Layers,
  LogOut,
  Menu,
  MessageSquareQuote,
  Package,
  Settings,
  ShoppingBag,
  X,
} from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom';
import { BrandMark } from '../components/BrandMark.jsx';
import { useAuth } from '../hooks/useAuth.jsx';
import { useCatalog } from '../hooks/useCatalog.jsx';
import { useOrders } from '../hooks/useOrders.jsx';
import { NotificationBell } from './components/NotificationBell.jsx';

const SIDEBAR_LINKS = [
  { to: '/admin', label: 'Overview', icon: LayoutDashboard, end: true },
  { to: '/admin/orders', label: 'Orders', icon: ShoppingBag, showUnread: true },
  { to: '/admin/categories', label: 'Categories', icon: FolderKanban },
  { to: '/admin/templates', label: 'Templates', icon: Layers },
  { to: '/admin/packages', label: 'Packages', icon: Package },
  { to: '/admin/feedbacks', label: 'Feedbacks', icon: MessageSquareQuote },
  { to: '/admin/settings', label: 'Settings', icon: Settings },
];

export function AdminLayout() {
  const [drawerOpen, setDrawerOpen] = useState(false);
  const { profile, authMode, signOut } = useAuth();
  const { storageWarning } = useCatalog();
  const { unreadCount, latestAlert, dismissAlert, markOrderAsRead } = useOrders();
  const navigate = useNavigate();

  // Reflect unread order count directly in the browser tab title
  useEffect(() => {
    const base = 'Admin Studio — K & D Moments';
    document.title = unreadCount > 0 ? `(${unreadCount}) ${base}` : base;
    return () => {
      document.title = 'K & D Moments — A Creative Experience by K & D Designs';
    };
  }, [unreadCount]);

  const handleSignOut = async () => {
    await signOut();
    navigate('/admin/login', { replace: true });
  };

  const handleOpenAlert = () => {
    if (!latestAlert) return;
    markOrderAsRead(latestAlert.id);
    const ref = latestAlert.orderRef;
    dismissAlert();
    navigate(`/admin/orders?order=${encodeURIComponent(ref)}`);
  };

  const renderNav = (onClick) => (
    <nav className="space-y-1.5" aria-label="Admin navigation">
      {SIDEBAR_LINKS.map(({ to, label, icon: Icon, end, showUnread }) => (
        <NavLink
          key={to}
          to={to}
          end={end}
          onClick={onClick}
          className={({ isActive }) =>
            `group relative flex items-center justify-between gap-3 px-4 py-3 text-[12.5px] font-medium uppercase tracking-[0.16em] transition-all duration-200 ${
              isActive
                ? 'bg-ivory-warm/[0.08] text-gold-light'
                : 'text-ivory/65 hover:bg-ivory-warm/[0.04] hover:text-ivory-warm'
            }`
          }
        >
          {({ isActive }) => (
            <>
              {isActive && (
                <span className="absolute inset-y-1 left-0 w-[2.5px] bg-gold" />
              )}
              <span className="flex items-center gap-3.5">
                <Icon className={`h-4 w-4 stroke-[1.6] ${isActive ? 'text-gold' : ''}`} />
                <span>{label}</span>
              </span>
              {showUnread && unreadCount > 0 && (
                <span className="flex h-5 min-w-[20px] items-center justify-center rounded-full bg-status-rose px-1.5 text-[10px] font-semibold tracking-normal text-white">
                  {unreadCount > 99 ? '99+' : unreadCount}
                </span>
              )}
            </>
          )}
        </NavLink>
      ))}
    </nav>
  );

  return (
    <div className="flex min-h-screen bg-ivory">
      {/* Desktop Sidebar */}
      <aside className="sticky top-0 hidden h-screen w-64 shrink-0 flex-col justify-between bg-charcoal text-ivory-warm lg:flex">
        <div>
          <div className="border-b border-ivory-warm/10 px-6 py-7">
            <BrandMark light compact />
            <p className="mt-2.5 text-[9.5px] uppercase tracking-[0.26em] text-gold-light/70">
              Admin Studio
            </p>
          </div>
          <div className="px-3 py-6">{renderNav()}</div>
        </div>

        <div className="border-t border-ivory-warm/10 p-5">
          <div className="mb-4 px-2">
            <p className="truncate text-[13px] font-medium text-ivory-warm">
              {profile?.full_name || 'Studio Admin'}
            </p>
            <p className="truncate text-[11.5px] text-ivory/50">{profile?.email}</p>
          </div>
          <button
            type="button"
            onClick={handleSignOut}
            className="flex w-full items-center justify-center gap-2 border border-ivory-warm/15 px-4 py-2.5 text-[11px] font-medium uppercase tracking-[0.2em] text-ivory/75 transition-colors hover:border-gold hover:text-gold-light"
          >
            <LogOut className="h-3.5 w-3.5" />
            <span>Sign Out</span>
          </button>
        </div>
      </aside>

      {/* Mobile Drawer */}
      <AnimatePresence>
        {drawerOpen && (
          <div className="fixed inset-0 z-50 lg:hidden">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setDrawerOpen(false)}
              className="fixed inset-0 bg-charcoal/60 backdrop-blur-sm"
            />
            <motion.aside
              initial={{ x: -280 }}
              animate={{ x: 0 }}
              exit={{ x: -280 }}
              transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
              className="relative z-10 flex h-full w-72 flex-col justify-between bg-charcoal text-ivory-warm shadow-editorial"
            >
              <div>
                <div className="flex items-center justify-between border-b border-ivory-warm/10 px-5 py-5">
                  <BrandMark light compact />
                  <button
                    type="button"
                    onClick={() => setDrawerOpen(false)}
                    className="text-ivory/70 hover:text-gold-light"
                    aria-label="Close sidebar"
                  >
                    <X className="h-5 w-5" />
                  </button>
                </div>
                <div className="px-3 py-5">{renderNav(() => setDrawerOpen(false))}</div>
              </div>
              <div className="border-t border-ivory-warm/10 p-5">
                <button
                  type="button"
                  onClick={handleSignOut}
                  className="flex w-full items-center justify-center gap-2 border border-ivory-warm/15 px-4 py-2.5 text-[11px] font-medium uppercase tracking-[0.2em] text-ivory/75 hover:border-gold hover:text-gold-light"
                >
                  <LogOut className="h-3.5 w-3.5" />
                  <span>Sign Out</span>
                </button>
              </div>
            </motion.aside>
          </div>
        )}
      </AnimatePresence>

      {/* Main Content Area */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex items-center justify-between gap-4 border-b border-beige bg-ivory-warm/95 px-5 py-3.5 backdrop-blur-md sm:px-8">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setDrawerOpen(true)}
              aria-label="Open admin menu"
              className="inline-flex h-10 w-10 items-center justify-center border border-beige-muted text-charcoal lg:hidden"
            >
              <Menu className="h-4 w-4" />
            </button>
            <span
              className={`inline-flex items-center gap-2 rounded-full border px-3 py-1 text-[10.5px] font-medium uppercase tracking-[0.16em] ${
                authMode === 'supabase'
                  ? 'border-status-sage/35 bg-status-sage/10 text-status-sage'
                  : 'border-gold/60 bg-gold-soft/50 text-bronze-deep'
              }`}
            >
              <span
                className={`h-1.5 w-1.5 rounded-full ${
                  authMode === 'supabase' ? 'bg-status-sage' : 'bg-bronze'
                }`}
              />
              {authMode === 'supabase' ? 'Supabase Connected' : 'Local Preview Mode'}
            </span>
          </div>

          <div className="flex items-center gap-3">
            <NotificationBell />
            <Link
              to="/"
              target="_blank"
              rel="noreferrer"
              className="inline-flex h-10 items-center gap-2 border border-charcoal/20 bg-white px-4 text-[11px] font-medium uppercase tracking-[0.18em] text-charcoal transition-colors hover:border-gold hover:text-bronze-deep"
            >
              <span className="hidden sm:inline">View Live Site</span>
              <span className="sm:hidden">Site</span>
              <ExternalLink className="h-3.5 w-3.5" />
            </Link>
          </div>
        </header>

        {storageWarning && (
          <div className="flex items-center gap-3 border-b border-status-amber/30 bg-status-amber/10 px-5 py-3 text-[12.5px] text-charcoal sm:px-8">
            <AlertTriangle className="h-4 w-4 shrink-0 text-status-amber" />
            <span>{storageWarning}</span>
          </div>
        )}

        <main className="flex-1 p-5 sm:p-8 lg:p-10">
          <div className="mx-auto max-w-6xl">
            <Outlet />
          </div>
        </main>
      </div>

      {/* Live Incoming Order Notification Popup */}
      <AnimatePresence>
        {latestAlert && (
          <motion.div
            initial={{ opacity: 0, y: 24, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 16, scale: 0.96 }}
            transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
            role="status"
            aria-live="polite"
            className="fixed bottom-6 right-6 z-50 w-[340px] max-w-[calc(100vw-2rem)] border border-gold bg-charcoal p-5 text-ivory-warm shadow-editorial"
          >
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-start gap-3">
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-gold/20 text-gold-light">
                  <BellRing className="h-4 w-4" />
                </div>
                <div>
                  <p className="text-[10px] font-medium uppercase tracking-[0.22em] text-gold-light">
                    New Order Received
                  </p>
                  <p className="mt-1 font-serif text-2xl leading-tight">{latestAlert.orderRef}</p>
                  <p className="mt-1 text-[13px] text-ivory/85">{latestAlert.customerName}</p>
                  <p className="text-[12px] text-ivory/60">
                    {latestAlert.templateNameSnapshot} · {latestAlert.packageNameSnapshot}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={dismissAlert}
                aria-label="Dismiss new order alert"
                className="text-ivory/50 hover:text-ivory-warm"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="mt-4 flex items-center justify-end gap-2">
              <button
                type="button"
                onClick={dismissAlert}
                className="px-3 py-1.5 text-[11px] uppercase tracking-[0.16em] text-ivory/60 hover:text-ivory-warm"
              >
                Dismiss
              </button>
              <button
                type="button"
                onClick={handleOpenAlert}
                className="rounded-full bg-gold px-4 py-1.5 text-[11px] font-medium uppercase tracking-[0.16em] text-charcoal hover:bg-gold-light"
              >
                View Order
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

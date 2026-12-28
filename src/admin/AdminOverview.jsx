import { ArrowRight, BellRing, FolderKanban, Layers, Package, Plus, ShoppingBag } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth.jsx';
import { useCatalog } from '../hooks/useCatalog.jsx';
import { useOrders } from '../hooks/useOrders.jsx';
import { formatLKR } from '../utils/currency.js';

export function AdminOverview() {
  const { categories, templates, packages, isRemote } = useCatalog();
  const { orders, unreadCount } = useOrders();
  const { profile } = useAuth();

  const activeCategories = categories.filter((c) => c.isActive).length;
  const activeTemplates = templates.filter((t) => t.isActive).length;
  const featuredTemplates = templates.filter((t) => t.isFeatured && t.isActive).length;
  const activePackages = packages.filter((p) => p.isActive).length;
  const newOrdersCount = orders.filter((o) => o.status === 'New').length;
  const totalRevenue = orders
    .filter((o) => ['Confirmed', 'In Progress', 'Completed'].includes(o.status))
    .reduce((sum, o) => sum + Number(o.packagePriceLkrSnapshot || 0), 0);

  const stats = [
    {
      label: 'Total Orders',
      value: orders.length,
      sub: `${newOrdersCount} new · ${totalRevenue > 0 ? formatLKR(totalRevenue) : 'No confirmed revenue yet'}`,
      icon: ShoppingBag,
      to: '/admin/orders',
    },
    {
      label: 'Event Categories',
      value: categories.length,
      sub: `${activeCategories} active on site`,
      icon: FolderKanban,
      to: '/admin/categories',
    },
    {
      label: 'Templates',
      value: templates.length,
      sub: `${activeTemplates} active · ${featuredTemplates} featured`,
      icon: Layers,
      to: '/admin/templates',
    },
    {
      label: 'Packages',
      value: packages.length,
      sub: `${activePackages} available tiers`,
      icon: Package,
      to: '/admin/packages',
    },
  ];

  const quickActions = [
    {
      title: 'Add Event Category',
      description: 'Create a new occasion with cover image and ordering.',
      to: '/admin/categories?new=1',
      icon: FolderKanban,
    },
    {
      title: 'Add Invitation Template',
      description: 'Publish a new template and assign it to a category.',
      to: '/admin/templates?new=1',
      icon: Layers,
    },
    {
      title: 'Add Package Tier',
      description: 'Configure pricing in LKR, turnaround time, and features.',
      to: '/admin/packages?new=1',
      icon: Package,
    },
  ];

  return (
    <div className="space-y-9">
      <div className="flex flex-col justify-between gap-4 border-b border-beige pb-6 sm:flex-row sm:items-end">
        <div>
          <p className="eyebrow">Studio Overview</p>
          <h1 className="mt-2 font-serif text-4xl font-normal text-charcoal sm:text-5xl">
            Welcome back,{' '}
            <span className="italic text-bronze">
              {profile?.full_name?.split(' ')[0] || 'Studio'}
            </span>
          </h1>
          <p className="mt-2 text-[14px] text-graphite">
            Manage your K &amp; D Moments collection and track customer orders in real time.
          </p>
        </div>
        <Link to="/admin/templates?new=1" className="btn-primary shrink-0">
          <Plus className="h-4 w-4" />
          <span>New Template</span>
        </Link>
      </div>

      {/* Unread Orders Notification Banner */}
      {unreadCount > 0 && (
        <div className="flex flex-col items-start justify-between gap-4 border border-gold bg-charcoal px-6 py-5 text-ivory-warm sm:flex-row sm:items-center">
          <div className="flex items-center gap-4">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-gold/20 text-gold-light">
              <BellRing className="h-5 w-5" />
            </div>
            <div>
              <p className="text-[10.5px] font-medium uppercase tracking-[0.22em] text-gold-light">
                New Notifications
              </p>
              <p className="mt-0.5 font-serif text-2xl">
                You have {unreadCount} unread {unreadCount === 1 ? 'order' : 'orders'} waiting
              </p>
            </div>
          </div>
          <Link to="/admin/orders" className="btn-gold shrink-0">
            <span>View Orders</span>
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      )}

      {/* KPI Grid */}
      <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map(({ label, value, sub, icon: Icon, to }) => (
          <Link
            key={label}
            to={to}
            className="group border border-beige-muted bg-ivory-warm p-6 transition-all duration-300 hover:border-gold hover:shadow-card"
          >
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-medium uppercase tracking-[0.2em] text-graphite">
                {label}
              </span>
              <div className="flex h-9 w-9 items-center justify-center border border-gold/40 bg-ivory text-bronze">
                <Icon className="h-4 w-4 stroke-[1.6]" />
              </div>
            </div>
            <p className="mt-5 font-serif text-5xl font-normal text-charcoal">{value}</p>
            <p className="mt-2 text-[12.5px] text-graphite-muted">{sub}</p>
          </Link>
        ))}
      </div>

      {/* Recent Orders */}
      {orders.length > 0 && (
        <div className="border border-beige-muted bg-ivory-warm">
          <div className="flex items-center justify-between border-b border-beige px-6 py-4">
            <h2 className="font-serif text-2xl text-charcoal">Recent Orders</h2>
            <Link to="/admin/orders" className="luxury-link">
              <span>View All Orders</span>
              <ArrowRight className="h-3.5 w-3.5 text-gold" />
            </Link>
          </div>
          <div className="divide-y divide-beige">
            {orders.slice(0, 5).map((ord) => (
              <div
                key={ord.id}
                className="flex flex-col gap-2 px-6 py-4 sm:flex-row sm:items-center sm:justify-between"
              >
                <div>
                  <p className="font-serif text-xl text-charcoal">
                    {ord.orderRef}{' '}
                    <span className="font-sans text-[13.5px] text-graphite">
                      · {ord.customerName} — {ord.templateNameSnapshot} ({ord.packageNameSnapshot})
                    </span>
                  </p>
                  <p className="text-[12px] text-graphite-muted">
                    {ord.phonePrimary} / {ord.phoneSecondary}
                  </p>
                </div>
                <span className="w-fit rounded-full bg-gold-soft px-3 py-1 text-[10.5px] font-medium uppercase tracking-[0.14em] text-bronze-deep">
                  {ord.status}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Quick Actions */}
      <div>
        <h2 className="font-serif text-2xl text-charcoal">Quick Actions</h2>
        <div className="mt-4 grid gap-5 md:grid-cols-3">
          {quickActions.map(({ title, description, to, icon: Icon }) => (
            <Link
              key={title}
              to={to}
              className="group flex flex-col justify-between border border-beige-muted bg-ivory-warm p-6 transition-all duration-300 hover:border-gold hover:bg-white"
            >
              <div>
                <div className="flex h-10 w-10 items-center justify-center bg-charcoal text-gold-light">
                  <Icon className="h-4 w-4" />
                </div>
                <h3 className="mt-4 font-serif text-2xl text-charcoal">{title}</h3>
                <p className="mt-2 text-[13.5px] leading-relaxed text-graphite">{description}</p>
              </div>
              <div className="mt-5 inline-flex items-center gap-2 text-[11px] font-medium uppercase tracking-[0.18em] text-bronze">
                <span>Open</span>
                <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" />
              </div>
            </Link>
          ))}
        </div>
      </div>

      {/* Mode Transparency Notice */}
      {!isRemote && (
        <div className="border border-gold/45 bg-charcoal px-6 py-5 text-ivory-warm sm:flex sm:items-center sm:justify-between sm:gap-6">
          <div>
            <p className="text-[11px] font-medium uppercase tracking-[0.22em] text-gold-light">
              Local Preview Storage Active
            </p>
            <p className="mt-1.5 text-[13.5px] leading-relaxed text-ivory/75">
              Categories, templates, packages, and test orders save in this browser right now. Real
              Supabase storage and automatic Resend email notifications to{' '}
              <strong>kd123dvlps@gmail.com</strong> activate when deployed with your environment
              keys.
            </p>
          </div>
          <Link to="/admin/settings" className="btn-gold mt-4 shrink-0 sm:mt-0">
            Studio Settings
          </Link>
        </div>
      )}
    </div>
  );
}

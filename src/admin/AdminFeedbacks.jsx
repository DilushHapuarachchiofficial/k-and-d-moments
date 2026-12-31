import {
  AlertTriangle,
  Eye,
  EyeOff,
  Mail,
  MessageSquareQuote,
  RefreshCw,
  Search,
  ThumbsDown,
  ThumbsUp,
  Trash2,
} from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { useAdminFeedbacks } from '../hooks/useFeedbacks.jsx';
import { formatSriLankaDateTime } from '../utils/datetime.js';
import {
  AdminToast,
  ConfirmDialog,
  StatusPill,
  adminInputClass,
} from './components/AdminUI.jsx';

const FILTER_TABS = [
  { key: 'all', label: 'All' },
  { key: 'visible', label: 'Visible' },
  { key: 'hidden', label: 'Hidden' },
];

export function AdminFeedbacks() {
  const { feedbacks, loading, error, refresh, setVisibility, deleteFeedback } =
    useAdminFeedbacks();

  const [filter, setFilter] = useState('all');
  const [query, setQuery] = useState('');
  const [busyId, setBusyId] = useState(null);
  const [pendingDelete, setPendingDelete] = useState(null);
  const [toast, setToast] = useState(null);

  const showToast = (message, type = 'success') => {
    setToast({ message, type });
    window.setTimeout(() => setToast(null), 3500);
  };

  useEffect(() => {
    refresh();
  }, [refresh]);

  const counts = useMemo(() => {
    const visible = feedbacks.filter((f) => f.isVisible).length;
    const hidden = feedbacks.length - visible;
    const totalLikes = feedbacks.reduce((sum, f) => sum + Number(f.likesCount || 0), 0);
    return { total: feedbacks.length, visible, hidden, totalLikes };
  }, [feedbacks]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return feedbacks.filter((f) => {
      if (filter === 'visible' && !f.isVisible) return false;
      if (filter === 'hidden' && f.isVisible) return false;
      if (q) {
        return (
          f.customerName?.toLowerCase().includes(q) ||
          f.customerEmail?.toLowerCase().includes(q) ||
          f.message?.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [feedbacks, filter, query]);

  const handleToggleVisibility = async (item) => {
    setBusyId(item.id);
    try {
      const next = !item.isVisible;
      await setVisibility(item.id, next);
      showToast(
        next
          ? `Feedback from ${item.customerName} is now visible on the site.`
          : `Feedback from ${item.customerName} is now hidden from customers.`
      );
    } catch (err) {
      showToast(err.message || 'Could not update visibility.', 'error');
    } finally {
      setBusyId(null);
    }
  };

  const handleConfirmDelete = async () => {
    if (!pendingDelete) return;
    const target = pendingDelete;
    setPendingDelete(null);
    setBusyId(target.id);
    try {
      await deleteFeedback(target.id);
      showToast(`Deleted feedback from ${target.customerName}.`);
    } catch (err) {
      showToast(err.message || 'Could not delete feedback.', 'error');
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 border-b border-beige pb-6 sm:flex-row sm:items-end">
        <div>
          <p className="eyebrow">Customer Stories</p>
          <h1 className="mt-2 font-serif text-4xl font-normal text-charcoal sm:text-5xl">
            Client <span className="italic text-bronze">Feedbacks</span>
          </h1>
          <p className="mt-2 text-[14px] text-graphite">
            Review submitted stories, view private customer emails, hide entries from public view,
            or delete them permanently.
          </p>
        </div>

        <button
          type="button"
          onClick={refresh}
          disabled={loading}
          className="inline-flex shrink-0 items-center justify-center gap-2 border border-charcoal/20 bg-white px-5 py-2.5 text-[11px] font-medium uppercase tracking-[0.18em] text-charcoal transition-colors hover:border-gold hover:text-bronze-deep disabled:opacity-60"
        >
          <RefreshCw className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`} />
          <span>Refresh</span>
        </button>
      </div>

      {/* Error Notice */}
      {error && (
        <div className="flex items-start gap-3 border border-status-amber/40 bg-status-amber/10 px-5 py-4 text-[13px] text-charcoal">
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-status-amber" />
          <span>{error}</span>
        </div>
      )}

      {/* Summary Stats */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <div className="border border-beige bg-ivory-warm p-5">
          <p className="text-[10.5px] font-medium uppercase tracking-[0.2em] text-graphite-muted">
            Total Feedbacks
          </p>
          <p className="mt-2 font-serif text-4xl text-charcoal">{counts.total}</p>
        </div>
        <div className="border border-beige bg-ivory-warm p-5">
          <p className="text-[10.5px] font-medium uppercase tracking-[0.2em] text-graphite-muted">
            Visible on Site
          </p>
          <p className="mt-2 font-serif text-4xl text-status-sage">{counts.visible}</p>
        </div>
        <div className="border border-beige bg-ivory-warm p-5">
          <p className="text-[10.5px] font-medium uppercase tracking-[0.2em] text-graphite-muted">
            Hidden
          </p>
          <p className="mt-2 font-serif text-4xl text-bronze">{counts.hidden}</p>
        </div>
        <div className="border border-beige bg-ivory-warm p-5">
          <p className="text-[10.5px] font-medium uppercase tracking-[0.2em] text-graphite-muted">
            Total Likes
          </p>
          <p className="mt-2 font-serif text-4xl text-charcoal">{counts.totalLikes}</p>
        </div>
      </div>

      {/* Filter Tabs + Search */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div className="inline-flex border border-beige-muted bg-ivory-warm p-1">
          {FILTER_TABS.map(({ key, label }) => {
            const count =
              key === 'all' ? counts.total : key === 'visible' ? counts.visible : counts.hidden;
            const active = filter === key;
            return (
              <button
                key={key}
                type="button"
                onClick={() => setFilter(key)}
                className={`px-4 py-2 text-[11px] font-medium uppercase tracking-[0.16em] transition-colors ${
                  active
                    ? 'bg-charcoal text-ivory-warm'
                    : 'text-graphite hover:text-charcoal'
                }`}
              >
                {label} ({count})
              </button>
            );
          })}
        </div>

        <div className="relative w-full sm:w-80">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-graphite-muted" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search name, email or message..."
            className={`${adminInputClass} pl-10`}
          />
        </div>
      </div>

      {/* Loading State */}
      {loading && (
        <div className="space-y-4">
          {[0, 1, 2].map((i) => (
            <div key={i} className="h-36 animate-pulse border border-beige bg-ivory-warm p-6" />
          ))}
        </div>
      )}

      {/* Empty State */}
      {!loading && filtered.length === 0 && (
        <div className="border border-beige-muted bg-ivory-warm px-6 py-16 text-center">
          <MessageSquareQuote className="mx-auto h-10 w-10 text-gold/70" strokeWidth={1.3} />
          <h2 className="mt-4 font-serif text-3xl text-charcoal">
            {feedbacks.length === 0 ? 'No feedbacks yet' : 'No matching feedbacks'}
          </h2>
          <p className="mx-auto mt-2 max-w-md text-[13.5px] text-graphite">
            {feedbacks.length === 0
              ? 'Customer feedbacks submitted from the home page Client Reflections section will appear here.'
              : 'Try adjusting your search or filter to see more feedbacks.'}
          </p>
        </div>
      )}

      {/* Feedback Cards */}
      {!loading && filtered.length > 0 && (
        <div className="space-y-4">
          {filtered.map((item) => {
            const isBusy = busyId === item.id;
            return (
              <article
                key={item.id}
                className={`border bg-ivory-warm p-5 transition-colors sm:p-6 ${
                  item.isVisible ? 'border-beige-muted' : 'border-gold/40 bg-ivory/70 opacity-90'
                }`}
              >
                <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
                  <div className="min-w-0 flex-1 space-y-2.5">
                    <div className="flex flex-wrap items-center gap-2.5">
                      <h3 className="font-serif text-2xl leading-tight text-charcoal">
                        {item.customerName}
                      </h3>
                      <StatusPill
                        active={item.isVisible}
                        activeLabel="Visible"
                        inactiveLabel="Hidden"
                      />
                    </div>

                    <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-[12.5px] text-graphite">
                      {item.customerEmail && (
                        <a
                          href={`mailto:${item.customerEmail}`}
                          className="inline-flex items-center gap-1.5 text-bronze-deep hover:underline"
                        >
                          <Mail className="h-3.5 w-3.5" />
                          <span>{item.customerEmail}</span>
                        </a>
                      )}
                      <span className="text-graphite-muted">
                        {formatSriLankaDateTime(item.createdAt)}
                      </span>
                    </div>

                    <blockquote className="whitespace-pre-line border-l-2 border-gold/60 pl-4 font-serif text-[19px] italic leading-relaxed text-charcoal">
                      &ldquo;{item.message}&rdquo;
                    </blockquote>
                  </div>

                  {/* Action Controls */}
                  <div className="flex shrink-0 flex-wrap items-center gap-2 sm:flex-col sm:items-end">
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        disabled={isBusy}
                        onClick={() => handleToggleVisibility(item)}
                        className={`inline-flex items-center gap-1.5 rounded-full border px-4 py-2 text-[11px] font-medium uppercase tracking-[0.14em] transition-colors disabled:opacity-60 ${
                          item.isVisible
                            ? 'border-charcoal/20 bg-white text-charcoal hover:border-gold hover:text-bronze-deep'
                            : 'border-status-sage/40 bg-status-sage/10 text-status-sage hover:bg-status-sage/20'
                        }`}
                      >
                        {item.isVisible ? (
                          <>
                            <EyeOff className="h-3.5 w-3.5" />
                            <span>Hide</span>
                          </>
                        ) : (
                          <>
                            <Eye className="h-3.5 w-3.5" />
                            <span>Show</span>
                          </>
                        )}
                      </button>

                      <button
                        type="button"
                        disabled={isBusy}
                        onClick={() => setPendingDelete(item)}
                        className="inline-flex items-center gap-1.5 rounded-full border border-status-rose/30 bg-white px-4 py-2 text-[11px] font-medium uppercase tracking-[0.14em] text-status-rose transition-colors hover:bg-status-rose/10 disabled:opacity-60"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                        <span>Delete</span>
                      </button>
                    </div>

                    <div className="flex items-center gap-3 pt-1 text-[12px] text-graphite">
                      <span className="inline-flex items-center gap-1" title="Likes">
                        <ThumbsUp className="h-3.5 w-3.5 text-bronze" />
                        <span>{item.likesCount}</span>
                      </span>
                      <span className="inline-flex items-center gap-1" title="Dislikes">
                        <ThumbsDown className="h-3.5 w-3.5 text-graphite-muted" />
                        <span>{item.dislikesCount}</span>
                      </span>
                    </div>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* Delete Confirmation Modal */}
      <ConfirmDialog
        open={Boolean(pendingDelete)}
        title="Delete Feedback?"
        message={
          pendingDelete
            ? `Are you sure you want to permanently delete the feedback from "${pendingDelete.customerName}"? This action cannot be undone.`
            : ''
        }
        confirmLabel="Delete Feedback"
        onConfirm={handleConfirmDelete}
        onCancel={() => setPendingDelete(null)}
      />

      <AdminToast toast={toast} onDismiss={() => setToast(null)} />
    </div>
  );
}

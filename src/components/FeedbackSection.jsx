import { AnimatePresence, motion } from 'framer-motion';
import {
  CheckCircle2,
  Loader2,
  Lock,
  MessageSquarePlus,
  Send,
  ThumbsDown,
  ThumbsUp,
  X,
} from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';
import { usePublicFeedbacks } from '../hooks/useFeedbacks.jsx';
import { formatSriLankaDate } from '../utils/datetime.js';
import { SectionHeading } from './SectionHeading.jsx';

const PREVIEW_LIMIT = 3;

function ReactionButtons({ item, onReact, busyId }) {
  const isBusy = busyId === item.id;
  const liked = item.myReaction === 'like';
  const disliked = item.myReaction === 'dislike';

  return (
    <div className="flex items-center gap-2">
      <button
        type="button"
        disabled={isBusy}
        aria-pressed={liked}
        aria-label={`Like feedback from ${item.customerName}`}
        onClick={() => onReact(item.id, 'like')}
        className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-[11px] font-medium transition-all duration-200 disabled:opacity-60 ${
          liked
            ? 'border-gold bg-gold-soft/80 text-bronze-deep'
            : 'border-beige-muted bg-ivory/70 text-graphite hover:border-gold/60 hover:text-charcoal'
        }`}
      >
        <ThumbsUp className={`h-3.5 w-3.5 ${liked ? 'fill-bronze/20 text-bronze-deep' : ''}`} />
        <span>{item.likesCount}</span>
      </button>

      <button
        type="button"
        disabled={isBusy}
        aria-pressed={disliked}
        aria-label={`Dislike feedback from ${item.customerName}`}
        onClick={() => onReact(item.id, 'dislike')}
        className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-[11px] font-medium transition-all duration-200 disabled:opacity-60 ${
          disliked
            ? 'border-status-rose/40 bg-status-rose/10 text-status-rose'
            : 'border-beige-muted bg-ivory/70 text-graphite hover:border-charcoal/30 hover:text-charcoal'
        }`}
      >
        <ThumbsDown className={`h-3.5 w-3.5 ${disliked ? 'fill-status-rose/15 text-status-rose' : ''}`} />
        <span>{item.dislikesCount}</span>
      </button>
    </div>
  );
}

function FeedbackCard({ item, onReact, busyId, compact = false }) {
  return (
    <article
      className={`flex h-full flex-col justify-between border border-beige-muted bg-ivory-warm transition-colors duration-300 hover:border-gold/60 ${
        compact ? 'p-6 sm:p-7 shadow-card' : 'p-5 sm:p-6 bg-white/80'
      }`}
    >
      <div>
        <div className="mb-3 flex items-center justify-between gap-2">
          <span
            className="font-serif text-4xl leading-none text-gold/70 select-none"
            aria-hidden="true"
          >
            &ldquo;
          </span>
          <time
            dateTime={item.createdAt}
            className="text-[10px] uppercase tracking-[0.2em] text-graphite-muted"
          >
            {formatSriLankaDate(item.createdAt)}
          </time>
        </div>

        <p
          className={`whitespace-pre-line font-serif italic leading-relaxed text-charcoal ${
            compact ? 'line-clamp-5 text-[19px] sm:text-[20px]' : 'text-[18px] sm:text-[19px]'
          }`}
        >
          {item.message}
        </p>
      </div>

      <footer className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-beige pt-4">
        <div className="min-w-0">
          <p className="truncate text-[13px] font-medium text-charcoal">{item.customerName}</p>
          <p className="text-[10px] uppercase tracking-[0.2em] text-bronze">Verified Client</p>
        </div>
        <ReactionButtons item={item} onReact={onReact} busyId={busyId} />
      </footer>
    </article>
  );
}

export function FeedbackSection() {
  const { feedbacks, loading, error, refresh, submitFeedback, reactToFeedback } =
    usePublicFeedbacks();

  const [formOpen, setFormOpen] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);
  const [sortBy, setSortBy] = useState('newest');
  const [busyReactionId, setBusyReactionId] = useState(null);
  const [reactionError, setReactionError] = useState('');

  const [customerName, setCustomerName] = useState('');
  const [customerEmail, setCustomerEmail] = useState('');
  const [message, setMessage] = useState('');
  const [honeypot, setHoneypot] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState('');
  const [submitSuccess, setSubmitSuccess] = useState('');

  const formRef = useRef(null);

  useEffect(() => {
    refresh();
  }, [refresh]);

  // Close popup modal on Escape and lock body scroll while open
  useEffect(() => {
    if (!modalOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const onKeyDown = (e) => {
      if (e.key === 'Escape') setModalOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);

    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [modalOpen]);

  const previewFeedbacks = useMemo(() => feedbacks.slice(0, PREVIEW_LIMIT), [feedbacks]);

  const modalFeedbacks = useMemo(() => {
    const list = [...feedbacks];
    if (sortBy === 'likes') {
      list.sort(
        (a, b) => b.likesCount - a.likesCount || new Date(b.createdAt) - new Date(a.createdAt)
      );
    } else {
      list.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    }
    return list;
  }, [feedbacks, sortBy]);

  const hasMore = feedbacks.length > PREVIEW_LIMIT;
  const shouldShowForm = formOpen || (!loading && feedbacks.length === 0);

  const handleOpenForm = () => {
    setFormOpen(true);
    setSubmitSuccess('');
    setSubmitError('');
    setModalOpen(false);
    window.setTimeout(() => {
      formRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }, 80);
  };

  const handleReact = async (id, reaction) => {
    setReactionError('');
    setBusyReactionId(id);
    try {
      await reactToFeedback(id, reaction);
    } catch (err) {
      setReactionError(err.message || 'Could not update your reaction.');
    } finally {
      setBusyReactionId(null);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitError('');
    setSubmitSuccess('');

    if (honeypot) {
      setSubmitSuccess('Thank you for sharing your story.');
      return;
    }

    setSubmitting(true);
    try {
      await submitFeedback({ customerName, customerEmail, message });
      setCustomerName('');
      setCustomerEmail('');
      setMessage('');
      setSubmitSuccess('Thank you! Your feedback has been saved and shared with our couples.');
      setFormOpen(false);
    } catch (err) {
      setSubmitError(err.message || 'Could not submit your feedback. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  const previewGridCols =
    previewFeedbacks.length === 1
      ? 'max-w-xl mx-auto'
      : previewFeedbacks.length === 2
        ? 'md:grid-cols-2 max-w-4xl mx-auto'
        : 'md:grid-cols-2 lg:grid-cols-3';

  return (
    <section id="feedbacks" className="bg-ivory py-16 sm:py-24 lg:py-28">
      <div className="container-editorial">
        <SectionHeading
          eyebrow="Kind Words"
          title="Client"
          italicWord="Reflections"
          subtitle="We showcase only verified stories shared by real couples and hosts after their celebrations."
        />

        {/* Optional Setup / Fetch Error Notice */}
        {error && (
          <div className="mx-auto mt-8 max-w-2xl border border-status-amber/40 bg-status-amber/10 px-5 py-3.5 text-center text-[13px] text-charcoal">
            {error}
          </div>
        )}

        {/* Inline Success Banner after submitting feedback */}
        <AnimatePresence>
          {submitSuccess && (
            <motion.div
              initial={{ opacity: 0, y: -8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              className="mx-auto mt-8 flex max-w-2xl items-center justify-center gap-2.5 border border-status-sage/40 bg-status-sage/10 px-5 py-3.5 text-center text-[13.5px] text-charcoal"
            >
              <CheckCircle2 className="h-4 w-4 shrink-0 text-status-sage" />
              <span>{submitSuccess}</span>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Reaction Error Notice */}
        {reactionError && (
          <p className="mt-5 text-center text-[12.5px] text-status-rose">{reactionError}</p>
        )}

        {/* Loading Skeleton */}
        {loading && (
          <div className="mt-12 grid gap-6 md:grid-cols-3">
            {[0, 1, 2].map((idx) => (
              <div
                key={idx}
                className="h-52 animate-pulse border border-beige-muted bg-ivory-warm/70 p-7"
              >
                <div className="h-3 w-20 bg-beige" />
                <div className="mt-5 space-y-2.5">
                  <div className="h-3.5 w-full bg-beige" />
                  <div className="h-3.5 w-11/12 bg-beige" />
                  <div className="h-3.5 w-2/3 bg-beige" />
                </div>
                <div className="mt-10 h-3 w-28 bg-beige" />
              </div>
            ))}
          </div>
        )}

        {/* Empty State (no feedbacks yet) */}
        {!loading && feedbacks.length === 0 && (
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
            className="mx-auto mt-12 max-w-2xl border border-gold/40 bg-ivory-warm/80 px-6 py-10 text-center sm:px-10 sm:py-12"
          >
            <span className="ornament-diamond mb-5" />
            <p className="font-serif text-2xl italic text-charcoal">
              Verified client stories will appear here as our celebrations unfold.
            </p>
            <p className="mt-3 text-[13.5px] leading-[1.75] text-graphite">
              At K &amp; D Moments, we never publish invented reviews. Have we recently crafted an
              invitation for your special day? Share your experience right below.
            </p>
          </motion.div>
        )}

        {/* Latest 2–3 Feedback Cards */}
        {!loading && previewFeedbacks.length > 0 && (
          <>
            <div className={`mt-12 grid gap-6 ${previewGridCols}`}>
              {previewFeedbacks.map((item, idx) => (
                <motion.div
                  key={item.id}
                  initial={{ opacity: 0, y: 16 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.15 }}
                  transition={{ duration: 0.5, delay: idx * 0.06 }}
                >
                  <FeedbackCard
                    item={item}
                    onReact={handleReact}
                    busyId={busyReactionId}
                    compact
                  />
                </motion.div>
              ))}
            </div>

            {/* Load More & Share Your Story Actions */}
            <div className="mt-10 flex flex-col items-center justify-center gap-3.5 sm:flex-row">
              <button
                type="button"
                onClick={() => setModalOpen(true)}
                className="btn-secondary w-full sm:w-auto"
              >
                <span>
                  {hasMore
                    ? `Load More (${feedbacks.length})`
                    : `View All & React (${feedbacks.length})`}
                </span>
              </button>

              <button
                type="button"
                onClick={() => (formOpen ? setFormOpen(false) : handleOpenForm())}
                className="btn-primary w-full sm:w-auto"
              >
                <MessageSquarePlus className="h-4 w-4" />
                <span>{formOpen ? 'Close Form' : 'Share Your Story'}</span>
              </button>
            </div>
          </>
        )}

        {/* Inline Compact Feedback Form (No redirect to /contact) */}
        <AnimatePresence initial={false}>
          {shouldShowForm && (
            <motion.div
              ref={formRef}
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 10 }}
              transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
              className="mx-auto mt-10 max-w-2xl border border-gold/40 bg-ivory-warm p-6 shadow-card sm:p-9"
            >
              <div className="flex items-start justify-between gap-4 border-b border-beige pb-5">
                <div>
                  <p className="eyebrow">Share Your Story</p>
                  <h3 className="mt-1.5 font-serif text-2xl text-charcoal sm:text-3xl">
                    Leave Your <span className="italic text-bronze">Feedback</span>
                  </h3>
                </div>
                {feedbacks.length > 0 && (
                  <button
                    type="button"
                    onClick={() => setFormOpen(false)}
                    aria-label="Close feedback form"
                    className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-charcoal/15 text-graphite transition-colors hover:border-gold hover:text-charcoal"
                  >
                    <X className="h-4 w-4" />
                  </button>
                )}
              </div>

              <form onSubmit={handleSubmit} className="mt-6 space-y-5" noValidate>
                {/* Honeypot anti-spam field */}
                <div className="hidden" aria-hidden="true">
                  <label htmlFor="fb-website">Website</label>
                  <input
                    id="fb-website"
                    type="text"
                    tabIndex={-1}
                    autoComplete="off"
                    value={honeypot}
                    onChange={(e) => setHoneypot(e.target.value)}
                  />
                </div>

                <div className="grid gap-5 sm:grid-cols-2">
                  <div>
                    <label
                      htmlFor="fb-name"
                      className="mb-1.5 block text-[11px] font-medium uppercase tracking-[0.2em] text-charcoal/80"
                    >
                      Your Name <span className="text-status-rose">*</span>
                    </label>
                    <input
                      id="fb-name"
                      type="text"
                      required
                      maxLength={100}
                      value={customerName}
                      onChange={(e) => setCustomerName(e.target.value)}
                      placeholder="e.g. Dilshan & Kavindi"
                      className="w-full border border-beige-muted bg-white px-4 py-2.5 text-[14px] text-charcoal placeholder:text-graphite-muted/60 transition-colors focus:border-gold focus:outline-none focus:ring-1 focus:ring-gold"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="fb-email"
                      className="mb-1.5 block text-[11px] font-medium uppercase tracking-[0.2em] text-charcoal/80"
                    >
                      Email Address <span className="text-status-rose">*</span>
                    </label>
                    <input
                      id="fb-email"
                      type="email"
                      required
                      maxLength={160}
                      value={customerEmail}
                      onChange={(e) => setCustomerEmail(e.target.value)}
                      placeholder="you@example.com"
                      className="w-full border border-beige-muted bg-white px-4 py-2.5 text-[14px] text-charcoal placeholder:text-graphite-muted/60 transition-colors focus:border-gold focus:outline-none focus:ring-1 focus:ring-gold"
                    />
                  </div>
                </div>

                <div>
                  <div className="mb-1.5 flex items-center justify-between gap-2">
                    <label
                      htmlFor="fb-message"
                      className="block text-[11px] font-medium uppercase tracking-[0.2em] text-charcoal/80"
                    >
                      Your Feedback <span className="text-status-rose">*</span>
                    </label>
                    <span className="text-[11px] text-graphite-muted">
                      {message.length}/1000
                    </span>
                  </div>
                  <textarea
                    id="fb-message"
                    required
                    rows={4}
                    maxLength={1000}
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    placeholder="Tell us about your invitation experience with K & D Moments..."
                    className="w-full resize-y border border-beige-muted bg-white px-4 py-3 text-[14px] leading-relaxed text-charcoal placeholder:text-graphite-muted/60 transition-colors focus:border-gold focus:outline-none focus:ring-1 focus:ring-gold"
                  />
                </div>

                {submitError && (
                  <p className="border border-status-rose/30 bg-status-rose/10 px-4 py-2.5 text-[12.5px] text-status-rose">
                    {submitError}
                  </p>
                )}

                <div className="flex flex-col-reverse items-start justify-between gap-4 pt-1 sm:flex-row sm:items-center">
                  <p className="flex items-center gap-1.5 text-[11.5px] text-graphite-muted">
                    <Lock className="h-3.5 w-3.5 shrink-0 text-bronze" />
                    <span>Your email stays private and is never shown publicly.</span>
                  </p>

                  <button
                    type="submit"
                    disabled={submitting}
                    className="btn-primary w-full shrink-0 disabled:opacity-60 sm:w-auto"
                  >
                    {submitting ? (
                      <>
                        <Loader2 className="h-4 w-4 animate-spin" />
                        <span>Submitting...</span>
                      </>
                    ) : (
                      <>
                        <Send className="h-3.5 w-3.5" />
                        <span>Post Feedback</span>
                      </>
                    )}
                  </button>
                </div>
              </form>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* ==================== ALL FEEDBACKS POPUP MODAL ==================== */}
      <AnimatePresence>
        {modalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setModalOpen(false)}
              className="fixed inset-0 bg-charcoal/70 backdrop-blur-sm"
            />

            <motion.div
              initial={{ opacity: 0, y: 20, scale: 0.97 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 12, scale: 0.97 }}
              transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
              role="dialog"
              aria-modal="true"
              aria-label="All client reflections"
              className="relative z-10 flex max-h-[88vh] w-full max-w-3xl flex-col overflow-hidden border border-gold/50 bg-ivory-warm shadow-editorial"
            >
              {/* Modal Header */}
              <div className="flex flex-wrap items-start justify-between gap-4 border-b border-beige bg-ivory px-6 py-5 sm:px-8">
                <div>
                  <p className="eyebrow">Kind Words</p>
                  <h3 className="mt-1 font-serif text-3xl font-normal text-charcoal">
                    All Client <span className="italic text-bronze">Reflections</span>
                  </h3>
                  <p className="mt-1 text-[12.5px] text-graphite">
                    {feedbacks.length} {feedbacks.length === 1 ? 'story' : 'stories'} shared · Like
                    or dislike any reflection below.
                  </p>
                </div>

                <div className="flex items-center gap-3">
                  <div className="inline-flex border border-beige-muted bg-white p-0.5 text-[10.5px] font-medium uppercase tracking-[0.14em]">
                    <button
                      type="button"
                      onClick={() => setSortBy('newest')}
                      className={`px-3 py-1.5 transition-colors ${
                        sortBy === 'newest'
                          ? 'bg-charcoal text-ivory-warm'
                          : 'text-graphite hover:text-charcoal'
                      }`}
                    >
                      Newest
                    </button>
                    <button
                      type="button"
                      onClick={() => setSortBy('likes')}
                      className={`px-3 py-1.5 transition-colors ${
                        sortBy === 'likes'
                          ? 'bg-charcoal text-ivory-warm'
                          : 'text-graphite hover:text-charcoal'
                      }`}
                    >
                      Most Liked
                    </button>
                  </div>

                  <button
                    type="button"
                    onClick={() => setModalOpen(false)}
                    aria-label="Close feedbacks popup"
                    className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-charcoal/15 text-graphite transition-colors hover:border-gold hover:text-charcoal"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>
              </div>

              {/* Scrollable Feedback List */}
              <div className="flex-1 space-y-4 overflow-y-auto px-6 py-6 sm:px-8">
                {reactionError && (
                  <p className="border border-status-rose/30 bg-status-rose/10 px-4 py-2 text-[12.5px] text-status-rose">
                    {reactionError}
                  </p>
                )}

                {modalFeedbacks.map((item) => (
                  <FeedbackCard
                    key={item.id}
                    item={item}
                    onReact={handleReact}
                    busyId={busyReactionId}
                  />
                ))}
              </div>

              {/* Modal Footer */}
              <div className="flex flex-wrap items-center justify-between gap-3 border-t border-beige bg-ivory px-6 py-4 sm:px-8">
                <p className="text-[12px] text-graphite">
                  Have we crafted an invitation for your day?
                </p>
                <button
                  type="button"
                  onClick={handleOpenForm}
                  className="btn-primary py-2.5 text-[11px]"
                >
                  <MessageSquarePlus className="h-3.5 w-3.5" />
                  <span>Share Your Story</span>
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </section>
  );
}

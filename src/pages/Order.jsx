import { AnimatePresence, motion } from 'framer-motion';
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  Check,
  CheckCircle2,
  Clock,
  Download,
  ExternalLink,
  Mail,
  Phone,
  ShieldCheck,
  User,
} from 'lucide-react';
import { useMemo, useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { PageTransition } from '../components/PageTransition.jsx';
import { useCatalog } from '../hooks/useCatalog.jsx';
import { useOrders } from '../hooks/useOrders.jsx';
import { formatLKR } from '../utils/currency.js';
import { formatSriLankaDateTime } from '../utils/datetime.js';
import { orderSubmissionSchema } from '../utils/orderSchema.js';
import { getPhoneValidationMessage } from '../utils/phoneValidation.js';
import { getPackagePricing } from '../utils/pricing.js';
import { downloadOrderReceiptImage } from '../utils/receiptImage.js';

const STEPS = [
  { id: 1, label: 'Category' },
  { id: 2, label: 'Template' },
  { id: 3, label: 'Package' },
  { id: 4, label: 'Selection' },
  { id: 5, label: 'Your Details' },
  { id: 6, label: 'Review' },
  { id: 7, label: 'Confirmed' },
];

function createIdempotencyKey() {
  if (typeof crypto !== 'undefined' && crypto.randomUUID) return crypto.randomUUID();
  return `kdm-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
}

export function Order() {
  const { categories, templates, packages } = useCatalog();
  const { submitOrder } = useOrders();
  const [searchParams] = useSearchParams();

  const activeCategories = useMemo(
    () =>
      [...categories]
        .filter((c) => c.isActive)
        .sort((a, b) => (a.sortOrder ?? 99) - (b.sortOrder ?? 99)),
    [categories]
  );

  const activeTemplates = useMemo(() => templates.filter((t) => t.isActive), [templates]);
  const activePackages = useMemo(
    () =>
      [...packages]
        .filter((p) => p.isActive)
        .sort((a, b) => (a.sortOrder ?? 99) - (b.sortOrder ?? 99)),
    [packages]
  );

  // Resolve initial selections from query params
  const initialTemplate = activeTemplates.find((t) => t.slug === searchParams.get('template'));
  const initialCategory =
    activeCategories.find((c) => c.slug === searchParams.get('category')) ||
    (initialTemplate ? activeCategories.find((c) => c.id === initialTemplate.categoryId) : null);
  const initialPackage = activePackages.find((p) => p.slug === searchParams.get('package'));

  const initialStep =
    initialCategory && initialTemplate && initialPackage
      ? 4
      : initialCategory && initialTemplate
        ? 3
        : initialCategory
          ? 2
          : 1;

  const [step, setStep] = useState(initialStep);
  const [categoryId, setCategoryId] = useState(initialCategory?.id || '');
  const [templateId, setTemplateId] = useState(initialTemplate?.id || '');
  const [packageId, setPackageId] = useState(initialPackage?.id || '');

  const [customerName, setCustomerName] = useState('');
  const [phonePrimary, setPhonePrimary] = useState('');
  const [phoneSecondary, setPhoneSecondary] = useState('');
  const [customerEmail, setCustomerEmail] = useState('');
  const [additionalRequirements, setAdditionalRequirements] = useState('');
  const [honeypot, setHoneypot] = useState('');

  const [errors, setErrors] = useState({});
  const [submitError, setSubmitError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [confirmation, setConfirmation] = useState(null);
  const [downloading, setDownloading] = useState(false);
  const idempotencyKeyRef = useRef(createIdempotencyKey());

  const selectedCategory = activeCategories.find((c) => c.id === categoryId);
  const selectedTemplate = activeTemplates.find((t) => t.id === templateId);
  const selectedPackage = activePackages.find((p) => p.id === packageId);

  const templatesForCategory = useMemo(() => {
    if (!categoryId) return activeTemplates;
    return activeTemplates.filter((t) => t.categoryId === categoryId);
  }, [activeTemplates, categoryId]);

  const packagesForSelection = useMemo(() => {
    const categoryPkgIds = selectedCategory?.packageIds?.length
      ? selectedCategory.packageIds
      : null;
    return activePackages.filter((pkg) => {
      const catMatch = !categoryPkgIds || categoryPkgIds.includes(pkg.id);
      const tplMatch =
        !selectedTemplate?.availablePackageIds?.length ||
        selectedTemplate.availablePackageIds.includes(pkg.id);
      return catMatch && tplMatch;
    });
  }, [activePackages, selectedCategory, selectedTemplate]);

  const goTo = (nextStep) => {
    setSubmitError('');
    setStep(nextStep);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSelectCategory = (cat) => {
    setCategoryId(cat.id);
    if (selectedTemplate && selectedTemplate.categoryId !== cat.id) {
      setTemplateId('');
    }
    setPackageId('');
    goTo(2);
  };

  const handleSelectTemplate = (tpl) => {
    setTemplateId(tpl.id);
    if (!categoryId) setCategoryId(tpl.categoryId);
    setPackageId('');
    goTo(3);
  };

  const handleSelectPackage = (pkg) => {
    setPackageId(pkg.id);
    goTo(4);
  };

  const validateCustomerStep = () => {
    const next = {};
    if (customerName.trim().length < 2) {
      next.customerName = 'Please enter your full name.';
    }
    const primaryErr = getPhoneValidationMessage(phonePrimary, 'First contact phone number');
    if (primaryErr) next.phonePrimary = primaryErr;
    const secondaryErr = getPhoneValidationMessage(phoneSecondary, 'Second contact phone number');
    if (secondaryErr) next.phoneSecondary = secondaryErr;
    if (
      customerEmail.trim() &&
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(customerEmail.trim())
    ) {
      next.customerEmail = 'Please enter a valid email address or leave this blank.';
    }
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleContinueFromDetails = (e) => {
    e.preventDefault();
    if (!validateCustomerStep()) return;
    goTo(6);
  };

  const handleConfirmOrder = async () => {
    if (submitting) return;
    setSubmitError('');

    const payload = {
      idempotencyKey: idempotencyKeyRef.current,
      categoryId,
      templateId,
      packageId,
      customerName: customerName.trim(),
      phonePrimary: phonePrimary.trim(),
      phoneSecondary: phoneSecondary.trim(),
      customerEmail: customerEmail.trim(),
      additionalRequirements: additionalRequirements.trim(),
      honeypot,
    };

    const parsed = orderSubmissionSchema.safeParse(payload);
    if (!parsed.success) {
      const firstIssue = parsed.error.issues[0];
      setSubmitError(firstIssue?.message || 'Please check your order details and try again.');
      return;
    }

    setSubmitting(true);
    try {
      const selectedPricing = getPackagePricing(selectedPackage);
      const result = await submitOrder(parsed.data, {
        categoryTitle: selectedCategory?.title || 'Event',
        templateName: selectedTemplate?.name || 'Template',
        packageName: selectedPackage?.name || 'Package',
        packagePriceLkr: selectedPricing.effectivePrice,
      });
      setConfirmation(result);
      setStep(7);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (err) {
      setSubmitError(err?.message || 'Unable to place your order right now. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDownloadReceipt = async () => {
    if (!confirmation || downloading) return;
    setDownloading(true);
    try {
      await downloadOrderReceiptImage(confirmation);
    } catch {
      // ignore download error gracefully
    } finally {
      setDownloading(false);
    }
  };

  const handleStartNewOrder = () => {
    idempotencyKeyRef.current = createIdempotencyKey();
    setConfirmation(null);
    setCategoryId('');
    setTemplateId('');
    setPackageId('');
    setCustomerName('');
    setPhonePrimary('');
    setPhoneSecondary('');
    setCustomerEmail('');
    setAdditionalRequirements('');
    setErrors({});
    setSubmitError('');
    goTo(1);
  };

  const inputClass = (hasError) =>
    `w-full border bg-white px-4 py-3.5 text-[16px] text-charcoal placeholder:text-graphite-muted/60 transition-colors focus:outline-none focus:ring-1 sm:py-3 sm:text-[14.5px] ${
      hasError
        ? 'border-status-rose focus:border-status-rose focus:ring-status-rose'
        : 'border-beige-muted focus:border-gold focus:ring-gold'
    }`;

  return (
    <PageTransition>
      <section className="paper-surface min-h-[85vh] pb-20 pt-24 sm:pb-24 sm:pt-32 lg:pb-28 lg:pt-40">
        <div className="container-editorial max-w-5xl">
          {/* Header */}
          <div className="text-center">
            <p className="eyebrow">No Account Required</p>
            <h1 className="mt-2 font-serif text-[2.4rem] font-normal leading-tight text-charcoal sm:mt-3 sm:text-5xl">
              Place Your <span className="italic text-bronze">Order</span>
            </h1>
            <p className="mx-auto mt-2.5 max-w-xl text-[13.5px] leading-relaxed text-graphite sm:mt-3 sm:text-[14.5px]">
              Choose your design, pick a package, and share two contact numbers.
            </p>
          </div>

          {/* Step Indicator: sleek progress bar on mobile, full stepper on tablet/desktop */}
          {step < 7 && (
            <div className="mt-7 sm:mt-10">
              {/* Mobile Progress Bar */}
              <div className="sm:hidden">
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <p className="text-[10px] font-medium uppercase tracking-[0.22em] text-bronze">
                      Step {step} of 6
                    </p>
                    <p className="font-serif text-xl text-charcoal">
                      {STEPS[step - 1]?.label}
                    </p>
                  </div>
                  {step > 1 && (
                    <button
                      type="button"
                      onClick={() => goTo(step - 1)}
                      className="inline-flex items-center gap-1 rounded-full border border-beige-muted bg-ivory-warm px-3.5 py-1.5 text-[10.5px] font-medium uppercase tracking-[0.16em] text-charcoal active:border-gold"
                    >
                      <ArrowLeft className="h-3 w-3" /> Back
                    </button>
                  )}
                </div>
                <div className="mt-3 h-1.5 w-full overflow-hidden rounded-full bg-beige">
                  <div
                    className="h-full rounded-full bg-gold transition-all duration-300"
                    style={{ width: `${(step / 6) * 100}%` }}
                  />
                </div>
                {(selectedCategory || selectedTemplate) && step >= 2 && step <= 3 && (
                  <p className="mt-2.5 truncate text-[11.5px] text-graphite">
                    Selected:{' '}
                    <span className="font-medium text-charcoal">
                      {selectedCategory?.title}
                      {selectedTemplate && step === 3 ? ` · ${selectedTemplate.name}` : ''}
                    </span>
                  </p>
                )}
              </div>

              {/* Desktop/Tablet Stepper */}
              <div className="hidden overflow-x-auto pb-2 sm:block">
                <ol className="mx-auto flex min-w-[540px] max-w-3xl items-center justify-between gap-2">
                  {STEPS.slice(0, 6).map((s, idx) => {
                    const done = step > s.id;
                    const active = step === s.id;
                    const canJump = done;
                    return (
                      <li key={s.id} className="flex flex-1 items-center">
                        <button
                          type="button"
                          disabled={!canJump}
                          onClick={() => canJump && goTo(s.id)}
                          className={`flex flex-col items-center gap-1.5 transition-opacity ${
                            canJump ? 'cursor-pointer' : 'cursor-default'
                          }`}
                        >
                          <span
                            className={`flex h-8 w-8 items-center justify-center rounded-full border text-[11px] font-medium transition-colors ${
                              done
                                ? 'border-gold bg-gold text-charcoal'
                                : active
                                  ? 'border-charcoal bg-charcoal text-gold-light'
                                  : 'border-beige-muted bg-ivory-warm text-graphite-muted'
                            }`}
                          >
                            {done ? <Check className="h-3.5 w-3.5" /> : s.id}
                          </span>
                          <span
                            className={`whitespace-nowrap text-[10px] font-medium uppercase tracking-[0.16em] ${
                              active || done ? 'text-charcoal' : 'text-graphite-muted'
                            }`}
                          >
                            {s.label}
                          </span>
                        </button>
                        {idx < 5 && (
                          <span
                            className={`mx-2 mb-5 h-px flex-1 ${
                              step > s.id ? 'bg-gold' : 'bg-beige-muted'
                            }`}
                          />
                        )}
                      </li>
                    );
                  })}
                </ol>
              </div>
            </div>
          )}

          {/* Step Body */}
          <div className="mt-7 sm:mt-10">
            <AnimatePresence mode="wait">
              {/* STEP 1: CATEGORY */}
              {step === 1 && (
                <motion.div
                  key="step-1"
                  initial={{ opacity: 0, y: 14 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  transition={{ duration: 0.3 }}
                >
                  <div className="mb-5 sm:mb-6">
                    <h2 className="font-serif text-[1.7rem] text-charcoal sm:text-3xl">
                      Choose an Event <span className="italic text-bronze">Category</span>
                    </h2>
                  </div>
                  <div className="grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-4">
                    {activeCategories.map((cat) => {
                      const active = cat.id === categoryId;
                      return (
                        <button
                          key={cat.id}
                          type="button"
                          onClick={() => handleSelectCategory(cat)}
                          className={`group flex flex-col overflow-hidden border text-left transition-all duration-300 ${
                            active
                              ? 'border-gold bg-ivory-warm ring-1 ring-gold shadow-editorial'
                              : 'border-beige-muted bg-ivory-warm hover:border-gold hover:shadow-card'
                          }`}
                        >
                          <div className="relative aspect-[3/4] w-full overflow-hidden bg-beige/40 sm:aspect-[4/3]">
                            <img
                              src={cat.coverImage}
                              alt={cat.title}
                              className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                            />
                            <div className="absolute inset-0 bg-gradient-to-t from-charcoal/70 via-transparent to-transparent sm:hidden" />
                            <h3 className="absolute inset-x-2.5 bottom-2.5 font-serif text-[16.5px] leading-snug text-ivory-warm sm:hidden">
                              {cat.title}
                            </h3>
                          </div>
                          <div className="hidden flex-1 flex-col p-4 sm:flex">
                            <h3 className="font-serif text-xl leading-snug text-charcoal">
                              {cat.title}
                            </h3>
                            <span className="mt-2 inline-flex items-center gap-1 text-[10.5px] font-medium uppercase tracking-[0.18em] text-bronze">
                              Select <ArrowRight className="h-3 w-3" />
                            </span>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </motion.div>
              )}

              {/* STEP 2: TEMPLATE */}
              {step === 2 && (
                <motion.div
                  key="step-2"
                  initial={{ opacity: 0, y: 14 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  transition={{ duration: 0.3 }}
                >
                  <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
                    <div>
                      <p className="text-[11px] uppercase tracking-[0.2em] text-bronze">
                        {selectedCategory?.title || 'All Categories'}
                      </p>
                      <h2 className="mt-1 font-serif text-3xl text-charcoal">
                        2. Select Your <span className="italic text-bronze">Template</span>
                      </h2>
                    </div>
                    <button
                      type="button"
                      onClick={() => goTo(1)}
                      className="inline-flex items-center gap-1.5 text-[11px] font-medium uppercase tracking-[0.18em] text-graphite hover:text-bronze"
                    >
                      <ArrowLeft className="h-3.5 w-3.5" /> Change Category
                    </button>
                  </div>

                  {templatesForCategory.length === 0 ? (
                    <div className="border border-beige-muted bg-ivory-warm px-6 py-16 text-center">
                      <p className="font-serif text-2xl text-charcoal">
                        No templates available in {selectedCategory?.title} yet
                      </p>
                      <button
                        type="button"
                        onClick={() => goTo(1)}
                        className="btn-secondary mt-6"
                      >
                        Choose Another Category
                      </button>
                    </div>
                  ) : (
                    <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                      {templatesForCategory.map((tpl) => {
                        const active = tpl.id === templateId;
                        return (
                          <div
                            key={tpl.id}
                            className={`flex flex-col overflow-hidden border bg-ivory-warm transition-all ${
                              active
                                ? 'border-gold ring-1 ring-gold shadow-editorial'
                                : 'border-beige-muted hover:border-gold hover:shadow-card'
                            }`}
                          >
                            <div className="aspect-[4/3] overflow-hidden bg-beige/40">
                              <img
                                src={tpl.previewImage}
                                alt={tpl.name}
                                className="h-full w-full object-cover"
                              />
                            </div>
                            <div className="flex flex-1 flex-col p-5">
                              <h3 className="font-serif text-2xl text-charcoal">{tpl.name}</h3>
                              <p className="mt-2 line-clamp-2 flex-1 text-[13px] text-graphite">
                                {tpl.shortDescription}
                              </p>
                              <div className="mt-5 flex items-center gap-2">
                                <Link
                                  to={`/templates/${tpl.slug}`}
                                  target="_blank"
                                  rel="noreferrer"
                                  className="inline-flex items-center justify-center gap-1 rounded-full border border-charcoal/20 px-3.5 py-2 text-[10.5px] font-medium uppercase tracking-[0.16em] text-charcoal hover:border-gold"
                                >
                                  Preview <ExternalLink className="h-3 w-3" />
                                </Link>
                                <button
                                  type="button"
                                  onClick={() => handleSelectTemplate(tpl)}
                                  className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-full bg-charcoal px-4 py-2 text-[10.5px] font-medium uppercase tracking-[0.16em] text-ivory-warm hover:bg-bronze-deep"
                                >
                                  {active ? 'Selected' : 'Choose'} <ArrowRight className="h-3 w-3" />
                                </button>
                              </div>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </motion.div>
              )}

              {/* STEP 3: PACKAGE */}
              {step === 3 && (
                <motion.div
                  key="step-3"
                  initial={{ opacity: 0, y: 14 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  transition={{ duration: 0.3 }}
                >
                  <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
                    <div>
                      <p className="text-[11px] uppercase tracking-[0.2em] text-bronze">
                        {selectedCategory?.title} · {selectedTemplate?.name}
                      </p>
                      <h2 className="mt-1 font-serif text-3xl text-charcoal">
                        3. Select Your <span className="italic text-bronze">Package</span>
                      </h2>
                    </div>
                    <button
                      type="button"
                      onClick={() => goTo(2)}
                      className="inline-flex items-center gap-1.5 text-[11px] font-medium uppercase tracking-[0.18em] text-graphite hover:text-bronze"
                    >
                      <ArrowLeft className="h-3.5 w-3.5" /> Change Template
                    </button>
                  </div>

                  <div className="grid gap-6 lg:grid-cols-3">
                    {(packagesForSelection.length ? packagesForSelection : activePackages).map(
                      (pkg, idx) => {
                        const isDark = pkg.theme
                          ? pkg.theme === 'dark'
                          : Boolean(pkg.isHighlighted);
                        const selected = pkg.id === packageId;

                        return (
                          <div
                            key={pkg.id}
                            className={`relative flex flex-col border p-7 transition-all ${
                              isDark
                                ? 'border-gold bg-charcoal text-ivory-warm shadow-editorial'
                                : 'border-beige-muted bg-ivory-warm text-charcoal hover:border-gold'
                            } ${selected ? 'ring-2 ring-gold' : ''}`}
                          >
                            {pkg.isHighlighted && (
                              <span className="absolute -top-3 left-6 bg-gold px-3 py-0.5 text-[10px] font-semibold uppercase tracking-[0.2em] text-charcoal">
                                Most Chosen
                              </span>
                            )}
                            <p
                              className={`text-[10.5px] uppercase tracking-[0.22em] ${
                                isDark ? 'text-gold-light' : 'text-bronze'
                              }`}
                            >
                              Tier 0{idx + 1}
                            </p>
                            <h3 className="mt-1.5 font-serif text-3xl">{pkg.name}</h3>
                            {selectedCategory?.title && (
                              <p
                                className={`mt-1 text-[10.5px] font-medium uppercase tracking-[0.2em] ${
                                  isDark ? 'text-gold-light/80' : 'text-bronze'
                                }`}
                              >
                                {selectedCategory.title}
                              </p>
                            )}

                            <div
                              className={`my-5 border-y py-4 ${
                                isDark ? 'border-ivory-warm/15' : 'border-beige'
                              }`}
                            >
                              {(() => {
                                const pr = getPackagePricing(pkg);
                                if (pr.normalPrice <= 0) {
                                  return <p className="font-serif text-xl italic">Custom LKR Pricing</p>;
                                }
                                if (pr.hasOffer) {
                                  return (
                                    <div>
                                      <div className="mb-1.5 flex items-center gap-2">
                                        <span
                                          className={`text-[13px] line-through ${
                                            isDark ? 'text-ivory/50' : 'text-graphite-muted'
                                          }`}
                                        >
                                          {formatLKR(pr.normalPrice)}
                                        </span>
                                        <span
                                          className={`rounded-full px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-[0.12em] ${
                                            isDark
                                              ? 'bg-gold text-charcoal'
                                              : 'bg-charcoal text-gold-light'
                                          }`}
                                        >
                                          {pr.discountPercent}% OFF
                                        </span>
                                      </div>
                                      <p className="font-serif text-3xl leading-none">
                                        {formatLKR(pr.offerPrice)}
                                      </p>
                                    </div>
                                  );
                                }
                                return <p className="font-serif text-3xl">{formatLKR(pr.normalPrice)}</p>;
                              })()}
                            </div>

                            <ul className="flex-1 space-y-2.5 text-[13px]">
                              {(pkg.features || []).map((f) => (
                                <li key={f} className="flex items-start gap-2.5">
                                  <Check
                                    className={`mt-0.5 h-3.5 w-3.5 shrink-0 ${
                                      isDark ? 'text-gold-light' : 'text-bronze'
                                    }`}
                                  />
                                  <span className={isDark ? 'text-ivory/85' : 'text-charcoal/85'}>
                                    {f}
                                  </span>
                                </li>
                              ))}
                            </ul>

                            <p
                              className={`mt-5 flex items-center gap-2 text-[12px] ${
                                isDark ? 'text-gold-light/85' : 'text-graphite-muted'
                              }`}
                            >
                              <Clock className="h-3.5 w-3.5 shrink-0" />
                              <span>{pkg.deliveryDetails}</span>
                            </p>

                            <button
                              type="button"
                              onClick={() => handleSelectPackage(pkg)}
                              className={`mt-6 w-full ${isDark ? 'btn-gold' : 'btn-primary'}`}
                            >
                              Select {pkg.name}
                            </button>
                          </div>
                        );
                      }
                    )}
                  </div>
                </motion.div>
              )}

              {/* STEP 4: SELECTED TEMPLATE & PACKAGE SUMMARY */}
              {step === 4 && (
                <motion.div
                  key="step-4"
                  initial={{ opacity: 0, y: 14 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  transition={{ duration: 0.3 }}
                  className="mx-auto max-w-3xl"
                >
                  <h2 className="font-serif text-3xl text-charcoal">
                    4. Your Selected <span className="italic text-bronze">Suite</span>
                  </h2>
                  <p className="mt-1 text-[13.5px] text-graphite">
                    Please confirm your template and package before entering your contact details.
                  </p>

                  <div className="mt-6 grid overflow-hidden border border-gold/45 bg-ivory-warm sm:grid-cols-12">
                    <div className="sm:col-span-5">
                      <img
                        src={selectedTemplate?.previewImage || '/images/hero-suite.jpg'}
                        alt={selectedTemplate?.name}
                        className="h-full min-h-[220px] w-full object-cover"
                      />
                    </div>
                    <div className="flex flex-col justify-between p-5 sm:col-span-7 sm:p-7">
                      <div className="space-y-4">
                        <div>
                          <p className="text-[10.5px] uppercase tracking-[0.22em] text-bronze">
                            {selectedCategory?.title}
                          </p>
                          <h3 className="mt-1 font-serif text-3xl text-charcoal">
                            {selectedTemplate?.name}
                          </h3>
                        </div>
                        <div className="border-t border-beige pt-4">
                          <p className="text-[11px] uppercase tracking-[0.2em] text-graphite-muted">
                            Selected Package
                          </p>
                          <div className="mt-1 flex items-baseline justify-between gap-3">
                            <div>
                              <p className="font-serif text-2xl text-charcoal">
                                {selectedPackage?.name}
                              </p>
                              <p className="text-[10.5px] uppercase tracking-[0.18em] text-bronze">
                                {selectedCategory?.title}
                              </p>
                            </div>
                            <div className="text-right">
                              {(() => {
                                const pr = getPackagePricing(selectedPackage);
                                if (pr.normalPrice <= 0) {
                                  return <p className="font-serif text-2xl text-bronze-deep">Custom LKR</p>;
                                }
                                if (pr.hasOffer) {
                                  return (
                                    <div>
                                      <p className="font-serif text-2xl leading-tight text-bronze-deep">
                                        {formatLKR(pr.offerPrice)}
                                      </p>
                                      <p className="mt-0.5 flex items-center justify-end gap-1.5 text-[11px]">
                                        <span className="text-graphite-muted line-through">
                                          {formatLKR(pr.normalPrice)}
                                        </span>
                                        <span className="rounded-full bg-charcoal px-2 py-0.5 text-[9.5px] font-semibold uppercase tracking-[0.1em] text-gold-light">
                                          {pr.discountPercent}% OFF
                                        </span>
                                      </p>
                                    </div>
                                  );
                                }
                                return <p className="font-serif text-2xl text-bronze-deep">{formatLKR(pr.normalPrice)}</p>;
                              })()}
                            </div>
                          </div>
                          <p className="mt-2 text-[12.5px] text-graphite">
                            {selectedPackage?.deliveryDetails}
                          </p>
                        </div>
                      </div>

                      <div className="mt-6 flex flex-col-reverse gap-2.5 sm:mt-7 sm:flex-row sm:items-center sm:gap-3">
                        <button
                          type="button"
                          onClick={() => goTo(3)}
                          className="btn-secondary w-full sm:flex-1"
                        >
                          <ArrowLeft className="h-4 w-4" /> Edit Selection
                        </button>
                        <button
                          type="button"
                          onClick={() => goTo(5)}
                          className="btn-primary w-full sm:flex-1"
                        >
                          Continue <ArrowRight className="h-4 w-4" />
                        </button>
                      </div>
                    </div>
                  </div>
                </motion.div>
              )}

              {/* STEP 5: CUSTOMER DETAILS */}
              {step === 5 && (
                <motion.div
                  key="step-5"
                  initial={{ opacity: 0, y: 14 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  transition={{ duration: 0.3 }}
                  className="mx-auto max-w-2xl"
                >
                  <h2 className="font-serif text-3xl text-charcoal">
                    5. Your Contact <span className="italic text-bronze">Details</span>
                  </h2>
                  <p className="mt-1 text-[13.5px] text-graphite">
                    No account needed. Both contact phone numbers are required so our studio can
                    reach you reliably regarding your digital invitation.
                  </p>

                  <form
                    onSubmit={handleContinueFromDetails}
                    className="mt-5 space-y-5 border border-beige-muted bg-ivory-warm p-5 sm:mt-6 sm:p-8"
                    noValidate
                  >
                    {/* Honeypot (hidden from real users) */}
                    <div className="hidden" aria-hidden="true">
                      <label htmlFor="website-field">Leave empty</label>
                      <input
                        id="website-field"
                        type="text"
                        tabIndex={-1}
                        autoComplete="off"
                        value={honeypot}
                        onChange={(e) => setHoneypot(e.target.value)}
                      />
                    </div>

                    <div className="space-y-1.5">
                      <label
                        htmlFor="customer-name"
                        className="flex items-center gap-2 text-[11px] font-medium uppercase tracking-[0.2em] text-charcoal/85"
                      >
                        <User className="h-3.5 w-3.5 text-bronze" />
                        Full Name <span className="text-status-rose">*</span>
                      </label>
                      <input
                        id="customer-name"
                        type="text"
                        autoComplete="name"
                        value={customerName}
                        onChange={(e) => {
                          setCustomerName(e.target.value);
                          setErrors((p) => ({ ...p, customerName: undefined }));
                        }}
                        placeholder="e.g., Kavindi Perera"
                        className={inputClass(errors.customerName)}
                      />
                      {errors.customerName && (
                        <p className="text-[12px] text-status-rose">{errors.customerName}</p>
                      )}
                    </div>

                    <div className="grid gap-5 sm:grid-cols-2">
                      <div className="space-y-1.5">
                        <label
                          htmlFor="phone-primary"
                          className="flex items-center gap-2 text-[11px] font-medium uppercase tracking-[0.2em] text-charcoal/85"
                        >
                          <Phone className="h-3.5 w-3.5 text-bronze" />
                          First Contact Number <span className="text-status-rose">*</span>
                        </label>
                        <input
                          id="phone-primary"
                          type="tel"
                          inputMode="tel"
                          autoComplete="tel"
                          value={phonePrimary}
                          onChange={(e) => {
                            setPhonePrimary(e.target.value);
                            setErrors((p) => ({ ...p, phonePrimary: undefined }));
                          }}
                          placeholder="077 123 4567 or +94..."
                          className={inputClass(errors.phonePrimary)}
                        />
                        {errors.phonePrimary && (
                          <p className="text-[12px] text-status-rose">{errors.phonePrimary}</p>
                        )}
                      </div>

                      <div className="space-y-1.5">
                        <label
                          htmlFor="phone-secondary"
                          className="flex items-center gap-2 text-[11px] font-medium uppercase tracking-[0.2em] text-charcoal/85"
                        >
                          <Phone className="h-3.5 w-3.5 text-bronze" />
                          Second Contact Number <span className="text-status-rose">*</span>
                        </label>
                        <input
                          id="phone-secondary"
                          type="tel"
                          inputMode="tel"
                          autoComplete="tel"
                          value={phoneSecondary}
                          onChange={(e) => {
                            setPhoneSecondary(e.target.value);
                            setErrors((p) => ({ ...p, phoneSecondary: undefined }));
                          }}
                          placeholder="071 234 5678 or +94..."
                          className={inputClass(errors.phoneSecondary)}
                        />
                        {errors.phoneSecondary && (
                          <p className="text-[12px] text-status-rose">{errors.phoneSecondary}</p>
                        )}
                      </div>
                    </div>

                    <div className="space-y-1.5">
                      <label
                        htmlFor="customer-email"
                        className="flex items-center gap-2 text-[11px] font-medium uppercase tracking-[0.2em] text-charcoal/85"
                      >
                        <Mail className="h-3.5 w-3.5 text-bronze" />
                        Email Address <span className="text-graphite-muted">(Optional)</span>
                      </label>
                      <input
                        id="customer-email"
                        type="email"
                        inputMode="email"
                        autoComplete="email"
                        value={customerEmail}
                        onChange={(e) => {
                          setCustomerEmail(e.target.value);
                          setErrors((p) => ({ ...p, customerEmail: undefined }));
                        }}
                        placeholder="you@example.com"
                        className={inputClass(errors.customerEmail)}
                      />
                      {errors.customerEmail && (
                        <p className="text-[12px] text-status-rose">{errors.customerEmail}</p>
                      )}
                    </div>

                    <div className="space-y-1.5">
                      <label
                        htmlFor="additional-requirements"
                        className="block text-[11px] font-medium uppercase tracking-[0.2em] text-charcoal/85"
                      >
                        Additional Requirements / Special Instructions{' '}
                        <span className="text-graphite-muted">(Optional)</span>
                      </label>
                      <textarea
                        id="additional-requirements"
                        rows={3}
                        value={additionalRequirements}
                        onChange={(e) => setAdditionalRequirements(e.target.value)}
                        placeholder="Event date, preferred colour accents, special wording requests…"
                        className={inputClass(false)}
                      />
                    </div>

                    <div className="flex items-center gap-2 border-t border-beige pt-4 text-[12px] text-graphite-muted">
                      <ShieldCheck className="h-4 w-4 shrink-0 text-status-sage" />
                      <span>
                        Your phone numbers are kept strictly private and used only to confirm and
                        complete your order.
                      </span>
                    </div>

                    <div className="flex flex-col-reverse gap-2.5 pt-2 sm:flex-row sm:items-center sm:justify-between sm:gap-3">
                      <button
                        type="button"
                        onClick={() => goTo(4)}
                        className="btn-secondary w-full sm:w-auto"
                      >
                        <ArrowLeft className="h-4 w-4" /> Back
                      </button>
                      <button type="submit" className="btn-primary w-full sm:w-auto">
                        Review Summary <ArrowRight className="h-4 w-4" />
                      </button>
                    </div>
                  </form>
                </motion.div>
              )}

              {/* STEP 6: COMPLETE ORDER SUMMARY */}
              {step === 6 && (
                <motion.div
                  key="step-6"
                  initial={{ opacity: 0, y: 14 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  transition={{ duration: 0.3 }}
                  className="mx-auto max-w-3xl"
                >
                  <h2 className="font-serif text-3xl text-charcoal">
                    6. Review &amp; Confirm <span className="italic text-bronze">Order</span>
                  </h2>
                  <p className="mt-1 text-[13.5px] text-graphite">
                    Double-check every detail below before submitting your order.
                  </p>

                  {submitError && (
                    <div
                      role="alert"
                      className="mt-5 flex items-start gap-3 border border-status-rose/40 bg-status-rose/5 px-5 py-3.5 text-[13px] text-status-rose"
                    >
                      <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                      <span>{submitError}</span>
                    </div>
                  )}

                  <div className="mt-5 space-y-6 border border-gold/45 bg-ivory-warm p-5 sm:mt-6 sm:p-8">
                    <div className="grid gap-6 sm:grid-cols-2">
                      <div className="space-y-3 border-b border-beige pb-5 sm:border-b-0 sm:border-r sm:pb-0 sm:pr-6">
                        <p className="text-[10.5px] font-medium uppercase tracking-[0.22em] text-bronze">
                          Selected Suite
                        </p>
                        <div>
                          <p className="text-[11.5px] text-graphite-muted">Event Category</p>
                          <p className="font-serif text-xl text-charcoal">
                            {selectedCategory?.title}
                          </p>
                        </div>
                        <div>
                          <p className="text-[11.5px] text-graphite-muted">Template</p>
                          <p className="font-serif text-xl text-charcoal">
                            {selectedTemplate?.name}
                          </p>
                        </div>
                        <div>
                          <p className="text-[11.5px] text-graphite-muted">Package</p>
                          <p className="font-serif text-xl text-charcoal">
                            {selectedPackage?.name}
                          </p>
                        </div>
                        <div className="border-t border-beige pt-3">
                          <p className="text-[11.5px] text-graphite-muted">Package Price</p>
                          {(() => {
                            const pr = getPackagePricing(selectedPackage);
                            if (pr.normalPrice <= 0) {
                              return <p className="font-serif text-3xl text-bronze-deep">Custom LKR Pricing</p>;
                            }
                            if (pr.hasOffer) {
                              return (
                                <div>
                                  <div className="mt-0.5 flex items-center gap-2">
                                    <span className="text-[13.5px] text-graphite-muted line-through">
                                      {formatLKR(pr.normalPrice)}
                                    </span>
                                    <span className="rounded-full bg-charcoal px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-[0.12em] text-gold-light">
                                      {pr.discountPercent}% OFF
                                    </span>
                                  </div>
                                  <p className="mt-0.5 font-serif text-3xl text-bronze-deep">
                                    {formatLKR(pr.offerPrice)}
                                  </p>
                                </div>
                              );
                            }
                            return <p className="font-serif text-3xl text-bronze-deep">{formatLKR(pr.normalPrice)}</p>;
                          })()}
                        </div>
                      </div>

                      <div className="space-y-3">
                        <p className="text-[10.5px] font-medium uppercase tracking-[0.22em] text-bronze">
                          Customer Information
                        </p>
                        <div>
                          <p className="text-[11.5px] text-graphite-muted">Full Name</p>
                          <p className="text-[15px] font-medium text-charcoal">{customerName}</p>
                        </div>
                        <div>
                          <p className="text-[11.5px] text-graphite-muted">First Contact Number</p>
                          <p className="text-[15px] font-medium text-charcoal">{phonePrimary}</p>
                        </div>
                        <div>
                          <p className="text-[11.5px] text-graphite-muted">Second Contact Number</p>
                          <p className="text-[15px] font-medium text-charcoal">{phoneSecondary}</p>
                        </div>
                        {customerEmail && (
                          <div>
                            <p className="text-[11.5px] text-graphite-muted">Email</p>
                            <p className="break-all text-[14px] text-charcoal">{customerEmail}</p>
                          </div>
                        )}
                        {additionalRequirements && (
                          <div>
                            <p className="text-[11.5px] text-graphite-muted">
                              Additional Requirements
                            </p>
                            <p className="text-[13.5px] leading-relaxed text-graphite">
                              {additionalRequirements}
                            </p>
                          </div>
                        )}
                      </div>
                    </div>

                    <div className="flex flex-col-reverse gap-2.5 border-t border-beige pt-5 sm:flex-row sm:items-center sm:justify-between sm:gap-3 sm:pt-6">
                      <button
                        type="button"
                        disabled={submitting}
                        onClick={() => goTo(5)}
                        className="btn-secondary w-full sm:w-auto"
                      >
                        <ArrowLeft className="h-4 w-4" /> Edit Details
                      </button>
                      <button
                        type="button"
                        disabled={submitting}
                        onClick={handleConfirmOrder}
                        className="btn-primary w-full disabled:opacity-60 sm:w-auto sm:min-w-[210px]"
                      >
                        {submitting ? 'Submitting Order…' : 'Confirm & Place Order'}
                        {!submitting && <Check className="h-4 w-4" />}
                      </button>
                    </div>
                  </div>
                </motion.div>
              )}

              {/* STEP 7: CONFIRMATION */}
              {step === 7 && confirmation && (
                <motion.div
                  key="step-7"
                  initial={{ opacity: 0, scale: 0.98, y: 14 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  transition={{ duration: 0.45 }}
                  className="mx-auto max-w-2xl border border-gold bg-ivory-warm p-6 text-center shadow-editorial sm:p-12"
                >
                  <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full border border-gold bg-gold-soft/60 text-bronze-deep">
                    <CheckCircle2 className="h-7 w-7 stroke-[1.6]" />
                  </div>
                  <p className="eyebrow mt-6">Order Received</p>
                  <h2 className="mt-2 font-serif text-4xl font-normal text-charcoal sm:text-5xl">
                    Thank You, <span className="italic text-bronze">{confirmation.summary.customerName}</span>
                  </h2>
                  <p className="mt-3 text-[14.5px] leading-relaxed text-graphite">
                    Your digital invitation order has been received. One of our representatives will
                    contact you shortly on the phone numbers you provided to confirm the details.
                  </p>

                  <div className="mx-auto my-7 max-w-sm border border-gold/50 bg-charcoal px-6 py-5 text-ivory-warm">
                    <p className="text-[10px] uppercase tracking-[0.26em] text-gold-light">
                      Order Reference Number
                    </p>
                    <p className="mt-1 font-serif text-4xl tracking-[0.06em] text-ivory-warm">
                      {confirmation.orderRef}
                    </p>
                    <p className="mt-2 text-[11.5px] text-ivory/60">
                      {formatSriLankaDateTime(confirmation.createdAt)} (Sri Lanka Time)
                    </p>
                  </div>

                  <div className="space-y-2 border-y border-beige py-5 text-left text-[13.5px]">
                    <div className="flex justify-between gap-4">
                      <span className="text-graphite-muted">Category</span>
                      <span className="font-medium text-charcoal">
                        {confirmation.summary.categoryTitle}
                      </span>
                    </div>
                    <div className="flex justify-between gap-4">
                      <span className="text-graphite-muted">Template</span>
                      <span className="font-medium text-charcoal">
                        {confirmation.summary.templateName}
                      </span>
                    </div>
                    <div className="flex justify-between gap-4">
                      <span className="text-graphite-muted">Package</span>
                      <span className="font-medium text-charcoal">
                        {confirmation.summary.packageName}
                      </span>
                    </div>
                    <div className="flex justify-between gap-4">
                      <span className="text-graphite-muted">Package Price</span>
                      <span className="font-medium text-bronze-deep">
                        {confirmation.summary.packagePriceLkr > 0
                          ? formatLKR(confirmation.summary.packagePriceLkr)
                          : 'Custom LKR'}
                      </span>
                    </div>
                    <div className="flex justify-between gap-4">
                      <span className="text-graphite-muted">Contact Numbers</span>
                      <span className="text-right font-medium text-charcoal">
                        {confirmation.summary.phonePrimary} / {confirmation.summary.phoneSecondary}
                      </span>
                    </div>
                  </div>

                  <div className="mt-8 flex flex-col items-stretch justify-center gap-3 sm:flex-row sm:flex-wrap sm:items-center">
                    <button
                      type="button"
                      disabled={downloading}
                      onClick={handleDownloadReceipt}
                      className="btn-gold w-full disabled:opacity-60 sm:w-auto"
                    >
                      <Download className="h-4 w-4" />
                      <span>{downloading ? 'Preparing Image…' : 'Download Receipt Image'}</span>
                    </button>
                    <Link to="/" className="btn-primary w-full sm:w-auto">
                      Return Home
                    </Link>
                    <button
                      type="button"
                      onClick={handleStartNewOrder}
                      className="btn-secondary w-full sm:w-auto"
                    >
                      Place Another Order
                    </button>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </section>
    </PageTransition>
  );
}

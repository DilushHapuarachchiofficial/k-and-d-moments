import { PageTransition } from '../components/PageTransition.jsx';
import { SITE_CONFIG } from '../data/siteConfig.js';

export function Terms() {
  return (
    <PageTransition>
      <section className="bg-ivory-warm pb-24 pt-36 lg:pt-44">
        <div className="container-editorial max-w-3xl">
          <p className="eyebrow">Legal · Updated {SITE_CONFIG.legalUpdatedDate}</p>
          <h1 className="mt-4 font-serif text-5xl font-normal text-charcoal">
            Terms &amp; <span className="italic text-bronze">Conditions</span>
          </h1>
          <div className="editorial-divider my-8" />
          <div className="space-y-6 text-[15px] leading-[1.85] text-graphite">
            <p>
              Welcome to <strong className="text-charcoal">{SITE_CONFIG.brandName}</strong>, a
              creative experience by {SITE_CONFIG.parentBusiness}. By submitting an order through
              our platform, you agree to the terms below.
            </p>
            <h2 className="font-serif text-2xl text-charcoal">1. Order Confirmation &amp; Pricing</h2>
            <p>
              Submitting an order request records your chosen category, template, and package price
              snapshot in Sri Lankan Rupees (LKR). Our studio will contact you using your provided
              phone numbers to confirm full event details and final timeline before production
              begins.
            </p>
            <h2 className="font-serif text-2xl text-charcoal">2. Revisions &amp; Completion Time</h2>
            <p>
              Included revision rounds and estimated turnaround times depend on the selected
              package. Customers are encouraged to review all names, dates, times, and venue links
              carefully before final digital approval.
            </p>
            <h2 className="font-serif text-2xl text-charcoal">3. Digital Format &amp; Creative Ownership</h2>
            <p>
              All creations are provided exclusively in digital format (digital invitations and
              digital thank you cards). Original layout structures and typography systems remain the
              creative property of {SITE_CONFIG.parentBusiness}. Finalised digital designs are
              licensed for private event sharing.
            </p>
            <h2 className="font-serif text-2xl text-charcoal">4. Contact</h2>
            <p>
              For questions regarding these terms, please email{' '}
              <a href={`mailto:${SITE_CONFIG.email}`} className="text-bronze hover:underline">
                {SITE_CONFIG.email}
              </a>
              .
            </p>
          </div>
        </div>
      </section>
    </PageTransition>
  );
}

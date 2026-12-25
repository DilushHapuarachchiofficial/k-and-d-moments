import { PageTransition } from '../components/PageTransition.jsx';
import { SITE_CONFIG } from '../data/siteConfig.js';

export function Privacy() {
  return (
    <PageTransition>
      <section className="bg-ivory-warm pb-24 pt-36 lg:pt-44">
        <div className="container-editorial max-w-3xl">
          <p className="eyebrow">Legal · Updated {SITE_CONFIG.legalUpdatedDate}</p>
          <h1 className="mt-4 font-serif text-5xl font-normal text-charcoal">
            Privacy <span className="italic text-bronze">Policy</span>
          </h1>
          <div className="editorial-divider my-8" />
          <div className="space-y-6 text-[15px] leading-[1.85] text-graphite">
            <p>
              <strong className="text-charcoal">{SITE_CONFIG.brandName}</strong> ({SITE_CONFIG.parentBusiness})
              respects your privacy and collects only the minimum personal information necessary to
              fulfil your digital invitation or digital thank you card order.
            </p>
            <h2 className="font-serif text-2xl text-charcoal">1. Information We Collect</h2>
            <p>
              When you submit an order without creating an account, we collect your full name, two
              contact phone numbers (to ensure reliable communication regarding your invitation),
              your optional email address, and any event instructions you choose to share.
            </p>
            <h2 className="font-serif text-2xl text-charcoal">2. How Your Data Is Used</h2>
            <p>
              Your order information is used solely to confirm your selected template and package,
              contact you regarding design revisions and sharing your completed digital file or link, and send an internal order alert
              to our studio team. We never sell or rent customer phone numbers or details to third
              parties.
            </p>
            <h2 className="font-serif text-2xl text-charcoal">3. Security &amp; Access Control</h2>
            <p>
              Customer orders are stored in a protected database guarded by strict access controls.
              Public visitors cannot view other customers&apos; records or phone numbers.
            </p>
            <h2 className="font-serif text-2xl text-charcoal">4. Contact &amp; Data Requests</h2>
            <p>
              To request correction or removal of your order information, please contact us at{' '}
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

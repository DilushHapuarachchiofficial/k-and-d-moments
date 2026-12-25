import { Mail, MapPin, MessageCircle } from 'lucide-react';
import { PageTransition } from '../components/PageTransition.jsx';
import { SectionHeading } from '../components/SectionHeading.jsx';
import { SITE_CONFIG } from '../data/siteConfig.js';
import { useCatalog } from '../hooks/useCatalog.jsx';

export function Contact() {
  const { settings } = useCatalog();
  const email = settings.email || SITE_CONFIG.email;
  const whatsapp = settings.whatsappNumber || SITE_CONFIG.whatsappNumber;
  return (
    <PageTransition>
      <section className="paper-surface pb-24 pt-36 lg:pb-28 lg:pt-44">
        <div className="container-editorial">
          <SectionHeading
            eyebrow="Studio Enquiries"
            title="Get in"
            italicWord="Touch"
            subtitle="Have a question about custom wording, digital invitation formats, thank you cards, or express turnaround timelines? Reach out directly to K & D Moments."
          />

          <div className="mx-auto mt-14 grid max-w-4xl gap-6 md:grid-cols-3">
            <div className="border border-beige-muted bg-ivory-warm p-8 text-center">
              <div className="mx-auto flex h-11 w-11 items-center justify-center border border-gold/50 text-bronze">
                <Mail className="h-5 w-5 stroke-[1.5]" />
              </div>
              <h3 className="mt-5 font-serif text-2xl text-charcoal">Email Studio</h3>
              <a
                href={`mailto:${email}`}
                className="mt-2 inline-block break-all text-[14px] text-bronze hover:underline"
              >
                {email}
              </a>
            </div>

            <div className="border border-beige-muted bg-ivory-warm p-8 text-center">
              <div className="mx-auto flex h-11 w-11 items-center justify-center border border-gold/50 text-bronze">
                <MessageCircle className="h-5 w-5 stroke-[1.5]" />
              </div>
              <h3 className="mt-5 font-serif text-2xl text-charcoal">WhatsApp</h3>
              <p className="mt-2 text-[13.5px] leading-relaxed text-graphite">
                {whatsapp
                  ? whatsapp
                  : 'To be configured by the studio owner via Admin Settings.'}
              </p>
            </div>

            <div className="border border-beige-muted bg-ivory-warm p-8 text-center">
              <div className="mx-auto flex h-11 w-11 items-center justify-center border border-gold/50 text-bronze">
                <MapPin className="h-5 w-5 stroke-[1.5]" />
              </div>
              <h3 className="mt-5 font-serif text-2xl text-charcoal">Studio Market</h3>
              <p className="mt-2 text-[14px] text-graphite">
                {SITE_CONFIG.country} · {SITE_CONFIG.currency}
              </p>
            </div>
          </div>
        </div>
      </section>
    </PageTransition>
  );
}

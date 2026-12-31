import { ArrowUpRight, Mail, MapPin } from 'lucide-react';
import { PageTransition } from '../components/PageTransition.jsx';
import { SectionHeading } from '../components/SectionHeading.jsx';
import {
  FacebookIcon,
  InstagramIcon,
  TikTokIcon,
  WhatsAppIcon,
} from '../components/SocialIcons.jsx';
import { SITE_CONFIG } from '../data/siteConfig.js';
import { useCatalog } from '../hooks/useCatalog.jsx';
import { buildWhatsAppUrl, normalizeSocialUrl } from '../utils/socialLinks.js';

export function Contact() {
  const { settings } = useCatalog();
  const email = settings.email || SITE_CONFIG.email;
  const whatsapp = (settings.whatsappNumber || SITE_CONFIG.whatsappNumber || '').trim();
  const whatsappUrl = buildWhatsAppUrl(whatsapp);
  const igUrl = normalizeSocialUrl(settings.instagram || SITE_CONFIG.socials.instagram);
  const fbUrl = normalizeSocialUrl(settings.facebook || SITE_CONFIG.socials.facebook);
  const ttUrl = normalizeSocialUrl(settings.tiktok || SITE_CONFIG.socials.tiktok);

  const socialItems = [
    igUrl && { label: 'Instagram', href: igUrl, icon: InstagramIcon },
    fbUrl && { label: 'Facebook', href: fbUrl, icon: FacebookIcon },
    ttUrl && { label: 'TikTok', href: ttUrl, icon: TikTokIcon },
  ].filter(Boolean);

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
                <WhatsAppIcon className="h-5 w-5" />
              </div>
              <h3 className="mt-5 font-serif text-2xl text-charcoal">WhatsApp</h3>
              {whatsappUrl ? (
                <a
                  href={whatsappUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="group mt-2 inline-flex flex-col items-center gap-1.5 text-[14px] text-charcoal transition-colors hover:text-bronze-deep"
                >
                  <span className="font-medium">{whatsapp}</span>
                  <span className="inline-flex items-center gap-1 rounded-full border border-gold/60 bg-gold-soft/45 px-3.5 py-1 text-[10.5px] font-medium uppercase tracking-[0.16em] text-bronze-deep transition-colors group-hover:bg-charcoal group-hover:text-gold-light">
                    Chat on WhatsApp
                    <ArrowUpRight className="h-3 w-3" />
                  </span>
                </a>
              ) : (
                <p className="mt-2 text-[13.5px] leading-relaxed text-graphite">
                  To be configured by the studio owner via Admin Settings.
                </p>
              )}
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

          {socialItems.length > 0 && (
            <div className="mx-auto mt-10 flex max-w-md flex-col items-center gap-4 text-center">
              <p className="text-[10.5px] font-medium uppercase tracking-[0.24em] text-bronze">
                Follow Our Studio
              </p>
              <div className="flex flex-wrap items-center justify-center gap-3">
                {socialItems.map(({ label, href, icon: Icon }) => (
                  <a
                    key={label}
                    href={href}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-2 rounded-full border border-beige-muted bg-ivory-warm px-5 py-2.5 text-[11.5px] font-medium uppercase tracking-[0.16em] text-charcoal transition-all hover:border-gold hover:bg-charcoal hover:text-gold-light"
                  >
                    <Icon className="h-4 w-4" />
                    <span>{label}</span>
                  </a>
                ))}
              </div>
            </div>
          )}
        </div>
      </section>
    </PageTransition>
  );
}

import { Mail, MapPin } from 'lucide-react';
import { Link } from 'react-router-dom';
import { SITE_CONFIG } from '../data/siteConfig.js';
import { useCatalog } from '../hooks/useCatalog.jsx';
import { buildWhatsAppUrl, normalizeSocialUrl } from '../utils/socialLinks.js';
import { BrandMark } from './BrandMark.jsx';
import { FacebookIcon, InstagramIcon, TikTokIcon, WhatsAppIcon } from './SocialIcons.jsx';

export function Footer() {
  const { settings } = useCatalog();
  const year = new Date().getFullYear();
  const email = settings.email || SITE_CONFIG.email;
  const whatsapp = (settings.whatsappNumber || SITE_CONFIG.whatsappNumber || '').trim();
  const whatsappUrl = buildWhatsAppUrl(whatsapp);
  const igUrl = normalizeSocialUrl(settings.instagram || SITE_CONFIG.socials.instagram);
  const fbUrl = normalizeSocialUrl(settings.facebook || SITE_CONFIG.socials.facebook);
  const ttUrl = normalizeSocialUrl(settings.tiktok || SITE_CONFIG.socials.tiktok);

  const socialButtons = [
    whatsappUrl && { label: 'WhatsApp', href: whatsappUrl, icon: WhatsAppIcon },
    igUrl && { label: 'Instagram', href: igUrl, icon: InstagramIcon },
    fbUrl && { label: 'Facebook', href: fbUrl, icon: FacebookIcon },
    ttUrl && { label: 'TikTok', href: ttUrl, icon: TikTokIcon },
  ].filter(Boolean);

  return (
    <footer className="relative overflow-hidden bg-charcoal text-ivory-warm">
      <div className="h-px w-full bg-gradient-to-r from-transparent via-gold/60 to-transparent" />

      <div className="container-editorial py-16 lg:py-20">
        <div className="grid gap-12 lg:grid-cols-12">
          {/* Brand Column */}
          <div className="lg:col-span-5">
            <BrandMark light showSubtitle />
            <p className="mt-6 max-w-sm text-[14px] leading-[1.8] text-ivory/65">
              Crafting bespoke digital invitations and digital thank you cards for weddings,
              homecomings, engagements, birthdays, and special celebrations across Sri Lanka.
            </p>
            <div className="mt-6 flex items-center gap-2 text-[12px] tracking-[0.06em] text-gold-light/85">
              <MapPin className="h-3.5 w-3.5 shrink-0" />
              <span>Based in {SITE_CONFIG.country} · Currency: {SITE_CONFIG.currency}</span>
            </div>
          </div>

          {/* Explore Column */}
          <div className="lg:col-span-2">
            <h3 className="text-[11px] font-medium uppercase tracking-[0.24em] text-gold-light">
              Explore
            </h3>
            <ul className="mt-5 space-y-3 text-[14px] text-ivory/70">
              <li>
                <Link to="/categories" className="transition-colors hover:text-gold-light">
                  Categories
                </Link>
              </li>
              <li>
                <Link to="/templates" className="transition-colors hover:text-gold-light">
                  Templates
                </Link>
              </li>
              <li>
                <Link to="/packages" className="transition-colors hover:text-gold-light">
                  Packages
                </Link>
              </li>
              <li>
                <Link to="/order" className="transition-colors hover:text-gold-light">
                  Place an Order
                </Link>
              </li>
            </ul>
          </div>

          {/* Studio & Legal Column */}
          <div className="lg:col-span-2">
            <h3 className="text-[11px] font-medium uppercase tracking-[0.24em] text-gold-light">
              Information
            </h3>
            <ul className="mt-5 space-y-3 text-[14px] text-ivory/70">
              <li>
                <Link to="/contact" className="transition-colors hover:text-gold-light">
                  Contact Studio
                </Link>
              </li>
              <li>
                <Link to="/privacy" className="transition-colors hover:text-gold-light">
                  Privacy Policy
                </Link>
              </li>
              <li>
                <Link to="/terms" className="transition-colors hover:text-gold-light">
                  Terms &amp; Conditions
                </Link>
              </li>
            </ul>
          </div>

          {/* Direct Contact Column */}
          <div className="lg:col-span-3">
            <h3 className="text-[11px] font-medium uppercase tracking-[0.24em] text-gold-light">
              Connect
            </h3>
            <div className="mt-5 space-y-3.5 text-[14px] text-ivory/75">
              <a
                href={`mailto:${email}`}
                className="flex items-center gap-2.5 transition-colors hover:text-gold-light"
              >
                <Mail className="h-4 w-4 shrink-0 text-gold" />
                <span className="break-all">{email}</span>
              </a>

              {whatsappUrl && (
                <a
                  href={whatsappUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="flex items-center gap-2.5 transition-colors hover:text-gold-light"
                >
                  <WhatsAppIcon className="h-4 w-4 shrink-0 text-gold" />
                  <span>{whatsapp}</span>
                </a>
              )}

              {socialButtons.length > 0 ? (
                <div className="flex flex-wrap items-center gap-2.5 pt-2">
                  {socialButtons.map(({ label, href, icon: Icon }) => (
                    <a
                      key={label}
                      href={href}
                      target="_blank"
                      rel="noreferrer"
                      aria-label={label}
                      title={label}
                      className="flex h-10 w-10 items-center justify-center rounded-full border border-ivory-warm/20 bg-ivory-warm/[0.04] text-ivory/80 transition-all duration-300 hover:border-gold hover:bg-gold hover:text-charcoal"
                    >
                      <Icon className="h-4 w-4" />
                    </a>
                  ))}
                </div>
              ) : (
                <p className="text-[12px] leading-relaxed text-ivory/45">
                  WhatsApp &amp; social studio links (Instagram, Facebook, TikTok) are configurable
                  through the studio settings.
                </p>
              )}
            </div>
          </div>
        </div>

        <div className="mt-14 flex flex-col items-start justify-between gap-4 border-t border-ivory-warm/10 pt-8 text-[12px] text-ivory/50 sm:flex-row sm:items-center">
          <p>
            © {year} {SITE_CONFIG.brandName} · {SITE_CONFIG.parentBusiness}. All rights reserved.
          </p>
          <p className="tracking-[0.06em]">
            Designed &amp; Developed by{' '}
            <span className="font-medium text-gold-light">{SITE_CONFIG.parentBusiness}</span>
          </p>
        </div>
      </div>
    </footer>
  );
}

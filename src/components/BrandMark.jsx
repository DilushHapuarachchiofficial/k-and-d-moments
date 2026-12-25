import { Link } from 'react-router-dom';

export function BrandMark({ light = false, showSubtitle = false, compact = false }) {
  return (
    <Link
      to="/"
      className="group inline-flex items-center gap-3 focus:outline-none focus-visible:ring-2 focus-visible:ring-gold rounded-sm"
      aria-label="K & D Moments — Home"
    >
      <span
        className={`relative flex h-9 w-9 shrink-0 items-center justify-center border transition-colors duration-300 ${
          light
            ? 'border-gold/60 bg-ivory-warm/5 text-ivory-warm group-hover:border-gold'
            : 'border-charcoal/20 bg-charcoal text-ivory-warm group-hover:border-gold'
        }`}
      >
        <span className="font-serif text-[13px] tracking-[0.06em] text-gold-light">K&amp;D</span>
        <span
          className={`pointer-events-none absolute -inset-[3px] border ${
            light ? 'border-gold/20' : 'border-gold/30'
          }`}
        />
      </span>
      <span className="flex flex-col leading-none">
        <span
          className={`font-serif tracking-[0.06em] transition-colors ${
            compact ? 'text-[19px]' : 'text-[22px]'
          } ${light ? 'text-ivory-warm' : 'text-charcoal'}`}
        >
          K <span className="italic text-gold">&amp;</span> D Moments
        </span>
        {showSubtitle && (
          <span
            className={`mt-1 text-[9.5px] uppercase tracking-[0.2em] ${
              light ? 'text-ivory/65' : 'text-graphite'
            }`}
          >
            A Creative Experience by K &amp; D Designs
          </span>
        )}
      </span>
    </Link>
  );
}

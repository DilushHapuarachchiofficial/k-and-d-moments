import { Link } from 'react-router-dom';

export function BrandMark({ light = false, showSubtitle = false, compact = false }) {
  const src = light ? '/images/logo-light.png' : '/images/logo-dark.png';

  const sizeClass = compact
    ? 'h-9 sm:h-10'
    : showSubtitle
      ? 'h-12 sm:h-14'
      : 'h-10 sm:h-11';

  return (
    <Link
      to="/"
      className="group inline-flex flex-col items-start rounded-sm focus:outline-none focus-visible:ring-2 focus-visible:ring-gold"
      aria-label="K & D Moments — Home"
    >
      <img
        src={src}
        alt="K & D Moments — Every Moment Deserves a Beautiful Invitation"
        className={`${sizeClass} w-auto max-w-[240px] object-contain transition-opacity duration-300 group-hover:opacity-90`}
      />
      {showSubtitle && (
        <span
          className={`mt-2.5 text-[9.5px] uppercase tracking-[0.2em] ${
            light ? 'text-ivory/60' : 'text-graphite'
          }`}
        >
          A Creative Experience by K &amp; D Designs
        </span>
      )}
    </Link>
  );
}

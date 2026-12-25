import { AnimatePresence, motion } from 'framer-motion';
import { Menu, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { useAudio } from '../hooks/useAudio.jsx';
import { BrandMark } from './BrandMark.jsx';

const NAV_LINKS = [
  { to: '/', label: 'Home', end: true },
  { to: '/categories', label: 'Categories' },
  { to: '/templates', label: 'Templates' },
  { to: '/packages', label: 'Packages' },
  { to: '/contact', label: 'Contact' },
];

export function Header() {
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const { pathname } = useLocation();
  const { playChime } = useAudio();

  const isHomeTop = pathname === '/' && !scrolled && !menuOpen;

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 36);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    setMenuOpen(false);
  }, [pathname]);

  useEffect(() => {
    document.body.style.overflow = menuOpen ? 'hidden' : '';
    return () => {
      document.body.style.overflow = '';
    };
  }, [menuOpen]);

  return (
    <>
      <header
        className={`fixed inset-x-0 top-0 z-50 transition-all duration-500 ${
          isHomeTop
            ? 'border-b border-ivory-warm/10 bg-transparent py-5'
            : 'border-b border-beige bg-ivory-warm/95 py-3.5 shadow-card backdrop-blur-md'
        }`}
      >
        <div className="container-editorial flex items-center justify-between gap-4">
          <BrandMark light={isHomeTop} compact={scrolled} />

          <nav className="hidden items-center gap-8 lg:flex" aria-label="Primary navigation">
            {NAV_LINKS.map((link) => (
              <NavLink
                key={link.to}
                to={link.to}
                end={link.end}
                onClick={() => playChime(740)}
                className={({ isActive }) =>
                  `relative text-[11.5px] font-medium uppercase tracking-[0.2em] transition-colors duration-300 ${
                    isHomeTop
                      ? isActive
                        ? 'text-gold-light'
                        : 'text-ivory-warm/85 hover:text-gold-light'
                      : isActive
                        ? 'text-bronze'
                        : 'text-charcoal/80 hover:text-bronze'
                  }`
                }
              >
                {({ isActive }) => (
                  <>
                    {link.label}
                    {isActive && (
                      <motion.span
                        layoutId="nav-active-underline"
                        className="absolute -bottom-1.5 left-0 right-0 h-px bg-gold"
                        transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
                      />
                    )}
                  </>
                )}
              </NavLink>
            ))}
          </nav>

          <div className="hidden items-center gap-4 lg:flex">
            <Link
              to="/order"
              onClick={() => playChime(880)}
              className={`rounded-full px-6 py-2.5 text-[11px] font-medium uppercase tracking-[0.2em] transition-all duration-300 focus:outline-none focus-visible:ring-2 focus-visible:ring-gold ${
                isHomeTop
                  ? 'border border-gold/70 bg-ivory-warm/10 text-ivory-warm backdrop-blur-sm hover:bg-gold hover:text-charcoal'
                  : 'bg-charcoal text-ivory-warm hover:bg-bronze-deep'
              }`}
            >
              Start Order
            </Link>
          </div>

          <button
            type="button"
            onClick={() => setMenuOpen((prev) => !prev)}
            aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={menuOpen}
            className={`inline-flex h-10 w-10 items-center justify-center rounded-full border transition-colors lg:hidden ${
              isHomeTop
                ? 'border-ivory-warm/30 text-ivory-warm hover:border-gold'
                : 'border-charcoal/15 text-charcoal hover:border-gold'
            }`}
          >
            {menuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </header>

      {/* Mobile Editorial Drawer */}
      <AnimatePresence>
        {menuOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.3 }}
            className="fixed inset-0 z-40 flex flex-col justify-between bg-charcoal px-6 pb-10 pt-28 text-ivory-warm lg:hidden"
          >
            <div className="flex flex-col gap-2">
              {NAV_LINKS.map((link, idx) => (
                <motion.div
                  key={link.to}
                  initial={{ opacity: 0, x: -16 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.05 * idx, duration: 0.35 }}
                >
                  <NavLink
                    to={link.to}
                    end={link.end}
                    className={({ isActive }) =>
                      `flex items-center justify-between border-b border-ivory-warm/10 py-4 font-serif text-3xl tracking-[0.02em] transition-colors ${
                        isActive ? 'italic text-gold-light' : 'text-ivory-warm hover:text-gold-light'
                      }`
                    }
                  >
                    <span>{link.label}</span>
                    <span className="font-sans text-[11px] uppercase tracking-[0.2em] text-ivory/40">
                      0{idx + 1}
                    </span>
                  </NavLink>
                </motion.div>
              ))}
            </div>

            <div className="space-y-6">
              <Link to="/order" className="btn-gold w-full">
                Start Your Order
              </Link>
              <div className="text-center">
                <p className="text-[10px] uppercase tracking-[0.22em] text-gold-light/80">
                  A Creative Experience by K &amp; D Designs
                </p>
                <p className="mt-1.5 text-xs text-ivory/55">Sri Lanka · LKR</p>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}

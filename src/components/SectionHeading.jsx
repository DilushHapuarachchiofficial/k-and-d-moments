import { motion } from 'framer-motion';

export function SectionHeading({
  eyebrow,
  title,
  italicWord,
  subtitle,
  align = 'center',
  light = false,
  className = '',
}) {
  const isCenter = align === 'center';

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.25 }}
      transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
      className={`${isCenter ? 'mx-auto text-center max-w-2xl' : 'max-w-xl'} ${className}`}
    >
      {eyebrow && (
        <div
          className={`mb-4 flex items-center gap-3 ${isCenter ? 'justify-center' : 'justify-start'}`}
        >
          <span className={`h-px w-8 ${light ? 'bg-gold/60' : 'bg-gold'}`} />
          <span
            className={`text-[11px] font-medium uppercase tracking-[0.26em] ${
              light ? 'text-gold-light' : 'text-bronze'
            }`}
          >
            {eyebrow}
          </span>
          {isCenter && <span className={`h-px w-8 ${light ? 'bg-gold/60' : 'bg-gold'}`} />}
        </div>
      )}
      <h2
        className={`font-serif text-4xl font-normal leading-[1.08] tracking-[-0.015em] sm:text-5xl ${
          light ? 'text-ivory-warm' : 'text-charcoal'
        }`}
      >
        {title}{' '}
        {italicWord && (
          <span className={`italic ${light ? 'text-gold-light' : 'text-bronze'}`}>
            {italicWord}
          </span>
        )}
      </h2>
      {subtitle && (
        <p
          className={`mt-5 text-[15px] leading-[1.75] ${
            light ? 'text-ivory/75' : 'text-graphite'
          }`}
        >
          {subtitle}
        </p>
      )}
    </motion.div>
  );
}

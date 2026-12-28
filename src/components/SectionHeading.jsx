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
          className={`mb-3 flex items-center gap-2.5 sm:mb-4 sm:gap-3 ${isCenter ? 'justify-center' : 'justify-start'}`}
        >
          <span className={`h-px w-6 sm:w-8 ${light ? 'bg-gold/60' : 'bg-gold'}`} />
          <span
            className={`text-[10px] font-medium uppercase tracking-[0.22em] sm:text-[11px] sm:tracking-[0.26em] ${
              light ? 'text-gold-light' : 'text-bronze'
            }`}
          >
            {eyebrow}
          </span>
          {isCenter && <span className={`h-px w-6 sm:w-8 ${light ? 'bg-gold/60' : 'bg-gold'}`} />}
        </div>
      )}
      <h2
        className={`font-serif text-[2.15rem] font-normal leading-[1.08] tracking-[-0.015em] sm:text-5xl ${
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
          className={`mt-3.5 text-[14px] leading-[1.7] sm:mt-5 sm:text-[15px] sm:leading-[1.75] ${
            light ? 'text-ivory/75' : 'text-graphite'
          }`}
        >
          {subtitle}
        </p>
      )}
    </motion.div>
  );
}

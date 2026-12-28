import { ArrowLeft } from 'lucide-react';
import { Link } from 'react-router-dom';
import { PageTransition } from '../components/PageTransition.jsx';

export function PhasePreviewNotice({ phase, title, description }) {
  return (
    <PageTransition>
      <section className="paper-surface flex min-h-[70vh] items-center pb-24 pt-36">
        <div className="container-editorial max-w-2xl text-center">
          <p className="eyebrow">Coming in {phase}</p>
          <h1 className="mt-4 font-serif text-5xl font-normal text-charcoal">
            {title}
          </h1>
          <div className="editorial-divider mx-auto my-7 max-w-xs" />
          <p className="text-[15px] leading-[1.8] text-graphite">{description}</p>
          <Link to="/" className="btn-secondary mt-9">
            <ArrowLeft className="h-4 w-4" />
            <span>Back to Home</span>
          </Link>
        </div>
      </section>
    </PageTransition>
  );
}

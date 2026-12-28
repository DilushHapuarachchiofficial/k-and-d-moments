import { ArrowLeft } from 'lucide-react';
import { Link } from 'react-router-dom';
import { PageTransition } from '../components/PageTransition.jsx';

export function NotFound() {
  return (
    <PageTransition>
      <section className="paper-surface flex min-h-[75vh] items-center pb-24 pt-36">
        <div className="container-editorial max-w-xl text-center">
          <p className="eyebrow">404</p>
          <h1 className="mt-4 font-serif text-6xl font-normal text-charcoal">
            Page <span className="italic text-bronze">Not Found</span>
          </h1>
          <p className="mt-5 text-[15px] leading-[1.8] text-graphite">
            The page you&apos;re looking for may have moved. Return to our studio gallery to
            explore our digital invitations.
          </p>
          <Link to="/" className="btn-primary mt-8">
            <ArrowLeft className="h-4 w-4" />
            <span>Return Home</span>
          </Link>
        </div>
      </section>
    </PageTransition>
  );
}

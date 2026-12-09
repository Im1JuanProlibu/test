import type { Metadata } from 'next';
import { ButtonLink } from '@/components/ui/button';

export const metadata: Metadata = {
  title: 'Página no encontrada — 2.0 by Andrea y Juan',
  robots: { index: false },
};

export default function NotFound() {
  return (
    <section
      className="relative flex min-h-svh items-center overflow-hidden bg-black pt-(--header-h) text-cream"
      data-section="404|No encontrada"
    >
      <div className="shell">
        <p className="label mb-8 flex items-center gap-3 text-muted">
          <span className="brand-square" aria-hidden="true" />
          Error 404
        </p>
        <h1 className="t-mega uppercase">
          Versión <span className="text-lime">no encontrada.</span>
        </h1>
        <p className="t-lead mt-8 max-w-xl text-muted">
          Esta página no existe o cambió de lugar. Volvamos a la versión actual.
        </p>
        <div className="mt-12 flex flex-wrap gap-4">
          <ButtonLink href="/">Ir al inicio</ButtonLink>
          <ButtonLink href="/proyectos" variant="ghost" className="text-cream">
            Ver proyectos
          </ButtonLink>
        </div>
      </div>
    </section>
  );
}

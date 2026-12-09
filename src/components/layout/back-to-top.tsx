'use client';

import { ArrowUp } from 'lucide-react';
import { getLenis } from '@/lib/scroll';

export function BackToTop() {
  const onClick = () => {
    const lenis = getLenis();
    if (lenis) lenis.scrollTo(0, { duration: 1.6 });
    else window.scrollTo({ top: 0, behavior: 'smooth' });
    document.getElementById('contenido')?.focus({ preventScroll: true });
  };
  return (
    <button
      type="button"
      onClick={onClick}
      className="label flex items-center gap-2 text-cream"
      data-cursor="link"
    >
      Volver arriba <ArrowUp className="size-3.5" aria-hidden="true" />
    </button>
  );
}

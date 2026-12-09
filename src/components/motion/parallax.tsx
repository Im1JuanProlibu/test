'use client';

import { useRef } from 'react';
import { scrub } from '@/config/motion';
import { gsap, useGSAP } from '@/lib/gsap';

/**
 * Parallax multicapa: desplaza el contenido `speed` × alto del viewport
 * mientras su contenedor cruza la pantalla. Desactivado con movimiento reducido.
 */
export function Parallax({
  children,
  speed = 0.12,
  className,
  scale,
}: {
  children: React.ReactNode;
  speed?: number;
  className?: string;
  /** Zoom adicional (p. ej. 1.15 → 1) para imágenes. */
  scale?: [number, number];
}) {
  const ref = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const el = ref.current;
      if (!el) return;
      const mm = gsap.matchMedia();
      mm.add('(prefers-reduced-motion: no-preference)', () => {
        const inner = el.firstElementChild as HTMLElement | null;
        if (!inner) return;
        gsap.fromTo(
          inner,
          { yPercent: -speed * 100, scale: scale?.[0] ?? 1 },
          {
            yPercent: speed * 100,
            scale: scale?.[1] ?? 1,
            ease: 'none',
            scrollTrigger: { trigger: el, start: 'top bottom', end: 'bottom top', scrub },
          },
        );
      });
      return () => mm.revert();
    },
    { scope: ref },
  );

  return (
    <div ref={ref} className={className}>
      {children}
    </div>
  );
}

'use client';

import { useRef } from 'react';
import { duration, ease, stagger as staggerTokens } from '@/config/motion';
import { useEntranceReady } from '@/hooks/use-entrance-ready';
import { gsap, useGSAP } from '@/lib/gsap';

type Props = {
  children: React.ReactNode;
  className?: string;
  /** Selector de hijos a escalonar; por defecto el propio contenedor. */
  items?: string;
  y?: number;
  delay?: number;
  stagger?: number;
  start?: string;
  as?: 'div' | 'ul' | 'ol' | 'section' | 'article';
};

/** Aparición con desplazamiento y escalonado (stagger) vinculada al scroll. */
export function Reveal({
  children,
  className,
  items,
  y = 48,
  delay = 0,
  stagger = staggerTokens.items,
  start = 'top 88%',
  as: Tag = 'div',
}: Props) {
  const ref = useRef<HTMLDivElement>(null);
  const ready = useEntranceReady();

  useGSAP(
    () => {
      const el = ref.current;
      if (!el) return;
      if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
      const targets = items ? el.querySelectorAll(items) : [el];
      // opacity (no visibility) para que el contenido siga disponible para lectores de pantalla
      gsap.set(targets, { opacity: 0, y });
      if (!ready) return;
      gsap.to(targets, {
        opacity: 1,
        y: 0,
        duration: duration.textReveal * 1.2,
        ease: ease.out,
        delay,
        stagger,
        scrollTrigger: { trigger: el, start, once: true },
      });
    },
    { scope: ref, dependencies: [ready], revertOnUpdate: true },
  );

  return (
    // @ts-expect-error — ref polimórfico
    <Tag ref={ref} className={className}>
      {children}
    </Tag>
  );
}

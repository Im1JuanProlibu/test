'use client';

import { useRef } from 'react';
import { duration, ease, stagger } from '@/config/motion';
import { useEntranceReady } from '@/hooks/use-entrance-ready';
import { gsap, SplitText, useGSAP } from '@/lib/gsap';
import { cn } from '@/lib/utils';

type Tag = 'h1' | 'h2' | 'h3' | 'p' | 'div' | 'span';

type Props = {
  as?: Tag;
  children: React.ReactNode;
  className?: string;
  /** lines | words | chars */
  type?: 'lines' | 'words' | 'chars';
  delay?: number;
  /** Si es true la animación se dispara al montar (sin ScrollTrigger). */
  immediate?: boolean;
  start?: string;
  id?: string;
};

/**
 * Revelación tipográfica con máscaras (SplitText `mask`). Las líneas suben
 * desde detrás de su máscara. Con movimiento reducido el texto aparece sin
 * desplazamiento. El texto real permanece en el DOM (accesible y SEO).
 */
export function SplitReveal({
  as: Tag = 'div',
  children,
  className,
  type = 'lines',
  delay = 0,
  immediate = false,
  start = 'top 85%',
  id,
}: Props) {
  const ref = useRef<HTMLElement>(null);
  const ready = useEntranceReady();

  useGSAP(
    () => {
      const el = ref.current;
      if (!el) return;
      const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      if (reduced) {
        gsap.set(el, { autoAlpha: 1 });
        return;
      }
      let split: SplitText | null = null;
      split = SplitText.create(el, {
        type: type === 'lines' ? 'lines' : type === 'words' ? 'lines,words' : 'lines,words,chars',
        mask: 'lines',
        linesClass: 'split-line',
        autoSplit: true,
        // aria-label solo está permitido en encabezados; en párrafos el texto
        // dividido por líneas se sigue leyendo completo sin ARIA extra.
        aria: /^H[1-6]$/.test(el.tagName) ? 'auto' : 'none',
        onSplit(self) {
          const targets =
            type === 'lines' ? self.lines : type === 'words' ? self.words : self.chars;
          gsap.set(el, { autoAlpha: 1 });
          gsap.set(targets, { yPercent: 115 });
          if (!ready) return;
          return gsap.to(targets, {
            yPercent: 0,
            duration: duration.textReveal * 1.25,
            ease: ease.out,
            delay,
            stagger: stagger[type],
            scrollTrigger: immediate ? undefined : { trigger: el, start, once: true },
          });
        },
      });
      return () => split?.revert();
    },
    { scope: ref, dependencies: [ready], revertOnUpdate: true },
  );

  return (
    // @ts-expect-error — ref polimórfico entre etiquetas de texto
    <Tag ref={ref} id={id} className={cn('reveal-text', className)}>
      {children}
    </Tag>
  );
}

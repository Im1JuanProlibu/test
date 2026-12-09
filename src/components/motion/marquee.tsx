'use client';

import { useRef } from 'react';
import { gsap, ScrollTrigger, useGSAP } from '@/lib/gsap';
import { cn } from '@/lib/utils';

/**
 * Marquee infinito que acelera y cambia de sentido con la velocidad del scroll.
 * El contenido se duplica solo visualmente (aria-hidden en la copia).
 */
export function Marquee({
  children,
  className,
  speed = 60,
  reverse = false,
}: {
  children: React.ReactNode;
  className?: string;
  /** píxeles por segundo */
  speed?: number;
  reverse?: boolean;
}) {
  const ref = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const el = ref.current;
      if (!el) return;
      if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
      const tracks = el.querySelectorAll<HTMLElement>('.marquee__track');
      const width = tracks[0].offsetWidth;
      const tween = gsap.fromTo(
        tracks,
        { xPercent: reverse ? -100 : 0 },
        { xPercent: reverse ? 0 : -100, duration: width / speed, ease: 'none', repeat: -1 },
      );
      // Acelera con la velocidad del scroll y cambia de sentido al subir.
      const st = ScrollTrigger.create({
        onUpdate: (self) => {
          const sign = self.direction === 1 ? 1 : -1;
          const boost = gsap.utils.clamp(1, 5, 1 + Math.abs(self.getVelocity()) / 700);
          gsap.to(tween, {
            timeScale: boost * sign,
            duration: 0.25,
            overwrite: true,
            onComplete: () => {
              gsap.to(tween, { timeScale: sign, duration: 1.2, ease: 'power2.out' });
            },
          });
        },
      });
      return () => st.kill();
    },
    { scope: ref },
  );

  return (
    <div ref={ref} className={cn('marquee', className)}>
      <div className="marquee__track">{children}</div>
      <div className="marquee__track" aria-hidden="true">
        {children}
      </div>
    </div>
  );
}

'use client';

import Lenis from 'lenis';
import { useEffect } from 'react';
import { gsap, ScrollTrigger } from '@/lib/gsap';
import { setLenis, usesSmoothScroll } from '@/lib/scroll';

/**
 * Lenis sincronizado con GSAP: un único RAF (gsap.ticker) alimenta Lenis y
 * ScrollTrigger se actualiza en cada scroll. En pantallas táctiles y con
 * movimiento reducido se mantiene el scroll nativo.
 */
export function SmoothScroll() {
  useEffect(() => {
    if (!usesSmoothScroll()) return;

    const lenis = new Lenis({
      duration: 1.15,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
      wheelMultiplier: 0.95,
    });
    setLenis(lenis);
    if (document.documentElement.dataset.loading === 'true') lenis.stop();

    lenis.on('scroll', ScrollTrigger.update);
    const tick = (time: number) => lenis.raf(time * 1000);
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);

    return () => {
      gsap.ticker.remove(tick);
      lenis.destroy();
      setLenis(null);
    };
  }, []);

  return null;
}

'use client';

import type Lenis from 'lenis';

/** Instancia única de Lenis (null en táctil o con movimiento reducido). */
let lenis: Lenis | null = null;

export const setLenis = (instance: Lenis | null) => {
  lenis = instance;
};

export const getLenis = () => lenis;

export const scrollToTop = () => {
  if (lenis) lenis.scrollTo(0, { immediate: true, force: true });
  window.scrollTo(0, 0);
};

/** Misma condición con la que SmoothScroll activa Lenis. */
export const usesSmoothScroll = () =>
  typeof window !== 'undefined' &&
  !window.matchMedia('(prefers-reduced-motion: reduce)').matches &&
  !window.matchMedia('(pointer: coarse)').matches;

/**
 * Tipo de pin para ScrollTrigger. Con `position: fixed` Chrome contabiliza
 * cada inicio/fin de pin como un salto de layout (CLS ≈ 1 por pin). Con Lenis
 * el scroll lo mueve JS en cada frame, así que el pin por `transform` es
 * estable y no genera CLS. En táctil (scroll nativo con inercia) se mantiene
 * `fixed` para evitar temblores.
 */
export const pinType = (): 'fixed' | 'transform' => (usesSmoothScroll() ? 'transform' : 'fixed');

export const stopScroll = () => lenis?.stop();
export const startScroll = () => lenis?.start();

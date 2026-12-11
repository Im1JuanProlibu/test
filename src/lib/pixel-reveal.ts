'use client';

import { createGrid, gridPath } from '@/components/preloader/pixel-transition';

/**
 * Revela un elemento por bloques cuadrados (mismo lenguaje que el preloader):
 * un `clip-path` de retícula que se va completando. No toca el contenido del
 * elemento, solo su máscara. Devuelve una función para cancelar.
 */
type Options = {
  duration?: number;
  /** Lado aproximado de cada bloque en px. */
  cell?: number;
  /** Origen del frente: esquina superior izquierda o centro. */
  from?: 'corner' | 'center';
  /** Ruido del borde (0 = frente limpio, 1 = disolución aleatoria). */
  jitter?: number;
  /** Se llama cuando el elemento quedó completamente visible. */
  onDone?: () => void;
};

const HIDDEN = "path('M0 0Z')";
const easeOut = (t: number) => 1 - Math.pow(1 - t, 3);

export const hideByPixels = (el: HTMLElement) => {
  el.style.clipPath = HIDDEN;
};

export function pixelReveal(
  el: HTMLElement,
  { duration = 0.7, cell = 44, from = 'corner', jitter = 0.45, onDone }: Options = {},
) {
  const { width, height } = el.getBoundingClientRect();
  if (width < 2 || height < 2 || window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    el.style.clipPath = '';
    onDone?.();
    return () => {};
  }
  const size = Math.max(10, Math.min(cell, width / 6, height / 4));
  const grid = createGrid({
    width,
    height,
    cell: size,
    originX: from === 'center' ? width / 2 : 0,
    originY: from === 'center' ? height / 2 : 0,
    jitter,
  });
  const start = performance.now();
  let raf = 0;
  const frame = (now: number) => {
    const t = Math.min(1, (now - start) / (duration * 1000));
    if (t >= 1) {
      el.style.clipPath = '';
      onDone?.();
      return;
    }
    el.style.clipPath = gridPath(grid, easeOut(t) * 1.02, true);
    raf = requestAnimationFrame(frame);
  };
  el.style.clipPath = HIDDEN;
  raf = requestAnimationFrame(frame);
  return () => {
    cancelAnimationFrame(raf);
    el.style.clipPath = '';
  };
}

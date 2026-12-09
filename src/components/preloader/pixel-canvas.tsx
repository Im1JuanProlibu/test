'use client';

import { forwardRef } from 'react';

/**
 * PixelCanvas — lienzo 2D a pantalla completa para el sistema de píxeles.
 * Decorativo (aria-hidden). La resolución la ajusta `fitCanvas` con un DPR
 * máximo para no disparar el coste en móviles.
 */
export const PixelCanvas = forwardRef<HTMLCanvasElement>(function PixelCanvas(_props, ref) {
  return (
    <canvas
      ref={ref}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 block h-full w-full"
    />
  );
});

/** Ajusta el buffer al tamaño CSS × DPR (con tope). Devuelve true si cambió. */
export function fitCanvas(canvas: HTMLCanvasElement, maxDpr: number) {
  const dpr = Math.min(window.devicePixelRatio || 1, maxDpr);
  const w = Math.round(canvas.clientWidth * dpr);
  const h = Math.round(canvas.clientHeight * dpr);
  if (canvas.width === w && canvas.height === h) return false;
  canvas.width = w;
  canvas.height = h;
  canvas.getContext('2d')?.setTransform(dpr, 0, 0, dpr, 0, 0);
  return true;
}

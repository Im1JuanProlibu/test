'use client';

import { forwardRef } from 'react';
import { Logo } from '@/components/brand/logo';
import { LOGO_VIEWBOX } from '@/components/brand/logo-data';
import { type Grid, createGrid } from './pixel-transition';
import { preloaderColors } from './motion.config';

const CREAM = '#F5EFE6';
const LIME = preloaderColors.lime;

/**
 * LogoReveal — capa independiente con el SVG ORIGINAL del logotipo (mismo
 * componente y viewBox que el resto del sitio). Solo se escala de forma
 * uniforme por su ancho; el efecto pixelado actúa sobre un `clip-path`
 * externo, nunca sobre sus vectores.
 */
export const LogoReveal = forwardRef<HTMLDivElement>(function LogoReveal(_props, ref) {
  return (
    <div
      ref={ref}
      data-pl-logo
      // Ancho por CSS (sin depender de JS para el primer pintado); alto por aspect-ratio
      className="absolute top-1/2 left-1/2 w-[min(78vw,600px)] -translate-1/2 md:w-[min(46vw,600px)]"
      style={{
        aspectRatio: `${LOGO_VIEWBOX.width} / ${LOGO_VIEWBOX.height}`,
        clipPath: "path('M0 0Z')",
      }}
    >
      <Logo variant="lime" title="" className="block h-full w-full" aria-hidden="true" />
    </div>
  );
});

/** Alto que ocupa el logo para un ancho dado (relación de aspecto original). */
export const logoHeight = (width: number) => (width * LOGO_VIEWBOX.height) / LOGO_VIEWBOX.width;

/**
 * Retícula de la máscara del logo. El frente se colorea muestreando una copia
 * rasterizada del propio SVG (solo lectura): los píxeles que anticipan la
 * revelación son blancos sobre las cifras y la firma, y neón sobre el cuadro
 * y las líneas. Sin muestra disponible, el frente es blanco.
 */
export async function createLogoGrid(svg: SVGSVGElement | null, width: number, cols: number) {
  const height = logoHeight(width);
  // El frente nace en el cuadro verde (x 713→837, y 0→121 del viewBox)
  const sx = width / LOGO_VIEWBOX.width;
  const grid = createGrid({
    width,
    height,
    cols,
    originX: 775 * sx,
    originY: 60 * sx,
    jitter: 0.3,
  });
  const rows = Math.ceil(height / (width / cols));
  const ink = svg ? await sampleInk(svg, cols, rows).catch(() => null) : null;
  grid.cells.forEach((c, i) => {
    if (!ink) {
      c.color = preloaderColors.white;
      return;
    }
    const k = i * 4;
    if (ink[k + 3] < 60) return;
    // Color exacto del logo en esa celda (crema o neón): la estela se funde sin costuras
    const lime = ink[k + 1] > 200 && ink[k + 2] < 120;
    c.color = lime ? LIME : CREAM;
  });
  return grid satisfies Grid;
}

async function sampleInk(svg: SVGSVGElement, cols: number, rows: number) {
  const clone = svg.cloneNode(true) as SVGSVGElement;
  clone.setAttribute('width', String(LOGO_VIEWBOX.width));
  clone.setAttribute('height', String(LOGO_VIEWBOX.height));
  const markup = new XMLSerializer().serializeToString(clone);
  const url = URL.createObjectURL(new Blob([markup], { type: 'image/svg+xml' }));
  try {
    const img = new Image();
    img.decoding = 'async';
    img.src = url;
    await img.decode();
    const canvas = document.createElement('canvas');
    canvas.width = cols;
    canvas.height = rows;
    const ctx = canvas.getContext('2d', { willReadFrequently: true });
    if (!ctx) return null;
    const cell = LOGO_VIEWBOX.width / cols;
    ctx.imageSmoothingEnabled = true;
    ctx.drawImage(img, 0, 0, LOGO_VIEWBOX.width, rows * cell, 0, 0, cols, rows);
    return ctx.getImageData(0, 0, cols, rows).data;
  } finally {
    URL.revokeObjectURL(url);
  }
}

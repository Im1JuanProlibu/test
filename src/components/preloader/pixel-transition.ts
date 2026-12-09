/**
 * PixelTransition — máscaras por bloques cuadrados.
 * Se usan dos veces, siempre como máscara EXTERNA (clip-path), nunca sobre
 * los vectores del logotipo:
 *  · revelar el SVG original del logo (la retícula cubre su caja),
 *  · el pixel wipe que descubre el Hero (la retícula cubre el viewport).
 * El orden de cada bloque es su distancia de Chebyshev a un origen (frente
 * cuadrado, como el cuadro de la marca) con algo de ruido para que el borde
 * sea pixelado y orgánico.
 */
import { preloaderColors } from './motion.config';

export type Cell = {
  x: number;
  y: number;
  w: number;
  h: number;
  /** 0→1: momento en el que el bloque cambia de estado. */
  order: number;
  /** Color del píxel de frente (si es null, no se dibuja). */
  color: string | null;
};

export type Grid = { cells: Cell[]; width: number; height: number };

type GridOptions = {
  width: number;
  height: number;
  cols?: number;
  cell?: number;
  /** Origen del frente, en px relativos a la retícula. */
  originX: number;
  originY: number;
  jitter?: number;
};

export function createGrid({
  width,
  height,
  cols,
  cell,
  originX,
  originY,
  jitter = 0.22,
}: GridOptions): Grid {
  const size = cell ?? width / (cols ?? 24);
  const nx = Math.ceil(width / size);
  const ny = Math.ceil(height / size);
  const cells: Cell[] = [];
  let max = 0;
  for (let j = 0; j < ny; j++) {
    for (let i = 0; i < nx; i++) {
      const x = i * size;
      const y = j * size;
      const cx = x + size / 2;
      const cy = y + size / 2;
      const d = Math.max(Math.abs(cx - originX), Math.abs(cy - originY));
      max = Math.max(max, d);
      cells.push({
        x,
        y,
        w: Math.min(size, width - x),
        h: Math.min(size, height - y),
        order: d,
        color: null,
      });
    }
  }
  for (const c of cells) {
    const n = c.order / (max || 1);
    c.order = Math.min(1, n * (1 - jitter) + Math.random() * jitter);
  }
  return { cells, width, height };
}

const r = (v: number) => Math.round(v * 10) / 10;
// Coordenadas absolutas: bloques contiguos comparten borde exacto (sin rendijas)
const rect = (c: Cell) => {
  const x0 = r(c.x);
  const y0 = r(c.y);
  const x1 = r(c.x + c.w);
  const y1 = r(c.y + c.h);
  return `M${x0} ${y0}H${x1}V${y1}H${x0}Z`;
};

/**
 * Trazado (clip-path: path()) con los bloques cuyo `order` cumple la
 * condición. `revealed`: true → bloques ya pasados; false → bloques pendientes.
 */
export function gridPath(grid: Grid, progress: number, revealed: boolean) {
  let d = '';
  for (const c of grid.cells) if (c.order < progress === revealed) d += rect(c);
  // Un trazado vacío oculta todo; uno mínimo fuera de pantalla evita el caso límite
  return `path('${d || 'M0 0Z'}')`;
}

/**
 * Píxeles de frente: los bloques que están a punto de cambiar se encienden un
 * instante (color propio o el indicado) y se apagan con suavidad.
 */
export function drawGridFront(
  ctx: CanvasRenderingContext2D,
  grid: Grid,
  progress: number,
  ox: number,
  oy: number,
  width = 0.07,
  fallback: string | null = null,
) {
  if (progress <= 0 || progress >= 1 + width) return;
  for (const c of grid.cells) {
    const color = c.color ?? fallback;
    if (!color) continue;
    const k = (c.order - progress) / width; // 0 = cambia ahora · 1 = aún lejos
    const after = (progress - c.order) / width; // estela que se apaga
    let a = 0;
    if (k > 0 && k < 1) a = 1 - k;
    else if (after >= 0 && after < 1) a = 1 - after;
    if (a <= 0.02) continue;
    ctx.globalAlpha = a;
    ctx.fillStyle = color;
    const inset = Math.max(1, Math.round(c.w * 0.08));
    ctx.fillRect(
      Math.round(ox + c.x) + inset,
      Math.round(oy + c.y) + inset,
      Math.round(c.w) - inset * 2,
      Math.round(c.h) - inset * 2,
    );
  }
  ctx.globalAlpha = 1;
}

/** Colores del frente del pixel wipe: neón con algún acento morado. */
export function paintWipeFront(grid: Grid) {
  for (const c of grid.cells) {
    const roll = Math.random();
    c.color = roll < 0.55 ? preloaderColors.lime : roll < 0.65 ? preloaderColors.violet : null;
  }
}

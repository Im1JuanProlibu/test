/**
 * PixelText — la palabra LOADING como matriz de píxeles cuadrados (5×7, la I
 * de 3 columnas). Solo geometría y dibujo: el tiempo lo decide la timeline.
 */
import { preloaderColors } from './motion.config';

const GLYPHS: Record<string, string[]> = {
  L: ['10000', '10000', '10000', '10000', '10000', '10000', '11111'],
  O: ['01110', '10001', '10001', '10001', '10001', '10001', '01110'],
  A: ['01110', '10001', '10001', '11111', '10001', '10001', '10001'],
  D: ['11110', '10001', '10001', '10001', '10001', '10001', '11110'],
  I: ['111', '010', '010', '010', '010', '010', '111'],
  N: ['10001', '11001', '10101', '10011', '10001', '10001', '10001'],
  G: ['01110', '10001', '10000', '10111', '10001', '10001', '01111'],
};

export const TEXT_ROWS = 7;

export type TextPixel = {
  col: number;
  row: number;
  /** Celda de partida (fase de formación), relativa a la retícula. */
  fromCol: number;
  fromRow: number;
  formDelay: number;
  dissolveAt: number;
  /** Atenuación del brillo sutil durante la espera (0 = nada). */
  shimmer: number;
};

export type NoisePixel = { col: number; row: number; on: number; off: number; violet: boolean };

export type PixelTextModel = {
  cols: number;
  pixels: TextPixel[];
  noise: NoisePixel[];
};

const rand = (min: number, max: number) => min + Math.random() * (max - min);

export function createPixelText(word = 'LOADING', noiseCount = 26): PixelTextModel {
  const pixels: TextPixel[] = [];
  let x = 0;
  for (const ch of word) {
    const glyph = GLYPHS[ch];
    if (!glyph) continue;
    glyph.forEach((line, row) => {
      [...line].forEach((bit, c) => {
        if (bit === '1') {
          pixels.push({
            col: x + c,
            row,
            fromCol: 0,
            fromRow: 0,
            formDelay: 0,
            dissolveAt: Math.random(),
            shimmer: 0,
          });
        }
      });
    });
    x += glyph[0].length + 1;
  }
  const cols = x - 1;
  for (const p of pixels) {
    // Parten de una celda aleatoria cercana y viajan por la retícula hasta su sitio
    p.fromCol = Math.round(p.col + rand(-6, 6));
    p.fromRow = Math.round(p.row + rand(-4, 4));
    p.formDelay = (p.col / cols) * 0.45 + rand(0, 0.25);
  }
  const noise: NoisePixel[] = Array.from({ length: noiseCount }, () => {
    const on = rand(0, 0.75);
    return {
      col: Math.floor(rand(-2, cols + 2)),
      row: Math.floor(rand(-1, TEXT_ROWS + 1)),
      on,
      off: on + rand(0.12, 0.3),
      violet: Math.random() < 0.15,
    };
  });
  return { cols, pixels, noise };
}

export type PixelTextFrame = {
  /** Origen (px CSS) y lado de celda. */
  x: number;
  y: number;
  cell: number;
  /** 0→1 fase de inicialización. */
  init: number;
  /** 0→1 formación de LOADING. */
  form: number;
  /** Progreso real de carga (suavizado), 0→1. */
  load: number;
  /** 0→1 desintegración. */
  dissolve: number;
  time: number;
  reduced: boolean;
};

const easeOut = (t: number) => 1 - Math.pow(1 - t, 4);
const clamp01 = (v: number) => (v < 0 ? 0 : v > 1 ? 1 : v);

export function drawPixelText(ctx: CanvasRenderingContext2D, m: PixelTextModel, f: PixelTextFrame) {
  const size = Math.max(2, Math.round(f.cell * 0.84));
  const pad = Math.round((f.cell - size) / 2);
  const at = (col: number, row: number) => [
    Math.round(f.x + col * f.cell) + pad,
    Math.round(f.y + row * f.cell) + pad,
  ];

  // Fase 01: bloques de inicialización (encendido/apagado suave, sin destellos)
  if (!f.reduced && f.init > 0 && f.dissolve === 0) {
    const t = f.init * 0.75 + f.form * 0.5;
    for (const n of m.noise) {
      const a =
        clamp01((t - n.on) / 0.06) * (1 - clamp01((t - n.off) / 0.12)) * (n.violet ? 0.9 : 0.55);
      if (a <= 0.01) continue;
      ctx.globalAlpha = a;
      ctx.fillStyle = n.violet ? preloaderColors.violet : preloaderColors.white;
      const [px, py] = at(n.col, n.row);
      ctx.fillRect(px, py, size, size);
    }
  }

  // Fases 02–03: LOADING
  const front = f.load * (m.cols + 1);
  for (const p of m.pixels) {
    let col = p.col;
    let row = p.row;
    let alpha = 1;
    if (!f.reduced) {
      const k = clamp01((f.form * 1.0 - p.formDelay) / 0.4);
      if (k <= 0) continue;
      const e = easeOut(k);
      // Movimiento cuantizado a la retícula: se siente digital, no "flotante"
      col = Math.round(p.fromCol + (p.col - p.fromCol) * e);
      row = Math.round(p.fromRow + (p.row - p.fromRow) * e);
      alpha = clamp01(k * 3);
    }
    if (f.dissolve > 0) {
      const d = clamp01((f.dissolve - p.dissolveAt * 0.75) / 0.25);
      if (d >= 1) continue;
      alpha *= 1 - d;
    }
    // Progreso REAL: las columnas ya cargadas pasan a blanco pleno
    const loaded = clamp01(front - p.col);
    let a = preloaderColors.dim + (1 - preloaderColors.dim) * loaded;
    // Brillo sutil durante la espera
    if (!f.reduced && p.shimmer > 0) a *= 1 - Math.sin(Math.PI * (1 - p.shimmer)) * 0.6;
    const isFront = !f.reduced && f.load < 1 && loaded > 0 && loaded < 1;
    ctx.globalAlpha = alpha * (isFront ? 1 : a);
    ctx.fillStyle = isFront ? preloaderColors.lime : preloaderColors.white;
    const [px, py] = at(col, row);
    ctx.fillRect(px, py, size, size);
  }
  ctx.globalAlpha = 1;
}

/** Actualiza el brillo sutil (pocos píxeles a la vez, transiciones lentas). */
export function updateShimmer(m: PixelTextModel, dt: number) {
  for (const p of m.pixels) if (p.shimmer > 0) p.shimmer = Math.max(0, p.shimmer - dt * 1.6);
  if (Math.random() < dt * 9) {
    const p = m.pixels[Math.floor(Math.random() * m.pixels.length)];
    if (p.shimmer === 0) p.shimmer = 1;
  }
}

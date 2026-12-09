/**
 * Preloader — tokens de motion (segundos) y paleta.
 * Tiempos de referencia del brief, ajustados en pruebas para que la secuencia
 * se sienta continua: varias fases se solapan a propósito.
 */
export const preloaderTiming = {
  /** Fase 01 · bloques que se encienden y apagan (inicialización). */
  init: 0.4,
  /** Fase 02 · los píxeles viajan por la retícula y forman LOADING. */
  form: 0.6,
  /** Fase 03 · LOADING se desintegra píxel a píxel. */
  dissolve: 0.45,
  /** Fase 04 · la máscara pixelada revela el SVG original. */
  logoReveal: 0.65,
  /** Solape entre el inicio del dissolve y el de la revelación del logo. */
  revealOverlap: 0.2,
  /** Presentación del logo completo. */
  logoHold: 0.4,
  /** Fase 05 · pixel wipe que descubre el Hero. */
  wipe: 0.8,
  /** Momento del wipe (fracción) en el que arranca la entrada del Hero. */
  heroCue: 0.12,
  /** Salida segura: si algún recurso no responde, se continúa igualmente. */
  maxWait: 8,
} as const;

export const preloaderColors = {
  black: '#000000',
  white: '#FFFFFF',
  lime: '#C8FF00',
  violet: '#7C3AED',
  /** Píxeles de LOADING aún no "cargados" (progreso real). */
  dim: 0.26,
} as const;

/** Retícula: tamaños en píxeles CSS según el ancho del viewport. */
export const preloaderGrid = {
  /** Ancho objetivo de la palabra LOADING. */
  textWidth: (vw: number) => Math.min(vw * (vw < 768 ? 0.62 : 0.34), 460),
  /** Columnas de la máscara del logo. */
  logoCols: (vw: number) => (vw < 768 ? 30 : 44),
  /** Lado de cada bloque del pixel wipe. */
  wipeCell: (vw: number) => Math.max(36, Math.round(vw / (vw < 768 ? 9 : 22))),
  /** Resolución máxima del canvas. */
  maxDpr: (vw: number) => (vw < 768 ? 1.5 : 2),
} as const;

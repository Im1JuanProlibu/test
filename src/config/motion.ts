/**
 * Motion Design System — tokens reutilizables.
 * Valores base definidos en el storyboard de Figma ("MOTION / 05 — Guía de
 * implementación") y ajustados durante las pruebas. Espejo en CSS: tokens.css.
 */
export const duration = {
  heroReveal: 1.2,
  textReveal: 0.8,
  pageTransition: 0.9,
  menuTransition: 0.7,
  buttonHover: 0.3,
  projectHover: 0.5,
  preloaderExit: 0.9,
} as const;

export const ease = {
  out: 'expo.out',
  inOut: 'expo.inOut',
  soft: 'power2.out',
  snap: 'power4.inOut',
  mask: 'power3.inOut',
} as const;

export const stagger = {
  lines: 0.08,
  words: 0.035,
  chars: 0.022,
  items: 0.06,
} as const;

export const delay = {
  afterPreloader: 0.15,
  heroSubtitle: 0.45,
} as const;

/** Scrub de ScrollTrigger (segundos de suavizado) */
export const scrub = 0.6;

/** Intensidad de parallax por capa (fracción del alto del viewport) */
export const parallax = {
  subtle: 0.06,
  medium: 0.14,
  strong: 0.24,
} as const;

/** Distancias de desplazamiento para revelaciones */
export const distance = {
  line: '110%',
  item: 48,
  image: 80,
} as const;

/** Rendimiento del WebGL */
export const webgl = {
  dprDesktop: [1, 1.75] as [number, number],
  dprMobile: [1, 1.25] as [number, number],
} as const;

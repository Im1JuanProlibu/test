/**
 * Manifiesto de recursos provisionales.
 * Para reemplazar un recurso: cambia el `id` (Unsplash) o `mixkitId` (Mixkit)
 * y vuelve a ejecutar `pnpm assets:fetch`. Las rutas finales no cambian.
 * Para usar un archivo propio en lugar de Unsplash, sustituye `id` por
 * `file: 'assets-src/mi-foto.jpg'` (ruta relativa al proyecto) y, si aplica,
 * `credit` y `license`. Ver docs/CONTENIDO.md.
 * `quality: 'high'` (solo archivos propios) codifica con más calidad: para
 * fotos de personas, donde la piel y los negros muestran bandas.
 */
export const images = [
  // Proyectos demostrativos
  { name: 'project-nebula', id: 'zMNZ3IvLSPw', usage: 'Proyecto demo Nébula — portada' },
  { name: 'project-nebula-2', id: 'pSjMi3TwXcU', usage: 'Proyecto demo Nébula — detalle' },
  { name: 'project-monolito', id: 'knOOfAu9geA', usage: 'Proyecto demo Monolito — portada' },
  { name: 'project-monolito-2', id: 'Z6NZgwnhEG8', usage: 'Proyecto demo Monolito — detalle' },
  { name: 'project-pulso', id: 'a1jfqGMEv2Q', usage: 'Proyecto demo Pulso — portada' },
  { name: 'project-pulso-2', id: 'fPHba6EWSNc', usage: 'Proyecto demo Pulso — detalle' },
  { name: 'project-aurum', id: 'HzI3vf8wUwE', usage: 'Proyecto demo Aurum — portada' },
  { name: 'project-aurum-2', id: 'inMtJzduxIg', usage: 'Proyecto demo Aurum — detalle' },
  { name: 'project-prisma', id: 'Jd6LJywgAtc', usage: 'Proyecto demo Prisma — portada' },
  { name: 'project-prisma-2', id: 'aMmQ0H6d08I', usage: 'Proyecto demo Prisma — detalle' },
  { name: 'project-vertice', id: 'BoekUetFM8k', usage: 'Proyecto demo Vértice — portada' },
  { name: 'project-vertice-2', id: '01h9U-VMeKE', usage: 'Proyecto demo Vértice — detalle' },
  // Servicios
  { name: 'service-estrategia', id: 'Mgjum08dZx8', usage: 'Servicio — Estrategia de marca' },
  { name: 'service-branding', id: 'Ft226rlVq9M', usage: 'Servicio — Branding e identidad visual' },
  { name: 'service-marketing', id: 'tp1SrvIJVOk', usage: 'Servicio — Marketing digital' },
  { name: 'service-web', id: 'l12wb6pAzuQ', usage: 'Servicio — Diseño y desarrollo web' },
  { name: 'service-redes', id: '45iVx41Xq78', usage: 'Servicio — Gestión de redes sociales' },
  { name: 'service-audiovisual', id: 'J1PncL_ucZA', usage: 'Servicio — Producción audiovisual' },
  { name: 'service-publicidad', id: 'sC2Twgvu3lg', usage: 'Servicio — Publicidad digital' },
  {
    name: 'service-interactivas',
    id: '3cct2HPsNbA',
    usage: 'Servicio — Experiencias interactivas',
  },
  // Estudio y fundadores (retratos reales en assets-src/)
  { name: 'studio-night', id: 'QN1Sz74hVjg', usage: 'Nosotros — ambiente de estudio' },
  { name: 'studio-desk', id: 'OxU08SFhPbI', usage: 'Nosotros — detalle de trabajo' },
  {
    name: 'portrait-andrea',
    file: 'assets-src/andrea.png',
    usage: 'Retrato de Andrea',
    quality: 'high',
  },
  { name: 'portrait-juan', file: 'assets-src/juan.png', usage: 'Retrato de Juan', quality: 'high' },
  {
    name: 'team-together',
    file: 'assets-src/equipo.png',
    quality: 'high',
    usage: 'Andrea y Juan, fundadores de 2.0',
  },
  // Texturas
  { name: 'texture-chrome', id: 'Pu8TpkTVJzI', usage: 'Textura cromada — fondos y transiciones' },
];

export const videos = [
  {
    name: 'nebula',
    mixkitId: 44818,
    slug: 'abstract-video-of-a-liquid-with-dark-ink-flowing-44818',
    usage: 'Proyecto demo Nébula — loop',
  },
  {
    name: 'monolito',
    mixkitId: 31497,
    slug: 'traveling-through-a-tunnel-of-black-cubes-in-3d-31497',
    usage: 'Proyecto demo Monolito — loop',
  },
  {
    name: 'pulso',
    mixkitId: 18151,
    slug: 'sparkles-of-neon-lights-flying-in-the-dark-18151',
    usage: 'Proyecto demo Pulso — loop',
  },
  {
    name: 'aurum',
    mixkitId: 99994,
    slug: 'close-up-shot-of-metallic-confetti-falling-over-a-black-99994',
    usage: 'Proyecto demo Aurum — loop',
  },
  {
    name: 'studio',
    mixkitId: 41656,
    slug: 'experienced-programmer-working-on-a-powerful-computer-41656',
    usage: 'Nosotros / Servicios — loop',
  },
];

/**
 * Prefijo de ruta del sitio. Vacío en Cloudflare / dominio propio; `/test`
 * (nombre del repositorio) cuando se publica en GitHub Pages como sitio de
 * proyecto. Next añade el prefijo a sus enlaces y a `/_next/`, pero NO a las
 * rutas escritas a mano (imágenes, videos, texturas): para eso está `withBase`.
 */
export const basePath = (process.env.NEXT_PUBLIC_BASE_PATH ?? '').replace(/\/$/, '');

/** Antepone el prefijo a una ruta absoluta del sitio (`/images/x.webp`). */
export const withBase = (path: string) =>
  path.startsWith('/') && !path.startsWith('//') ? `${basePath}${path}` : path;

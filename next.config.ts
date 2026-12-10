import type { NextConfig } from 'next';

/**
 * Exportación estática: todo el sitio se genera en `out/` durante `next build`
 * y se sirve desde Cloudflare Workers (static assets). El único endpoint
 * dinámico (/api/contact) vive en `worker/index.ts`.
 *
 * Nota: Cache Components y Partial Prefetching no son compatibles con
 * `output: 'export'` (ver node_modules/next/dist/docs/app/guides/static-exports.md).
 */
// GitHub Pages (sitio de proyecto) sirve el sitio bajo /<repositorio>.
const basePath = process.env.NEXT_PUBLIC_BASE_PATH?.replace(/\/$/, '') || undefined;

const nextConfig: NextConfig = {
  output: 'export',
  basePath,
  reactStrictMode: true,
  poweredByHeader: false,
  images: {
    // Las imágenes se optimizan en build (scripts/fetch-assets.mjs → AVIF/WebP)
    // y se sirven con <picture>, así que no se necesita el optimizador de Next.
    unoptimized: true,
  },
  turbopack: {
    rules: {
      '*.css': {
        loaders: ['@tailwindcss/turbopack'],
        as: '*.css',
      },
    },
  },
};

export default nextConfig;

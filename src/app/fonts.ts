import localFont from 'next/font/local';

/* Fuentes alojadas localmente (SIL Open Font License 1.1). Ver ASSET_LICENSES.md */
export const spaceGrotesk = localFont({
  src: '../styles/fonts/space-grotesk-latin-wght-normal.woff2',
  variable: '--font-space-grotesk',
  weight: '300 700',
  display: 'swap',
  preload: true,
  fallback: ['system-ui', 'sans-serif'],
});

export const manrope = localFont({
  src: '../styles/fonts/manrope-latin-wght-normal.woff2',
  variable: '--font-manrope',
  weight: '200 800',
  display: 'swap',
  preload: true,
  fallback: ['system-ui', 'sans-serif'],
});

export const spaceMono = localFont({
  src: [
    { path: '../styles/fonts/space-mono-latin-400-normal.woff2', weight: '400', style: 'normal' },
    { path: '../styles/fonts/space-mono-latin-700-normal.woff2', weight: '700', style: 'normal' },
  ],
  variable: '--font-space-mono',
  display: 'swap',
  preload: false,
  fallback: ['ui-monospace', 'monospace'],
});

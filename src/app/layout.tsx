import type { Metadata, Viewport } from 'next';
import { Preloader, preloaderBootScript } from '@/components/preloader/preloader';
import { Providers } from '@/components/layout/providers';
import { SiteFooter } from '@/components/layout/site-footer';
import { SiteHeader } from '@/components/layout/site-header';
import { siteConfig } from '@/config/site';
import { organizationJsonLd, pageMetadata } from '@/lib/seo';
import { manrope, spaceGrotesk, spaceMono } from './fonts';
import './globals.css';

export const metadata: Metadata = {
  metadataBase: new URL(siteConfig.url),
  ...pageMetadata({}),
  applicationName: siteConfig.fullName,
  authors: [{ name: siteConfig.fullName }],
  creator: siteConfig.fullName,
  keywords: [
    'agencia creativa',
    'branding',
    'marketing digital',
    'diseño web',
    'desarrollo web',
    'publicidad digital',
    'experiencias interactivas',
    'WebGL',
  ],
  robots: { index: true, follow: true },
};

export const viewport: Viewport = {
  themeColor: '#100D16',
  colorScheme: 'dark',
  width: 'device-width',
  initialScale: 1,
};

export default function RootLayout({ children }: LayoutProps<'/'>) {
  return (
    <html
      lang="es"
      data-loading="true"
      className={`${spaceGrotesk.variable} ${manrope.variable} ${spaceMono.variable}`}
      suppressHydrationWarning
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: preloaderBootScript }} />
        <noscript>
          <style>{`.preloader{display:none!important}html[data-loading='true'] body{overflow:auto!important}html[data-loading='true'] [data-site-header]>*{opacity:1!important;translate:none!important}`}</style>
        </noscript>
      </head>
      <body>
        <a href="#contenido" className="skip-link">
          Saltar al contenido
        </a>
        <Providers>
          <Preloader />
          <SiteHeader />
          <main id="contenido" tabIndex={-1} className="outline-none" data-inert-when-menu>
            {children}
          </main>
          <SiteFooter />
        </Providers>
        <div className="grain" aria-hidden="true" />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(organizationJsonLd()) }}
        />
      </body>
    </html>
  );
}

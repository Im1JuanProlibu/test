import type { Metadata } from 'next';
import { siteConfig } from '@/config/site';

/** Metadata por página con Open Graph y Twitter Card coherentes. */
export function pageMetadata({
  title,
  description = siteConfig.description,
  path = '/',
  image = '/og.jpg',
}: {
  title?: string;
  description?: string;
  path?: string;
  image?: string;
}): Metadata {
  const fullTitle = title
    ? `${title} — ${siteConfig.fullName}`
    : `${siteConfig.fullName} — ${siteConfig.concept}`;
  return {
    title: fullTitle,
    description,
    alternates: { canonical: path },
    openGraph: {
      type: 'website',
      locale: siteConfig.locale,
      url: path,
      siteName: siteConfig.fullName,
      title: fullTitle,
      description,
      images: [{ url: image, width: 1200, height: 630, alt: siteConfig.fullName }],
    },
    twitter: {
      card: 'summary_large_image',
      title: fullTitle,
      description,
      images: [image],
    },
  };
}

/** Structured data: agencia creativa (schema.org/ProfessionalService + Organization). */
export function organizationJsonLd() {
  const sameAs = siteConfig.social.map((s) => s.href).filter(Boolean);
  return {
    '@context': 'https://schema.org',
    '@type': ['Organization', 'ProfessionalService'],
    '@id': `${siteConfig.url}/#organization`,
    name: siteConfig.fullName,
    alternateName: siteConfig.name,
    slogan: siteConfig.slogan,
    description: siteConfig.description,
    url: siteConfig.url,
    logo: `${siteConfig.url}/brand/logo-full-lime.svg`,
    image: `${siteConfig.url}/og.jpg`,
    founder: [
      { '@type': 'Person', name: 'Andrea' },
      { '@type': 'Person', name: 'Juan' },
    ],
    knowsAbout: [
      'Estrategia de marca',
      'Branding',
      'Marketing digital',
      'Diseño web',
      'Desarrollo web',
      'Redes sociales',
      'Producción audiovisual',
      'Publicidad digital',
      'Experiencias interactivas',
    ],
    ...(siteConfig.contact.email ? { email: siteConfig.contact.email } : {}),
    ...(sameAs.length ? { sameAs } : {}),
  };
}

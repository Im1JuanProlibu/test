/**
 * Configuración del sitio. Los datos de contacto y redes se leen de variables
 * de entorno públicas (ver .env.example) para no hardcodear datos reales.
 */
const clean = (v: string | undefined) => (v ?? '').trim();

const siteUrl = clean(process.env.NEXT_PUBLIC_SITE_URL) || 'https://www.example.com';

const whatsappNumber = clean(process.env.NEXT_PUBLIC_WHATSAPP_NUMBER).replace(/\D/g, '');

export const siteConfig = {
  name: '2.0',
  fullName: '2.0 by Andrea y Juan',
  signature: 'by Andrea y Juan',
  concept: 'THE NEXT VERSION',
  slogan: 'Llevamos tu marca a su mejor versión.',
  description:
    'Agencia creativa de marketing, publicidad, diseño y desarrollo digital. Estrategia, creatividad y tecnología para marcas que quieren evolucionar.',
  url: siteUrl.replace(/\/$/, ''),
  locale: 'es_ES',
  language: 'es',
  contact: {
    email: clean(process.env.NEXT_PUBLIC_CONTACT_EMAIL),
    whatsapp: whatsappNumber,
    whatsappUrl: whatsappNumber
      ? `https://wa.me/${whatsappNumber}?text=${encodeURIComponent('Hola 2.0, quiero llevar mi marca a su próxima versión.')}`
      : '',
  },
  social: [
    { label: 'Instagram', href: clean(process.env.NEXT_PUBLIC_INSTAGRAM_URL) },
    { label: 'LinkedIn', href: clean(process.env.NEXT_PUBLIC_LINKEDIN_URL) },
    { label: 'Behance', href: clean(process.env.NEXT_PUBLIC_BEHANCE_URL) },
    { label: 'TikTok', href: clean(process.env.NEXT_PUBLIC_TIKTOK_URL) },
  ],
  turnstileSiteKey: clean(process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY),
  contactEndpoint: '/api/contact',
} as const;

export type SiteConfig = typeof siteConfig;

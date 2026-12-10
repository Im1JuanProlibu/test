import type { Founder } from '@/types/content';

/**
 * Fundadores. Retratos reales (`assets-src/`, optimizados con
 * `pnpm assets:fetch`); biografías y frases redactadas por ellos.
 */
export const founders: Founder[] = [
  {
    name: 'Andrea',
    fullName: 'Andrea Carreño',
    role: 'Cofundadora · Dirección Creativa y Diseño',
    portrait: 'portrait-andrea',
    placeholderPortrait: false,
    bio: 'Originaria de Güicán, Boyacá, y estudiante de Medicina. Amante de la fotografía, el diseño y la estética, es el alma creativa de 2.0. Su sensibilidad visual, curiosidad y pasión por los pequeños detalles le permiten transformar ideas en experiencias visuales auténticas, memorables y con personalidad.',
    quote:
      'Encuentro belleza en los pequeños detalles e inspiración en cada mirada. Para mí, diseñar es transformar lo que vemos en algo que nos haga sentir.',
    instagram: 'juliethandrea_1020',
    linkedin: null,
    website: null,
    vsco: 'juliethandreacarre',
  },
  {
    name: 'Juan',
    fullName: 'Juan Camilo Alaguna',
    role: 'Cofundador · Dirección Tecnológica y Desarrollo',
    portrait: 'portrait-juan',
    placeholderPortrait: false,
    bio: 'Originario de Suesca, Cundinamarca, e ingeniero en Multimedia. Es la mente tecnológica detrás de 2.0, quien convierte las ideas creativas en experiencias digitales que cobran vida. Apasionado por la innovación, encuentra en cada desafío una oportunidad para crear, experimentar y hacer posible lo que imaginamos.',
    quote: 'Detrás de cada gran idea hay un mundo de posibilidades por programar.',
    instagram: 'juanca.rincon',
    linkedin: 'juan-alaguna-1576bb21a',
    website: 'https://im1juanr.github.io/Potafolio/',
    vsco: null,
  },
];

/** Redes personales de un fundador, listas para enlazar (sin parámetros de rastreo). */
export const founderLinks = (f: Founder) =>
  [
    f.instagram && {
      network: 'Instagram',
      text: `@${f.instagram}`,
      url: `https://www.instagram.com/${f.instagram}/`,
    },
    f.linkedin && {
      network: 'LinkedIn',
      text: 'Perfil',
      url: `https://www.linkedin.com/in/${f.linkedin}/`,
    },
    f.vsco && {
      network: 'VSCO',
      text: 'Fotografía',
      url: `https://vsco.co/${f.vsco}/gallery`,
    },
    f.website && { network: 'Portafolio', text: 'Sitio web', url: f.website },
  ].filter((l): l is { network: string; text: string; url: string } => Boolean(l));

/** Encabezado de la sección del equipo (inicio y /nosotros). */
export const teamIntro = {
  title: 'Dos mentes. Una misma visión.',
  body: 'Una imagina, el otro lo hace posible. Unimos creatividad y tecnología para construir experiencias digitales que no solo se ven increíbles, sino que tienen propósito, personalidad y funcionalidad. Eso es 2.0.',
};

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
    bio: 'Originaria de Güicán, Boyacá, y estudiante de Medicina. Es el alma creativa de 2.0, apasionada por el diseño, la estética y los pequeños detalles que hacen la diferencia. Su curiosidad y sensibilidad le permiten transformar ideas en experiencias visuales con identidad y personalidad.',
    quote: 'El diseño no solo debe verse bien, también debe hacerte sentir algo.',
  },
  {
    name: 'Juan',
    fullName: 'Juan Camilo Alguna',
    role: 'Cofundador · Dirección Tecnológica y Desarrollo',
    portrait: 'portrait-juan',
    placeholderPortrait: false,
    bio: 'Originario de Suesca, Cundinamarca, e ingeniero en Multimedia. Es la mente tecnológica detrás de 2.0, quien convierte las ideas creativas en experiencias digitales que cobran vida. Apasionado por la innovación, encuentra en cada desafío una oportunidad para crear, experimentar y hacer posible lo que imaginamos.',
    quote: 'Detrás de cada gran idea hay un mundo de posibilidades por programar.',
  },
];

/** Encabezado de la sección del equipo (inicio y /nosotros). */
export const teamIntro = {
  title: 'Dos mentes. Una misma visión.',
  body: 'Una imagina, el otro lo hace posible. Unimos creatividad y tecnología para construir experiencias digitales que no solo se ven increíbles, sino que tienen propósito, personalidad y funcionalidad. Eso es 2.0.',
};

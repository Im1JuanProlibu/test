import type media from '@/data/generated/media.json';

export type ImageKey = keyof typeof media.images;
export type VideoKey = keyof typeof media.videos;

export type Service = {
  slug: string;
  index: string;
  title: string;
  short: string;
  description: string;
  deliverables: string[];
  image: ImageKey;
};

export type ProjectBlock =
  | { type: 'text'; title: string; body: string }
  | { type: 'image'; image: ImageKey; caption?: string; layout?: 'full' | 'offset' }
  | { type: 'video'; video: VideoKey; caption?: string }
  | { type: 'pair'; images: [ImageKey, ImageKey] };

export type Project = {
  slug: string;
  title: string;
  /** Proyecto ficticio de demostración: se marca visualmente en todo el sitio. */
  demo: boolean;
  client: string;
  year: string;
  category: string;
  services: string[];
  summary: string;
  cover: ImageKey;
  video?: VideoKey;
  accent: 'lime' | 'violet' | 'cream';
  /** Industria a la que habla el caso (selector «Encuentra tu industria»). */
  industry: { label: string; icon: IndustryIcon };
  /** Página web de muestra navegable (HTML estático en public/demos). */
  sample?: string;
  /** Promesa en una frase (se muestra en la opción del selector de industria). */
  pitch: string;
  blocks: ProjectBlock[];
};

export type IndustryIcon = 'restaurant' | 'bakery' | 'barber' | 'beauty' | 'office' | 'garage';

export type Stage = {
  index: string;
  title: string;
  verb: string;
  description: string;
  points: string[];
};

export type Founder = {
  /** Nombre corto (marca «by Andrea y Juan», textos alternativos). */
  name: string;
  fullName: string;
  /** Cargo completo, p. ej. «Cofundadora · Dirección Creativa y Diseño». */
  role: string;
  portrait: ImageKey;
  /** Retrato de banco de imágenes: se muestra la etiqueta "Retrato provisional". */
  placeholderPortrait: boolean;
  /** Biografía escrita por la persona (null si aún no la hay: no se inventa). */
  bio: string | null;
  /** Frase personal, sin comillas (se añaden al mostrarla). */
  quote: string | null;
  /** Usuario de Instagram personal, sin @ (null si no hay). */
  instagram: string | null;
  /** Perfil de LinkedIn: la parte tras /in/ (null si no hay). */
  linkedin: string | null;
  /** Portafolio o sitio personal: URL completa (null si no hay). */
  website: string | null;
  /** Usuario de VSCO (galería de fotografía), sin @ (null si no hay). */
  vsco: string | null;
};

import type { Project } from '@/types/content';

/**
 * PROYECTOS DEMOSTRATIVOS.
 * Ninguno corresponde a un cliente real: sirven para mostrar la estructura de
 * casos de estudio. Para publicar un proyecto real, duplica un objeto,
 * pon `demo: false` y reemplaza textos e imágenes (ver docs/CONTENIDO.md).
 */
export const projects: Project[] = [
  {
    slug: 'nebula',
    title: 'Nébula',
    demo: true,
    client: 'Marca demostrativa',
    year: '2026',
    category: 'Identidad + Web inmersiva',
    services: ['Branding', 'Diseño web', 'Experiencias interactivas'],
    summary:
      'Una identidad líquida para una marca tecnológica ficticia: un sistema visual que cambia de forma sin perder su esencia.',
    cover: 'project-nebula',
    video: 'nebula',
    accent: 'violet',
    blocks: [
      {
        type: 'text',
        title: 'El reto',
        body: 'Caso demostrativo. Una marca que necesita comunicar innovación constante sin parecer inestable. El punto de partida: una identidad rígida que ya no representaba su velocidad.',
      },
      {
        type: 'image',
        image: 'project-nebula-2',
        caption: 'Exploración de materiales líquidos',
        layout: 'full',
      },
      {
        type: 'text',
        title: 'La idea',
        body: 'Un sistema que se comporta como un fluido: formas que se reorganizan según el contexto, una paleta violeta profunda y una tipografía que mantiene el orden.',
      },
      { type: 'video', video: 'nebula', caption: 'Loop de marca — material provisional' },
      {
        type: 'text',
        title: 'El resultado',
        body: 'Una identidad flexible, un sitio inmersivo y un kit de piezas animadas listas para cualquier pantalla. (Contenido ilustrativo, sin métricas reales.)',
      },
    ],
  },
  {
    slug: 'monolito',
    title: 'Monolito',
    demo: true,
    client: 'Marca demostrativa',
    year: '2026',
    category: 'Branding arquitectónico',
    services: ['Estrategia de marca', 'Branding', 'Producción audiovisual'],
    summary:
      'Identidad sobria y escultórica para un estudio de arquitectura ficticio: peso, sombra y espacio negativo.',
    cover: 'project-monolito',
    video: 'monolito',
    accent: 'cream',
    blocks: [
      {
        type: 'text',
        title: 'El reto',
        body: 'Caso demostrativo. Traducir la materialidad del concreto a un lenguaje digital sin caer en lo frío.',
      },
      { type: 'pair', images: ['project-monolito', 'project-monolito-2'] },
      {
        type: 'text',
        title: 'La idea',
        body: 'Composiciones con grandes vacíos, tipografía monumental y una retícula que respira como un plano arquitectónico.',
      },
      { type: 'video', video: 'monolito', caption: 'Secuencia de apertura — material provisional' },
    ],
  },
  {
    slug: 'pulso',
    title: 'Pulso',
    demo: true,
    client: 'Marca demostrativa',
    year: '2026',
    category: 'Campaña digital',
    services: ['Publicidad digital', 'Redes sociales', 'Motion'],
    summary:
      'Campaña de lanzamiento para una bebida energética ficticia, construida alrededor de la luz y el ritmo.',
    cover: 'project-pulso',
    video: 'pulso',
    accent: 'lime',
    blocks: [
      {
        type: 'text',
        title: 'El reto',
        body: 'Caso demostrativo. Destacar en un feed saturado con una sola idea visual reconocible en un segundo.',
      },
      {
        type: 'image',
        image: 'project-pulso-2',
        layout: 'offset',
        caption: 'Dirección de arte nocturna',
      },
      { type: 'video', video: 'pulso', caption: 'Pieza para redes — material provisional' },
      {
        type: 'text',
        title: 'La idea',
        body: 'Verde neón como señal: cada pieza late al mismo ritmo, del anuncio en video al empaque.',
      },
    ],
  },
  {
    slug: 'aurum',
    title: 'Aurum',
    demo: true,
    client: 'Marca demostrativa',
    year: '2025',
    category: 'Producto + E-commerce',
    services: ['Branding', 'Diseño web', 'Fotografía de producto'],
    summary:
      'Línea cosmética ficticia de lujo silencioso: negro mate, detalles dorados y una tienda en línea sin ruido.',
    cover: 'project-aurum',
    video: 'aurum',
    accent: 'cream',
    blocks: [
      {
        type: 'text',
        title: 'El reto',
        body: 'Caso demostrativo. Transmitir lujo en digital sin recurrir a los clichés del sector.',
      },
      { type: 'image', image: 'project-aurum-2', layout: 'full', caption: 'Sistema de empaque' },
      { type: 'video', video: 'aurum', caption: 'Textura de campaña — material provisional' },
    ],
  },
  {
    slug: 'prisma',
    title: 'Prisma',
    demo: true,
    client: 'Marca demostrativa',
    year: '2025',
    category: 'Experiencia WebGL',
    services: ['Experiencias interactivas', 'Diseño 3D'],
    summary:
      'Experiencia interactiva en 3D para una galería digital ficticia: luz, refracción y materiales que responden al usuario.',
    cover: 'project-prisma',
    accent: 'violet',
    blocks: [
      {
        type: 'text',
        title: 'El reto',
        body: 'Caso demostrativo. Llevar la sensación de una sala de exposición a la pantalla del teléfono.',
      },
      { type: 'pair', images: ['project-prisma', 'project-prisma-2'] },
      {
        type: 'text',
        title: 'La idea',
        body: 'Objetos de cristal generados en tiempo real que refractan el contenido. Cada visita produce una composición distinta.',
      },
    ],
  },
  {
    slug: 'vertice',
    title: 'Vértice',
    demo: true,
    client: 'Marca demostrativa',
    year: '2025',
    category: 'Rebranding',
    services: ['Estrategia de marca', 'Branding', 'Marketing digital'],
    summary:
      'Rebranding ficticio de una fintech: de la confianza tradicional a la energía de una nueva generación.',
    cover: 'project-vertice',
    accent: 'lime',
    blocks: [
      {
        type: 'text',
        title: 'El reto',
        body: 'Caso demostrativo. Rejuvenecer una marca financiera sin perder la credibilidad que la sostiene.',
      },
      { type: 'image', image: 'project-vertice-2', layout: 'full', caption: 'Universo gráfico' },
      {
        type: 'text',
        title: 'El resultado',
        body: 'Un sistema que combina violeta institucional y destellos verdes para los momentos de acción.',
      },
    ],
  },
];

export const getProject = (slug: string) => projects.find((p) => p.slug === slug);

export const getNextProject = (slug: string) => {
  const i = projects.findIndex((p) => p.slug === slug);
  return projects[(i + 1) % projects.length];
};

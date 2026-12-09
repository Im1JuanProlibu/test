import type { Service } from '@/types/content';

export const services: Service[] = [
  {
    slug: 'estrategia-de-marca',
    index: '01',
    title: 'Estrategia de marca',
    short: 'Propósito, posicionamiento y dirección.',
    description:
      'Definimos hacia dónde va tu marca antes de decidir cómo se ve. Investigación, posicionamiento, arquitectura de marca y narrativa para que cada decisión tenga un porqué.',
    deliverables: [
      'Diagnóstico de marca',
      'Posicionamiento',
      'Plataforma narrativa',
      'Arquitectura de marca',
    ],
    image: 'service-estrategia',
  },
  {
    slug: 'branding-e-identidad-visual',
    index: '02',
    title: 'Branding e identidad visual',
    short: 'Sistemas visuales con carácter propio.',
    description:
      'Logotipos, sistemas tipográficos, paletas y lenguajes gráficos pensados para escalar en todos los puntos de contacto, de una tarjeta a una pantalla gigante.',
    deliverables: ['Logotipo y símbolo', 'Sistema visual', 'Manual de marca', 'Aplicaciones'],
    image: 'service-branding',
  },
  {
    slug: 'marketing-digital',
    index: '03',
    title: 'Marketing digital',
    short: 'Estrategias que conectan y convierten.',
    description:
      'Planes de marketing basados en datos y creatividad: embudos, contenidos, automatización y medición para que la marca crezca con intención.',
    deliverables: [
      'Plan de marketing',
      'Embudos de conversión',
      'Email y automatización',
      'Analítica',
    ],
    image: 'service-marketing',
  },
  {
    slug: 'diseno-y-desarrollo-web',
    index: '04',
    title: 'Diseño y desarrollo web',
    short: 'Sitios rápidos, accesibles y memorables.',
    description:
      'Diseñamos y desarrollamos sitios y productos digitales a medida, con foco en experiencia, rendimiento y SEO técnico. Del wireframe al despliegue.',
    deliverables: ['UX/UI', 'Desarrollo a medida', 'E-commerce', 'SEO técnico'],
    image: 'service-web',
  },
  {
    slug: 'gestion-de-redes-sociales',
    index: '05',
    title: 'Gestión de redes sociales',
    short: 'Comunidad, contenido y constancia.',
    description:
      'Estrategia editorial, producción de piezas y gestión de comunidad con una voz consistente y un calendario que sostiene la conversación.',
    deliverables: [
      'Estrategia de contenidos',
      'Parrilla y producción',
      'Community management',
      'Reportes',
    ],
    image: 'service-redes',
  },
  {
    slug: 'produccion-audiovisual',
    index: '06',
    title: 'Producción audiovisual',
    short: 'Imagen en movimiento con intención.',
    description:
      'Fotografía, video y motion graphics para campañas, lanzamientos y contenido de marca. Del guion a la postproducción.',
    deliverables: ['Fotografía', 'Video de marca', 'Motion graphics', 'Postproducción'],
    image: 'service-audiovisual',
  },
  {
    slug: 'publicidad-digital',
    index: '07',
    title: 'Publicidad digital',
    short: 'Campañas medibles, creatividad afilada.',
    description:
      'Planeación, creatividad y optimización de pauta en plataformas digitales. Pruebas constantes para invertir donde la marca rinde más.',
    deliverables: ['Estrategia de medios', 'Creatividades', 'Gestión de pauta', 'Optimización'],
    image: 'service-publicidad',
  },
  {
    slug: 'experiencias-interactivas',
    index: '08',
    title: 'Experiencias interactivas',
    short: 'WebGL, 3D y experiencias inmersivas.',
    description:
      'Experiencias digitales que se recuerdan: sitios inmersivos, activaciones interactivas, 3D en tiempo real y prototipos experimentales.',
    deliverables: ['WebGL / 3D', 'Activaciones', 'Prototipos', 'Instalaciones digitales'],
    image: 'service-interactivas',
  },
];

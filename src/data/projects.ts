import type { Project } from '@/types/content';

/**
 * PROYECTOS DEMOSTRATIVOS POR INDUSTRIA.
 * Marcas ficticias pensadas para los sectores de los prospectos de Bogotá, la
 * Sabana y Tunja (restaurantes, panaderías, barberías, salones de belleza,
 * contadores y talleres). Ninguna corresponde a un cliente ni a un negocio
 * real: muestran cómo trabajaría 2.0 para cada tipo de negocio. Imágenes y
 * videos de banco (Unsplash, Mixkit). Para publicar un proyecto real, duplica
 * un objeto, pon `demo: false` y reemplaza textos e imágenes (ver
 * docs/CONTENIDO.md).
 */
export const projects: Project[] = [
  {
    slug: 'brasa-sabanera',
    title: 'Brasa Sabanera',
    demo: true,
    client: 'Restaurante campestre (marca demostrativa)',
    year: '2026',
    category: 'Restaurante · Web + Redes',
    services: ['Branding', 'Diseño web', 'Redes sociales', 'Fotografía de producto'],
    summary:
      'Un restaurante campestre de la Sabana que vive del voz a voz y de los domingos en familia. Le dimos una marca cálida y una web que responde lo que todos preguntan: qué hay, cuánto cuesta y cómo llegar.',
    cover: 'project-brasa-sabanera',
    video: 'brasa-sabanera',
    accent: 'lime',
    industry: { label: 'Restaurante', icon: 'restaurant' },
    pitch: 'Una experiencia digital que convierte visitantes en comensales.',
    features: [
      'Menú digital',
      'Reservas por WhatsApp',
      'Galería gastronómica',
      'Ubicación y cómo llegar',
    ],
    blocks: [
      {
        type: 'text',
        title: 'El reto',
        body: 'Caso demostrativo. Buenas reseñas en Google, pero sin página web: el menú circulaba en fotos borrosas por WhatsApp y los fines de semana el teléfono no paraba con las mismas preguntas.',
      },
      {
        type: 'image',
        image: 'project-brasa-sabanera-2',
        caption: 'La parrilla como protagonista',
        layout: 'full',
      },
      {
        type: 'text',
        title: 'La idea',
        body: 'Una identidad que huele a leña: tipografía robusta, tonos de brasa y fotografía real del plato. La web pone el menú del día, los precios, el botón de reservas por WhatsApp y el mapa al alcance de un pulgar.',
      },
      { type: 'video', video: 'brasa-sabanera', caption: 'Pieza para redes — material de banco' },
      {
        type: 'pair',
        images: ['project-brasa-sabanera-3', 'project-brasa-sabanera'],
      },
      {
        type: 'text',
        title: 'El resultado',
        body: 'Web de una página con menú editable, perfil de Google actualizado y un calendario de contenido para Instagram con los platos de temporada. (Contenido ilustrativo, sin métricas reales.)',
      },
    ],
  },
  {
    slug: 'miga',
    title: 'Miga',
    demo: true,
    client: 'Panadería artesanal (marca demostrativa)',
    year: '2026',
    category: 'Panadería · Identidad + Instagram',
    services: ['Branding', 'Empaques', 'Redes sociales', 'Diseño web'],
    summary:
      'Una panadería de barrio con veinte años de horno y cero presencia digital. Convertimos el olor a pan de las seis de la mañana en una marca que se reconoce desde la vitrina hasta el feed.',
    cover: 'project-miga',
    video: 'miga',
    accent: 'cream',
    industry: { label: 'Café o panadería', icon: 'bakery' },
    pitch: 'Una marca que se reconoce desde la vitrina hasta el feed.',
    features: [
      'Identidad y empaques',
      'Catálogo de tortas',
      'Pedidos por WhatsApp',
      'Contenido diario para Instagram',
    ],
    blocks: [
      {
        type: 'text',
        title: 'El reto',
        body: 'Caso demostrativo. El producto era excelente, pero la marca era un letrero genérico. Los pedidos de tortas y desayunos llegaban por llamadas y se perdían entre el mostrador y el horno.',
      },
      {
        type: 'image',
        image: 'project-miga-2',
        caption: 'Oficio antes que filtro',
        layout: 'offset',
      },
      {
        type: 'text',
        title: 'La idea',
        body: 'Una marca honesta como el pan: un logotipo hecho a mano, bolsas y cajas que se vuelven publicidad en la calle, y un Instagram que muestra el proceso, no solo el producto terminado.',
      },
      { type: 'video', video: 'miga', caption: 'Vitrina del día — material de banco' },
      {
        type: 'image',
        image: 'project-miga-3',
        caption: 'Fotografía de producto',
        layout: 'full',
      },
      {
        type: 'text',
        title: 'El resultado',
        body: 'Identidad, sistema de empaques, catálogo de tortas con pedido por WhatsApp y plantillas para publicar cada mañana en minutos. (Contenido ilustrativo, sin métricas reales.)',
      },
    ],
  },
  {
    slug: 'filo',
    title: 'Filo',
    demo: true,
    client: 'Barbería (marca demostrativa)',
    year: '2026',
    category: 'Barbería · Web + Agenda',
    services: ['Branding', 'Diseño web', 'Agenda en línea', 'Redes sociales'],
    summary:
      'Una barbería con clientela fiel y una agenda en papel. Le dimos una identidad con carácter y una web donde el cliente ve los cortes, elige barbero y separa su turno sin llamar.',
    cover: 'project-filo',
    video: 'filo',
    accent: 'violet',
    industry: { label: 'Barbería', icon: 'barber' },
    pitch: 'Una web donde el cliente elige barbero y separa su turno sin llamar.',
    features: [
      'Agenda en línea',
      'Galería de cortes',
      'Precios y barberos',
      'Recordatorios por WhatsApp',
    ],
    blocks: [
      {
        type: 'text',
        title: 'El reto',
        body: 'Caso demostrativo. Los sábados había fila y entre semana sillas vacías. Los mejores cortes vivían en el celular de cada barbero y nadie los veía.',
      },
      { type: 'pair', images: ['project-filo-2', 'project-filo-3'] },
      {
        type: 'text',
        title: 'La idea',
        body: 'Precisión como concepto: líneas limpias, negro profundo y un detalle neón que marca el filo. La web reúne la galería de cortes, la lista de precios y la reserva por horario.',
      },
      { type: 'video', video: 'filo', caption: 'Perfilado — material de banco' },
      {
        type: 'text',
        title: 'El resultado',
        body: 'Identidad, web con agenda en línea, recordatorios por WhatsApp y una serie de reels de antes y después lista para grabar. (Contenido ilustrativo, sin métricas reales.)',
      },
    ],
  },
  {
    slug: 'raiz',
    title: 'Raíz',
    demo: true,
    client: 'Salón de belleza y estética (marca demostrativa)',
    year: '2026',
    category: 'Belleza · Identidad + Web',
    services: ['Estrategia de marca', 'Branding', 'Diseño web', 'Redes sociales'],
    summary:
      'Un salón de peluquería, uñas y estética que quería verse tan cuidado como su trabajo. Una marca serena, un catálogo de servicios claro y reservas que no dependen de contestar el teléfono.',
    cover: 'project-raiz',
    video: 'raiz',
    accent: 'cream',
    industry: { label: 'Salón de belleza', icon: 'beauty' },
    pitch: 'Una presencia tan cuidada como el trabajo del salón.',
    features: [
      'Carta de servicios',
      'Reservas en línea',
      'Galería de trabajos',
      'Plan de contenido mensual',
    ],
    blocks: [
      {
        type: 'text',
        title: 'El reto',
        body: 'Caso demostrativo. Muchos servicios, precios que cambiaban según el largo del cabello y clientas que preguntaban lo mismo por mensaje. La imagen no transmitía la calidad del salón.',
      },
      {
        type: 'image',
        image: 'project-raiz-2',
        caption: 'El trabajo como portafolio',
        layout: 'full',
      },
      {
        type: 'text',
        title: 'La idea',
        body: 'Volver a la raíz: belleza natural, tonos tierra y blanco, mucho espacio. Cada servicio con su descripción, duración y precio desde; la galería de trabajos reales hace el resto.',
      },
      { type: 'video', video: 'raiz', caption: 'Detalle de servicio — material de banco' },
      {
        type: 'image',
        image: 'project-raiz-3',
        caption: 'Uñas y cuidado de manos',
        layout: 'offset',
      },
      {
        type: 'text',
        title: 'El resultado',
        body: 'Identidad, carta de servicios, web con reservas y un plan de contenido mensual con tendencias y cuidados en casa. (Contenido ilustrativo, sin métricas reales.)',
      },
    ],
  },
  {
    slug: 'cifra',
    title: 'Cifra',
    demo: true,
    client: 'Firma de contadores (marca demostrativa)',
    year: '2026',
    category: 'Servicios profesionales · Web',
    services: ['Estrategia de marca', 'Branding', 'Diseño web', 'Marketing digital'],
    summary:
      'Una firma contable que recibía clientes solo por recomendación. Construimos una presencia que transmite orden y confianza, explica los servicios sin tecnicismos y convierte visitas en consultas.',
    cover: 'project-cifra',
    video: 'cifra',
    accent: 'violet',
    industry: { label: 'Servicios profesionales', icon: 'office' },
    pitch: 'Una presencia que transmite confianza y convierte visitas en consultas.',
    features: [
      'Servicios sin tecnicismos',
      'Formulario de consulta',
      'Perfil de Google optimizado',
      'Calendario tributario',
    ],
    blocks: [
      {
        type: 'text',
        title: 'El reto',
        body: 'Caso demostrativo. Una contadora con años de experiencia y ninguna forma de que la encontraran en Google. En temporada de declaración de renta, los clientes potenciales se iban con quien sí aparecía.',
      },
      {
        type: 'image',
        image: 'project-cifra-2',
        caption: 'Claridad antes que jerga',
        layout: 'full',
      },
      {
        type: 'text',
        title: 'La idea',
        body: 'Una marca sobria y precisa: los números como lenguaje visual. La web explica cada servicio —declaración de renta, contabilidad mensual, nómina— con un formulario de consulta y el calendario tributario.',
      },
      { type: 'video', video: 'cifra', caption: 'Pieza de campaña — material de banco' },
      {
        type: 'text',
        title: 'El resultado',
        body: 'Identidad, web con formulario de consulta, perfil de Google optimizado y una campaña de temporada de renta. (Contenido ilustrativo, sin métricas reales.)',
      },
    ],
  },
  {
    slug: 'torque',
    title: 'Torque',
    demo: true,
    client: 'Taller automotriz (marca demostrativa)',
    year: '2026',
    category: 'Taller · Web + Google',
    services: ['Branding', 'Diseño web', 'Marketing digital', 'Producción audiovisual'],
    summary:
      'Un taller de confianza en la vía, conocido por los conductores de la zona y desconocido para todos los demás. Una marca con fuerza y una web pensada para quien tiene el carro varado y busca desde el celular.',
    cover: 'project-torque',
    video: 'torque',
    accent: 'lime',
    industry: { label: 'Taller automotriz', icon: 'garage' },
    pitch: 'Una web para quien tiene el carro varado y busca desde el celular.',
    features: [
      'Servicios con precios de referencia',
      'Cotización por WhatsApp con foto',
      'Llamada directa y ubicación',
      'Perfil de Google completo',
    ],
    blocks: [
      {
        type: 'text',
        title: 'El reto',
        body: 'Caso demostrativo. Sin web y con un perfil de Google a medias. Quien buscaba «taller cerca» encontraba a la competencia, aunque este taller tuviera mejores reseñas.',
      },
      { type: 'pair', images: ['project-torque-2', 'project-torque-3'] },
      {
        type: 'text',
        title: 'La idea',
        body: 'Transparencia mecánica: una identidad industrial, servicios explicados con precios de referencia, botón de llamada directa y ubicación con un toque. Cotización por WhatsApp con foto del daño.',
      },
      { type: 'video', video: 'torque', caption: 'En el taller — material de banco' },
      {
        type: 'text',
        title: 'El resultado',
        body: 'Identidad, web de servicios, perfil de Google completo y videos cortos de diagnóstico para redes. (Contenido ilustrativo, sin métricas reales.)',
      },
    ],
  },
];

export const getProject = (slug: string) => projects.find((p) => p.slug === slug);

export const getNextProject = (slug: string) => {
  const i = projects.findIndex((p) => p.slug === slug);
  return projects[(i + 1) % projects.length];
};

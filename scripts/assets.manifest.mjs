/**
 * Manifiesto de recursos provisionales.
 * Para reemplazar un recurso: cambia el `id` (Unsplash) o `mixkitId` (Mixkit)
 * y vuelve a ejecutar `pnpm assets:fetch`. Las rutas finales no cambian.
 * Para usar un archivo propio en lugar de Unsplash, sustituye `id` por
 * `file: 'assets-src/mi-foto.jpg'` (ruta relativa al proyecto) y, si aplica,
 * `credit` y `license`. Ver docs/CONTENIDO.md.
 * `quality: 'high'` (solo archivos propios) codifica con más calidad: para
 * fotos de personas, donde la piel y los negros muestran bandas.
 */
export const images = [
  // Proyectos demostrativos por industria (marcas ficticias; prospectos de Bogotá, Sabana y Tunja)
  {
    name: 'project-brasa-sabanera',
    id: 'xhKG01FN2uk',
    usage: 'Demo Brasa Sabanera (restaurante campestre) — portada',
  },
  { name: 'project-brasa-sabanera-2', id: 'XwXgLpNZ1vs', usage: 'Demo Brasa Sabanera — parrilla' },
  { name: 'project-brasa-sabanera-3', id: 'mkjpfUZNesk', usage: 'Demo Brasa Sabanera — mesa' },
  { name: 'project-miga', id: 'RndRFJ1v1kk', usage: 'Demo Miga (panadería artesanal) — portada' },
  { name: 'project-miga-2', id: 'CceG6jpl19M', usage: 'Demo Miga — horno' },
  { name: 'project-miga-3', id: 'Emhz3miT6mo', usage: 'Demo Miga — producto' },
  { name: 'project-filo', id: 'EW_rqoSdDes', usage: 'Demo Filo (barbería) — portada' },
  { name: 'project-filo-2', id: 'MNu0n-3BIKs', usage: 'Demo Filo — herramientas' },
  { name: 'project-filo-3', id: 'Q82AM6BWBPM', usage: 'Demo Filo — corte' },
  { name: 'project-raiz', id: 'jsuWg7IXx1k', usage: 'Demo Raíz (salón de belleza) — portada' },
  { name: 'project-raiz-2', id: 'FkAZqQJTbXM', usage: 'Demo Raíz — peinado' },
  { name: 'project-raiz-3', id: 'SyCC0GQi5S4', usage: 'Demo Raíz — uñas' },
  { name: 'project-cifra', id: '3q4V539j_bw', usage: 'Demo Cifra (firma contable) — portada' },
  { name: 'project-cifra-2', id: '8wLZi9OhsWU', usage: 'Demo Cifra — cálculo' },
  { name: 'project-cifra-3', id: 'HNP2rhaOs0U', usage: 'Demo Cifra — escritorio' },
  { name: 'project-torque', id: 'KhF58h0hTbc', usage: 'Demo Torque (taller automotriz) — portada' },
  { name: 'project-torque-2', id: 'erWc6mrOq_I', usage: 'Demo Torque — diagnóstico' },
  { name: 'project-torque-3', id: 'Fd6osyVbtG4', usage: 'Demo Torque — detalle' },
  // Páginas de muestra por industria (public/demos)
  { name: 'demo-brasa-plato', id: 'dIbPZcftpL8', usage: 'Página de muestra — brasa-plato' },
  { name: 'demo-brasa-carne', id: 'oSZ8WBaCbcg', usage: 'Página de muestra — brasa-carne' },
  { name: 'demo-brasa-parrilla', id: '8GNkoWJTchc', usage: 'Página de muestra — brasa-parrilla' },
  { name: 'demo-brasa-chorizo', id: 'liiLF1UmM_c', usage: 'Página de muestra — brasa-chorizo' },
  { name: 'demo-brasa-salon', id: 'taoCQhiWv1E', usage: 'Página de muestra — brasa-salon' },
  { name: 'demo-brasa-ventana', id: 'Cwf7wiha5oY', usage: 'Página de muestra — brasa-ventana' },
  { name: 'demo-brasa-barra', id: 'uqd-Eq1_TtE', usage: 'Página de muestra — brasa-barra' },
  { name: 'demo-miga-hogazas', id: 'rsWZ-P9FbQ4', usage: 'Página de muestra — miga-hogazas' },
  { name: 'demo-miga-masa-madre', id: 'JlwXPO7DStM', usage: 'Página de muestra — miga-masa-madre' },
  { name: 'demo-miga-tortas', id: '1WmlAiYgnoI', usage: 'Página de muestra — miga-tortas' },
  { name: 'demo-miga-vitrina', id: 'n49BjsFf5dI', usage: 'Página de muestra — miga-vitrina' },
  { name: 'demo-miga-hojaldre', id: 'qZ5lPCPvdXE', usage: 'Página de muestra — miga-hojaldre' },
  { name: 'demo-miga-amasado', id: 'Ns2aJ5OXKds', usage: 'Página de muestra — miga-amasado' },
  { name: 'demo-miga-barista', id: 'qbC9hh0aRiY', usage: 'Página de muestra — miga-barista' },
  { name: 'demo-miga-croissants', id: 'go3DT3PpIw4', usage: 'Página de muestra — miga-croissants' },
  { name: 'demo-filo-local', id: 'AXurvQTtO3Y', usage: 'Página de muestra — filo-local' },
  { name: 'demo-filo-navaja', id: '1Pmp9uxK8X8', usage: 'Página de muestra — filo-navaja' },
  { name: 'demo-filo-maquinas', id: 'Znyjl9pbaUs', usage: 'Página de muestra — filo-maquinas' },
  { name: 'demo-filo-barbero', id: '8HkPnJhC5Ic', usage: 'Página de muestra — filo-barbero' },
  { name: 'demo-filo-barba', id: 'fE42nRlBcG8', usage: 'Página de muestra — filo-barba' },
  { name: 'demo-filo-diseno', id: 'wE-GAKR9WaY', usage: 'Página de muestra — filo-diseno' },
  { name: 'demo-filo-rizos', id: '-sRVfY0f2d8', usage: 'Página de muestra — filo-rizos' },
  { name: 'demo-filo-silla', id: 'dU6eE_j2My8', usage: 'Página de muestra — filo-silla' },
  { name: 'demo-raiz-lavado', id: 'Md_DhaFsnCQ', usage: 'Página de muestra — raiz-lavado' },
  { name: 'demo-raiz-ondas', id: 'MMz03PyCOZg', usage: 'Página de muestra — raiz-ondas' },
  { name: 'demo-raiz-rubio', id: 'W6cwaL7PMSw', usage: 'Página de muestra — raiz-rubio' },
  { name: 'demo-raiz-peinado', id: 'g0cSOCHaHiY', usage: 'Página de muestra — raiz-peinado' },
  { name: 'demo-raiz-salon', id: 'LGXN4OSQSa4', usage: 'Página de muestra — raiz-salon' },
  { name: 'demo-raiz-esmalte', id: 'zRkla85Xe2o', usage: 'Página de muestra — raiz-esmalte' },
  { name: 'demo-raiz-nail-art', id: '4aEkXAhkAVQ', usage: 'Página de muestra — raiz-nail-art' },
  { name: 'demo-raiz-oscuro', id: 'UqT55tGBqzI', usage: 'Página de muestra — raiz-oscuro' },
  {
    name: 'demo-cifra-calculadora',
    id: 'JhevWHCbVyw',
    usage: 'Página de muestra — cifra-calculadora',
  },
  { name: 'demo-cifra-asesora', id: '1ZrHX1Kj594', usage: 'Página de muestra — cifra-asesora' },
  { name: 'demo-cifra-reunion', id: 'UUcgVSq2m3g', usage: 'Página de muestra — cifra-reunion' },
  {
    name: 'demo-cifra-documentos',
    id: '_eHdONv4oqs',
    usage: 'Página de muestra — cifra-documentos',
  },
  { name: 'demo-cifra-analista', id: 'fTZJstpGcQg', usage: 'Página de muestra — cifra-analista' },
  { name: 'demo-cifra-firma', id: 'tkQ_s4tDqSY', usage: 'Página de muestra — cifra-firma' },
  { name: 'demo-torque-taller', id: 'VdXnpwrp1qc', usage: 'Página de muestra — torque-taller' },
  { name: 'demo-torque-elevador', id: 'otf4dQgdNqo', usage: 'Página de muestra — torque-elevador' },
  { name: 'demo-torque-mecanico', id: 'UZUzvJEvKnI', usage: 'Página de muestra — torque-mecanico' },
  { name: 'demo-torque-servicio', id: '2K_-PG95qlI', usage: 'Página de muestra — torque-servicio' },
  { name: 'demo-torque-llanta', id: 'IU-mLTtrJgo', usage: 'Página de muestra — torque-llanta' },
  { name: 'demo-torque-motor', id: 'bEGTsOCnHro', usage: 'Página de muestra — torque-motor' },
  {
    name: 'demo-torque-motor-azul',
    id: 'VurHDpO4VYI',
    usage: 'Página de muestra — torque-motor-azul',
  },
  // Servicios
  { name: 'service-estrategia', id: 'Mgjum08dZx8', usage: 'Servicio — Estrategia de marca' },
  { name: 'service-branding', id: 'Ft226rlVq9M', usage: 'Servicio — Branding e identidad visual' },
  { name: 'service-marketing', id: 'tp1SrvIJVOk', usage: 'Servicio — Marketing digital' },
  { name: 'service-web', id: 'l12wb6pAzuQ', usage: 'Servicio — Diseño y desarrollo web' },
  { name: 'service-redes', id: '45iVx41Xq78', usage: 'Servicio — Gestión de redes sociales' },
  { name: 'service-audiovisual', id: 'J1PncL_ucZA', usage: 'Servicio — Producción audiovisual' },
  { name: 'service-publicidad', id: 'sC2Twgvu3lg', usage: 'Servicio — Publicidad digital' },
  {
    name: 'service-interactivas',
    id: '3cct2HPsNbA',
    usage: 'Servicio — Experiencias interactivas',
  },
  // Estudio y fundadores (retratos reales en assets-src/)
  { name: 'studio-night', id: 'QN1Sz74hVjg', usage: 'Nosotros — ambiente de estudio' },
  { name: 'studio-desk', id: 'OxU08SFhPbI', usage: 'Nosotros — detalle de trabajo' },
  {
    name: 'portrait-andrea',
    file: 'assets-src/andrea.png',
    usage: 'Retrato de Andrea',
    quality: 'high',
  },
  { name: 'portrait-juan', file: 'assets-src/juan.png', usage: 'Retrato de Juan', quality: 'high' },
  {
    name: 'team-together',
    file: 'assets-src/equipo.png',
    quality: 'high',
    usage: 'Andrea y Juan, fundadores de 2.0',
  },
  // Texturas
  { name: 'texture-chrome', id: 'Pu8TpkTVJzI', usage: 'Textura cromada — fondos y transiciones' },
];

export const videos = [
  {
    name: 'brasa-sabanera',
    mixkitId: 45723,
    slug: 'sizzling-steak-being-seared-on-a-fiery-grill-45723',
    usage: 'Demo Brasa Sabanera — parrilla',
  },
  {
    name: 'miga',
    mixkitId: 21927,
    slug: 'baked-goods-in-a-bakery-display-21927',
    usage: 'Demo Miga — vitrina',
  },
  {
    name: 'filo',
    mixkitId: 40129,
    slug: 'barber-outlining-a-mans-beard-40129',
    usage: 'Demo Filo — perfilado de barba',
  },
  {
    name: 'raiz',
    mixkitId: 16044,
    slug: 'ironing-a-womans-hair-in-the-salon-16044',
    usage: 'Demo Raíz — alisado',
  },
  {
    name: 'cifra',
    mixkitId: 47416,
    slug: 'accountant-using-a-calculator-to-calculate-expenses-47416',
    usage: 'Demo Cifra — cálculo',
  },
  {
    name: 'torque',
    mixkitId: 4716,
    slug: 'mechanic-repairing-a-car-engine-4716',
    usage: 'Demo Torque — motor',
  },
  {
    name: 'studio',
    mixkitId: 41656,
    slug: 'experienced-programmer-working-on-a-powerful-computer-41656',
    usage: 'Nosotros / Servicios — loop',
  },
];

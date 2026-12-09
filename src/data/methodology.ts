import type { Stage } from '@/types/content';

export const stages: Stage[] = [
  {
    index: '01',
    title: 'Discover',
    verb: 'Entender',
    description:
      'Escuchamos, investigamos y auditamos. Entendemos el negocio, la audiencia y el contexto antes de proponer.',
    points: ['Inmersión en la marca', 'Investigación de audiencia', 'Análisis competitivo'],
  },
  {
    index: '02',
    title: 'Define',
    verb: 'Enfocar',
    description:
      'Convertimos hallazgos en una dirección clara: objetivos, posicionamiento y el concepto que guía todo lo demás.',
    points: ['Objetivos y métricas', 'Concepto creativo', 'Hoja de ruta'],
  },
  {
    index: '03',
    title: 'Design',
    verb: 'Crear',
    description:
      'Diseñamos, prototipamos y producimos. Iteramos rápido, probamos con criterio y cuidamos cada detalle.',
    points: ['Identidad y piezas', 'Prototipos', 'Producción'],
  },
  {
    index: '04',
    title: 'Evolve',
    verb: 'Evolucionar',
    description:
      'Lanzamos, medimos y mejoramos. Una marca 2.0 nunca está terminada: siempre existe una próxima versión.',
    points: ['Lanzamiento', 'Medición', 'Optimización continua'],
  },
];

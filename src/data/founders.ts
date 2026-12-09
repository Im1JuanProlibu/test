import type { Founder } from '@/types/content';

/**
 * Fundadores. Los retratos son PROVISIONALES (banco de imágenes) y las
 * biografías están pendientes: reemplazar `portrait` por la foto real
 * (añadirla al manifiesto de recursos) y completar `bio`.
 */
export const founders: Founder[] = [
  {
    name: 'Andrea',
    role: 'Cofundadora',
    portrait: 'portrait-andrea',
    placeholderPortrait: true,
    bio: null,
  },
  {
    name: 'Juan',
    role: 'Cofundador',
    portrait: 'portrait-juan',
    placeholderPortrait: true,
    bio: null,
  },
];

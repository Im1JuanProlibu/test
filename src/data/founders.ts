import type { Founder } from '@/types/content';

/**
 * Fundadores. Retratos reales (`assets-src/`, optimizados con
 * `pnpm assets:fetch`). Las biografías están pendientes: completar `bio`.
 */
export const founders: Founder[] = [
  {
    name: 'Andrea',
    role: 'Cofundadora',
    portrait: 'portrait-andrea',
    placeholderPortrait: false,
    bio: null,
  },
  {
    name: 'Juan',
    role: 'Cofundador',
    portrait: 'portrait-juan',
    placeholderPortrait: false,
    bio: null,
  },
];

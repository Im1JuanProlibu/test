import { cn } from '@/lib/utils';

// Recorrido en espiral por la retícula 3×3 (el centro cierra el ciclo)
const ORDER = [0, 1, 2, 7, 8, 3, 6, 5, 4];

/**
 * Indicador de espera en píxeles (mismo lenguaje que el preloader): nueve
 * bloques que se encienden en espiral. Decorativo: el estado se anuncia con
 * texto (p. ej. «Enviando…»).
 */
export function PixelLoader({ className }: { className?: string }) {
  return (
    <span className={cn('pixel-loader', className)} aria-hidden="true">
      {ORDER.map((step, i) => (
        <i key={i} style={{ '--i': step } as React.CSSProperties} />
      ))}
    </span>
  );
}

import { LOGO_DOT, LOGO_SQUARE, LOGO_TWO, LOGO_ZERO } from '@/components/brand/logo-data';

/**
 * El 2.0 que se construye en las cuatro etapas de la Metodología (solo SVG;
 * la línea de tiempo vive en methodology.tsx). Usa los trazos originales del
 * logo (logo-data.ts) sin alterar coordenadas: el contorno y el relleno son
 * las mismas rutas, y el estado final es el isotipo tal cual.
 *
 * El estado por defecto (sin JS o con movimiento reducido) es el final: el 2.0
 * completo con su cuadro verde. La animación pone el estado inicial.
 */

/** Centro del isotipo en coordenadas del logo (x 53→837, y 0→348). */
const CX = 445;
const CY = 174;
const SIZE = 890;
export const MARK_VIEWBOX = `${CX - SIZE / 2} ${CY - SIZE / 2} ${SIZE} ${SIZE}`;

export const PIXEL_COUNT = 64;
const PIXEL = 15;

/** Posiciones dispersas deterministas (mismo resultado en servidor y cliente). */
function scatter(count: number) {
  let seed = 20;
  const rand = () => {
    seed = (seed * 9301 + 49297) % 233280;
    return seed / 233280;
  };
  return Array.from({ length: count }, () => ({
    x: CX - SIZE / 2 + 60 + rand() * (SIZE - 120),
    y: CY - SIZE / 2 + 60 + rand() * (SIZE - 120),
    tone: rand(),
  }));
}
export const SCATTER = scatter(PIXEL_COUNT);

const GLYPHS = [LOGO_TWO, LOGO_DOT, LOGO_ZERO];

/** Guías de construcción: alturas y bordes reales de las piezas del logo. */
const H_GUIDES = [0, 61, 121, 348];
const V_GUIDES = [53, 338, 393, 455, 484, 713, 837];

export function MethodologyMark() {
  const top = CY - SIZE / 2;
  const left = CX - SIZE / 2;
  return (
    <svg viewBox={MARK_VIEWBOX} className="absolute inset-0 h-full w-full" aria-hidden="true">
      <defs>
        <clipPath id="mm-fill-wipe">
          <rect data-mm-wipe x={left} y={top} width={SIZE} height={SIZE} />
        </clipPath>
      </defs>

      {/* Guías */}
      <g data-mm-guides className="text-cream/20" stroke="currentColor" strokeWidth={2} opacity={0}>
        {H_GUIDES.map((y) => (
          <line key={`h${y}`} data-mm-guide x1={left} x2={left + SIZE} y1={y} y2={y} />
        ))}
        {V_GUIDES.map((x) => (
          <line key={`v${x}`} data-mm-guide x1={x} x2={x} y1={top} y2={top + SIZE} />
        ))}
      </g>

      {/* Línea de escaneo (etapa 01) */}
      <rect
        data-mm-scan
        x={left}
        y={top}
        width={SIZE}
        height={3}
        className="fill-lime"
        opacity={0}
      />

      {/* Contorno del 2.0 (etapa 02) */}
      <g data-mm-outline fill="none" stroke="#F5EFE6" strokeWidth={3}>
        {GLYPHS.map((d) => (
          <path key={d} data-mm-outline-path d={d} pathLength={1} />
        ))}
      </g>

      {/* Relleno del 2.0 (etapa 03), revelado de abajo hacia arriba */}
      <g clipPath="url(#mm-fill-wipe)" fill="#F5EFE6" fillRule="evenodd">
        {GLYPHS.map((d) => (
          <path key={d} d={d} />
        ))}
      </g>

      {/* Cuadro verde del logo (etapa 04) */}
      <rect
        data-mm-square
        x={LOGO_SQUARE.x}
        y={LOGO_SQUARE.y}
        width={LOGO_SQUARE.width}
        height={LOGO_SQUARE.height}
        className="fill-lime"
      />

      {/* Píxeles de la marca */}
      <g data-mm-pixels opacity={0}>
        {SCATTER.map((p, i) => (
          <g key={i} data-mm-pixel>
            <rect
              data-mm-dot
              x={-PIXEL / 2}
              y={-PIXEL / 2}
              width={PIXEL}
              height={PIXEL}
              className={
                p.tone < 0.3 ? 'fill-lime' : p.tone < 0.7 ? 'fill-violet-light' : 'fill-cream'
              }
            />
          </g>
        ))}
      </g>
    </svg>
  );
}

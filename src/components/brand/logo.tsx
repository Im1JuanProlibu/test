import type { SVGProps } from 'react';
import {
  LOGO_DOT,
  LOGO_LINE_LEFT,
  LOGO_LINE_RIGHT,
  LOGO_SIGNATURE,
  LOGO_SQUARE,
  LOGO_TWO,
  LOGO_VIEWBOX,
  LOGO_ZERO,
} from './logo-data';

/**
 * Logotipo ORIGINAL de 2.0 (geometría exportada de Figma, sin modificaciones).
 * Las piezas llevan `data-logo-part` para animarlas por separado sin alterar
 * su forma ni sus proporciones. Solo existen las dos versiones del archivo
 * de marca: acento verde (`lime`) y acento morado (`violet`).
 */
const ACCENT = { lime: '#C8FF00', violet: '#7C3AED' } as const;
const CREAM = '#F5EFE6';

type Variant = keyof typeof ACCENT;

type LogoProps = SVGProps<SVGSVGElement> & {
  variant?: Variant;
  title?: string;
};

/** Logotipo completo: "2.0" + cuadro + firma "by Andrea y Juan". */
export function Logo({ variant = 'lime', title = '2.0 by Andrea y Juan', ...props }: LogoProps) {
  const accent = ACCENT[variant];
  return (
    <svg
      viewBox={`0 0 ${LOGO_VIEWBOX.width} ${LOGO_VIEWBOX.height}`}
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      role="img"
      aria-label={title}
      {...props}
    >
      <path
        data-logo-part="zero"
        d={LOGO_ZERO}
        fillRule="evenodd"
        clipRule="evenodd"
        fill={CREAM}
      />
      <path data-logo-part="two" d={LOGO_TWO} fillRule="evenodd" clipRule="evenodd" fill={CREAM} />
      <path data-logo-part="dot" d={LOGO_DOT} fillRule="evenodd" clipRule="evenodd" fill={CREAM} />
      <rect data-logo-part="square" {...LOGO_SQUARE} fill={accent} />
      <rect data-logo-part="line-left" {...LOGO_LINE_LEFT} fill={accent} />
      <rect data-logo-part="line-right" {...LOGO_LINE_RIGHT} fill={accent} />
      <path data-logo-part="signature" d={LOGO_SIGNATURE} fill={CREAM} />
    </svg>
  );
}

/** Marca "2.0" + cuadro (sin firma), recortada al área exacta de la marca. */
export function LogoMark({ variant = 'lime', title = '2.0', ...props }: LogoProps) {
  const accent = ACCENT[variant];
  // Mismo encuadre que el grupo "Marca 2.0" de Figma (784 × 348, origen x=53).
  return (
    <svg
      viewBox="53 0 784 348"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      role="img"
      aria-label={title}
      {...props}
    >
      <path
        data-logo-part="zero"
        d={LOGO_ZERO}
        fillRule="evenodd"
        clipRule="evenodd"
        fill={CREAM}
      />
      <path data-logo-part="two" d={LOGO_TWO} fillRule="evenodd" clipRule="evenodd" fill={CREAM} />
      <path data-logo-part="dot" d={LOGO_DOT} fillRule="evenodd" clipRule="evenodd" fill={CREAM} />
      <rect data-logo-part="square" {...LOGO_SQUARE} fill={accent} />
    </svg>
  );
}

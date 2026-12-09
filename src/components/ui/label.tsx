import { cn } from '@/lib/utils';

/** Etiqueta técnica "01 / SECCIÓN" con el cuadro de marca. */
export function SectionLabel({
  index,
  children,
  className,
  square = true,
}: {
  index?: string;
  children: React.ReactNode;
  className?: string;
  square?: boolean;
}) {
  return (
    <p className={cn('label flex items-center gap-3', className)}>
      {square && <span className="brand-square" aria-hidden="true" />}
      {index && <span>{index} /</span>}
      <span>{children}</span>
    </p>
  );
}

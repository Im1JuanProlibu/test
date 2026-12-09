import { cn } from '@/lib/utils';

/** Texto que se desplaza verticalmente en hover (duplicado solo visual). */
export function RollText({ children, className }: { children: string; className?: string }) {
  return (
    <span className={cn('roll', className)}>
      <span className="roll__inner">
        <span>{children}</span>
        <span aria-hidden="true">{children}</span>
      </span>
    </span>
  );
}

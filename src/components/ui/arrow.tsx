import { ArrowUpRight } from 'lucide-react';
import { cn } from '@/lib/utils';

/** Flecha diagonal con salida/entrada animada en hover del enlace padre. */
export function Arrow({ className }: { className?: string }) {
  return (
    <span className={cn('arrow', className)} aria-hidden="true">
      <ArrowUpRight strokeWidth={2} />
      <ArrowUpRight strokeWidth={2} />
    </span>
  );
}

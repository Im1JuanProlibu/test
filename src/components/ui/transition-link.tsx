'use client';

import Link from 'next/link';
import type { ComponentProps, MouseEvent } from 'react';
import { usePageTransition } from '@/components/layout/page-transition';

type Props = Omit<ComponentProps<typeof Link>, 'href'> & { href: string };

/**
 * Enlace interno con transición de página. Mantiene el prefetch de next/link
 * y el comportamiento nativo con teclas modificadoras (abrir en pestaña nueva).
 */
export function TransitionLink({ href, onClick, target, ...props }: Props) {
  const { navigate } = usePageTransition();

  const handleClick = (e: MouseEvent<HTMLAnchorElement>) => {
    onClick?.(e);
    if (e.defaultPrevented) return;
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
    if (target && target !== '_self') return;
    e.preventDefault();
    navigate(href, { x: e.clientX, y: e.clientY });
  };

  return <Link href={href} target={target} onClick={handleClick} {...props} />;
}

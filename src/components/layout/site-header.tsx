'use client';

import { usePathname } from 'next/navigation';
import { useCallback, useEffect, useRef, useState } from 'react';
import { LogoMark } from '@/components/brand/logo';
import { Magnetic } from '@/components/motion/magnetic';
import { RollText } from '@/components/ui/roll-text';
import { TransitionLink } from '@/components/ui/transition-link';
import { gsap, ScrollTrigger } from '@/lib/gsap';
import { cn } from '@/lib/utils';
import { MenuOverlay } from './menu-overlay';

type ActiveSection = { index: string; label: string } | null;

/**
 * Header: logotipo original sobre su placa grafito (#1C1C1C, igual que el
 * archivo de marca, legible sobre fondos claros y oscuros), indicador de la
 * sección activa y botón de menú. Se oculta al bajar y reaparece al subir.
 */
export function SiteHeader() {
  const [open, setOpen] = useState(false);
  const [section, setSection] = useState<ActiveSection>(null);
  const toggleRef = useRef<HTMLButtonElement>(null);
  const headerRef = useRef<HTMLElement>(null);
  const pathname = usePathname();

  const close = useCallback(() => setOpen(false), []);

  // Ocultar al bajar / mostrar al subir
  useEffect(() => {
    const el = headerRef.current;
    if (!el) return;
    const st = ScrollTrigger.create({
      start: 0,
      end: 'max',
      onUpdate: (self) => {
        if (document.documentElement.getAttribute('data-transitioning') === 'true') return;
        const hide = self.direction === 1 && self.scroll() > window.innerHeight * 0.4;
        gsap.to(el, {
          yPercent: hide ? -130 : 0,
          duration: 0.6,
          ease: 'expo.out',
          overwrite: 'auto',
        });
      },
    });
    return () => st.kill();
  }, []);

  // Indicador de sección activa: secciones con data-section="01|Manifiesto"
  useEffect(() => {
    const triggers: ScrollTrigger[] = [];
    const id = requestAnimationFrame(() => {
      setSection(null);
      document.querySelectorAll<HTMLElement>('[data-section]').forEach((node) => {
        const [index, label] = (node.dataset.section ?? '').split('|');
        triggers.push(
          ScrollTrigger.create({
            trigger: node,
            start: 'top 50%',
            end: 'bottom 50%',
            onToggle: (self) => self.isActive && setSection({ index, label }),
          }),
        );
      });
    });
    gsap.to(headerRef.current, { yPercent: 0, duration: 0.4 });
    return () => {
      cancelAnimationFrame(id);
      triggers.forEach((t) => t.kill());
    };
  }, [pathname]);

  return (
    <>
      <header
        ref={headerRef}
        data-site-header
        className="pointer-events-none fixed inset-x-0 top-0 z-(--z-header)"
      >
        <div className="shell flex h-(--header-h) items-center justify-between gap-4">
          <TransitionLink
            href="/"
            aria-label="2.0 by Andrea y Juan — Inicio"
            className="chamfer pointer-events-auto flex h-11 items-center bg-graphite px-3.5 [--chamfer:10px] md:h-12 md:px-4"
            data-cursor="link"
            data-inert-when-menu
          >
            <LogoMark className="h-5 w-auto md:h-[22px]" title="" aria-hidden="true" />
          </TransitionLink>

          <div
            className="label pointer-events-auto hidden items-center gap-3 bg-graphite/90 px-3 py-2 text-cream backdrop-blur-sm lg:flex"
            aria-live="polite"
            data-inert-when-menu
          >
            <span className="brand-square" aria-hidden="true" />
            <span className="text-muted">The next version</span>
            {section && (
              <>
                <span className="text-muted" aria-hidden="true">
                  ·
                </span>
                <span>
                  {section.index} / {section.label}
                </span>
              </>
            )}
          </div>

          <div className="pointer-events-auto flex items-center gap-2">
            <TransitionLink
              href="/contacto"
              className="chamfer hidden h-12 items-center bg-lime px-5 font-display text-sm font-semibold text-black [--chamfer:10px] md:flex"
              data-cursor="link"
              data-inert-when-menu
            >
              <RollText>Hablemos</RollText>
            </TransitionLink>
            <Magnetic>
              <button
                ref={toggleRef}
                type="button"
                onClick={() => setOpen((v) => !v)}
                aria-expanded={open}
                aria-controls="menu-principal"
                className={cn(
                  'chamfer flex h-11 items-center gap-3 px-4 font-display text-sm font-semibold [--chamfer:10px] md:h-12 md:px-5',
                  open ? 'bg-black text-cream' : 'bg-graphite text-cream',
                )}
                data-cursor="link"
              >
                <RollText>{open ? 'Cerrar' : 'Menú'}</RollText>
                <span className="relative block size-3" aria-hidden="true">
                  <span
                    className={cn(
                      'absolute top-1/2 left-0 h-[2px] w-3 -translate-y-1/2 bg-lime transition-transform duration-500 ease-(--ease-out)',
                      open && 'rotate-45',
                    )}
                  />
                  <span
                    className={cn(
                      'absolute top-1/2 left-0 h-[2px] w-3 -translate-y-1/2 rotate-90 bg-lime transition-transform duration-500 ease-(--ease-out)',
                      open && 'rotate-[135deg]',
                    )}
                  />
                </span>
              </button>
            </Magnetic>
          </div>
        </div>
      </header>
      <MenuOverlay open={open} onClose={close} returnFocusTo={toggleRef} />
    </>
  );
}

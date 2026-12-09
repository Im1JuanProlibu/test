'use client';

import { usePathname } from 'next/navigation';
import { useEffect, useRef } from 'react';
import { Logo } from '@/components/brand/logo';
import { Arrow } from '@/components/ui/arrow';
import { TransitionLink } from '@/components/ui/transition-link';
import { duration } from '@/config/motion';
import { mainNav } from '@/config/navigation';
import { siteConfig } from '@/config/site';
import { gsap } from '@/lib/gsap';
import { startScroll, stopScroll } from '@/lib/scroll';
import { cn } from '@/lib/utils';

type Props = {
  open: boolean;
  onClose: () => void;
  returnFocusTo: React.RefObject<HTMLButtonElement | null>;
};

const FOCUSABLE = 'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])';

/**
 * Menú de pantalla completa (storyboard "MOTION / 04").
 * Apertura con máscaras (violeta → verde), tipografía que sube por líneas,
 * indicador de página activa, cierre con botón o Escape, foco atrapado y
 * el resto del documento marcado como `inert` mientras está abierto.
 */
export function MenuOverlay({ open, onClose, returnFocusTo }: Props) {
  const root = useRef<HTMLDivElement>(null);
  const tl = useRef<gsap.core.Timeline | null>(null);
  const pathname = usePathname();
  const first = useRef(true);

  // Timeline construida una vez
  useEffect(() => {
    const el = root.current;
    if (!el) return;
    const q = gsap.utils.selector(el);
    const d = duration.menuTransition;
    gsap.set(el, { autoAlpha: 0 });
    gsap.set(q('[data-menu-layer]'), { clipPath: 'inset(0% 0% 100% 0%)' });
    gsap.set(q('[data-menu-item]'), { yPercent: 110 });
    gsap.set(q('[data-menu-fade]'), { autoAlpha: 0, y: 16 });

    tl.current = gsap
      .timeline({ paused: true })
      .set(el, { autoAlpha: 1 })
      .to(q('[data-menu-layer]'), {
        clipPath: 'inset(0% 0% 0% 0%)',
        duration: d,
        ease: 'expo.inOut',
        stagger: 0.09,
      })
      .to(
        q('[data-menu-item]'),
        { yPercent: 0, duration: d * 1.1, ease: 'expo.out', stagger: 0.05 },
        d * 0.6,
      )
      .to(
        q('[data-menu-fade]'),
        { autoAlpha: 1, y: 0, duration: d, ease: 'expo.out', stagger: 0.04 },
        d * 0.75,
      );
    return () => {
      tl.current?.kill();
    };
  }, []);

  // Abrir / cerrar
  useEffect(() => {
    if (first.current) {
      first.current = false;
      return;
    }
    const el = root.current;
    const t = tl.current;
    if (!el || !t) return;
    const outside = document.querySelectorAll<HTMLElement>('[data-inert-when-menu]');

    if (open) {
      stopScroll();
      outside.forEach((n) => n.setAttribute('inert', ''));
      t.timeScale(1).play();
      const firstLink = el.querySelector<HTMLElement>(FOCUSABLE);
      requestAnimationFrame(() => firstLink?.focus({ preventScroll: true }));
    } else {
      outside.forEach((n) => n.removeAttribute('inert'));
      t.timeScale(1.6).reverse();
      if (document.documentElement.getAttribute('data-transitioning') !== 'true') startScroll();
      returnFocusTo.current?.focus({ preventScroll: true });
    }
  }, [open, returnFocusTo]);

  // Escape + foco atrapado
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
        return;
      }
      if (e.key !== 'Tab' || !root.current) return;
      const nodes = [...root.current.querySelectorAll<HTMLElement>(FOCUSABLE)].filter(
        (n) => n.offsetParent !== null,
      );
      if (!nodes.length) return;
      const firstNode = nodes[0];
      const lastNode = nodes[nodes.length - 1];
      if (e.shiftKey && document.activeElement === firstNode) {
        e.preventDefault();
        lastNode.focus();
      } else if (!e.shiftKey && document.activeElement === lastNode) {
        e.preventDefault();
        firstNode.focus();
      }
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  const closeAfterCover = () => window.setTimeout(onClose, duration.pageTransition * 700);

  const { email, whatsappUrl } = siteConfig.contact;
  const socials = siteConfig.social.filter((s) => s.href);

  return (
    <div
      ref={root}
      id="menu-principal"
      role="dialog"
      aria-modal="true"
      aria-label="Menú principal"
      aria-hidden={!open}
      className="invisible fixed inset-0 z-(--z-menu) overflow-y-auto text-black"
      data-lenis-prevent
    >
      <div data-menu-layer className="absolute inset-0 bg-violet" aria-hidden="true" />
      <div data-menu-layer className="absolute inset-0 bg-lime" aria-hidden="true" />

      <div className="shell relative flex min-h-svh flex-col pt-[calc(var(--header-h)+2rem)] pb-8">
        <div className="grid flex-1 gap-12 lg:grid-cols-12">
          <nav aria-label="Principal" className="lg:col-span-8">
            <ul className="group/menu">
              {mainNav.map((item) => {
                const active =
                  item.href === '/' ? pathname === '/' : pathname.startsWith(item.href);
                return (
                  <li key={item.href} className="overflow-hidden border-b border-black/15">
                    <div data-menu-item>
                      <TransitionLink
                        href={item.href}
                        onClick={closeAfterCover}
                        aria-current={active ? 'page' : undefined}
                        data-cursor="link"
                        className="group/item flex items-baseline gap-4 py-2 transition-[opacity,transform] duration-500 ease-(--ease-out) group-hover/menu:opacity-35 hover:translate-x-3 hover:opacity-100! focus-visible:opacity-100! md:gap-8 md:py-3"
                      >
                        <span className="label w-8 shrink-0 md:w-12">{item.index}</span>
                        <span className="t-h1 flex items-center gap-4">
                          {item.label}
                          {active && (
                            <span
                              className="inline-block size-[0.32em] bg-black"
                              aria-hidden="true"
                            />
                          )}
                        </span>
                        <span className="label ml-auto hidden translate-y-2 opacity-0 transition duration-500 group-hover/item:translate-y-0 group-hover/item:opacity-100 md:inline">
                          {item.hint}
                        </span>
                      </TransitionLink>
                    </div>
                  </li>
                );
              })}
            </ul>
          </nav>

          <aside className="flex flex-col gap-10 lg:col-span-3 lg:col-start-10 lg:pt-4">
            <div data-menu-fade className="grid gap-3">
              <p className="label">Escríbenos</p>
              {email ? (
                <a href={`mailto:${email}`} className="link-line t-h3 w-fit" data-cursor="link">
                  {email}
                </a>
              ) : (
                <p className="t-h3 opacity-60">Correo por configurar</p>
              )}
              {whatsappUrl ? (
                <a
                  href={whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex w-fit items-center gap-2 font-display text-lg font-semibold"
                >
                  WhatsApp <Arrow />
                </a>
              ) : (
                <p className="font-display text-lg opacity-60">WhatsApp por configurar</p>
              )}
            </div>
            <div data-menu-fade className="grid gap-3">
              <p className="label">Redes</p>
              <ul className="flex flex-wrap gap-x-5 gap-y-2 font-display font-semibold">
                {(socials.length ? socials : siteConfig.social).map((s) => (
                  <li key={s.label}>
                    {s.href ? (
                      <a
                        href={s.href}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="link-line"
                      >
                        {s.label}
                      </a>
                    ) : (
                      <span className="opacity-60">{s.label}</span>
                    )}
                  </li>
                ))}
              </ul>
            </div>
          </aside>
        </div>

        <div
          data-menu-fade
          className={cn(
            'mt-12 flex flex-wrap items-end justify-between gap-6 border-t border-black/20 pt-6',
          )}
        >
          <div className="chamfer w-40 bg-graphite p-4 [--chamfer:12px]">
            <Logo variant="lime" className="w-full" title="2.0 by Andrea y Juan" />
          </div>
          <p className="label max-w-xs text-right">
            {siteConfig.concept} — {siteConfig.slogan}
          </p>
        </div>
      </div>
    </div>
  );
}

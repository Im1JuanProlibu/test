'use client';

import { usePathname, useRouter } from 'next/navigation';
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { LogoMark } from '@/components/brand/logo';
import { mainNav, legalNav } from '@/config/navigation';
import { duration } from '@/config/motion';
import { gsap, ScrollTrigger } from '@/lib/gsap';
import { withBase } from '@/lib/base-path';
import { getLenis, scrollToTop, startScroll, stopScroll } from '@/lib/scroll';

type TransitionContextValue = {
  navigate: (href: string) => void;
};

const TransitionContext = createContext<TransitionContextValue>({ navigate: () => {} });

export const usePageTransition = () => useContext(TransitionContext);

/** Evento global para que las páginas inicien su animación de entrada. */
export const PAGE_ENTER_EVENT = 'dpc:page-enter';

let transitioning = false;
export const isTransitioning = () => transitioning;

const labelFor = (pathname: string) => {
  const all = [...mainNav, ...legalNav];
  const exact = all.find((n) => n.href === pathname);
  if (exact) return exact.label;
  if (pathname.startsWith('/proyectos/')) return 'Caso de estudio';
  return '2.0';
};

/**
 * Transición entre rutas: tres paneles (violeta → verde → negro) cubren la
 * pantalla, se navega y los paneles se retiran hacia arriba revelando la
 * nueva página. Respeta movimiento reducido (navegación directa).
 */
export function TransitionProvider({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const overlayRef = useRef<HTMLDivElement>(null);
  const pending = useRef<string | null>(null);
  const [label, setLabel] = useState('');

  const reveal = useCallback(() => {
    const overlay = overlayRef.current;
    if (!overlay) return;
    const panels = overlay.querySelectorAll<HTMLElement>('[data-panel]');
    const content = overlay.querySelector<HTMLElement>('[data-content]');
    const d = duration.pageTransition;
    gsap
      .timeline({
        onComplete: () => {
          transitioning = false;
          overlay.style.visibility = 'hidden';
          document.documentElement.removeAttribute('data-transitioning');
          startScroll();
        },
      })
      .to(content, { autoAlpha: 0, y: -24, duration: d * 0.35, ease: 'power2.in' })
      .add(() => window.dispatchEvent(new Event(PAGE_ENTER_EVENT)), d * 0.2)
      .to(
        [...panels].reverse(),
        {
          scaleY: 0,
          transformOrigin: '50% 0%',
          duration: d * 0.7,
          ease: 'expo.inOut',
          stagger: 0.07,
        },
        d * 0.15,
      );
  }, []);

  const navigate = useCallback(
    (href: string) => {
      // `url` va SIN prefijo (router.push lo añade); la comparación con la
      // barra de direcciones sí lo necesita (GitHub Pages sirve bajo /<repo>).
      const url = new URL(href, window.location.origin);
      const trim = (p: string) => p.replace(/\/+$/, '') || '/';
      const samePath = trim(withBase(url.pathname)) === trim(window.location.pathname);

      if (samePath) {
        if (url.hash) {
          const target = document.querySelector(url.hash);
          const lenis = getLenis();
          if (target && lenis) lenis.scrollTo(target as HTMLElement, { duration: 1.4 });
          else target?.scrollIntoView({ behavior: 'smooth' });
        }
        return;
      }
      if (transitioning) return;

      const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      if (reduced || !overlayRef.current) {
        router.push(url.pathname + url.search + url.hash);
        return;
      }

      transitioning = true;
      pending.current = url.pathname;
      setLabel(labelFor(url.pathname));
      stopScroll();
      document.documentElement.setAttribute('data-transitioning', 'true');

      const overlay = overlayRef.current;
      const panels = overlay.querySelectorAll<HTMLElement>('[data-panel]');
      const content = overlay.querySelector<HTMLElement>('[data-content]');
      const d = duration.pageTransition;
      overlay.style.visibility = 'visible';

      gsap
        .timeline({
          onComplete: () => router.push(url.pathname + url.search + url.hash, { scroll: false }),
        })
        .fromTo(
          panels,
          { scaleY: 0, transformOrigin: '50% 100%' },
          { scaleY: 1, duration: d * 0.7, ease: 'expo.inOut', stagger: 0.08 },
        )
        .fromTo(
          content,
          { autoAlpha: 0, y: 24 },
          { autoAlpha: 1, y: 0, duration: d * 0.4, ease: 'expo.out' },
          '-=0.25',
        );
    },
    [router],
  );

  // Al cambiar la ruta: subir al inicio, recalcular ScrollTriggers y revelar.
  useEffect(() => {
    if (!transitioning || pathname !== pending.current) {
      // Navegación del historial (atrás/adelante): solo recalcular.
      const id = requestAnimationFrame(() => ScrollTrigger.refresh());
      return () => cancelAnimationFrame(id);
    }
    pending.current = null;
    scrollToTop();
    let raf2 = 0;
    const raf1 = requestAnimationFrame(() => {
      raf2 = requestAnimationFrame(() => {
        ScrollTrigger.refresh();
        reveal();
      });
    });
    return () => {
      cancelAnimationFrame(raf1);
      cancelAnimationFrame(raf2);
    };
  }, [pathname, reveal]);

  const value = useMemo(() => ({ navigate }), [navigate]);

  return (
    <TransitionContext.Provider value={value}>
      {children}
      <div
        ref={overlayRef}
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-(--z-transition)"
        style={{ visibility: 'hidden' }}
      >
        <div data-panel className="absolute inset-0 bg-violet" style={{ transform: 'scaleY(0)' }} />
        <div data-panel className="absolute inset-0 bg-lime" style={{ transform: 'scaleY(0)' }} />
        <div data-panel className="absolute inset-0 bg-black" style={{ transform: 'scaleY(0)' }} />
        <div
          data-content
          className="invisible absolute inset-0 flex flex-col items-center justify-center gap-6 text-cream"
        >
          <LogoMark className="w-24 md:w-32" title="" />
          <p className="label text-muted">→ {label}</p>
        </div>
      </div>
    </TransitionContext.Provider>
  );
}

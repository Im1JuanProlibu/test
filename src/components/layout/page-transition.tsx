'use client';

import { usePathname, useRouter } from 'next/navigation';
import { createContext, useCallback, useContext, useEffect, useMemo, useRef } from 'react';
import { legalNav, mainNav } from '@/config/navigation';
import { preloaderColors, preloaderGrid } from '@/components/preloader/motion.config';
import { fitCanvas } from '@/components/preloader/pixel-canvas';
import {
  createPixelText,
  drawPixelText,
  type PixelTextModel,
  TEXT_ROWS,
  updateShimmer,
} from '@/components/preloader/pixel-text';
import {
  createGrid,
  drawGridFront,
  type Grid,
  paintWipeFront,
} from '@/components/preloader/pixel-transition';
import { withBase } from '@/lib/base-path';
import { gsap, ScrollTrigger } from '@/lib/gsap';
import { getLenis, scrollToTop, startScroll, stopScroll } from '@/lib/scroll';

type Point = { x: number; y: number };

type TransitionContextValue = {
  /** Navega con transición. `origin`: punto del clic (el wipe nace ahí). */
  navigate: (href: string, origin?: Point) => void;
};

const TransitionContext = createContext<TransitionContextValue>({ navigate: () => {} });

export const usePageTransition = () => useContext(TransitionContext);

/** Evento global para que las páginas inicien su animación de entrada. */
export const PAGE_ENTER_EVENT = 'dpc:page-enter';

let transitioning = false;
export const isTransitioning = () => transitioning;

/** Tiempos (s). El texto se forma mientras la ruta nueva carga en paralelo. */
const T = { cover: 0.55, formAt: 0.28, form: 0.6, dissolve: 0.35, uncoverAt: 0.12, uncover: 0.7 };
/** Si la ruta no llega a cambiar, la página se descubre igualmente. */
const SAFETY_MS = 6000;

const labelFor = (pathname: string) => {
  const all = [...mainNav, ...legalNav];
  const exact = all.find((n) => n.href === pathname);
  if (exact) return exact.label;
  if (pathname.startsWith('/proyectos/')) return 'Caso de estudio';
  return '2.0';
};

type Engine = {
  cover: Grid;
  uncover: Grid;
  text: PixelTextModel;
  st: { cover: number; form: number; dissolve: number; uncover: number };
  startedAt: number;
  last: number;
  tick: () => void;
  safety: number;
};

/**
 * Transición entre rutas con el lenguaje del preloader:
 * 1. un frente de bloques negros (borde neón/morado) nace en el punto del clic
 *    y cubre la pantalla, mientras el destino se escribe en píxeles;
 * 2. se navega (la ruta carga en paralelo; si tarda, el texto «respira»);
 * 3. el texto se desintegra y los bloques se retiran desde el centro.
 * Con movimiento reducido: navegación directa.
 */
export function TransitionProvider({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const overlayRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const pending = useRef<string | null>(null);
  const engine = useRef<Engine | null>(null);

  const finish = useCallback(() => {
    const e = engine.current;
    if (e) {
      gsap.ticker.remove(e.tick);
      window.clearTimeout(e.safety);
    }
    engine.current = null;
    if (!transitioning) return;
    transitioning = false;
    if (overlayRef.current) overlayRef.current.style.visibility = 'hidden';
    document.documentElement.removeAttribute('data-transitioning');
    startScroll();
  }, []);

  const reveal = useCallback(() => {
    const e = engine.current;
    if (!e) return;
    window.clearTimeout(e.safety);
    // El destino se lee completo al menos una vez antes de desintegrarse
    const formEnd = e.startedAt + (T.formAt + T.form) * 1000;
    const wait = Math.max(0, (formEnd - performance.now()) / 1000);
    gsap
      .timeline({ delay: wait, onComplete: finish })
      .to(e.st, { dissolve: 1, duration: T.dissolve, ease: 'none' }, 0)
      .add(() => window.dispatchEvent(new Event(PAGE_ENTER_EVENT)), T.uncoverAt + 0.1)
      .to(e.st, { uncover: 1.07, duration: T.uncover, ease: 'power2.inOut' }, T.uncoverAt);
  }, [finish]);

  const navigate = useCallback(
    (href: string, origin?: Point) => {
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

      const destination = url.pathname + url.search + url.hash;
      const overlay = overlayRef.current;
      const canvas = canvasRef.current;
      const ctx = canvas?.getContext('2d');
      const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      if (reduced || !overlay || !canvas || !ctx) {
        router.push(destination);
        return;
      }

      transitioning = true;
      pending.current = url.pathname;
      stopScroll();
      document.documentElement.setAttribute('data-transitioning', 'true');

      const vw = window.innerWidth;
      const vh = window.innerHeight;
      const cell = preloaderGrid.wipeCell(vw);
      // Teclado (sin coordenadas): el frente nace en el centro
      const o = origin && (origin.x || origin.y) ? origin : { x: vw / 2, y: vh / 2 };
      const cover = createGrid({ width: vw, height: vh, cell, originX: o.x, originY: o.y });
      const uncover = createGrid({ width: vw, height: vh, cell, originX: vw / 2, originY: vh / 2 });
      paintWipeFront(cover);
      paintWipeFront(uncover);
      const text = createPixelText(labelFor(url.pathname), 0);
      const st = { cover: 0, form: 0, dissolve: 0, uncover: 0 };

      const tick = () => {
        const e = engine.current;
        if (!e) return;
        const now = performance.now();
        const dt = Math.min(0.1, (now - e.last) / 1000);
        e.last = now;
        const w = window.innerWidth;
        const h = window.innerHeight;
        fitCanvas(canvas, preloaderGrid.maxDpr(w));
        ctx.clearRect(0, 0, w, h);

        // Bloques: cubrir (desde el clic) o descubrir (desde el centro)
        const covering = st.uncover === 0;
        const grid = covering ? cover : uncover;
        const p = covering ? st.cover : st.uncover;
        ctx.fillStyle = preloaderColors.black;
        for (const c of grid.cells) {
          if (c.order < p === covering) ctx.fillRect(c.x, c.y, c.w + 0.5, c.h + 0.5);
        }
        drawGridFront(ctx, grid, p, 0, 0, 0.06);

        // Destino en píxeles
        if (st.form > 0 && st.dissolve < 1) {
          updateShimmer(text, dt);
          const px = Math.max(3, Math.min(8, Math.floor((w * 0.6) / text.cols)));
          drawPixelText(ctx, text, {
            x: Math.round((w - px * text.cols) / 2),
            y: Math.round((h - px * TEXT_ROWS) / 2),
            cell: px,
            init: 0,
            form: st.form,
            load: 1,
            dissolve: st.dissolve,
            time: now / 1000,
            reduced: false,
          });
        }
      };

      const startedAt = performance.now();
      engine.current = {
        cover,
        uncover,
        text,
        st,
        startedAt,
        last: startedAt,
        tick,
        safety: window.setTimeout(() => {
          pending.current = null;
          reveal();
        }, SAFETY_MS),
      };
      overlay.style.visibility = 'visible';
      gsap.ticker.add(tick);

      gsap
        .timeline()
        .to(st, { cover: 1.07, duration: T.cover, ease: 'power2.in' }, 0)
        .to(st, { form: 1.15, duration: T.form, ease: 'none' }, T.formAt)
        // La ruta carga mientras se forma el texto
        .add(() => router.push(destination, { scroll: false }), T.cover);
    },
    [router, reveal],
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

  useEffect(() => finish, [finish]);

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
        <canvas ref={canvasRef} className="absolute inset-0 block h-full w-full" />
      </div>
    </TransitionContext.Provider>
  );
}

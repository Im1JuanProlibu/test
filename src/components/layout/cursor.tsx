'use client';

import { useEffect, useRef } from 'react';
import { gsap } from '@/lib/gsap';

type CursorState = 'default' | 'link' | 'view' | 'drag' | 'text' | 'hide';

const LABELS: Partial<Record<CursorState, string>> = {
  view: 'Ver proyecto',
  drag: 'Arrastra',
};

const LIME = [200, 255, 0];

/**
 * ¿El fondo visible bajo el puntero es neón? Recorre la pila de pintado en ese
 * punto (incluye capas decorativas que no son ancestros, como las del menú) y
 * se queda con el primer fondo opaco. Imágenes, video, canvas y fondos con
 * imagen cortan la búsqueda: sobre ellos el cursor conserva su color.
 */
function limeAt(x: number, y: number) {
  for (const node of document.elementsFromPoint(x, y)) {
    if (node.matches('img, video, canvas, picture')) return false;
    const style = getComputedStyle(node);
    if (style.backgroundImage !== 'none') return false;
    const m = style.backgroundColor.match(/[\d.]+/g);
    if (!m) continue;
    const [r, g, b, a = 1] = m.map(Number);
    if (a < 0.5 || Number(style.opacity) < 0.5) continue;
    return Math.abs(r - LIME[0]) + Math.abs(g - LIME[1]) + Math.abs(b - LIME[2]) < 90;
  }
  return false;
}

/**
 * Cursor inspirado en el cuadro verde de la marca.
 * Estados por atributo `data-cursor` en el elemento bajo el puntero:
 * link · view ("VER PROYECTO") · drag · text · hide. Sobre fondos neón pasa a
 * negro (`data-tone="dark"`) para no perderse. Solo con puntero fino;
 * en táctil y con movimiento reducido se mantiene el cursor nativo.
 */
export function Cursor() {
  const dot = useRef<HTMLDivElement>(null);
  const label = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const fine = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const el = dot.current;
    const txt = label.current;
    if (!fine || reduced || !el || !txt) return;

    document.documentElement.classList.add('has-custom-cursor');
    gsap.set(el, { xPercent: -50, yPercent: -50, autoAlpha: 0 });

    const xTo = gsap.quickTo(el, 'x', { duration: 0.35, ease: 'power3.out' });
    const yTo = gsap.quickTo(el, 'y', { duration: 0.35, ease: 'power3.out' });
    let current: CursorState = 'default';
    let visible = false;
    let px = -1;
    let py = -1;
    let toneRaf = 0;

    // Tono según el fondo: al mover, al hacer scroll y mientras algo se anima
    // bajo un puntero quieto (menú, transiciones), con un sondeo ligero.
    const checkTone = () => {
      toneRaf = 0;
      if (px < 0) return;
      const dark = limeAt(px, py);
      if ((el.dataset.tone === 'dark') !== dark) el.dataset.tone = dark ? 'dark' : 'light';
    };
    const queueTone = () => {
      if (!toneRaf) toneRaf = requestAnimationFrame(checkTone);
    };
    const poll = window.setInterval(() => visible && queueTone(), 250);

    const apply = (state: CursorState) => {
      if (state === current) return;
      current = state;
      el.dataset.state = state;
      const text = LABELS[state] ?? '';
      if (text) txt.textContent = text;
      const size =
        state === 'view' || state === 'drag'
          ? 112
          : state === 'link'
            ? 44
            : state === 'text'
              ? 4
              : 12;
      gsap.to(el, {
        width: size,
        height: state === 'text' ? 28 : size,
        rotate: state === 'link' ? 45 : 0,
        autoAlpha: state === 'hide' ? 0 : 1,
        duration: 0.45,
        ease: 'expo.out',
      });
      gsap.to(txt, { autoAlpha: text ? 1 : 0, duration: 0.25 });
    };

    const resolve = (target: EventTarget | null): CursorState => {
      if (!(target instanceof Element)) return 'default';
      const tagged = target.closest<HTMLElement>('[data-cursor]');
      if (tagged) return (tagged.dataset.cursor as CursorState) || 'link';
      if (target.closest('a, button, [role="button"], label, summary, select')) return 'link';
      if (target.closest('input, textarea')) return 'text';
      return 'default';
    };

    const move = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return;
      if (!visible) {
        visible = true;
        gsap.set(el, { x: e.clientX, y: e.clientY });
        gsap.to(el, { autoAlpha: current === 'hide' ? 0 : 1, duration: 0.3 });
      }
      px = e.clientX;
      py = e.clientY;
      xTo(px);
      yTo(py);
      queueTone();
    };
    const over = (e: PointerEvent) => apply(resolve(e.target));
    const leave = () => {
      visible = false;
      gsap.to(el, { autoAlpha: 0, duration: 0.3 });
    };
    const down = () => gsap.to(el, { scale: 0.8, duration: 0.2 });
    const up = () => gsap.to(el, { scale: 1, duration: 0.4, ease: 'elastic.out(1, 0.5)' });

    window.addEventListener('pointermove', move, { passive: true });
    window.addEventListener('scroll', queueTone, { passive: true });
    document.addEventListener('pointerover', over, { passive: true });
    document.documentElement.addEventListener('pointerleave', leave);
    window.addEventListener('pointerdown', down);
    window.addEventListener('pointerup', up);

    return () => {
      document.documentElement.classList.remove('has-custom-cursor');
      window.removeEventListener('pointermove', move);
      window.removeEventListener('scroll', queueTone);
      window.clearInterval(poll);
      cancelAnimationFrame(toneRaf);
      document.removeEventListener('pointerover', over);
      document.documentElement.removeEventListener('pointerleave', leave);
      window.removeEventListener('pointerdown', down);
      window.removeEventListener('pointerup', up);
    };
  }, []);

  return (
    <div
      ref={dot}
      aria-hidden="true"
      data-state="default"
      data-tone="light"
      className="cursor pointer-events-none fixed top-0 left-0 z-(--z-cursor) flex size-3 items-center justify-center opacity-0"
    >
      <span
        ref={label}
        className="label invisible px-2 text-center text-[0.62rem] leading-tight font-bold"
      />
    </div>
  );
}

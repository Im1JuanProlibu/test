'use client';

import { useEffect, useRef } from 'react';
import { gsap } from '@/lib/gsap';

type CursorState = 'default' | 'link' | 'view' | 'drag' | 'text' | 'hide';

const LABELS: Partial<Record<CursorState, string>> = {
  view: 'Ver proyecto',
  drag: 'Arrastra',
};

/**
 * Cursor inspirado en el cuadro verde de la marca.
 * Estados por atributo `data-cursor` en el elemento bajo el puntero:
 * link · view ("VER PROYECTO") · drag · text · hide. Solo con puntero fino;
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
      xTo(e.clientX);
      yTo(e.clientY);
    };
    const over = (e: PointerEvent) => apply(resolve(e.target));
    const leave = () => {
      visible = false;
      gsap.to(el, { autoAlpha: 0, duration: 0.3 });
    };
    const down = () => gsap.to(el, { scale: 0.8, duration: 0.2 });
    const up = () => gsap.to(el, { scale: 1, duration: 0.4, ease: 'elastic.out(1, 0.5)' });

    window.addEventListener('pointermove', move, { passive: true });
    document.addEventListener('pointerover', over, { passive: true });
    document.documentElement.addEventListener('pointerleave', leave);
    window.addEventListener('pointerdown', down);
    window.addEventListener('pointerup', up);

    return () => {
      document.documentElement.classList.remove('has-custom-cursor');
      window.removeEventListener('pointermove', move);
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
      className="cursor pointer-events-none fixed top-0 left-0 z-(--z-cursor) flex size-3 items-center justify-center bg-lime opacity-0 mix-blend-normal"
    >
      <span
        ref={label}
        className="label invisible px-2 text-center text-[0.62rem] leading-tight font-bold text-black"
      />
    </div>
  );
}

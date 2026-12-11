'use client';

import { useRef } from 'react';
import { useEntranceReady } from '@/hooks/use-entrance-ready';
import { gsap, useGSAP } from '@/lib/gsap';
import { cn } from '@/lib/utils';

const LINE_1 = '¿Listos para';
const WORD = 'evolucionar?';
/** Glifos de la "actualización": números, el punto del 2.0 y bloques. */
const GLYPHS = '0123456789.2#%&/<>+=';

const randomGlyph = () => GLYPHS[Math.floor(Math.random() * GLYPHS.length)];

/**
 * Título del cierre: "¿Listos para / EVOLUCIONAR?". Las líneas suben desde su
 * máscara; después un bloque negro se dibuja detrás de "evolucionar?", el texto
 * pasa a neón y sus letras se "actualizan" (glifos al azar que se resuelven de
 * izquierda a derecha, como una nueva versión instalándose). Mientras la
 * sección está a la vista, cada pocos segundos un par de letras parpadean, y
 * al pasar el cursor se repite la actualización completa.
 *
 * El texto real va en un span solo para lectores de pantalla; lo visible es
 * decorativo. Con movimiento reducido se muestra el estado final sin animar.
 */
export function ContactHeadline({
  as: Tag = 'h2',
  id,
  className,
}: {
  as?: 'h1' | 'h2';
  id?: string;
  className?: string;
}) {
  const root = useRef<HTMLHeadingElement>(null);
  const ready = useEntranceReady();

  useGSAP(
    () => {
      const el = root.current;
      if (!el || !ready) return;
      if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

      const q = gsap.utils.selector(el);
      const lines = q('[data-ch-line]');
      const box = q('[data-ch-box]')[0];
      const bar = q('[data-ch-bar]')[0];
      const word = q('[data-ch-word]')[0];
      const upper = WORD.toUpperCase();

      // Ancho fijo del bloque: los glifos al azar no lo hacen saltar
      const fixWidth = () => {
        box.style.width = '';
        word.textContent = upper;
        box.style.width = `${box.getBoundingClientRect().width}px`;
      };
      fixWidth();
      window.addEventListener('resize', fixWidth);

      // Reemplaza las letras por glifos y las resuelve de izquierda a derecha
      const scramble = (dur: number, only?: number[]) => {
        const state = { p: 0 };
        return gsap.to(state, {
          p: 1,
          duration: dur,
          ease: 'none',
          onUpdate: () => {
            word.textContent = [...upper]
              .map((ch, i) => {
                if (only && !only.includes(i)) return ch;
                const at = only ? 0.85 : (i + 1) / upper.length;
                return state.p >= at ? ch : randomGlyph();
              })
              .join('');
          },
          onComplete: () => {
            word.textContent = upper;
          },
        });
      };

      gsap.set(lines, { yPercent: 115 });
      gsap.set(bar, { scaleX: 0, transformOrigin: 'left center' });
      gsap.set(word, { color: '#100d16' });

      let busy = true;
      const tl = gsap.timeline({
        scrollTrigger: { trigger: el, start: 'top 85%', once: true },
        onComplete: () => {
          busy = false;
        },
      });
      tl.to(lines, { yPercent: 0, duration: 1, ease: 'expo.out', stagger: 0.12 })
        .to(bar, { scaleX: 1, duration: 0.7, ease: 'power3.inOut' }, 0.55)
        .to(word, { color: '#c8ff00', duration: 0.25 }, 0.85)
        .add(scramble(0.9), 0.7);

      // Pequeños parpadeos mientras la sección está a la vista
      let visible = false;
      const io = new IntersectionObserver(([e]) => {
        visible = e.isIntersecting;
      });
      io.observe(el);
      let glitch: gsap.core.Tween | null = null;
      const schedule = () => {
        glitch = gsap.delayedCall(gsap.utils.random(3.5, 5.5), () => {
          if (visible && !busy) {
            const a = Math.floor(Math.random() * upper.length);
            const b = (a + 1 + Math.floor(Math.random() * (upper.length - 1))) % upper.length;
            scramble(0.35, [a, b]);
          }
          schedule();
        });
      };
      schedule();

      const replay = () => {
        if (busy) return;
        busy = true;
        scramble(0.8).eventCallback('onComplete', () => {
          word.textContent = upper;
          busy = false;
        });
      };
      box.addEventListener('pointerenter', replay);

      return () => {
        window.removeEventListener('resize', fixWidth);
        box.removeEventListener('pointerenter', replay);
        io.disconnect();
        glitch?.kill();
        word.textContent = upper;
        box.style.width = '';
      };
    },
    { scope: root, dependencies: [ready], revertOnUpdate: true },
  );

  return (
    <Tag ref={root} id={id} className={cn('t-display uppercase', className)}>
      <span className="sr-only">
        {LINE_1} {WORD}
      </span>
      <span aria-hidden="true" className="block">
        <span className="block overflow-hidden pb-[0.04em]">
          <span data-ch-line className="block">
            {LINE_1}
          </span>
        </span>
        <span className="block overflow-hidden pb-[0.04em]">
          <span data-ch-line className="block">
            <span data-ch-box className="relative inline-block px-[0.08em]">
              <span data-ch-bar className="absolute inset-x-0 inset-y-[0.04em] bg-black" />
              <span data-ch-word className="relative whitespace-nowrap text-lime">
                {WORD}
              </span>
            </span>
          </span>
        </span>
      </span>
    </Tag>
  );
}

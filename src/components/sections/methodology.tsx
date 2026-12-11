'use client';

import { useRef } from 'react';
import { SectionLabel } from '@/components/ui/label';
import { Picture } from '@/components/ui/picture';
import { scrub } from '@/config/motion';
import { stages } from '@/data/methodology';
import { gsap, useGSAP } from '@/lib/gsap';
import { pinType } from '@/lib/scroll';

/**
 * Formas por etapa (8 vértices cada una para poder interpolar el clip-path):
 * 01 cuadrado · 02 chaflán del "0" del logotipo · 03 rombo · 04 octógono.
 */
const shapes = [
  'polygon(0% 0%, 50% 0%, 100% 0%, 100% 50%, 100% 100%, 50% 100%, 0% 100%, 0% 50%)',
  'polygon(26% 0%, 63% 0%, 100% 0%, 100% 50%, 100% 76%, 76% 100%, 0% 100%, 0% 22%)',
  'polygon(50% 0%, 75% 25%, 100% 50%, 75% 75%, 50% 100%, 25% 75%, 0% 50%, 25% 25%)',
  'polygon(30% 0%, 70% 0%, 100% 30%, 100% 70%, 70% 100%, 30% 100%, 0% 70%, 0% 30%)',
];

const backgrounds = ['#100d16', '#1a0b33', '#2d0a5c', '#100d16'];

/**
 * 05 — Metodología. Desktop: sección fijada; el scroll recorre las cuatro
 * etapas mientras una forma de marca se transforma, el número cambia y el
 * fondo transita de negro a violeta profundo. Móvil: etapas apiladas.
 */
export function Methodology() {
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const el = root.current;
      if (!el) return;
      const q = gsap.utils.selector(el);
      const mm = gsap.matchMedia();

      mm.add('(min-width: 1024px) and (prefers-reduced-motion: no-preference)', () => {
        const panels = q('[data-stage-panel]');
        const ticks = q('[data-stage-tick]');
        const numbers = q('[data-stage-number]');
        gsap.set(panels.slice(1), { autoAlpha: 0, y: 40 });
        gsap.set(numbers.slice(1), { yPercent: 100 });
        gsap.set(q('[data-shape]'), { clipPath: shapes[0] });

        /*
         * Sin snap: el snap empujaba la página a la etapa más cercana al soltar
         * el scroll y, recién entrando a la sección, la devolvía hacia arriba.
         * En su lugar cada cambio de etapa ocupa un tramo (1) seguido de una
         * pausa (HOLD) en la que la etapa queda completa, más un margen al
         * entrar y al salir; así detenerse en cualquier punto se ve bien.
         */
        const HOLD = 0.6;
        const LEAD = 0.3;
        const total = LEAD * 2 + (stages.length - 1) * (1 + HOLD) - HOLD;

        const tl = gsap.timeline({
          defaults: { ease: 'power2.inOut' },
          scrollTrigger: {
            trigger: el,
            start: 'top top',
            end: `+=${stages.length * 100}%`,
            pin: true,
            pinType: pinType(),
            scrub,
          },
        });

        tl.to(
          q('[data-shape-inner]'),
          { rotate: 180, scale: 1.25, ease: 'none', duration: total },
          0,
        ).to(q('[data-progress-line]'), { scaleY: 1, ease: 'none', duration: total }, 0);

        for (let i = 1; i < stages.length; i++) {
          const at = LEAD + (i - 1) * (1 + HOLD);
          tl.to(q('[data-shape]'), { clipPath: shapes[i], duration: 1 }, at)
            .to(el, { backgroundColor: backgrounds[i], duration: 1 }, at)
            .to(panels[i - 1], { autoAlpha: 0, y: -40, duration: 0.4 }, at + 0.1)
            .to(panels[i], { autoAlpha: 1, y: 0, duration: 0.45 }, at + 0.5)
            .to(numbers[i - 1], { yPercent: -100, duration: 0.6 }, at + 0.2)
            .to(numbers[i], { yPercent: 0, duration: 0.6 }, at + 0.2)
            .to(ticks[i], { backgroundColor: '#c8ff00', scale: 1, duration: 0.2 }, at + 0.5)
            .to(
              q('[data-shape-accent]'),
              { rotate: i * 90, x: i % 2 ? '-30%' : '30%', duration: 1 },
              at,
            );
        }
      });

      mm.add('(max-width: 1023px) and (prefers-reduced-motion: no-preference)', () => {
        q('[data-stage-panel]').forEach((p) => {
          gsap.from(p, {
            y: 50,
            autoAlpha: 0,
            duration: 1,
            ease: 'expo.out',
            scrollTrigger: { trigger: p, start: 'top 88%', once: true },
          });
        });
      });
      return () => mm.revert();
    },
    { scope: root },
  );

  return (
    <section
      ref={root}
      id="metodologia"
      className="relative overflow-hidden bg-black text-cream"
      data-section="05|Metodología"
      aria-labelledby="metodologia-title"
    >
      <div className="shell grid min-h-svh gap-12 py-(--space-section) lg:grid-cols-12 lg:items-center lg:motion-safe:h-svh lg:motion-safe:py-0">
        {/* Columna de título + número */}
        <div className="lg:col-span-4">
          <SectionLabel index="05" className="mb-8 text-muted">
            Metodología
          </SectionLabel>
          <h2 id="metodologia-title" className="t-h1">
            Cuatro etapas. Una evolución.
          </h2>
          <div
            className="mt-10 hidden h-[clamp(6rem,14vw,12rem)] overflow-hidden lg:motion-safe:block"
            aria-hidden="true"
          >
            <div className="relative h-full">
              {stages.map((s) => (
                <span
                  key={s.index}
                  data-stage-number
                  className="t-mega absolute inset-0 leading-none text-lime"
                >
                  {s.index}
                </span>
              ))}
            </div>
          </div>
        </div>

        {/* Forma que se transforma */}
        <div className="relative hidden lg:col-span-4 lg:block" aria-hidden="true">
          <div
            data-shape
            className="relative mx-auto aspect-square w-[min(30vw,46vh)] overflow-hidden"
          >
            <div data-shape-inner className="absolute inset-[-20%]">
              <Picture image="texture-chrome" alt="" sizes="30vw" className="h-full w-full" />
              <div className="absolute inset-0 bg-violet mix-blend-color" />
            </div>
          </div>
          <span
            data-shape-accent
            className="absolute top-[8%] right-[12%] block size-[12%] bg-lime"
          />
        </div>

        {/* Etapas */}
        <div className="relative lg:col-span-4 lg:pl-8">
          <div className="absolute top-0 bottom-0 left-0 hidden w-px bg-cream/15 lg:block">
            <span
              data-progress-line
              className="absolute inset-0 origin-top bg-lime"
              style={{ transform: 'scaleY(0)' }}
            />
          </div>
          <ol className="grid gap-14 lg:motion-safe:block lg:motion-safe:min-h-[26rem]">
            {stages.map((s, i) => (
              <li
                key={s.index}
                data-stage-panel
                className="lg:motion-safe:absolute lg:motion-safe:inset-x-8 lg:motion-safe:top-0"
                aria-label={`Etapa ${s.index}: ${s.title}`}
              >
                <div className="flex items-center gap-3">
                  <span
                    data-stage-tick
                    className="block size-2.5 bg-cream/30"
                    style={i === 0 ? { backgroundColor: '#c8ff00' } : undefined}
                    aria-hidden="true"
                  />
                  <span className="label text-muted">
                    {s.index} / {s.verb}
                  </span>
                </div>
                <h3 className="t-h2 mt-4">{s.title}.</h3>
                <p className="mt-4 max-w-sm text-muted">{s.description}</p>
                <ul className="mt-6 grid gap-2">
                  {s.points.map((point) => (
                    <li key={point} className="flex items-center gap-3 font-display">
                      <span className="block size-1.5 bg-lime" aria-hidden="true" />
                      {point}
                    </li>
                  ))}
                </ul>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}

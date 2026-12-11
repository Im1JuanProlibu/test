'use client';

import { useRef } from 'react';
import { SectionLabel } from '@/components/ui/label';
import { scrub } from '@/config/motion';
import { stages } from '@/data/methodology';
import { gsap, useGSAP } from '@/lib/gsap';
import { pinType } from '@/lib/scroll';
import { MethodologyMark, PIXEL_COUNT, SCATTER } from './methodology-mark';

/** Versión que acompaña cada etapa: la marca se construye hasta su 2.0. */
const versions = ['0.1', '0.5', '1.0', '2.0'];

const backgrounds = ['#100d16', '#1a0b33', '#2d0a5c', '#100d16'];

/**
 * 05 — Metodología. Desktop: sección fijada; el scroll recorre las cuatro
 * etapas mientras el 2.0 se construye (ver MethodologyMark): 01 píxeles sueltos
 * y escaneo · 02 los píxeles van al contorno y aparecen las guías · 03 se
 * rellena · 04 llega el cuadro verde. El número cambia y el fondo transita de
 * negro a violeta profundo. Móvil: etapas apiladas.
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

        // —— El 2.0 que se construye: estado inicial (etapa 01) ——
        const pixels = q('[data-mm-pixel]');
        const dots = q('[data-mm-dot]');
        const outline = [...el.querySelectorAll<SVGPathElement>('[data-mm-outline-path]')];
        const guides = q('[data-mm-guides]');
        const guideLines = q('[data-mm-guide]');
        const scan = q('[data-mm-scan]');
        const wipe = q('[data-mm-wipe]');
        const square = q('[data-mm-square]');
        const vers = q('[data-mm-version]');

        // Destinos de los píxeles: repartidos a lo largo del contorno real del logo
        const lengths = outline.map((p) => p.getTotalLength());
        const sum = lengths.reduce((a, b) => a + b, 0);
        const targets = Array.from({ length: PIXEL_COUNT }, (_, k) => {
          let d = ((k + 0.5) / PIXEL_COUNT) * sum;
          let i = 0;
          while (i < lengths.length - 1 && d > lengths[i]) d -= lengths[i++];
          return outline[i].getPointAtLength(d);
        });

        gsap.set(q('[data-mm-pixels]'), { opacity: 1 });
        pixels.forEach((px, k) => gsap.set(px, { x: SCATTER[k].x, y: SCATTER[k].y }));
        dots.forEach((dot) =>
          gsap.to(dot, {
            x: gsap.utils.random(-12, 12),
            y: gsap.utils.random(-12, 12),
            duration: gsap.utils.random(1.2, 2.4),
            ease: 'sine.inOut',
            yoyo: true,
            repeat: -1,
          }),
        );
        gsap.set(scan, { opacity: 0.85 });
        gsap.fromTo(
          scan,
          { attr: { y: -271 } },
          { attr: { y: 616 }, duration: 2.6, ease: 'none', repeat: -1 },
        );
        gsap.set(outline, { strokeDasharray: 1, strokeDashoffset: 1 });
        gsap.set(guideLines, { scale: 0, transformOrigin: '50% 50%' });
        gsap.set(wipe, { attr: { y: 352, height: 0 } });
        gsap.set(square, { scale: 0, transformOrigin: '50% 50%' });
        gsap.set(vers, {
          autoAlpha: (i: number) => (i === 0 ? 1 : 0),
          yPercent: (i: number) => (i === 0 ? 0 : 100),
        });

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

        tl.to(q('[data-progress-line]'), { scaleY: 1, ease: 'none', duration: total }, 0);

        // 02 Enfocar: los píxeles van al contorno, aparecen guías y silueta
        const at1 = LEAD;
        tl.to(scan, { opacity: 0, duration: 0.3 }, at1)
          .to(
            pixels,
            {
              x: (k: number) => targets[k].x,
              y: (k: number) => targets[k].y,
              duration: 0.8,
              stagger: { amount: 0.2, from: 'random' },
            },
            at1,
          )
          .to(guides, { opacity: 1, duration: 0.3 }, at1 + 0.2)
          .to(guideLines, { scale: 1, duration: 0.6, stagger: 0.03 }, at1 + 0.2)
          .to(outline, { strokeDashoffset: 0, duration: 0.7 }, at1 + 0.3);

        // 03 Crear: el 2.0 se rellena de abajo hacia arriba
        const at2 = LEAD + (1 + HOLD);
        tl.to(wipe, { attr: { y: -20, height: 372 }, duration: 0.9 }, at2).to(
          dots,
          {
            scale: 0,
            transformOrigin: '50% 50%',
            duration: 0.4,
            stagger: { amount: 0.4, from: 'random' },
          },
          at2 + 0.1,
        );

        // 04 Evolucionar: llega el cuadro verde; las guías se retiran
        const at3 = LEAD + 2 * (1 + HOLD);
        tl.to(guides, { opacity: 0, duration: 0.5 }, at3).to(
          square,
          { scale: 1, ease: 'back.out(2.4)', duration: 0.7 },
          at3 + 0.2,
        );

        for (let i = 1; i < stages.length; i++) {
          const at = LEAD + (i - 1) * (1 + HOLD);
          tl.to(el, { backgroundColor: backgrounds[i], duration: 1 }, at)
            .to(panels[i - 1], { autoAlpha: 0, y: -40, duration: 0.4 }, at + 0.1)
            .to(panels[i], { autoAlpha: 1, y: 0, duration: 0.45 }, at + 0.5)
            .to(numbers[i - 1], { yPercent: -100, duration: 0.6 }, at + 0.2)
            .to(numbers[i], { yPercent: 0, duration: 0.6 }, at + 0.2)
            .to(ticks[i], { backgroundColor: '#c8ff00', scale: 1, duration: 0.2 }, at + 0.5)
            .to(vers[i - 1], { autoAlpha: 0, yPercent: -100, duration: 0.4 }, at + 0.3)
            .to(vers[i], { autoAlpha: 1, yPercent: 0, duration: 0.4 }, at + 0.3);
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

        {/* El 2.0 que se construye etapa a etapa */}
        <div className="relative hidden lg:col-span-4 lg:block" aria-hidden="true">
          <div className="chamfer relative mx-auto aspect-square w-[min(32vw,52vh)] overflow-hidden bg-[#0b0910] [--chamfer:28px]">
            <div className="absolute inset-0 [background-image:linear-gradient(rgb(245_239_230/0.05)_1px,transparent_1px),linear-gradient(90deg,rgb(245_239_230/0.05)_1px,transparent_1px)] [background-size:10%_10%]" />
            <MethodologyMark />
            <div className="label absolute top-5 left-6 flex items-center gap-2 text-cream/60">
              <span>Versión</span>
              <span className="relative inline-block h-[1.3em] w-[3.2ch] overflow-hidden">
                {versions.map((v, i) => (
                  <span
                    key={v}
                    data-mm-version
                    className="absolute inset-0 text-lime"
                    style={i < versions.length - 1 ? { visibility: 'hidden' } : undefined}
                  >
                    {v}
                  </span>
                ))}
              </span>
            </div>
          </div>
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

'use client';

import { useRef } from 'react';
import { Parallax } from '@/components/motion/parallax';
import { Reveal } from '@/components/motion/reveal';
import { SectionLabel } from '@/components/ui/label';
import { Picture } from '@/components/ui/picture';
import { scrub } from '@/config/motion';
import { gsap, SplitText, useGSAP } from '@/lib/gsap';

const principles = [
  {
    title: 'Estrategia',
    body: 'Cada decisión creativa parte de entender el negocio, la audiencia y el momento de la marca.',
  },
  {
    title: 'Creatividad',
    body: 'Ideas con carácter propio, construidas para destacar sin perder coherencia.',
  },
  {
    title: 'Tecnología',
    body: 'Herramientas digitales, datos y experiencias interactivas al servicio de la idea.',
  },
];

const STAGGER = 0.1;

/**
 * 02 — Manifiesto (fondo crema).
 * Las palabras se rellenan de izquierda a derecha con el scroll (scrub) y
 * "TRANSFORMAR" recibe un bloque violeta que se dibuja de izquierda a derecha.
 */
export function Manifesto() {
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const el = root.current;
      if (!el) return;
      const text = el.querySelector<HTMLElement>('[data-manifesto]');
      if (!text) return;
      const mm = gsap.matchMedia();
      mm.add('(prefers-reduced-motion: no-preference)', () => {
        const split = SplitText.create(text, { type: 'words', wordsClass: 'manifesto-word' });
        // Cada palabra se "rellena" de izquierda a derecha: el color final es
        // sólido y el estado inicial es un gradiente (no una opacidad baja).
        (split.words as HTMLElement[]).forEach((word) => {
          const rgb =
            getComputedStyle(word)
              .color.match(/\d+(\.\d+)?/g)
              ?.slice(0, 3)
              .join(' ') ?? '16 13 22';
          Object.assign(word.style, {
            backgroundImage: `linear-gradient(90deg, rgb(${rgb}) 50%, rgb(${rgb} / 0.16) 50%)`,
            backgroundSize: '200% 100%',
            backgroundPosition: '100% 0',
            backgroundClip: 'text',
            webkitBackgroundClip: 'text',
            color: 'transparent',
          });
        });
        // Todo (palabras y bloque violeta) termina mientras la frase completa
        // sigue en pantalla: cuando su borde inferior llega al 88 % del alto,
        // o antes si es tan alta que su primera línea saldría por arriba.
        const words = split.words as HTMLElement[];
        const fill = 1 + STAGGER * (words.length - 1);
        gsap
          .timeline({
            scrollTrigger: {
              trigger: text,
              start: 'top 95%',
              end: () => (text.offsetHeight > window.innerHeight * 0.73 ? 'top 15%' : 'bottom 88%'),
              scrub,
              invalidateOnRefresh: true,
            },
          })
          .to(words, { backgroundPosition: '0% 0', ease: 'none', stagger: STAGGER }, 0)
          .fromTo(
            el.querySelector('[data-highlight]'),
            { scaleX: 0 },
            { scaleX: 1, ease: 'none', duration: fill * 0.3 },
            fill * 0.7,
          );
        return () => split.revert();
      });
      return () => mm.revert();
    },
    { scope: root },
  );

  return (
    <section
      ref={root}
      id="manifiesto"
      className="on-light section relative overflow-hidden"
      data-section="02|Manifiesto"
      aria-labelledby="manifiesto-title"
    >
      <div className="shell">
        <div className="mb-12 flex items-center justify-between gap-6 md:mb-20">
          <SectionLabel index="02">Manifiesto</SectionLabel>
          <p className="label hidden text-muted-light md:block">The next version</p>
        </div>

        <h2
          id="manifiesto-title"
          data-manifesto
          className="t-display max-w-[16ch] uppercase lg:max-w-none"
        >
          No se trata solo de verse diferente. Se trata de{' '}
          <span className="relative inline-block whitespace-nowrap text-cream">
            <span
              data-highlight
              aria-hidden="true"
              className="absolute inset-x-[-0.12em] inset-y-[0.04em] -z-0 origin-left bg-violet"
            />
            <span className="relative">transformar.</span>
          </span>
        </h2>

        <div className="mt-(--space-block) grid gap-12 lg:grid-cols-12">
          <Parallax speed={0.1} className="relative lg:col-span-4">
            <div className="chamfer relative aspect-[4/5] overflow-hidden">
              <Picture
                image="texture-chrome"
                alt="Superficie cromada abstracta con reflejos"
                sizes="(min-width: 1024px) 30vw, 90vw"
                className="h-full w-full"
              />
              <span className="badge absolute bottom-4 left-4">Evolución constante</span>
            </div>
          </Parallax>

          <div className="lg:col-span-7 lg:col-start-6 lg:pt-24">
            <Reveal>
              <p className="t-h3 max-w-[28ch]">
                Somos una agencia creativa que une estrategia, diseño y tecnología para llevar cada
                marca a su mejor versión.
              </p>
            </Reveal>
            <Reveal
              items="[data-principle]"
              className="mt-12 grid gap-8 md:grid-cols-3"
              delay={0.1}
            >
              {principles.map((p, i) => (
                <article key={p.title} data-principle className="border-t border-black/20 pt-5">
                  <p className="label mb-3 text-muted-light">0{i + 1}</p>
                  <h3 className="font-display text-xl font-semibold">{p.title}</h3>
                  <p className="mt-2 text-muted-light">{p.body}</p>
                </article>
              ))}
            </Reveal>
          </div>
        </div>
      </div>
    </section>
  );
}

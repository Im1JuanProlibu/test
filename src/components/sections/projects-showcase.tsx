'use client';

import { useRef } from 'react';
import { SplitReveal } from '@/components/motion/split-reveal';
import { Arrow } from '@/components/ui/arrow';
import { SectionLabel } from '@/components/ui/label';
import { ProjectCard } from '@/components/ui/project-card';
import { TransitionLink } from '@/components/ui/transition-link';
import { scrub } from '@/config/motion';
import { projects } from '@/data/projects';
import { gsap, useGSAP } from '@/lib/gsap';
import { pinType } from '@/lib/scroll';
import { cn } from '@/lib/utils';

/** Composición asimétrica: ancho, proporción y desplazamiento vertical por tarjeta. */
const layout = [
  { w: 'lg:w-[46vh]', ratio: '4 / 5', offset: 'lg:self-end' },
  { w: 'lg:w-[66vh]', ratio: '16 / 11', offset: 'lg:self-start' },
  { w: 'lg:w-[40vh]', ratio: '3 / 4', offset: 'lg:self-center' },
  { w: 'lg:w-[54vh]', ratio: '1 / 1', offset: 'lg:self-end' },
  { w: 'lg:w-[44vh]', ratio: '4 / 5', offset: 'lg:self-start' },
  { w: 'lg:w-[64vh]', ratio: '16 / 10', offset: 'lg:self-center' },
];

/**
 * 04 — Proyectos seleccionados: "EL TRABAJO HABLA."
 * Desktop: sección fijada con desplazamiento horizontal (scrub), parallax
 * interno de cada imagen y barra de progreso. Móvil: columna vertical
 * asimétrica con scroll natural.
 */
export function ProjectsShowcase() {
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const el = root.current;
      if (!el) return;
      const track = el.querySelector<HTMLElement>('[data-track]');
      const bar = el.querySelector<HTMLElement>('[data-progress]');
      const counter = el.querySelector<HTMLElement>('[data-counter]');
      if (!track || !bar || !counter) return;
      const mm = gsap.matchMedia();

      mm.add('(min-width: 1024px) and (prefers-reduced-motion: no-preference)', () => {
        const distance = () => track.scrollWidth - window.innerWidth;
        const tween = gsap.to(track, {
          x: () => -distance(),
          ease: 'none',
          scrollTrigger: {
            trigger: el,
            start: 'top top',
            end: () => `+=${distance()}`,
            pin: true,
            pinType: pinType(),
            scrub,
            invalidateOnRefresh: true,
            onUpdate: (self) => {
              bar.style.transform = `scaleX(${self.progress})`;
              const i = Math.min(projects.length, Math.floor(self.progress * projects.length) + 1);
              counter.textContent = String(i).padStart(2, '0');
            },
          },
        });

        // Parallax interno + leve rotación de cada tarjeta durante el recorrido horizontal
        track.querySelectorAll<HTMLElement>('[data-card]').forEach((card, i) => {
          const media = card.querySelector<HTMLElement>('[data-card-media] picture');
          if (media) {
            gsap.fromTo(
              media,
              { xPercent: -8, scale: 1.18 },
              {
                xPercent: 8,
                scale: 1.18,
                ease: 'none',
                scrollTrigger: {
                  trigger: card,
                  containerAnimation: tween,
                  start: 'left right',
                  end: 'right left',
                  scrub: true,
                },
              },
            );
          }
          gsap.from(card, {
            yPercent: i % 2 ? 12 : -12,
            rotate: i % 2 ? 2 : -2,
            ease: 'none',
            scrollTrigger: {
              trigger: card,
              containerAnimation: tween,
              start: 'left right',
              end: 'center center',
              scrub: true,
            },
          });
        });
      });

      mm.add('(max-width: 1023px) and (prefers-reduced-motion: no-preference)', () => {
        track.querySelectorAll<HTMLElement>('[data-card]').forEach((card) => {
          gsap.from(card, {
            y: 60,
            opacity: 0,
            duration: 1.1,
            ease: 'expo.out',
            scrollTrigger: { trigger: card, start: 'top 90%', once: true },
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
      id="proyectos"
      className="relative overflow-hidden bg-black text-cream"
      data-section="04|Proyectos"
      aria-labelledby="proyectos-title"
    >
      <div className="flex min-h-svh flex-col justify-center py-(--space-block) lg:h-svh lg:py-0">
        <div
          data-track
          className="flex flex-col gap-16 px-(--gutter) will-change-transform lg:h-[78vh] lg:flex-row lg:items-stretch lg:gap-[5vw] lg:pr-[8vw]"
        >
          {/* Panel de apertura */}
          <div className="flex shrink-0 flex-col justify-between gap-8 lg:w-[34vw] lg:py-4">
            <div>
              <SectionLabel index="04" className="mb-8 text-muted">
                Proyectos seleccionados
              </SectionLabel>
              <h2 id="proyectos-title" className="t-display uppercase">
                <SplitReveal as="span" className="block">
                  Cada industria.
                </SplitReveal>
                <SplitReveal as="span" className="block text-lime" delay={0.12}>
                  Una nueva versión.
                </SplitReveal>
              </h2>
            </div>
            <div className="grid gap-6">
              <p className="max-w-sm text-muted">
                Explora cómo transformaríamos distintos tipos de negocio con diseño, estrategia y
                tecnología. Son{' '}
                <strong className="font-semibold text-cream">proyectos conceptuales</strong>: marcas
                ficticias creadas por 2.0 para mostrar lo que podemos hacer.
              </p>
              <p className="label hidden items-center gap-3 text-muted lg:flex">
                <span className="brand-square" aria-hidden="true" />
                Desplázate para recorrer
              </p>
            </div>
          </div>

          {projects.map((project, i) => (
            <div
              key={project.slug}
              data-card
              className={cn(
                'w-[88%] shrink-0 sm:w-[70%]',
                i % 2 === 1 && 'self-end',
                layout[i].w,
                layout[i].offset,
              )}
            >
              <ProjectCard
                project={project}
                index={i}
                ratio={layout[i].ratio}
                sizes="(min-width: 1024px) 38vw, 90vw"
              />
            </div>
          ))}

          {/* Cierre */}
          <div className="flex shrink-0 items-center lg:w-[26vw]">
            <TransitionLink
              href="/proyectos"
              className="group/all t-h1 flex items-center gap-4 hover:text-lime"
              data-cursor="link"
            >
              <span>
                Ver todos
                <br />
                los proyectos
              </span>
              <Arrow className="text-[0.8em]" />
            </TransitionLink>
          </div>
        </div>

        {/* Progreso */}
        <div className="shell mt-10 hidden items-center gap-6 lg:flex">
          <span className="label text-muted tabular-nums">
            <span data-counter>01</span> / {String(projects.length).padStart(2, '0')}
          </span>
          <span className="relative h-px flex-1 bg-cream/15">
            <span
              data-progress
              className="absolute inset-0 origin-left bg-lime"
              style={{ transform: 'scaleX(0)' }}
            />
          </span>
        </div>
      </div>
    </section>
  );
}

'use client';

import {
  BriefcaseBusiness,
  CarFront,
  Coffee,
  Scissors,
  Sparkles,
  UtensilsCrossed,
  type LucideIcon,
} from 'lucide-react';
import { useId, useRef, useState } from 'react';
import { SplitReveal } from '@/components/motion/split-reveal';
import { ButtonLink } from '@/components/ui/button';
import { SectionLabel } from '@/components/ui/label';
import { Picture } from '@/components/ui/picture';
import { projects } from '@/data/projects';
import { pixelReveal } from '@/lib/pixel-reveal';
import { cn } from '@/lib/utils';
import type { IndustryIcon } from '@/types/content';

const icons: Record<IndustryIcon, LucideIcon> = {
  restaurant: UtensilsCrossed,
  bakery: Coffee,
  barber: Scissors,
  beauty: Sparkles,
  office: BriefcaseBusiness,
  garage: CarFront,
};

/**
 * «Encuentra tu industria»: el visitante elige su tipo de negocio y ve el caso
 * conceptual de ese sector con lo que incluiría su marca. Herramienta
 * comercial: cada prospecto llega directo al ejemplo que le habla.
 * Opciones como radios nativos (flechas del teclado incluidas).
 */
export function IndustryFinder({ index = '04' }: { index?: string }) {
  const [slug, setSlug] = useState(projects[0].slug);
  const panel = useRef<HTMLDivElement>(null);
  const name = useId();
  const project = projects.find((p) => p.slug === slug) ?? projects[0];

  const choose = (next: string) => {
    if (next === slug) return;
    setSlug(next);
    // El panel se recompone por bloques, como el resto de cargas del sitio.
    requestAnimationFrame(() => {
      if (panel.current) pixelReveal(panel.current, { cell: 56, duration: 0.6, from: 'corner' });
    });
  };

  return (
    <section
      id="tu-industria"
      className="section relative bg-graphite text-cream"
      data-section={`${index}|Tu industria`}
      aria-labelledby="industria-title"
    >
      <div className="shell grid gap-12 lg:grid-cols-12 lg:gap-10">
        <div className="lg:col-span-6">
          <SectionLabel index={index} className="mb-8 text-muted">
            Encuentra tu próxima versión
          </SectionLabel>
          <SplitReveal as="h2" id="industria-title" className="t-h1">
            ¿Qué tipo de negocio tienes?
          </SplitReveal>
          <p className="mt-6 max-w-md text-muted">
            Elige tu industria y descubre todo lo que podríamos crear para tu marca.
          </p>

          <fieldset className="mt-10">
            <legend className="sr-only">Tipo de negocio</legend>
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
              {projects.map((p) => {
                const Icon = icons[p.industry.icon];
                const active = p.slug === slug;
                return (
                  <label
                    key={p.slug}
                    data-cursor="link"
                    className={cn(
                      'group/opt relative flex min-h-28 cursor-pointer flex-col justify-between gap-4 border p-4 transition-colors duration-300',
                      'has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-lime',
                      active
                        ? 'border-lime bg-lime/10'
                        : 'border-cream/15 hover:border-cream/40 hover:bg-cream/5',
                    )}
                  >
                    <input
                      type="radio"
                      name={name}
                      value={p.slug}
                      checked={active}
                      onChange={() => choose(p.slug)}
                      className="sr-only"
                    />
                    <Icon
                      aria-hidden="true"
                      strokeWidth={1.6}
                      className={cn(
                        'size-6 transition-colors',
                        active ? 'text-lime' : 'text-violet-light',
                      )}
                    />
                    <span className="leading-tight font-medium">{p.industry.label}</span>
                    {active && (
                      <span
                        aria-hidden="true"
                        className="absolute top-3 right-3 block size-2 bg-lime"
                      />
                    )}
                  </label>
                );
              })}
            </div>
          </fieldset>
        </div>

        <div className="lg:col-span-5 lg:col-start-8" aria-live="polite">
          <div ref={panel} key={project.slug} className="chamfer bg-black">
            <div className="relative aspect-[16/10] overflow-hidden">
              <Picture
                image={project.cover}
                alt=""
                sizes="(min-width: 1024px) 40vw, 92vw"
                className="h-full w-full"
              />
              <span className="badge absolute top-4 right-4">
                Demo<span className="sr-only"> (proyecto demostrativo)</span>
              </span>
            </div>
            <div className="grid gap-6 p-6 sm:p-8">
              <div>
                <p className="label text-muted">Proyecto conceptual · {project.industry.label}</p>
                <h3 className="t-h2 mt-3 text-violet-light">{project.title}</h3>
                <p className="mt-3 text-cream/85">{project.pitch}</p>
              </div>
              <ul
                className="grid gap-3"
                aria-label={`Qué incluiría para ${project.industry.label}`}
              >
                {project.features.map((f) => (
                  <li key={f} className="flex items-center gap-3">
                    <span aria-hidden="true" className="block size-2 shrink-0 bg-lime" />
                    {f}
                  </li>
                ))}
              </ul>
              <ButtonLink href={`/proyectos/${project.slug}`} className="w-full justify-center">
                Explorar mi próxima versión
              </ButtonLink>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

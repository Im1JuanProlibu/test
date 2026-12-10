import {
  BriefcaseBusiness,
  CarFront,
  Coffee,
  Scissors,
  Sparkles,
  UtensilsCrossed,
  type LucideIcon,
} from 'lucide-react';
import { SplitReveal } from '@/components/motion/split-reveal';
import { Arrow } from '@/components/ui/arrow';
import { ButtonLink } from '@/components/ui/button';
import { SectionLabel } from '@/components/ui/label';
import { TransitionLink } from '@/components/ui/transition-link';
import { projects } from '@/data/projects';
import { withBase } from '@/lib/base-path';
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
 * «Encuentra tu industria»: cada tipo de negocio abre directamente su
 * propuesta (el caso conceptual de ese sector). Herramienta comercial: el
 * prospecto llega al ejemplo que le habla con un solo clic.
 *
 * `featured` (portada): la sección hace también de bloque de proyectos, con el
 * titular «Cada industria. Una nueva versión.» y enlace a todos los casos, en
 * lugar de repetir las tarjetas de proyecto.
 */
export function IndustryFinder({
  index = '04',
  featured = false,
}: {
  index?: string;
  featured?: boolean;
}) {
  const Question = featured ? 'h3' : 'h2';
  return (
    <section
      id={featured ? 'proyectos' : 'tu-industria'}
      className="section relative bg-graphite text-cream"
      data-section={featured ? `${index}|Proyectos` : `${index}|Tu industria`}
      aria-labelledby={featured ? 'proyectos-title' : 'industria-title'}
    >
      {featured && (
        <div className="shell mb-(--space-block) grid gap-10 lg:grid-cols-12">
          <div className="lg:col-span-12">
            <SectionLabel index={index} className="mb-8 text-muted">
              Proyectos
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
          <div className="flex flex-col justify-end gap-6 lg:col-span-5 lg:col-start-8">
            <p className="text-muted">
              Explora cómo transformaríamos distintos tipos de negocio con diseño, estrategia y
              tecnología. Son{' '}
              <strong className="font-semibold text-cream">proyectos conceptuales</strong>: marcas
              ficticias creadas por 2.0 para mostrar lo que podemos hacer.
            </p>
            <ButtonLink href="/proyectos" variant="ghost" className="w-fit text-cream">
              Todos los proyectos
            </ButtonLink>
          </div>
        </div>
      )}
      <div className="shell grid gap-12 lg:grid-cols-12 lg:gap-10">
        <div className="lg:col-span-5">
          {!featured && (
            <SectionLabel index={index} className="mb-8 text-muted">
              Encuentra tu próxima versión
            </SectionLabel>
          )}
          {featured && (
            <p className="label mb-6 flex items-center gap-3 text-lime">
              <span className="brand-square" aria-hidden="true" />
              Encuentra tu próxima versión
            </p>
          )}
          <SplitReveal as={Question} id="industria-title" className={featured ? 't-h2' : 't-h1'}>
            ¿Qué tipo de negocio tienes?
          </SplitReveal>
          <p className="mt-6 max-w-sm text-muted">
            Elige tu industria y navega la página web de muestra que haríamos para tu marca.
          </p>
        </div>

        <ul className="grid grid-cols-2 gap-3 self-end sm:grid-cols-3 lg:col-span-7">
          {projects.map((p) => {
            const Icon = icons[p.industry.icon];
            const cls =
              'group/opt flex h-full min-h-32 flex-col justify-between gap-6 border border-cream/15 p-4 transition-colors duration-300 hover:border-lime hover:bg-lime/10 focus-visible:border-lime sm:p-5';
            const body = (
              <>
                <span className="flex items-start justify-between gap-3">
                  <Icon
                    aria-hidden="true"
                    strokeWidth={1.6}
                    className="size-6 text-violet-light transition-colors group-hover/opt:text-lime"
                  />
                  <Arrow className="text-muted transition-colors group-hover/opt:text-lime" />
                </span>
                <span>
                  <span className="block leading-tight font-medium">{p.industry.label}</span>
                  <span className="mt-2 hidden text-sm text-muted lg:block">{p.pitch}</span>
                  <span className="sr-only">
                    {p.sample
                      ? ' — ver página de muestra (se abre en una pestaña nueva)'
                      : ' — ver propuesta'}
                  </span>
                </span>
              </>
            );
            return (
              <li key={p.slug}>
                {/* Con página de muestra: se abre la web navegable de ese negocio. */}
                {p.sample ? (
                  <a
                    href={withBase(p.sample)}
                    target="_blank"
                    rel="noopener"
                    data-cursor="link"
                    className={cls}
                  >
                    {body}
                  </a>
                ) : (
                  <TransitionLink href={`/proyectos/${p.slug}`} data-cursor="link" className={cls}>
                    {body}
                  </TransitionLink>
                )}
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}

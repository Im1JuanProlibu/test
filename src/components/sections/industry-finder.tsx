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
import { SectionLabel } from '@/components/ui/label';
import { TransitionLink } from '@/components/ui/transition-link';
import { projects } from '@/data/projects';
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
 */
export function IndustryFinder({ index = '04' }: { index?: string }) {
  return (
    <section
      id="tu-industria"
      className="section relative bg-graphite text-cream"
      data-section={`${index}|Tu industria`}
      aria-labelledby="industria-title"
    >
      <div className="shell grid gap-12 lg:grid-cols-12 lg:gap-10">
        <div className="lg:col-span-5">
          <SectionLabel index={index} className="mb-8 text-muted">
            Encuentra tu próxima versión
          </SectionLabel>
          <SplitReveal as="h2" id="industria-title" className="t-h1">
            ¿Qué tipo de negocio tienes?
          </SplitReveal>
          <p className="mt-6 max-w-sm text-muted">
            Elige tu industria y mira la propuesta que haríamos para tu marca.
          </p>
        </div>

        <ul className="grid grid-cols-2 gap-3 self-end sm:grid-cols-3 lg:col-span-7">
          {projects.map((p) => {
            const Icon = icons[p.industry.icon];
            return (
              <li key={p.slug}>
                <TransitionLink
                  href={`/proyectos/${p.slug}`}
                  data-cursor="link"
                  className="group/opt flex h-full min-h-32 flex-col justify-between gap-6 border border-cream/15 p-4 transition-colors duration-300 hover:border-lime hover:bg-lime/10 focus-visible:border-lime sm:p-5"
                >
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
                    <span className="sr-only"> — ver propuesta</span>
                  </span>
                </TransitionLink>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}

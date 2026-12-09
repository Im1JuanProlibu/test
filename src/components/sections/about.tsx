import { Parallax } from '@/components/motion/parallax';
import { Reveal } from '@/components/motion/reveal';
import { SplitReveal } from '@/components/motion/split-reveal';
import { ButtonLink } from '@/components/ui/button';
import { SectionLabel } from '@/components/ui/label';
import { Picture } from '@/components/ui/picture';
import { founders } from '@/data/founders';
import { cn } from '@/lib/utils';
import type { Founder } from '@/types/content';

export function FounderPortrait({
  founder,
  className,
  priority = false,
}: {
  founder: Founder;
  className?: string;
  priority?: boolean;
}) {
  return (
    <figure className={cn('relative', className)}>
      <div className="chamfer relative aspect-[3/4] overflow-hidden bg-graphite">
        <Parallax speed={0.08} scale={[1.18, 1.05]} className="absolute inset-0">
          <div className="h-full w-full">
            <Picture
              image={founder.portrait}
              alt={
                founder.placeholderPortrait
                  ? `Retrato provisional (persona de banco de imágenes) en lugar de ${founder.name}`
                  : `Retrato de ${founder.name}`
              }
              sizes="(min-width: 1024px) 30vw, 80vw"
              priority={priority}
              className="h-full w-full"
              imgClassName="grayscale contrast-110"
            />
          </div>
        </Parallax>
        <div className="absolute inset-0 bg-deep/25 mix-blend-multiply" aria-hidden="true" />
        {founder.placeholderPortrait && (
          <span className="badge absolute top-4 left-4">Retrato provisional</span>
        )}
      </div>
      <figcaption className="mt-4 flex items-baseline justify-between gap-4 border-t border-current/20 pt-4">
        <span className="t-h3">{founder.name}</span>
        <span className="label opacity-70">{founder.role} · 2.0</span>
      </figcaption>
      {founder.bio && <p className="mt-3 max-w-sm opacity-80">{founder.bio}</p>}
    </figure>
  );
}

/**
 * 06 — Nosotros: "DOS PERSPECTIVAS. UNA MISMA VISIÓN."
 * Retratos provisionales claramente señalados; sin biografías ni credenciales
 * inventadas. Los retratos se desplazan a distinta velocidad (parallax).
 */
export function About() {
  const [andrea, juan] = founders;
  return (
    <section
      id="nosotros"
      className="on-light section relative overflow-hidden"
      data-section="06|Nosotros"
      aria-labelledby="nosotros-title"
    >
      <div className="shell">
        <SectionLabel index="06" className="mb-10 text-muted-light">
          Nosotros
        </SectionLabel>
        <SplitReveal as="h2" id="nosotros-title" className="t-display max-w-[13ch] uppercase">
          Dos perspectivas. Una misma visión.
        </SplitReveal>

        <div className="mt-(--space-block) grid items-start gap-12 md:grid-cols-12">
          <Parallax speed={-0.06} className="md:col-span-5 lg:col-span-4">
            <div>
              <FounderPortrait founder={andrea} />
            </div>
          </Parallax>

          <div className="flex flex-col gap-10 md:col-span-7 md:pt-24 lg:col-span-4 lg:pt-40">
            <span className="block size-16 bg-lime md:size-20" aria-hidden="true" />
            <Reveal>
              <p className="t-h3">
                2.0 nace de la unión de dos miradas. Dos formas de pensar una marca, una misma
                convicción: toda marca tiene una versión mejor esperando ser construida.
              </p>
            </Reveal>
            <Reveal delay={0.1}>
              <ButtonLink href="/nosotros" variant="dark" className="w-fit">
                Conoce el estudio
              </ButtonLink>
            </Reveal>
          </div>

          <Parallax
            speed={0.1}
            className="md:col-span-6 md:col-start-7 lg:col-span-4 lg:col-start-9 lg:mt-56"
          >
            <div>
              <FounderPortrait founder={juan} />
            </div>
          </Parallax>
        </div>
      </div>
    </section>
  );
}

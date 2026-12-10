import { Parallax } from '@/components/motion/parallax';
import { Reveal } from '@/components/motion/reveal';
import { SplitReveal } from '@/components/motion/split-reveal';
import { ButtonLink } from '@/components/ui/button';
import { SectionLabel } from '@/components/ui/label';
import { Picture } from '@/components/ui/picture';
import { ArrowUpRight } from 'lucide-react';
import { founderLinks, founders, teamIntro } from '@/data/founders';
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
                  : `Retrato de ${founder.fullName}`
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
      <figcaption className="mt-4 border-t border-current/20 pt-4">
        <span className="t-h3 block">{founder.fullName}</span>
        <span className="label mt-2 block opacity-70">{founder.role}</span>
        {founder.bio && <p className="mt-5 max-w-md leading-relaxed opacity-80">{founder.bio}</p>}
        {founder.quote && (
          <blockquote className="mt-6 flex max-w-md gap-4">
            <span className="mt-[0.45em] size-2.5 shrink-0 bg-violet" aria-hidden="true" />
            <p className="font-semibold text-balance">«{founder.quote}»</p>
          </blockquote>
        )}
        {founderLinks(founder).length > 0 && (
          <ul className="mt-6 flex flex-wrap gap-x-6 gap-y-3">
            {founderLinks(founder).map((link) => (
              <li key={link.network}>
                <a
                  href={link.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="label inline-flex items-center gap-2 border-b border-current/30 pb-1 opacity-80 transition-opacity hover:opacity-100"
                  data-cursor="link"
                >
                  {link.network} · {link.text}
                  <ArrowUpRight className="size-3.5" strokeWidth={2} aria-hidden="true" />
                  <span className="visually-hidden"> (se abre en una pestaña nueva)</span>
                </a>
              </li>
            ))}
          </ul>
        )}
      </figcaption>
    </figure>
  );
}

/**
 * 06 — Nosotros: "DOS MENTES. UNA MISMA VISIÓN."
 * Retratos, biografías y frases reales de Andrea y Juan (`data/founders.ts`).
 * Los retratos se desplazan a distinta velocidad (parallax).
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
          {teamIntro.title}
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
              <p className="t-h3">{teamIntro.body}</p>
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

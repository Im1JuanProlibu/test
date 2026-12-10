import { Parallax } from '@/components/motion/parallax';
import { Reveal } from '@/components/motion/reveal';
import { SplitReveal } from '@/components/motion/split-reveal';
import { Arrow } from '@/components/ui/arrow';
import { ButtonLink } from '@/components/ui/button';
import { SectionLabel } from '@/components/ui/label';
import { LazyVideo } from '@/components/ui/lazy-video';
import { Picture } from '@/components/ui/picture';
import { TransitionLink } from '@/components/ui/transition-link';
import { withBase } from '@/lib/base-path';
import { cn } from '@/lib/utils';
import type { Project, ProjectBlock } from '@/types/content';

const accentBg: Record<Project['accent'], string> = {
  lime: 'bg-lime text-black',
  violet: 'bg-violet text-cream',
  cream: 'bg-cream text-black',
};

function Block({ block, index }: { block: ProjectBlock; index: number }) {
  switch (block.type) {
    case 'text':
      return (
        <div className="shell grid gap-6 md:grid-cols-12">
          <SectionLabel
            className="text-muted md:col-span-3"
            index={String(index + 1).padStart(2, '0')}
          >
            {block.title}
          </SectionLabel>
          <Reveal className="md:col-span-8 md:col-start-5 lg:col-span-6 lg:col-start-6">
            <p className="t-h3">{block.body}</p>
          </Reveal>
        </div>
      );
    case 'image':
      return (
        <figure className={cn(block.layout === 'offset' ? 'shell' : 'px-(--gutter)')}>
          <div className="chamfer relative aspect-[16/9] overflow-hidden bg-graphite">
            <Parallax speed={0.08} scale={[1.15, 1]} className="absolute inset-0">
              <div className="h-full w-full">
                <Picture
                  image={block.image}
                  alt={block.caption ?? ''}
                  sizes="96vw"
                  className="h-full w-full"
                />
              </div>
            </Parallax>
          </div>
          {block.caption && (
            <figcaption className="label mt-4 text-muted">{block.caption}</figcaption>
          )}
        </figure>
      );
    case 'video':
      return (
        <figure className="px-(--gutter)">
          <div className="chamfer relative aspect-[16/9] overflow-hidden bg-graphite">
            <LazyVideo
              video={block.video}
              label={block.caption}
              className="absolute inset-0 h-full w-full"
            />
          </div>
          {block.caption && (
            <figcaption className="label mt-4 text-muted">{block.caption}</figcaption>
          )}
        </figure>
      );
    case 'pair':
      return (
        <div className="shell grid gap-(--gutter) md:grid-cols-2">
          {block.images.map((img, i) => (
            <div
              key={img}
              className={cn(
                'chamfer relative aspect-[4/5] overflow-hidden bg-graphite',
                i === 1 && 'md:mt-40',
              )}
            >
              <Parallax
                speed={i === 0 ? 0.06 : 0.12}
                scale={[1.15, 1]}
                className="absolute inset-0"
              >
                <div className="h-full w-full">
                  <Picture
                    image={img}
                    alt=""
                    sizes="(min-width: 768px) 46vw, 92vw"
                    className="h-full w-full"
                  />
                </div>
              </Parallax>
            </div>
          ))}
        </div>
      );
  }
}

/** Plantilla de caso de estudio. */
export function CaseStudy({ project, next }: { project: Project; next: Project }) {
  return (
    <article className="bg-black text-cream">
      <header
        className="relative pt-[calc(var(--header-h)+clamp(4rem,12vh,8rem))]"
        data-section="02|Proyecto"
      >
        <div className="shell">
          <p className="label mb-10 flex flex-wrap items-center gap-3 text-muted">
            <span className="brand-square" aria-hidden="true" />
            <TransitionLink href="/proyectos" className="link-line">
              Proyectos
            </TransitionLink>
            <span aria-hidden="true">/</span>
            <span>{project.title}</span>
            {project.demo && <span className="badge ml-2">Proyecto demostrativo</span>}
          </p>
          <SplitReveal as="h1" type="chars" className="t-mega uppercase">
            {project.title}
          </SplitReveal>
          <div className="mt-12 grid gap-10 border-t border-cream/15 pt-8 md:grid-cols-12">
            <Reveal className="md:col-span-6">
              <p className="t-lead">{project.summary}</p>
              {project.sample && (
                <ButtonLink href={withBase(project.sample)} external className="mt-8 w-fit">
                  Ver la página de muestra
                </ButtonLink>
              )}
            </Reveal>
            <Reveal
              as="ul"
              items="li"
              className="grid grid-cols-2 gap-6 md:col-span-5 md:col-start-8"
            >
              <li>
                <p className="label mb-2 text-muted">Cliente</p>
                <p>{project.client}</p>
              </li>
              <li>
                <p className="label mb-2 text-muted">Año</p>
                <p>{project.year}</p>
              </li>
              <li>
                <p className="label mb-2 text-muted">Categoría</p>
                <p>{project.category}</p>
              </li>
              <li>
                <p className="label mb-2 text-muted">Servicios</p>
                <p>{project.services.join(', ')}</p>
              </li>
            </Reveal>
          </div>
        </div>
        <div className="mt-(--space-block) px-(--gutter)">
          <div className="chamfer relative aspect-[4/5] overflow-hidden bg-graphite md:aspect-[16/8]">
            <Parallax speed={0.1} scale={[1.2, 1.02]} className="absolute inset-0">
              <div className="h-full w-full">
                <Picture
                  image={project.cover}
                  alt={`Imagen principal de ${project.title}`}
                  sizes="96vw"
                  priority
                  className="h-full w-full"
                />
              </div>
            </Parallax>
          </div>
        </div>
      </header>

      {project.demo && (
        <div className="shell mt-12">
          <p className="max-w-2xl border-l-2 border-lime pl-4 text-sm text-muted">
            Este es un caso demostrativo creado para presentar el formato de nuestros casos de
            estudio. La marca, los textos y los resultados son ilustrativos; las imágenes y videos
            provienen de bancos con licencia libre (ver créditos en el repositorio).
          </p>
        </div>
      )}

      <div className="flex flex-col gap-(--space-block) py-(--space-section)">
        {project.blocks.map((block, i) => (
          <Block key={i} block={block} index={i} />
        ))}
      </div>

      <TransitionLink
        href={`/proyectos/${next.slug}`}
        className={cn('group/next block py-(--space-section)', accentBg[next.accent])}
        data-cursor="view"
        data-section="02|Siguiente"
      >
        <div className="shell">
          <p className="label mb-8 opacity-70">Siguiente proyecto</p>
          <div className="flex items-end justify-between gap-4 md:gap-8">
            <p className="t-mega min-w-0 text-[clamp(2.75rem,13vw,var(--fs-mega))] [overflow-wrap:anywhere] uppercase transition-transform duration-700 ease-(--ease-out) group-hover/next:translate-x-4">
              {next.title}
            </p>
            <span className="mb-2 shrink-0 text-[clamp(1.75rem,6vw,5rem)] md:mb-4">
              <Arrow />
            </span>
          </div>
          <p className="mt-6 opacity-70">
            {next.category}
            {next.demo && ' · Demo'}
          </p>
        </div>
      </TransitionLink>
    </article>
  );
}

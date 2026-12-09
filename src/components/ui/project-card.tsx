'use client';

import { useState } from 'react';
import { cn } from '@/lib/utils';
import type { Project } from '@/types/content';
import { LazyVideo } from './lazy-video';
import { Picture } from './picture';
import { TransitionLink } from './transition-link';

type Props = {
  project: Project;
  index: number;
  className?: string;
  /** Proporción de la imagen (aspect-ratio CSS) */
  ratio?: string;
  sizes?: string;
  priority?: boolean;
  /** Nivel del título según la jerarquía de la página (h2 si no hay h2 previo). */
  headingLevel?: 'h2' | 'h3';
};

/**
 * Tarjeta de proyecto: imagen con chaflán, video en hover (si existe),
 * zoom suave y cursor "VER PROYECTO". Marca visible de proyecto demostrativo.
 */
export function ProjectCard({
  project,
  index,
  className,
  ratio = '4 / 5',
  sizes = '(min-width: 1024px) 34vw, 90vw',
  priority = false,
  headingLevel: Heading = 'h3',
}: Props) {
  const [hover, setHover] = useState(false);
  return (
    <TransitionLink
      href={`/proyectos/${project.slug}`}
      className={cn('group/card block', className)}
      data-cursor="view"
      onPointerEnter={() => setHover(true)}
      onPointerLeave={() => setHover(false)}
      onFocus={() => setHover(true)}
      onBlur={() => setHover(false)}
    >
      <div
        className="chamfer relative overflow-hidden bg-graphite"
        style={{ aspectRatio: ratio }}
        data-card-media
      >
        <div className="absolute inset-0 transition-transform duration-[1.2s] ease-(--ease-out) group-hover/card:scale-[1.06]">
          <Picture
            image={project.cover}
            alt=""
            sizes={sizes}
            priority={priority}
            className="h-full w-full"
            imgClassName="will-change-transform"
          />
        </div>
        {project.video && (
          <div
            className="absolute inset-0 transition-[clip-path] duration-700 ease-(--ease-out)"
            style={{ clipPath: hover ? 'inset(0% 0% 0% 0%)' : 'inset(100% 0% 0% 0%)' }}
          >
            <LazyVideo video={project.video} controlled active={hover} />
          </div>
        )}
        <div className="pointer-events-none absolute inset-x-0 top-0 flex items-start justify-between p-4">
          <span className="label bg-black/70 px-2 py-1 text-cream">
            {String(index + 1).padStart(2, '0')}
          </span>
          {project.demo && (
            <span className="badge">
              Demo<span className="sr-only"> (proyecto demostrativo)</span>
            </span>
          )}
        </div>
      </div>
      <div className="mt-4 flex items-baseline justify-between gap-4">
        <Heading className="t-h3 transition-colors duration-300 group-hover/card:text-lime">
          {project.title}
        </Heading>
        <span className="label text-right text-muted">{project.year}</span>
      </div>
      <p className="label mt-1 text-muted">{project.category}</p>
    </TransitionLink>
  );
}

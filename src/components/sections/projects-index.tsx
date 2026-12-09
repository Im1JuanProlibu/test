'use client';

import { LayoutGrid, Rows3 } from 'lucide-react';
import { useRef, useState } from 'react';
import { Arrow } from '@/components/ui/arrow';
import { Picture } from '@/components/ui/picture';
import { ProjectCard } from '@/components/ui/project-card';
import { TransitionLink } from '@/components/ui/transition-link';
import { duration, ease } from '@/config/motion';
import { projects } from '@/data/projects';
import { Flip, ScrollTrigger, useGSAP } from '@/lib/gsap';
import { cn } from '@/lib/utils';

type View = 'grid' | 'list';

/**
 * Índice de proyectos con vista cuadrícula / lista. El cambio de vista se
 * anima con GSAP Flip: cada proyecto conserva su identidad visual mientras
 * el layout se reorganiza.
 */
export function ProjectsIndex() {
  const root = useRef<HTMLDivElement>(null);
  const flipState = useRef<Flip.FlipState | null>(null);
  const [view, setView] = useState<View>('grid');

  const change = (next: View) => {
    if (next === view || !root.current) return;
    flipState.current = Flip.getState(root.current.querySelectorAll('[data-flip-item]'));
    setView(next);
  };

  useGSAP(
    () => {
      const state = flipState.current;
      if (!state) return;
      flipState.current = null;
      if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
      Flip.from(state, {
        duration: duration.projectHover * 2,
        ease: ease.inOut,
        stagger: 0.03,
        absolute: true,
        nested: true,
        onComplete: () => ScrollTrigger.refresh(),
      });
    },
    { scope: root, dependencies: [view] },
  );

  return (
    <div ref={root}>
      <div className="mb-10 flex flex-wrap items-center justify-between gap-4 border-y border-cream/15 py-4">
        <p className="label text-muted">
          {projects.length} proyectos · <span className="text-lime">demostrativos</span>
        </p>
        <div role="group" aria-label="Cambiar vista" className="flex gap-2">
          {(
            [
              ['grid', 'Cuadrícula', LayoutGrid],
              ['list', 'Lista', Rows3],
            ] as const
          ).map(([value, label, Icon]) => (
            <button
              key={value}
              type="button"
              onClick={() => change(value)}
              aria-pressed={view === value}
              className={cn(
                'label inline-flex items-center gap-2 border px-3 py-2 transition-colors duration-300',
                view === value
                  ? 'border-lime bg-lime text-black'
                  : 'border-cream/25 text-cream hover:border-cream',
              )}
              data-cursor="link"
            >
              <Icon size={14} aria-hidden="true" />
              {label}
            </button>
          ))}
        </div>
      </div>

      {view === 'grid' ? (
        <ul className="grid gap-x-(--gutter) gap-y-16 md:grid-cols-2">
          {projects.map((p, i) => (
            <li
              key={p.slug}
              data-flip-id={p.slug}
              data-flip-item
              className={cn(i % 2 === 1 && 'md:mt-32')}
            >
              <ProjectCard
                project={p}
                index={i}
                ratio={i % 3 === 0 ? '4 / 5' : '5 / 4'}
                sizes="(min-width: 768px) 45vw, 92vw"
                priority={i < 2}
                headingLevel="h2"
              />
            </li>
          ))}
        </ul>
      ) : (
        <ul className="border-t border-cream/15">
          {projects.map((p) => (
            <li
              key={p.slug}
              data-flip-id={p.slug}
              data-flip-item
              className="border-b border-cream/15"
            >
              <TransitionLink
                href={`/proyectos/${p.slug}`}
                className="group/row grid grid-cols-[4.5rem_1fr_auto] items-center gap-4 py-5 md:grid-cols-[7rem_1fr_1fr_auto] md:gap-8"
                data-cursor="view"
              >
                <span className="chamfer block aspect-square overflow-hidden bg-graphite [--chamfer:10px]">
                  <Picture image={p.cover} alt="" sizes="112px" className="h-full w-full" />
                </span>
                <span className="t-h3 transition-transform duration-500 ease-(--ease-out) group-hover/row:translate-x-3">
                  {p.title}
                  {p.demo && <span className="badge ml-3 align-middle">Demo</span>}
                </span>
                <span className="hidden text-muted md:block">{p.category}</span>
                <span className="flex items-center gap-4">
                  <span className="label hidden text-muted md:inline">{p.year}</span>
                  <Arrow />
                </span>
              </TransitionLink>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

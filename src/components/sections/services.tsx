'use client';

import dynamic from 'next/dynamic';
import { useEffect, useRef, useState } from 'react';
import { SplitReveal } from '@/components/motion/split-reveal';
import { Arrow } from '@/components/ui/arrow';
import { ButtonLink } from '@/components/ui/button';
import { SectionLabel } from '@/components/ui/label';
import { Picture } from '@/components/ui/picture';
import { TransitionLink } from '@/components/ui/transition-link';
import { services } from '@/data/services';
import { useFinePointer, useReducedMotion } from '@/hooks/use-media-query';
import { gsap, useGSAP } from '@/lib/gsap';
import { fallbackSrc } from '@/lib/media';
import { cn } from '@/lib/utils';
import { canUseWebGL } from '@/lib/webgl-support';

const HoverReveal = dynamic(() => import('@/components/webgl/hover-reveal'), { ssr: false });

const textureUrls = services.map((s) => fallbackSrc(s.image).replace('-1600.', '-800.'));

/**
 * 03 — Servicios. Lista editorial numerada. En escritorio, la imagen del
 * servicio sigue al cursor con distorsión por shader (WebGL); en táctil cada
 * fila muestra su miniatura. Al pasar el cursor la fila activa se desplaza y
 * el resto se atenúa.
 */
export function Services() {
  const root = useRef<HTMLElement>(null);
  const [active, setActive] = useState<number | null>(null);
  const [inView, setInView] = useState(false);
  // El lienzo se crea la primera vez que la sección entra en pantalla y luego
  // solo se pausa: evita recrear el contexto WebGL y recargar texturas.
  const [seen, setSeen] = useState(false);
  const fine = useFinePointer();
  const reduced = useReducedMotion();
  // Solo con puntero fino, sin movimiento reducido y con GPU real.
  const webglHover = fine && !reduced && seen && canUseWebGL();

  useEffect(() => {
    const el = root.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => {
      setInView(e.isIntersecting);
      if (e.isIntersecting) setSeen(true);
    });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  useGSAP(
    () => {
      const el = root.current;
      if (!el) return;
      const mm = gsap.matchMedia();
      mm.add('(prefers-reduced-motion: no-preference)', () => {
        el.querySelectorAll<HTMLElement>('[data-service-row]').forEach((row) => {
          gsap.from(row.querySelectorAll('[data-row-part]'), {
            yPercent: 100,
            opacity: 0,
            duration: 1.1,
            ease: 'expo.out',
            stagger: 0.06,
            scrollTrigger: { trigger: row, start: 'top 92%', once: true },
          });
          gsap.from(row.querySelector('[data-row-rule]'), {
            scaleX: 0,
            transformOrigin: '0% 50%',
            duration: 1.4,
            ease: 'expo.inOut',
            scrollTrigger: { trigger: row, start: 'top 95%', once: true },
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
      id="servicios"
      className="section relative isolate bg-black text-cream"
      data-section="03|Servicios"
      aria-labelledby="servicios-title"
    >
      {/* El contenido va sobre la imagen del hover (canvas fijo en z-canvas):
          la imagen sigue al cursor por detrás y nunca tapa el título. */}
      <div className="shell relative z-(--z-content)">
        <div className="grid gap-10 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <SectionLabel index="03" className="mb-8 text-muted">
              Servicios
            </SectionLabel>
            <SplitReveal as="h2" id="servicios-title" className="t-h1">
              Lo que hacemos para que tu marca evolucione.
            </SplitReveal>
          </div>
          <div className="flex flex-col justify-end gap-6 lg:col-span-4 lg:col-start-9">
            <p className="text-muted">
              Ocho disciplinas, un mismo equipo. Combinamos estrategia, creatividad y tecnología
              según lo que tu marca necesita en cada etapa.
            </p>
            <ButtonLink href="/servicios" variant="ghost" className="w-fit text-cream">
              Todos los servicios
            </ButtonLink>
          </div>
        </div>

        <ul className="group/list mt-(--space-block)" onPointerLeave={() => setActive(null)}>
          {services.map((s, i) => (
            <li key={s.slug} data-service-row className="relative">
              <span
                data-row-rule
                className="absolute inset-x-0 top-0 block h-px bg-cream/15"
                aria-hidden="true"
              />
              <TransitionLink
                href={`/servicios#${s.slug}`}
                onPointerEnter={() => setActive(i)}
                onFocus={() => setActive(i)}
                onBlur={() => setActive(null)}
                className={cn(
                  'grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-x-3 gap-y-2 py-6 transition-opacity duration-500 xs:gap-x-4 md:grid-cols-12 md:py-8',
                  active !== null && active !== i && 'md:opacity-30',
                )}
                data-cursor={webglHover ? 'hide' : 'link'}
              >
                <span data-row-part className="label text-muted md:col-span-1">
                  {s.index}
                </span>
                <span
                  data-row-part
                  className="t-h2 block hyphens-auto md:col-span-7 md:hyphens-none"
                >
                  <span
                    className="flex items-center gap-4 transition-transform duration-700 ease-(--ease-out)"
                    style={{ transform: active === i ? 'translateX(1.25rem)' : 'translateX(0)' }}
                  >
                    <span
                      className="brand-square hidden shrink-0 transition-transform duration-500 ease-(--ease-out) md:inline-block"
                      style={{ transform: active === i ? 'scale(1)' : 'scale(0)' }}
                      aria-hidden="true"
                    />
                    {s.title}
                  </span>
                </span>
                {/* Miniatura en táctil / sin WebGL */}
                <span
                  data-row-part
                  className="chamfer row-span-2 block size-16 overflow-hidden [--chamfer:10px] xs:size-20 md:hidden"
                >
                  <Picture image={s.image} alt="" sizes="80px" className="h-full w-full" />
                </span>
                <span
                  data-row-part
                  className="col-span-2 text-sm text-muted md:col-span-3 md:col-start-9 md:text-base"
                >
                  {s.short}
                </span>
                <span
                  data-row-part
                  className="hidden justify-self-end text-2xl md:col-span-1 md:flex"
                >
                  <Arrow />
                </span>
              </TransitionLink>
            </li>
          ))}
        </ul>
      </div>

      {webglHover && (
        <HoverReveal
          images={textureUrls}
          active={inView ? active : null}
          running={inView}
          width={260}
          height={325}
        />
      )}
    </section>
  );
}

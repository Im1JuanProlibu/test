'use client';

import { useRef } from 'react';
import { Magnetic } from '@/components/motion/magnetic';
import { Arrow } from '@/components/ui/arrow';
import { ButtonLink } from '@/components/ui/button';
import { RollText } from '@/components/ui/roll-text';
import { TransitionLink } from '@/components/ui/transition-link';
import { HeroVisual } from '@/components/webgl/hero-visual';
import { duration, scrub } from '@/config/motion';
import { useAppReady } from '@/hooks/use-app-ready';
import { heroScene } from '@/lib/app-state';
import { gsap, SplitText, useGSAP } from '@/lib/gsap';
import { pinType } from '@/lib/scroll';

/**
 * 01 — Hero inmersivo.
 * Intro: tras el preloader, las letras suben desde sus máscaras y la escena 3D
 * se arma. Scroll (desktop, pin): el titular se separa, la escultura gira y
 * hace zoom, el cubo verde viaja a la cámara y un cuadro crema con el chaflán
 * del "0" se expande hasta revelar el Manifiesto. Móvil: scroll natural.
 */
export function Hero() {
  const section = useRef<HTMLElement>(null);
  const ready = useAppReady();

  // Intro
  useGSAP(
    () => {
      const el = section.current;
      if (!el || !ready) return;
      const q = gsap.utils.selector(el);
      const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      gsap.set(q('[data-reveal="hero"]'), { autoAlpha: 1 });

      if (reduced) {
        heroScene.intro = 1;
        return;
      }

      const split = SplitText.create(q('[data-hero-line]'), {
        type: 'chars',
        mask: 'chars',
        charsClass: 'hero-char',
        aria: 'none', // el <h1> ya tiene aria-label con el texto completo
      });
      const subtitle = SplitText.create(q('[data-hero-sub]'), {
        type: 'lines',
        mask: 'lines',
        aria: 'none',
      });

      const tl = gsap.timeline({ defaults: { ease: 'expo.out' } });
      tl.fromTo(heroScene, { intro: 0 }, { intro: 1, duration: 2.4, ease: 'power3.out' }, 0)
        .from(split.chars, { yPercent: 120, duration: duration.heroReveal, stagger: 0.035 }, 0.1)
        .from(
          subtitle.lines,
          { yPercent: 110, duration: duration.textReveal * 1.2, stagger: 0.08 },
          0.55,
        )
        .from(q('[data-hero-fade]'), { autoAlpha: 0, y: 24, duration: 1, stagger: 0.07 }, 0.75)
        .from(q('[data-hero-rule]'), { scaleX: 0, transformOrigin: '0% 50%', duration: 1.4 }, 0.4);

      return () => {
        split.revert();
        subtitle.revert();
      };
    },
    { scope: section, dependencies: [ready], revertOnUpdate: true },
  );

  // Scroll: pin + scrub (desktop) / salida natural (móvil)
  useGSAP(
    () => {
      const el = section.current;
      if (!el) return;
      const q = gsap.utils.selector(el);
      const mm = gsap.matchMedia();

      mm.add(
        {
          desktop: '(min-width: 1024px) and (prefers-reduced-motion: no-preference)',
          mobile: '(max-width: 1023px) and (prefers-reduced-motion: no-preference)',
          reduced: '(prefers-reduced-motion: reduce)',
        },
        (ctx) => {
          const { desktop, mobile } = ctx.conditions as Record<string, boolean>;
          if (desktop) {
            const wipe = q('[data-hero-wipe]')[0] as HTMLElement;
            // Escala necesaria para cubrir el viewport (offsetWidth ignora transforms)
            const coverScale = () =>
              (Math.hypot(window.innerWidth, window.innerHeight) / wipe.offsetWidth) * 1.15;
            const tl = gsap.timeline({
              defaults: { ease: 'none' },
              scrollTrigger: {
                trigger: el,
                start: 'top top',
                end: '+=140%',
                pin: q('[data-hero-stage]')[0],
                pinType: pinType(),
                scrub,
                invalidateOnRefresh: true,
              },
            });
            tl.to(heroScene, { progress: 1, duration: 1 }, 0)
              .to(q('[data-hero-line="1"]'), { xPercent: -14, duration: 0.7 }, 0)
              .to(q('[data-hero-line="2"]'), { xPercent: 12, duration: 0.7 }, 0)
              .to(q('[data-hero-copy]'), { autoAlpha: 0, y: -40, duration: 0.35 }, 0.05)
              .to(q('[data-hero-title]'), { autoAlpha: 0, scale: 0.94, duration: 0.3 }, 0.45)
              .fromTo(
                wipe,
                { scale: 0, rotate: -90 },
                { scale: coverScale, rotate: 0, duration: 0.42, ease: 'power2.in' },
                0.58,
              );
          } else if (mobile) {
            gsap.to(heroScene, {
              progress: 0.55,
              ease: 'none',
              scrollTrigger: { trigger: el, start: 'top top', end: 'bottom top', scrub: true },
            });
            gsap.to(q('[data-hero-title]'), {
              yPercent: -18,
              ease: 'none',
              scrollTrigger: { trigger: el, start: 'top top', end: 'bottom top', scrub: true },
            });
          }
          return () => {
            heroScene.progress = 0;
          };
        },
      );
      return () => mm.revert();
    },
    { scope: section },
  );

  return (
    <section
      ref={section}
      className="relative bg-black text-cream"
      data-section="01|Inicio"
      aria-labelledby="hero-title"
    >
      <div data-hero-stage className="relative h-svh min-h-[600px] overflow-hidden">
        {/* Fondo cinematográfico */}
        <div
          className="absolute inset-0"
          style={{
            background:
              'radial-gradient(60% 70% at 68% 45%, rgba(124,58,237,0.42) 0%, rgba(45,10,92,0.55) 38%, rgba(16,13,22,0) 72%), radial-gradient(40% 50% at 10% 100%, rgba(45,10,92,0.8) 0%, rgba(16,13,22,0) 70%), #100d16',
          }}
          aria-hidden="true"
        />
        <HeroVisual observe={section} />
        <div
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(120%_90%_at_50%_40%,transparent_55%,rgba(16,13,22,0.85)_100%)]"
          aria-hidden="true"
        />

        <div className="shell relative flex h-full flex-col justify-end pt-(--header-h) pb-8 md:pb-10">
          <div
            data-reveal="hero"
            data-hero-fade
            className="label absolute top-[calc(var(--header-h)+1.5rem)] flex items-center gap-3 text-muted"
          >
            <span className="brand-square" aria-hidden="true" />
            01 / The next version
          </div>

          <h1
            id="hero-title"
            data-reveal="hero"
            data-hero-title
            className="t-mega relative uppercase"
            aria-label="La próxima versión."
          >
            <span data-hero-line="1" className="block whitespace-nowrap" aria-hidden="true">
              La próxima
            </span>
            <span
              data-hero-line="2"
              className="block whitespace-nowrap text-lime md:pl-[12vw]"
              aria-hidden="true"
            >
              versión.
            </span>
          </h1>

          <div data-hero-copy className="mt-8 grid items-end gap-8 md:mt-10 md:grid-cols-12">
            <p
              data-reveal="hero"
              data-hero-sub
              className="t-lead max-w-md text-cream/90 md:col-span-5"
            >
              Estrategia, creatividad y tecnología para marcas que quieren evolucionar.
            </p>
            <div
              data-reveal="hero"
              data-hero-fade
              className="flex flex-wrap items-center gap-3 md:col-span-7 md:justify-end"
            >
              <ButtonLink href="/contacto">Hablemos</ButtonLink>
              <Magnetic>
                <TransitionLink
                  href="/proyectos"
                  className="btn btn--ghost text-cream"
                  data-cursor="link"
                >
                  <RollText>Ver proyectos</RollText>
                  <Arrow />
                </TransitionLink>
              </Magnetic>
            </div>
          </div>

          <div data-reveal="hero" className="mt-8 flex items-center justify-between gap-6 md:mt-10">
            <span data-hero-rule className="block h-px flex-1 bg-cream/20" aria-hidden="true" />
            <span data-hero-fade className="label flex items-center gap-3 text-muted">
              <span
                className="scroll-cue relative block h-8 w-px overflow-hidden bg-cream/20"
                aria-hidden="true"
              />
              Scroll
            </span>
          </div>
        </div>

        {/* Máscara de transición hacia el Manifiesto (chaflán del "0") */}
        <div
          data-hero-wipe
          aria-hidden="true"
          className="chamfer pointer-events-none absolute top-1/2 left-1/2 hidden size-[18vmin] -translate-x-1/2 -translate-y-1/2 bg-cream lg:block"
          style={{ transform: 'scale(0)' }}
        />
      </div>
    </section>
  );
}

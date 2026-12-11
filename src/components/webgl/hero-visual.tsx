'use client';

import dynamic from 'next/dynamic';
import { useCallback, useEffect, useRef, useState } from 'react';
import { useMediaQuery, useReducedMotion } from '@/hooks/use-media-query';
import { completeTask, heroScene, registerTask } from '@/lib/app-state';
import { withBase } from '@/lib/base-path';
import { pixelReveal } from '@/lib/pixel-reveal';
import { canUseWebGL } from '@/lib/webgl-support';

const HeroScene = dynamic(() => import('./hero-scene'), { ssr: false });

type Mode = 'pending' | 'webgl' | 'fallback';

const FALLBACK_AFTER = 6000;

/**
 * Capa visual del Hero: escena WebGL real (Three.js + R3F) sobre el degradado
 * del Hero. Cuando está lista aparece por bloques, como el preloader, y el 2.0
 * se arma con su propia entrada.
 *
 * La imagen de la escena (con su 2.0 y su cubo) es solo el respaldo: sin WebGL,
 * en equipos lentos, si la escena no llega a pintar en FALLBACK_AFTER ms o si el
 * navegador descarta el contexto. Nunca está debajo de la escena en uso: la
 * escena es transparente y la imagen no coincide con ella en cada pantalla, así
 * que se verían dos 2.0 encimados. Mientras se ve, se mueve despacio.
 */
export function HeroVisual({ observe }: { observe: React.RefObject<HTMLElement | null> }) {
  const [mode, setMode] = useState<Mode>('pending');
  const [active, setActive] = useState(true);
  const [stuck, setStuck] = useState(false);
  const layer = useRef<HTMLDivElement>(null);
  const revealed = useRef(false);
  const compact = useMediaQuery('(max-width: 767px)');
  const reduced = useReducedMotion();

  useEffect(() => {
    registerTask('webgl');
    const ok = canUseWebGL();
    // eslint-disable-next-line react-hooks/set-state-in-effect -- detección de capacidades solo en cliente
    setMode(ok ? 'webgl' : 'fallback');
    if (!ok) completeTask('webgl');
  }, []);

  // La escena no pintó a tiempo (red lenta, GPU ocupada): se muestra la imagen
  useEffect(() => {
    if (mode !== 'webgl') return;
    const t = window.setTimeout(() => {
      if (!revealed.current) setStuck(true);
    }, FALLBACK_AFTER);
    return () => window.clearTimeout(t);
  }, [mode]);

  // La escena aparece por bloques, como el preloader
  const reveal = useCallback(() => {
    const el = layer.current;
    if (!el || revealed.current) return;
    revealed.current = true;
    setStuck(false);
    pixelReveal(el, { from: 'center', cell: 72, duration: 1.1, jitter: 0.35 });
    // Si el navegador descarta el contexto WebGL (memoria en iOS), vuelve la imagen
    el.querySelector('canvas')?.addEventListener('webglcontextlost', () => setStuck(true), {
      once: true,
    });
  }, []);

  const showImage = mode === 'fallback' || stuck;

  useEffect(() => {
    const el = observe.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([entry]) => {
        heroScene.visible = entry.isIntersecting;
        setActive(entry.isIntersecting);
      },
      { rootMargin: '10% 0px' },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [observe]);

  return (
    <div className="absolute inset-0" aria-hidden="true">
      {showImage && (
        <div className="hero-fallback-in absolute inset-0">
          {/* eslint-disable-next-line @next/next/no-img-element -- export estático */}
          <img
            src={withBase('/images/hero-fallback.webp')}
            alt=""
            width={1600}
            height={1000}
            className="hero-drift absolute inset-0 h-full w-full object-cover object-[60%_50%]"
            decoding="async"
          />
        </div>
      )}
      {mode === 'webgl' && (
        <div ref={layer} className="absolute inset-0" style={{ clipPath: "path('M0 0Z')" }}>
          <HeroScene active={active} compact={compact} reduced={reduced} onReady={reveal} />
        </div>
      )}
    </div>
  );
}

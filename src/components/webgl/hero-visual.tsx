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

/**
 * Capa visual del Hero: escena WebGL real (Three.js + R3F) con fallback
 * estático para equipos sin WebGL o de bajo rendimiento. El render se pausa
 * cuando el Hero sale del viewport.
 */
export function HeroVisual({ observe }: { observe: React.RefObject<HTMLElement | null> }) {
  const [mode, setMode] = useState<Mode>('pending');
  const [active, setActive] = useState(true);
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

  // La escena (o su imagen alternativa) aparece por bloques, como el preloader
  const reveal = useCallback(() => {
    const el = layer.current;
    if (!el || revealed.current) return;
    revealed.current = true;
    pixelReveal(el, { from: 'center', cell: 72, duration: 1.1, jitter: 0.35 });
  }, []);

  // Salida segura: si la escena no llega a pintar, no queda oculta para siempre
  useEffect(() => {
    const id = window.setTimeout(reveal, 8000);
    return () => window.clearTimeout(id);
  }, [reveal]);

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
    <div
      ref={layer}
      className="absolute inset-0"
      style={{ clipPath: "path('M0 0Z')" }}
      aria-hidden="true"
    >
      {mode === 'webgl' && (
        <HeroScene active={active} compact={compact} reduced={reduced} onReady={reveal} />
      )}
      {mode === 'fallback' && (
        // eslint-disable-next-line @next/next/no-img-element -- export estático
        <img
          src={withBase('/images/hero-fallback.webp')}
          alt=""
          width={1600}
          height={1000}
          className="absolute inset-0 h-full w-full object-cover object-[60%_50%]"
          decoding="async"
          fetchPriority="high"
          onLoad={reveal}
          onError={reveal}
          ref={(img) => {
            if (img?.complete) reveal();
          }}
        />
      )}
    </div>
  );
}

'use client';

import dynamic from 'next/dynamic';
import { useEffect, useState } from 'react';
import { useMediaQuery, useReducedMotion } from '@/hooks/use-media-query';
import { completeTask, heroScene, registerTask } from '@/lib/app-state';
import { withBase } from '@/lib/base-path';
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
  const [shown, setShown] = useState(false);
  const compact = useMediaQuery('(max-width: 767px)');
  const reduced = useReducedMotion();

  useEffect(() => {
    registerTask('webgl');
    const ok = canUseWebGL();
    // eslint-disable-next-line react-hooks/set-state-in-effect -- detección de capacidades solo en cliente
    setMode(ok ? 'webgl' : 'fallback');
    if (!ok) completeTask('webgl');
  }, []);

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
      className="absolute inset-0 transition-opacity duration-[1.4s] ease-(--ease-soft)"
      style={{ opacity: shown || mode === 'fallback' ? 1 : 0 }}
      aria-hidden="true"
    >
      {mode === 'webgl' && (
        <HeroScene
          active={active}
          compact={compact}
          reduced={reduced}
          onReady={() => setShown(true)}
        />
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
        />
      )}
    </div>
  );
}

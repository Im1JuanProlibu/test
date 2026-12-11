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
 * Capa visual del Hero: escena WebGL real (Three.js + R3F) sobre una imagen
 * de la propia escena. La imagen va en el HTML inicial (el navegador la pide
 * de inmediato: es el LCP); la escena, cuando está lista, la cubre por bloques
 * como el preloader. Sin WebGL o en equipos lentos se queda la imagen. El
 * render se pausa cuando el Hero sale del viewport. Al terminar de aparecer,
 * la imagen se oculta. Mientras tanto (o sin WebGL) la imagen se mueve despacio
 * para que el fondo nunca quede quieto.
 */
export function HeroVisual({ observe }: { observe: React.RefObject<HTMLElement | null> }) {
  const [mode, setMode] = useState<Mode>('pending');
  const [active, setActive] = useState(true);
  // La escena tiene fondo transparente: cuando termina de aparecer, la imagen
  // de debajo se oculta (si no, se ven dos esculturas y dos cubos encimados).
  const [covered, setCovered] = useState(false);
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

  // La escena aparece por bloques sobre la imagen, como el preloader. Si nunca
  // llega a pintar, la imagen sigue ahí: no hace falta salida de seguridad.
  const reveal = useCallback(() => {
    const el = layer.current;
    if (!el || revealed.current) return;
    revealed.current = true;
    pixelReveal(el, {
      from: 'center',
      cell: 72,
      duration: 1.1,
      jitter: 0.35,
      onDone: () => setCovered(true),
    });
  }, []);

  // Si el navegador descarta el contexto WebGL (memoria en iOS), vuelve la imagen
  useEffect(() => {
    const canvas = covered ? layer.current?.querySelector('canvas') : null;
    if (!canvas) return;
    const lost = () => setCovered(false);
    canvas.addEventListener('webglcontextlost', lost);
    return () => canvas.removeEventListener('webglcontextlost', lost);
  }, [covered]);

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
      {/* eslint-disable-next-line @next/next/no-img-element -- export estático */}
      <img
        src={withBase('/images/hero-fallback.webp')}
        alt=""
        width={1600}
        height={1000}
        className={`absolute inset-0 h-full w-full object-cover object-[60%_50%] ${covered ? 'invisible' : 'hero-drift'}`}
        decoding="async"
        fetchPriority="high"
      />
      {mode === 'webgl' && (
        <div ref={layer} className="absolute inset-0" style={{ clipPath: "path('M0 0Z')" }}>
          <HeroScene active={active} compact={compact} reduced={reduced} onReady={reveal} />
        </div>
      )}
    </div>
  );
}

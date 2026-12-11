'use client';

import dynamic from 'next/dynamic';
import { useCallback, useEffect, useRef, useState } from 'react';
import { useMediaQuery, useReducedMotion } from '@/hooks/use-media-query';
import { bustScene } from '@/lib/app-state';
import { withBase } from '@/lib/base-path';
import { gsap, useGSAP } from '@/lib/gsap';
import { pixelReveal } from '@/lib/pixel-reveal';
import { canUseWebGL } from '@/lib/webgl-support';

const BustScene = dynamic(() => import('./bust-scene'), { ssr: false });

type Mode = 'pending' | 'webgl' | 'fallback';
const FALLBACK_AFTER = 8000;

/**
 * Busto de mármol con lentes (Manifiesto). Llega de medio lado y, al bajar,
 * gira hasta quedar de frente cuando el recuadro está en el centro de la
 * pantalla. Detrás, el círculo violeta y el aro neón de la marca (CSS).
 * Sin WebGL (o si la escena no pinta a tiempo) se ve una imagen del busto de
 * frente; nunca debajo de la escena en uso.
 */
export function BustVisual() {
  const root = useRef<HTMLDivElement>(null);
  const layer = useRef<HTMLDivElement>(null);
  const revealed = useRef(false);
  const [mode, setMode] = useState<Mode>('pending');
  const [near, setNear] = useState(false);
  const [active, setActive] = useState(false);
  const [stuck, setStuck] = useState(false);
  const compact = useMediaQuery('(max-width: 767px)');
  const reduced = useReducedMotion();

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- detección de capacidades solo en cliente
    setMode(canUseWebGL() ? 'webgl' : 'fallback');
  }, []);

  // Carga la escena poco antes de llegar y la pausa fuera de pantalla
  useEffect(() => {
    const el = root.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) setNear(true);
        setActive(e.isIntersecting);
      },
      { rootMargin: '60% 0px' },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    if (mode !== 'webgl' || !near) return;
    const t = window.setTimeout(() => {
      if (!revealed.current) setStuck(true);
    }, FALLBACK_AFTER);
    return () => window.clearTimeout(t);
  }, [mode, near]);

  // Giro con el scroll: 0 al asomar por abajo → 1 con el recuadro centrado
  useGSAP(
    () => {
      const el = root.current;
      if (!el) return;
      bustScene.turn = 0;
      gsap.to(bustScene, {
        turn: 1,
        ease: 'none',
        scrollTrigger: { trigger: el, start: 'top bottom', end: 'center 55%', scrub: true },
      });
    },
    { scope: root },
  );

  const reveal = useCallback(() => {
    const el = layer.current;
    if (!el || revealed.current) return;
    revealed.current = true;
    setStuck(false);
    pixelReveal(el, { from: 'center', cell: 56, duration: 0.9, jitter: 0.35 });
    el.querySelector('canvas')?.addEventListener('webglcontextlost', () => setStuck(true), {
      once: true,
    });
  }, []);

  const showImage = mode === 'fallback' || stuck;

  return (
    <div ref={root} className="absolute inset-0 overflow-hidden bg-[#0b0910]" aria-hidden="true">
      {/* Círculo violeta y aro neón detrás de la cabeza */}
      <span className="absolute top-[14%] left-1/2 aspect-square w-[78%] -translate-x-[42%] rounded-full bg-[radial-gradient(circle_at_35%_30%,#a66bff_0%,#7c3aed_45%,#3b1380_100%)]" />
      <span className="absolute top-[9%] left-1/2 aspect-square w-[90%] -translate-x-[45%] rounded-full border-2 border-lime/80 [clip-path:polygon(0_0,62%_0,62%_100%,0_100%)]" />
      {showImage && (
        <div className="hero-fallback-in absolute inset-0">
          {/* eslint-disable-next-line @next/next/no-img-element -- export estático */}
          <img
            src={withBase('/images/manifesto-bust.webp')}
            alt=""
            width={800}
            height={1000}
            loading="lazy"
            decoding="async"
            className="absolute inset-0 h-full w-full object-cover"
          />
        </div>
      )}
      {mode === 'webgl' && near && (
        <div ref={layer} className="absolute inset-0" style={{ clipPath: "path('M0 0Z')" }}>
          <BustScene active={active} compact={compact} reduced={reduced} onReady={reveal} />
        </div>
      )}
    </div>
  );
}

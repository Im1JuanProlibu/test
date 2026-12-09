'use client';

import { useEffect, useRef, useState } from 'react';
import { useReducedMotion } from '@/hooks/use-media-query';
import { getVideo } from '@/lib/media';
import { cn } from '@/lib/utils';
import type { VideoKey } from '@/types/content';

type Props = {
  video: VideoKey;
  className?: string;
  /** Si es true, solo reproduce mientras `active` sea true (hover de tarjeta). */
  controlled?: boolean;
  active?: boolean;
  label?: string;
};

/**
 * Video decorativo: carga diferida al entrar en pantalla, sin audio, en bucle
 * y pausado fuera del viewport. Con movimiento reducido muestra solo el póster.
 */
export function LazyVideo({ video, className, controlled = false, active = false, label }: Props) {
  const ref = useRef<HTMLVideoElement>(null);
  const [inView, setInView] = useState(false);
  const [loaded, setLoaded] = useState(false);
  const reduced = useReducedMotion();
  const meta = getVideo(video);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([entry]) => {
        setInView(entry.isIntersecting);
        if (entry.isIntersecting) setLoaded(true);
      },
      {
        rootMargin: '200px 0px',
      },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    const el = ref.current;
    if (!el || !loaded || reduced) return;
    const shouldPlay = inView && (!controlled || active);
    if (shouldPlay) el.play().catch(() => {});
    else el.pause();
  }, [inView, loaded, controlled, active, reduced]);

  return (
    <video
      ref={ref}
      className={cn('h-full w-full object-cover', className)}
      poster={meta.poster}
      src={loaded && !reduced ? meta.src : undefined}
      muted
      loop
      playsInline
      preload="none"
      aria-label={label}
      aria-hidden={label ? undefined : true}
      tabIndex={-1}
    />
  );
}

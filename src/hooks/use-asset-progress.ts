'use client';

import { useEffect, useRef } from 'react';
import { completeTask, getProgress, onProgress, registerTask } from '@/lib/app-state';

/**
 * Progreso REAL de los recursos críticos de la primera pantalla:
 *  · fuentes (`document.fonts.ready`),
 *  · imágenes prioritarias (`fetchpriority="high"`: LCP de cada página),
 *  · escena WebGL inicial (modelos, texturas y shaders compilados: la registra
 *    `HeroVisual` y la completa el primer frame renderizado).
 * No espera a las secciones inferiores. Devuelve una ref (0→1) para leerla en
 * el bucle de animación sin provocar renders de React.
 */
export function useAssetProgress(enabled: boolean) {
  const progress = useRef(0);

  useEffect(() => {
    if (!enabled) return;
    registerTask('fonts');
    registerTask('critical-images');

    let alive = true;
    const done = (task: string) => () => alive && completeTask(task);
    document.fonts.ready.then(done('fonts'), done('fonts'));

    // Un frame de margen para que las imágenes prioritarias estén en el DOM
    const raf = requestAnimationFrame(() => {
      const images = [...document.querySelectorAll<HTMLImageElement>('img[fetchpriority="high"]')];
      Promise.all(
        images.map((img) => (img.complete ? Promise.resolve() : img.decode().catch(() => {}))),
      ).then(done('critical-images'));
    });

    const update = () => {
      progress.current = getProgress();
    };
    update();
    const off = onProgress(update);
    return () => {
      alive = false;
      cancelAnimationFrame(raf);
      off();
    };
  }, [enabled]);

  return progress;
}

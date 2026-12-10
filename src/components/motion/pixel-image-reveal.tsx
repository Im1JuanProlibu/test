'use client';

import { useEffect } from 'react';
import { hideByPixels, pixelReveal } from '@/lib/pixel-reveal';

/**
 * Carga de imágenes con el lenguaje del preloader: mientras la imagen llega,
 * `<Picture>` muestra un mosaico de píxeles con sus colores reales (miniatura
 * ampliada sin suavizado); al cargar, la imagen se revela por bloques cuando
 * entra en pantalla. Las imágenes ya cargadas antes de hidratar y las
 * prioritarias de la carga inicial (LCP) se muestran tal cual. Un único
 * listener para todo el sitio.
 */
export function PixelImageReveal() {
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const cancels = new Set<() => void>();
    // Se observa el contenedor: Chrome aplica el clip-path del propio elemento
    // al IntersectionObserver y una imagen oculta nunca «entraría» en pantalla.
    const targets = new WeakMap<Element, HTMLImageElement>();
    const io = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          io.unobserve(entry.target);
          const img = targets.get(entry.target);
          if (img) cancels.add(pixelReveal(img, { duration: 0.75 }));
        }
      },
      { threshold: 0.12 },
    );
    const onLoad = (e: Event) => {
      const img = e.target;
      const box = img instanceof HTMLImageElement ? img.closest('.picture') : null;
      if (!box || !(img instanceof HTMLImageElement)) return;
      // Prioritarias (LCP): en la carga inicial terminan antes de `window.load` y
      // se muestran tal cual; tras una navegación interna, también por bloques.
      const priority = !img.classList.contains('picture__img');
      if (priority && document.readyState !== 'complete') return;
      if (img.dataset.pixelRevealed) return;
      img.dataset.pixelRevealed = '1';
      // Mismo evento que marca data-loaded: se oculta antes del siguiente pintado
      hideByPixels(img);
      targets.set(box, img);
      io.observe(box);
    };
    document.addEventListener('load', onLoad, true);
    return () => {
      document.removeEventListener('load', onLoad, true);
      io.disconnect();
      cancels.forEach((c) => c());
    };
  }, []);
  return null;
}

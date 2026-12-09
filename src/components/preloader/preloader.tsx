'use client';

import { PRELOADER_SESSION_KEY, usePreloader } from '@/hooks/use-preloader';
import { LogoReveal } from './logo-reveal';
import { PixelCanvas } from './pixel-canvas';

/**
 * Script inline (antes de pintar):
 *  · marca JS y omite la intro si ya se vio en la sesión,
 *  · marca las imágenes cargadas (fundido de <Picture>),
 *  · salida de emergencia: si la app no arranca en 12 s, libera la página.
 */
export const preloaderBootScript = `(function(){var d=document.documentElement;d.classList.add('js');var m=function(e){var t=e.target;if(t&&t.tagName==='IMG')t.setAttribute('data-loaded','')};document.addEventListener('load',m,true);document.addEventListener('error',m,true);try{if(sessionStorage.getItem('${PRELOADER_SESSION_KEY}')){d.setAttribute('data-intro','seen');d.setAttribute('data-loading','false')}}catch(e){}setTimeout(function(){if(d.getAttribute('data-loading')==='true'){d.setAttribute('data-loading','false');d.setAttribute('data-intro','seen')}},12000)})();`;

/**
 * Preloader inmersivo: Pixel Scramble → LOADING (progreso real) → Pixel
 * Dissolve → revelación del logotipo ORIGINAL por máscara → Pixel Wipe → Hero.
 *
 * Capas (de abajo arriba):
 *  1. `stage`: fondo negro + SVG original del logo. El pixel wipe la recorta
 *     con un clip-path de bloques para descubrir el Hero.
 *  2. `canvas`: píxeles (LOADING, frentes de las máscaras). Fuera del recorte
 *     para que los bloques de neón del wipe se vean sobre el Hero.
 */
export function Preloader() {
  const { root, stage, canvas, logo, status } = usePreloader();

  return (
    <div ref={root} className="preloader fixed inset-0 z-(--z-preloader)" data-preloader>
      <p ref={status} className="visually-hidden" role="status" aria-live="polite">
        Cargando experiencia
      </p>
      <div ref={stage} className="absolute inset-0 bg-[#000]" aria-hidden="true">
        <LogoReveal ref={logo} />
      </div>
      <PixelCanvas ref={canvas} />
    </div>
  );
}

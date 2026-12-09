'use client';

import { useEffect, useState } from 'react';
import { isTransitioning, PAGE_ENTER_EVENT } from '@/components/layout/page-transition';
import { useAppReady } from './use-app-ready';

/**
 * true cuando la página es visible: el preloader terminó y no hay una
 * transición de página cubriendo la pantalla. Las animaciones de entrada
 * esperan este momento para no ejecutarse "detrás" de una cortina.
 */
export function useEntranceReady() {
  const appReady = useAppReady();
  const [entered, setEntered] = useState(false);

  useEffect(() => {
    if (!appReady) return;
    if (!isTransitioning()) {
      // Un frame de margen: el layout de la página nueva ya está asentado.
      const id = requestAnimationFrame(() => setEntered(true));
      return () => cancelAnimationFrame(id);
    }
    const on = () => setEntered(true);
    window.addEventListener(PAGE_ENTER_EVENT, on, { once: true });
    return () => window.removeEventListener(PAGE_ENTER_EVENT, on);
  }, [appReady]);

  return entered;
}

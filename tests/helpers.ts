import type { Page } from '@playwright/test';

export const routes = [
  '/',
  '/proyectos',
  '/proyectos/brasa-sabanera',
  '/servicios',
  '/nosotros',
  '/contacto',
  '/privacidad',
] as const;

/** Salta el preloader (ya visto en la sesión) para pruebas que no lo evalúan. */
export async function skipIntro(page: Page) {
  await page.addInitScript(() => sessionStorage.setItem('dpc:intro', 'seen'));
}

/** Espera a que la app esté lista (preloader terminado). */
export async function waitReady(page: Page) {
  await page.waitForFunction(() => document.documentElement.dataset.loading === 'false', null, {
    timeout: 20_000,
  });
}

/** Recoge errores de consola y de página (incluye errores de hidratación). */
export function collectErrors(page: Page) {
  const errors: string[] = [];
  page.on('console', (msg) => {
    if (msg.type() === 'error') errors.push(msg.text());
  });
  page.on('pageerror', (err) => errors.push(err.message));
  return errors;
}

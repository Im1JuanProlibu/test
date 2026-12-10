import { expect, test } from '@playwright/test';
import { collectErrors, skipIntro, waitReady } from './helpers';

test('el preloader se muestra la primera vez y no en la siguiente visita', async ({ page }) => {
  const errors = collectErrors(page);
  await page.goto('/');
  await expect(page.locator('.preloader')).toBeVisible();
  await waitReady(page);
  expect(await page.evaluate(() => sessionStorage.getItem('dpc:intro'))).not.toBeNull();
  await page.reload();
  await expect(page.locator('html')).toHaveAttribute('data-intro', 'seen');
  await expect(page.locator('.preloader')).toBeHidden();
  expect(errors, errors.join('\n')).toEqual([]);
});

test('menú: abre, atrapa el foco, cierra con Escape y devuelve el foco', async ({ page }) => {
  await skipIntro(page);
  await page.goto('/');
  await waitReady(page);
  const toggle = page.locator('button[aria-controls="menu-principal"]');
  await toggle.click();
  await expect(toggle).toHaveAttribute('aria-expanded', 'true');
  const dialog = page.getByRole('dialog', { name: 'Menú principal' });
  await expect(dialog).toBeVisible();
  await expect
    .poll(() => page.evaluate(() => !!document.activeElement?.closest('#menu-principal')))
    .toBe(true);
  await page.keyboard.press('Escape');
  await expect(toggle).toHaveAttribute('aria-expanded', 'false');
  await expect(toggle).toBeFocused();
});

test('navegación desde el menú con transición de página', async ({ page }) => {
  await skipIntro(page);
  await page.goto('/');
  await waitReady(page);
  await page.locator('button[aria-controls="menu-principal"]').click();
  await page
    .getByRole('dialog')
    .getByRole('link', { name: /Servicios/ })
    .first()
    .click();
  await expect(page).toHaveURL(/\/servicios\/?$/);
  await expect(page.locator('h1')).toContainText(/Ocho disciplinas/i);
});

test('formulario: valida campos obligatorios de forma accesible', async ({ page }) => {
  await skipIntro(page);
  await page.goto('/contacto');
  await waitReady(page);
  await page.getByRole('button', { name: /Enviar mensaje/ }).click();
  const name = page.locator('input[name="name"]');
  await expect(name).toHaveAttribute('aria-invalid', 'true');
  await expect(name).toBeFocused();
  await expect(page.getByRole('alert').first()).toBeVisible();
});

test.describe('movimiento reducido', () => {
  test.use({ reducedMotion: 'reduce' });
  test('el contenido es visible sin animaciones', async ({ page }) => {
    await page.goto('/');
    await waitReady(page);
    await expect(page.locator('h1')).toBeVisible();
    await expect(page.locator('#manifiesto')).toBeAttached();
    await page.locator('#contacto').scrollIntoViewIfNeeded();
    await expect(page.locator('#contacto h2')).toBeVisible();
  });
});

test('preloader: fases en orden, logo original intacto y el Hero entra con el wipe', async ({
  page,
}) => {
  const errors = collectErrors(page);
  await page.addInitScript(() => {
    const w = window as unknown as { __phases: string[] };
    w.__phases = [];
    new MutationObserver(() => {
      const ph = document.querySelector<HTMLElement>('[data-preloader]')?.dataset.phase;
      if (ph && w.__phases.at(-1) !== ph) w.__phases.push(ph);
    }).observe(document, { subtree: true, attributes: true, attributeFilter: ['data-phase'] });
  });
  await page.goto('/');
  // Durante la carga: navegación oculta y scroll bloqueado
  await expect(page.locator('[data-site-header] > *').first()).toHaveCSS('opacity', '0');
  await page.waitForFunction(
    () => document.querySelector<HTMLElement>('[data-preloader]')?.dataset.phase === 'logo',
  );
  const logo = await page.evaluate(() => {
    const svg = document.querySelector('[data-pl-logo] svg')!;
    const r = svg.getBoundingClientRect();
    return { viewBox: svg.getAttribute('viewBox'), ratio: r.width / r.height };
  });
  expect(logo.viewBox).toBe('0 0 859 445');
  expect(logo.ratio).toBeCloseTo(859 / 445, 2);
  await waitReady(page);
  await expect(page.locator('.preloader')).toBeHidden();
  await expect(page.locator('[data-site-header] > *').first()).toHaveCSS('opacity', '1');
  expect(await page.evaluate(() => (window as unknown as { __phases: string[] }).__phases)).toEqual(
    ['loading', 'reveal', 'logo', 'wipe', 'done'],
  );
  expect(errors, errors.join('\n')).toEqual([]);
});

test('preloader: salida segura si un recurso crítico no responde', async ({ page }) => {
  test.setTimeout(30_000);
  // Las fuentes nunca llegan: el preloader no puede quedarse atrapado
  await page.route(/\.woff2$/, () => {});
  await page.goto('/', { waitUntil: 'commit' });
  await expect(page.locator('html')).toHaveAttribute('data-loading', 'false', { timeout: 15_000 });
  await expect(page.locator('.preloader')).toBeHidden({ timeout: 5_000 });
});

test('preloader: versión con movimiento reducido', async ({ page }) => {
  const errors = collectErrors(page);
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/contacto');
  await waitReady(page);
  await expect(page.locator('.preloader')).toBeHidden();
  expect(errors, errors.join('\n')).toEqual([]);
});

test('cargas en píxeles: transición por bloques e imágenes reveladas al entrar', async ({
  page,
}) => {
  const errors = collectErrors(page);
  await skipIntro(page);
  // Imágenes de proyectos lentas: se ve el mosaico y luego el revelado
  await page.route(/\/images\/project-.*\.(avif|webp)$/, async (route) => {
    await new Promise((r) => setTimeout(r, 600));
    await route.continue();
  });
  await page.goto('/');
  await waitReady(page);

  const link = page.locator('footer a[href$="/proyectos"]').first();
  await link.scrollIntoViewIfNeeded();
  await link.click();
  // El overlay es un canvas de píxeles (sin paneles) y se retira al terminar
  const overlay = page.locator('div:has(> canvas)').last();
  await expect(page.locator('html')).toHaveAttribute('data-transitioning', 'true');
  await expect(page).toHaveURL(/\/proyectos$/);
  await expect(page.locator('html')).not.toHaveAttribute('data-transitioning', 'true', {
    timeout: 8000,
  });
  expect(await overlay.evaluate((el) => getComputedStyle(el).visibility)).toBe('hidden');

  // Al recorrer la página ninguna imagen visible queda enmascarada
  for (let i = 0; i < 6; i++) {
    await page.mouse.wheel(0, 700);
    await page.waitForTimeout(350);
  }
  await page.waitForTimeout(1200);
  const masked = await page.evaluate(
    () =>
      [...document.querySelectorAll<HTMLImageElement>('.picture img')].filter((img) => {
        const r = img.getBoundingClientRect();
        return r.bottom > 0 && r.top < innerHeight && img.style.clipPath !== '';
      }).length,
  );
  expect(masked).toBe(0);
  expect(errors, errors.join('\n')).toEqual([]);
});

test('cursor: se vuelve negro sobre fondos neón y vuelve al verde fuera', async ({
  page,
  isMobile,
}) => {
  test.skip(isMobile, 'el cursor propio solo existe con puntero fino');
  await skipIntro(page);
  await page.goto('/');
  await waitReady(page);
  const cursor = page.locator('.cursor');
  await page.mouse.move(700, 500, { steps: 3 });
  await expect(cursor).toHaveAttribute('data-tone', 'light');

  const contact = page.locator('section.bg-lime').first();
  await contact.scrollIntoViewIfNeeded();
  await page.waitForTimeout(800);
  const box = (await contact.boundingBox())!;
  await page.mouse.move(box.x + 200, Math.max(box.y, 0) + 160, { steps: 3 });
  await expect(cursor).toHaveAttribute('data-tone', 'dark');
  await expect
    .poll(() => cursor.evaluate((el) => getComputedStyle(el).backgroundColor))
    .not.toBe('rgb(200, 255, 0)');

  // Sin mover el ratón: el scroll saca el neón de debajo del puntero
  await page.mouse.wheel(0, -1600);
  await expect(cursor).toHaveAttribute('data-tone', 'light', { timeout: 4000 });
});

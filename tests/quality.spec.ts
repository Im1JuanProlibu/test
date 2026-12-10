import { expect, test } from '@playwright/test';
import { collectErrors, skipIntro, waitReady } from './helpers';

/** Recorre la página con la rueda (como un usuario) y devuelve el CLS acumulado. */
async function scrollAndMeasureCls(page: import('@playwright/test').Page) {
  await page.evaluate(() => {
    (window as unknown as { __cls: number }).__cls = 0;
    new PerformanceObserver((list) => {
      for (const e of list.getEntries() as unknown as {
        value: number;
        hadRecentInput: boolean;
      }[]) {
        if (!e.hadRecentInput) (window as unknown as { __cls: number }).__cls += e.value;
      }
    }).observe({ type: 'layout-shift', buffered: true });
  });
  await page.mouse.move(400, 400);
  const height = await page.evaluate(() => document.documentElement.scrollHeight);
  for (let y = 0; y < height; y += 400) {
    await page.mouse.wheel(0, 400);
    await page.waitForTimeout(40);
  }
  await page.waitForTimeout(600);
  return page.evaluate(() => (window as unknown as { __cls: number }).__cls);
}

for (const route of ['/', '/servicios']) {
  test(`${route}: CLS < 0.1 al recorrer las secciones fijadas (pin)`, async ({ page }, info) => {
    test.skip(info.project.name !== 'desktop', 'Los pines solo existen en escritorio');
    test.setTimeout(90_000);
    await skipIntro(page);
    await page.goto(route);
    await waitReady(page);
    expect(await scrollAndMeasureCls(page)).toBeLessThan(0.1);
  });
}

test('formulario: fallo de red, 503 y 500 se explican en español', async ({ page }) => {
  const errors = collectErrors(page);
  await skipIntro(page);
  await page.goto('/contacto');
  await waitReady(page);
  const form = page.locator('main form').first();
  const fill = async () => {
    await form.locator('[name="name"]').fill('Prueba');
    await form.locator('[name="email"]').fill('prueba@example.com');
    await form.locator('[name="message"]').fill('Mensaje de prueba suficientemente largo.');
    const consent = form.locator('[name="consent"]');
    if (!(await consent.isChecked())) await consent.check({ force: true });
  };
  const cases: [string, Parameters<typeof page.route>[1], RegExp][] = [
    ['red', (r) => r.abort('internetdisconnected'), /No hay conexión con el servidor/],
    [
      '503',
      (r) =>
        r.fulfill({
          status: 503,
          contentType: 'application/json',
          body: JSON.stringify({ ok: false, message: 'Envío no disponible.' }),
        }),
      /no está configurado/,
    ],
    ['500 html', (r) => r.fulfill({ status: 500, body: '<h1>x</h1>' }), /No pudimos enviar/],
  ];
  for (const [, handler, expected] of cases) {
    await page.unrouteAll();
    await page.route('**/api/contact', handler);
    await fill();
    await form.locator('button[type="submit"]').click();
    await expect(form.locator('[role="alert"]').last()).toContainText(expected);
    await expect(form.locator('button[type="submit"]')).toBeEnabled();
  }
  expect(errors.filter((e) => !/Failed to load resource/.test(e))).toEqual([]);
});

test('imágenes: placeholder mientras cargan y fundido al terminar', async ({ page }) => {
  await skipIntro(page);
  await page.route(/\/images\/project-.*\.(avif|webp)$/, async (route) => {
    await new Promise((r) => setTimeout(r, 1500));
    await route.continue();
  });
  await page.goto('/proyectos');
  await waitReady(page);
  const lazy = page
    .getByRole('region', { name: 'Listado de proyectos' })
    .locator('img.picture__img')
    .last();
  await lazy.scrollIntoViewIfNeeded();
  await expect(lazy).toHaveCSS('opacity', '0');
  await expect(lazy).toHaveAttribute('data-loaded', '', { timeout: 10_000 });
  await expect(lazy).toHaveCSS('opacity', '1');
});

import { expect, test } from '@playwright/test';
import { collectErrors, routes, skipIntro, waitReady } from './helpers';

for (const route of routes) {
  test(`${route} carga sin errores, con h1 y metadatos`, async ({ page }) => {
    const errors = collectErrors(page);
    await skipIntro(page);
    const res = await page.goto(route);
    expect(res?.status()).toBe(200);
    await waitReady(page);
    await expect(page.locator('h1')).toHaveCount(1);
    await expect(page).toHaveTitle(/2\.0 by Andrea y Juan/);
    expect(await page.locator('meta[property="og:image"]').getAttribute('content')).toMatch(
      /\.jpg$/,
    );
    expect(await page.locator('link[rel="canonical"]').count()).toBe(1);
    await page.waitForTimeout(800);
    expect(errors, errors.join('\n')).toEqual([]);
  });
}

test('ruta inexistente devuelve la página 404', async ({ page }) => {
  await skipIntro(page);
  const res = await page.goto('/esta-ruta-no-existe');
  expect(res?.status()).toBe(404);
  await expect(page.getByRole('heading', { level: 1 })).toContainText(/no encontrada/i);
});

test('sitemap, robots y JSON-LD', async ({ page, request }) => {
  const sitemap = await request.get('/sitemap.xml');
  expect(sitemap.ok()).toBeTruthy();
  const xml = await sitemap.text();
  expect(xml).toContain('/proyectos/brasa-sabanera');
  const robots = await (await request.get('/robots.txt')).text();
  expect(robots).toMatch(/Sitemap:/i);
  await skipIntro(page);
  await page.goto('/');
  const ld = await page.locator('script[type="application/ld+json"]').first().textContent();
  expect(JSON.parse(ld ?? '{}')['@context']).toBe('https://schema.org');
});

test('los proyectos demostrativos están señalados', async ({ page }) => {
  await skipIntro(page);
  await page.goto('/proyectos/brasa-sabanera');
  await expect(page.getByText('Proyecto demostrativo').first()).toBeVisible();
});

test('encuentra tu industria: cada opción lleva a su caso', async ({ page }) => {
  await skipIntro(page);
  await page.goto('/proyectos');
  await waitReady(page);
  const finder = page.locator('#tu-industria');
  await finder.getByText('Taller automotriz').click();
  await expect(finder.getByRole('heading', { level: 3 })).toHaveText('Torque');
  await expect(finder.getByRole('link', { name: /Explorar mi próxima versión/ })).toHaveAttribute(
    'href',
    /\/proyectos\/torque$/,
  );
  await expect(finder.getByRole('radio', { name: 'Taller automotriz' })).toBeChecked();
});

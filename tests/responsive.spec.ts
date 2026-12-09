import { expect, test } from '@playwright/test';
import { routes, skipIntro, waitReady } from './helpers';

const widths = [1920, 1440, 1280, 1024, 768, 430, 390, 375, 320];

test.describe('sin desbordamiento horizontal', () => {
  test.skip(({ isMobile }) => isMobile, 'Se cubre con anchos explícitos en el proyecto desktop');
  for (const width of widths) {
    test(`${width}px`, async ({ page }) => {
      await skipIntro(page);
      await page.setViewportSize({ width, height: width < 768 ? 844 : 900 });
      for (const route of routes) {
        await page.goto(route);
        await waitReady(page);
        const overflow = await page.evaluate(
          () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
        );
        expect(overflow, `${route} @${width}px`).toBeLessThanOrEqual(0);
      }
    });
  }
});

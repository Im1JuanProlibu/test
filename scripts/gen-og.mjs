/**
 * Genera los recursos de marca derivados (sin modificar el logo original):
 *   - public/og.jpg y public/og/<proyecto>.jpg  (1200×630, Open Graph / Twitter)
 *   - src/app/icon.svg, src/app/apple-icon.png, src/app/favicon.ico
 *   - public/images/hero-fallback.webp (opcional: --hero <url> captura la escena WebGL)
 *
 * Renderiza plantillas HTML con Chrome (Playwright) usando las fuentes locales
 * del proyecto y los SVG originales del logo. Uso:
 *   pnpm og:generate
 *   pnpm og:generate --hero http://localhost:3020/
 */
import { chromium } from '@playwright/test';
import { readFile, writeFile, mkdir } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import sharp from 'sharp';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const r = (...p) => path.join(root, ...p);
const fileUrl = (p) => pathToFileURL(r(p)).href;

const projectsSrc = await readFile(r('src/data/projects.ts'), 'utf8');
const projects = [
  ...projectsSrc.matchAll(
    /slug: '([^']+)',\s*title: '([^']+)',\s*demo: (true|false)[\s\S]*?category: '([^']+)'[\s\S]*?cover: '([^']+)'/g,
  ),
].map((m) => ({ slug: m[1], title: m[2], demo: m[3] === 'true', category: m[4], cover: m[5] }));

const media = JSON.parse(await readFile(r('src/data/generated/media.json'), 'utf8'));
const logoFull = await readFile(r('public/brand/logo-full-lime.svg'), 'utf8');
const mark = await readFile(r('public/brand/mark-lime.svg'), 'utf8');

const fontCss = `
@font-face{font-family:SG;src:url(${fileUrl('src/styles/fonts/space-grotesk-latin-wght-normal.woff2')}) format('woff2');font-weight:300 700}
@font-face{font-family:SM;src:url(${fileUrl('src/styles/fonts/space-mono-latin-400-normal.woff2')}) format('woff2')}
*{margin:0;box-sizing:border-box}
html,body{width:1200px;height:630px;overflow:hidden;background:#100D16;color:#F5EFE6;font-family:SG,sans-serif}
.label{font-family:SM,monospace;font-size:18px;letter-spacing:.12em;text-transform:uppercase;color:#B9B0C6}
.sq{display:inline-block;width:14px;height:14px;background:#C8FF00;margin-right:12px;vertical-align:-1px}
.badge{display:inline-block;background:#C8FF00;color:#100D16;font-family:SM,monospace;font-size:16px;padding:6px 10px;letter-spacing:.1em;text-transform:uppercase}
.glow{position:absolute;inset:0;background:radial-gradient(60% 80% at 78% 40%,rgba(124,58,237,.55),transparent 70%),radial-gradient(40% 50% at 10% 100%,rgba(45,10,92,.9),transparent 70%)}
`;

const baseHtml = (body) =>
  `<!doctype html><html><head><meta charset="utf-8"><style>${fontCss}</style></head><body>${body}</body></html>`;

const homeOg = baseHtml(`
<div class="glow"></div>
<div style="position:absolute;left:72px;top:64px" class="label"><span class="sq"></span>The next version</div>
<div style="position:absolute;left:72px;top:150px;width:520px">${logoFull.replace('<svg', '<svg style="width:100%;height:auto"')}</div>
<div style="position:absolute;left:72px;bottom:64px;right:72px;display:flex;justify-content:space-between;align-items:flex-end">
  <p style="font-size:44px;font-weight:600;line-height:1.05;letter-spacing:-.02em;max-width:620px">Llevamos tu marca a su <span style="color:#C8FF00">mejor versión.</span></p>
  <p class="label" style="text-align:right">Estrategia<br>Creatividad<br>Tecnología</p>
</div>`);

const projectOg = (p) => {
  const img = media.images[p.cover];
  const cover = fileUrl(`public${img.src}-1600.webp`);
  return baseHtml(`
<div style="position:absolute;right:0;top:0;bottom:0;width:560px;background:url(${cover}) center/cover;clip-path:polygon(80px 0,100% 0,100% 100%,0 100%,0 80px)"></div>
<div class="glow" style="opacity:.6"></div>
<div style="position:absolute;left:72px;top:64px" class="label"><span class="sq"></span>Proyecto ${p.demo ? '· <span style="color:#C8FF00">Demo</span>' : ''}</div>
<p style="position:absolute;left:68px;top:170px;font-size:110px;font-weight:700;letter-spacing:-.04em;line-height:.9;text-transform:uppercase;max-width:560px">${p.title}</p>
<p class="label" style="position:absolute;left:72px;top:${p.title.length > 7 ? 380 : 300}px;max-width:520px">${p.category}</p>
<div style="position:absolute;left:72px;bottom:60px;width:200px">${mark.replace('<svg', '<svg style="width:100%;height:auto"')}</div>`);
};

const iconSvg = (size, pad) => {
  const inner = size - pad * 2;
  // El isotipo original se inserta escalado y centrado sobre fondo Digital Black.
  const body = mark.replace(
    /^[\s\S]*?<svg[^>]*viewBox="([^"]+)"[^>]*>/,
    (_, vb) =>
      `<svg x="${pad}" y="${pad + (inner - inner * (348 / 784)) / 2}" width="${inner}" height="${inner * (348 / 784)}" viewBox="${vb}">`,
  );
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 ${size} ${size}"><rect width="${size}" height="${size}" rx="${Math.round(size * 0.18)}" fill="#100D16"/>${body}</svg>`;
};

const browser = await chromium.launch({
  executablePath: process.env.CHROME_PATH || '/usr/bin/google-chrome',
  // GPU real para capturar la escena WebGL del hero (con render por software
  // el sitio no la carga y usa la imagen de respaldo)
  args: ['--ignore-gpu-blocklist', '--enable-gpu', '--use-angle=gl'],
});
const page = await browser.newPage({
  viewport: { width: 1200, height: 630 },
  deviceScaleFactor: 1,
});

async function shoot(html, out) {
  const tmp = r('scripts/.og-tmp.html');
  await writeFile(tmp, html);
  await page.goto(pathToFileURL(tmp).href);
  await page.evaluate(() => document.fonts.ready);
  const png = await page.screenshot({ type: 'png' });
  await mkdir(path.dirname(out), { recursive: true });
  await sharp(png).jpeg({ quality: 86, mozjpeg: true }).toFile(out);
  console.log('✓', path.relative(root, out));
}

await shoot(homeOg, r('public/og.jpg'));
for (const p of projects) await shoot(projectOg(p), r(`public/og/${p.slug}.jpg`));

// Iconos
const icon = iconSvg(64, 8);
await writeFile(r('src/app/icon.svg'), icon);
await sharp(Buffer.from(iconSvg(180, 22)))
  .png()
  .toFile(r('src/app/apple-icon.png'));
const icoSizes = [16, 32, 48];
const pngs = await Promise.all(
  icoSizes.map((s) =>
    sharp(Buffer.from(iconSvg(s * 4, s * 0.5)))
      .resize(s, s)
      .png()
      .toBuffer(),
  ),
);
const header = Buffer.alloc(6 + 16 * pngs.length);
header.writeUInt16LE(0, 0);
header.writeUInt16LE(1, 2);
header.writeUInt16LE(pngs.length, 4);
let offset = header.length;
pngs.forEach((buf, i) => {
  const e = 6 + i * 16;
  header.writeUInt8(icoSizes[i], e);
  header.writeUInt8(icoSizes[i], e + 1);
  header.writeUInt16LE(1, e + 4);
  header.writeUInt16LE(32, e + 6);
  header.writeUInt32LE(buf.length, e + 8);
  header.writeUInt32LE(offset, e + 12);
  offset += buf.length;
});
await writeFile(r('src/app/favicon.ico'), Buffer.concat([header, ...pngs]));
console.log('✓ src/app/icon.svg, apple-icon.png, favicon.ico');

// Fallback del hero: captura de la escena WebGL real (sin textos).
const heroIdx = process.argv.indexOf('--hero');
if (heroIdx > -1) {
  const url = process.argv[heroIdx + 1];
  const hp = await browser.newPage({
    viewport: { width: 1600, height: 1000 },
    deviceScaleFactor: 1,
  });
  await hp.addInitScript(() => sessionStorage.setItem('dpc:intro', 'seen'));
  await hp.goto(url, { waitUntil: 'networkidle' });
  await hp.waitForFunction(() => !!document.querySelector('[data-hero-stage] canvas'), null, {
    timeout: 15000,
  });
  await hp.waitForTimeout(5000);
  await hp.addStyleTag({
    content:
      'header,h1,[data-hero-sub],[data-hero-fade],[data-hero-rule],[data-hero-copy],.grain,.scroll-cue,.cursor,[data-hero-stage] img{visibility:hidden!important}nextjs-portal{display:none!important}',
  });
  // La escena se mueve sin parar: se recorta la página por la caja del canvas
  // (el screenshot del elemento espera a que "esté quieto" y nunca lo está).
  const box = await hp.locator('[data-hero-stage] canvas').first().boundingBox();
  const png = await hp.screenshot({ type: 'png', clip: box });
  await sharp(png).resize(1600).webp({ quality: 78 }).toFile(r('public/images/hero-fallback.webp'));
  console.log('✓ public/images/hero-fallback.webp');

  // Busto del Manifiesto de frente (respaldo sin WebGL): recuadro completo
  // con su fondo (círculo y aro), sin la etiqueta.
  const bp = await browser.newPage({
    viewport: { width: 1440, height: 900 },
    deviceScaleFactor: 2,
  });
  await bp.addInitScript(() => sessionStorage.setItem('dpc:intro', 'seen'));
  await bp.goto(url, { waitUntil: 'networkidle' });
  const card = bp.locator('#manifiesto .chamfer').first();
  await card.evaluate((el) => el.scrollIntoView({ block: 'center' }));
  await bp.waitForFunction(() => !!document.querySelector('#manifiesto canvas'), null, {
    timeout: 15000,
  });
  await bp.waitForTimeout(4000);
  await bp.addStyleTag({
    content: '#manifiesto .badge,.cursor,.grain{visibility:hidden!important}',
  });
  const cardBox = await card.boundingBox();
  const bust = await bp.screenshot({ type: 'png', clip: cardBox });
  await sharp(bust)
    .resize(800)
    .webp({ quality: 80 })
    .toFile(r('public/images/manifesto-bust.webp'));
  console.log('✓ public/images/manifesto-bust.webp');
  await bp.close();
} else if (!existsSync(r('public/images/hero-fallback.webp'))) {
  console.warn(
    '! Falta public/images/hero-fallback.webp — ejecuta con --hero <url del sitio en local>',
  );
}

await browser.close();

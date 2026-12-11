#!/usr/bin/env node
/**
 * Descarga los recursos provisionales del manifiesto, los optimiza (AVIF + WebP)
 * y regenera ASSET_LICENSES.md y src/data/generated/media.json.
 *
 * Uso: pnpm assets:fetch            (descarga lo que falte)
 *      pnpm assets:fetch --force    (vuelve a descargar todo)
 */
import { mkdir, writeFile, access, readFile } from 'node:fs/promises';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';
import ffmpegPath from 'ffmpeg-static';
import { execFileSync } from 'node:child_process';
import { unlink } from 'node:fs/promises';
import { images, videos } from './assets.manifest.mjs';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const force = process.argv.includes('--force');
// 400: miniaturas (lista de servicios en móvil, tarjetas pequeñas) sin bajar la de 800.
const WIDTHS = [400, 800, 1600];
const UA = { 'User-Agent': 'asset-fetch-script/1.0' };

const exists = (p) =>
  access(p).then(
    () => true,
    () => false,
  );
const cachePath = join(root, 'scripts', '.asset-cache.json');
const cache = (await exists(cachePath)) ? JSON.parse(await readFile(cachePath, 'utf8')) : {};

await mkdir(join(root, 'public/images'), { recursive: true });
await mkdir(join(root, 'public/videos'), { recursive: true });
await mkdir(join(root, 'src/data/generated'), { recursive: true });

const media = { images: {}, videos: {} };

for (const img of images) {
  const outBase = join(root, 'public/images', img.name);
  let meta = cache[img.name];
  const key = img.file ? (img.quality === 'high' ? `${img.file}#high` : img.file) : img.id;
  const done = !force && meta?.id === key && (await exists(`${outBase}-1600.webp`));
  if (!done && img.file) {
    // Archivo propio (p. ej. retratos reales): se optimiza igual que el material de banco.
    const src = sharp(await readFile(join(root, img.file))).rotate();
    const { width, height } = await src.metadata();
    // `quality: 'high'`: fotos propias de personas (piel, tela y negros profundos
    // muestran bandas y bloques con la compresión estándar).
    const high = img.quality === 'high';
    for (const w of WIDTHS) {
      let r = src.clone().resize({ width: Math.min(w, width), kernel: 'lanczos3' });
      if (high && w < width) r = r.sharpen({ sigma: 0.5 });
      await r
        .clone()
        .webp({ quality: high ? 90 : 78, smartSubsample: high })
        .toFile(`${outBase}-${w}.webp`);
      await r
        .clone()
        .avif({
          quality: high ? 74 : 55,
          effort: high ? 6 : 4,
          chromaSubsampling: high ? '4:4:4' : '4:2:0',
        })
        .toFile(`${outBase}-${w}.avif`);
    }
    const tiny = await src.clone().resize(16).webp({ quality: 40 }).toBuffer();
    const { dominant } = await src.stats();
    meta = {
      id: key,
      width,
      height,
      color: `#${[dominant.r, dominant.g, dominant.b].map((c) => c.toString(16).padStart(2, '0')).join('')}`,
      alt: img.usage,
      author: img.credit ?? '2.0 by Andrea y Juan',
      authorUrl: '',
      url: img.file,
      license: img.license ?? 'Propiedad de 2.0',
      own: true,
      blur: `data:image/webp;base64,${tiny.toString('base64')}`,
    };
    cache[img.name] = meta;
    console.log(`✓ ${img.name} (${img.file}) — archivo local`);
  } else if (!done) {
    const res = await fetch(`https://unsplash.com/napi/photos/${img.id}`, { headers: UA });
    if (!res.ok || !res.headers.get('content-type')?.includes('json')) {
      throw new Error(
        `Unsplash ${img.id}: HTTP ${res.status} (posible límite de peticiones; reintenta en unos minutos)`,
      );
    }
    const info = await res.json();
    if (info.premium || info.plus)
      throw new Error(`${img.id} es Unsplash+ (licencia distinta); elige otra foto`);
    const raw = `${info.urls.raw}&w=2400&q=82&fm=jpg&fit=max`;
    const buf = Buffer.from(await (await fetch(raw, { headers: UA })).arrayBuffer());
    const src = sharp(buf).rotate();
    const { width, height } = await src.metadata();
    for (const w of WIDTHS) {
      const r = src.clone().resize({ width: Math.min(w, width) });
      await r.clone().webp({ quality: 78 }).toFile(`${outBase}-${w}.webp`);
      await r.clone().avif({ quality: 55, effort: 4 }).toFile(`${outBase}-${w}.avif`);
    }
    const tiny = await src.clone().resize(16).webp({ quality: 40 }).toBuffer();
    meta = {
      id: img.id,
      width,
      height,
      color: info.color,
      alt: info.alt_description || info.description || '',
      author: info.user.name,
      authorUrl: `https://unsplash.com/@${info.user.username}`,
      url: info.links.html,
      blur: `data:image/webp;base64,${tiny.toString('base64')}`,
    };
    cache[img.name] = meta;
    await writeFile(cachePath, JSON.stringify(cache, null, 2));
    await new Promise((r) => setTimeout(r, 1500));
    console.log(`✓ ${img.name} (${img.id}) — ${meta.author}`);
  }
  // Anchos añadidos después de procesar el recurso: se derivan de la versión
  // grande ya optimizada (sin volver a descargar el original).
  for (const w of WIDTHS) {
    if (await exists(`${outBase}-${w}.webp`)) continue;
    const high = img.quality === 'high';
    const r = sharp(await readFile(`${outBase}-1600.webp`)).resize({
      width: Math.min(w, meta.width),
      kernel: 'lanczos3',
    });
    await r
      .clone()
      .webp({ quality: high ? 90 : 80 })
      .toFile(`${outBase}-${w}.webp`);
    await r
      .clone()
      .avif({ quality: high ? 74 : 60, effort: 6 })
      .toFile(`${outBase}-${w}.avif`);
    console.log(`✓ ${img.name} — ${w}px derivado`);
  }
  media.images[img.name] = {
    src: `/images/${img.name}`,
    widths: WIDTHS,
    width: meta.width,
    height: meta.height,
    color: meta.color,
    blur: meta.blur,
  };
}

for (const v of videos) {
  const out = join(root, 'public/videos', `${v.name}.mp4`);
  const poster = join(root, 'public/videos', `${v.name}-poster.webp`);
  if (force || !(await exists(out))) {
    const page = await (
      await fetch(`https://mixkit.co/free-stock-video/${v.slug}/`, { headers: UA })
    ).text();
    const files = [
      ...new Set(page.match(/https:\/\/assets\.mixkit\.co\/[^"']+?\.(?:mp4|jpg)/g) ?? []),
    ];
    const url = files.find((f) => f.endsWith('-720.mp4'));
    if (!url) throw new Error(`Mixkit ${v.mixkitId}: no hay archivo gratuito de 720p`);
    const res = await fetch(url, { headers: UA });
    if (!res.ok) throw new Error(`Mixkit ${v.mixkitId}: HTTP ${res.status}`);
    const tmp = `${out}.src.mp4`;
    await writeFile(tmp, Buffer.from(await res.arrayBuffer()));
    // Loop corto (10 s), sin audio, 960 px, H.264 con faststart: compatible con todos los navegadores.
    execFileSync(ffmpegPath, [
      '-y',
      '-loglevel',
      'error',
      '-i',
      tmp,
      '-t',
      '10',
      '-an',
      '-vf',
      'scale=960:-2,fps=30',
      '-c:v',
      'libx264',
      '-preset',
      'slow',
      '-crf',
      '27',
      '-pix_fmt',
      'yuv420p',
      '-movflags',
      '+faststart',
      out,
    ]);
    await unlink(tmp);
    const thumb = files.find((f) => f.endsWith('thumb-720-0.jpg'));
    if (thumb) {
      const tr = await fetch(thumb, { headers: UA });
      if (tr.ok)
        await sharp(Buffer.from(await tr.arrayBuffer()))
          .webp({ quality: 70 })
          .toFile(poster);
    }
    console.log(`✓ video ${v.name} (${v.mixkitId})`);
  }
  // Sin miniatura en Mixkit: el póster sale de un fotograma del propio video.
  if (!(await exists(poster))) {
    const frame = execFileSync(
      ffmpegPath,
      [
        '-loglevel',
        'error',
        '-ss',
        '1',
        '-i',
        out,
        '-frames:v',
        '1',
        '-f',
        'image2pipe',
        '-vcodec',
        'png',
        '-',
      ],
      { maxBuffer: 64 * 1024 * 1024 },
    );
    await sharp(frame).webp({ quality: 70 }).toFile(poster);
    console.log(`✓ póster ${v.name} (fotograma del video)`);
  }
  media.videos[v.name] = { src: `/videos/${v.name}.mp4`, poster: `/videos/${v.name}-poster.webp` };
}

await writeFile(cachePath, JSON.stringify(cache, null, 2));
await writeFile(join(root, 'src/data/generated/media.json'), JSON.stringify(media, null, 2));

const rows = [
  ...images.map((i) => {
    const m = cache[i.name];
    if (m.own)
      return `| ${i.name} — ${i.usage} | \`${m.url}\` | ${m.author} | Propio | ${m.license} | \`public/images/${i.name}-{800,1600}.{avif,webp}\` | Definitivo |`;
    return `| ${i.name} — ${i.usage} | ${m.url} | [${m.author}](${m.authorUrl}) | Unsplash | [Unsplash License](https://unsplash.com/license) | \`public/images/${i.name}-{800,1600}.{avif,webp}\` | Provisional |`;
  }),
  ...videos.map(
    (v) =>
      `| ${v.name} — ${v.usage} | https://mixkit.co/free-stock-video/${v.slug}/ | Mixkit (Envato) | Mixkit | [Mixkit Stock Video Free License](https://mixkit.co/license/#videoFree) | \`public/videos/${v.name}.mp4\` | Provisional |`,
  ),
];

const md = `# Licencias de recursos

Registro de todos los recursos de terceros usados en el sitio. **Todo el material
fotográfico y audiovisual actual es provisional** y debe reemplazarse por material
propio de 2.0 antes del lanzamiento definitivo.

> Este archivo se regenera con \`pnpm assets:fetch\` a partir de
> \`scripts/assets.manifest.mjs\`. Edita el manifiesto, no esta tabla.

## Fotografía y video

| Recurso / uso | URL original | Autor | Banco | Licencia | Ubicación | Estado |
|---|---|---|---|---|---|---|
${rows.join('\n')}

### Notas de licencia

- **Unsplash License**: uso comercial y no comercial gratuito, sin atribución obligatoria
  (se registra de todos modos). No permite vender las fotos sin modificar ni crear un
  servicio competidor. Se excluyeron automáticamente las fotos *Unsplash+* (licencia distinta).
  Ninguna foto contiene marcas de agua.
- **Mixkit Stock Video Free License**: uso comercial gratuito en proyectos, sin atribución.
  No permite redistribuir los clips como recursos independientes.
- Los retratos de \`portrait-andrea\` y \`portrait-juan\` son fotografías reales de los
  fundadores, aportadas por ellos (\`assets-src/\`).

## Identidad de marca

| Recurso | Origen | Licencia | Ubicación | Estado |
|---|---|---|---|---|
| Logotipo 2.0 (marca "2.0" + cuadro) | Vectores originales exportados del archivo Figma *Logo 2.0 by Andrea y Juan – Editable* | Propiedad de 2.0 | \`public/brand/\` | Definitivo |
| Firma "by Andrea y Juan" | Texto del Figma (Montserrat Light/SemiBold 63 px) convertido a contornos | Montserrat — SIL OFL 1.1 | \`public/brand/\` | Ver docs/LOGO.md |

## Tipografías (alojadas localmente)

| Fuente | Autor | Licencia | Ubicación |
|---|---|---|---|
| Space Grotesk (variable) | Florian Karsten | SIL Open Font License 1.1 | \`src/styles/fonts/\` |
| Manrope (variable) | Mikhail Sharanda | SIL Open Font License 1.1 | \`src/styles/fonts/\` |
| Space Mono | Colophon Foundry | SIL Open Font License 1.1 | \`src/styles/fonts/\` |
| Fraunces (variable) | Undercase Type (Phaedra Charles, Flavia Zimbardi) | SIL Open Font License 1.1 | \`public/demos/kit/fonts/\` |
| DM Serif Display | Colophon Foundry | SIL Open Font License 1.1 | \`public/demos/kit/fonts/\` |
| Anton | Vernon Adams | SIL Open Font License 1.1 | \`public/demos/kit/fonts/\` |
| Cormorant Garamond (variable) | Christian Thalmann | SIL Open Font License 1.1 | \`public/demos/kit/fonts/\` |
| Barlow Condensed | Jeremy Tribby | SIL Open Font License 1.1 | \`public/demos/kit/fonts/\` |
| Manrope y Space Grotesk (copias) | ver arriba | SIL Open Font License 1.1 | \`public/demos/kit/fonts/\` |

## 3D

La escena WebGL del Hero usa **geometría procedural propia** (el isotipo 2.0 extruido desde el logo original; sin modelos ni HDRI de terceros).

| Recurso | Autor | Licencia | Fuente | Ubicación |
|---|---|---|---|---|
| Busto del Manifiesto: "Marble Bust 01" (modelo glTF 1k + texturas) | Rico Cilliers / Poly Haven | CC0 1.0 | https://polyhaven.com/a/marble_bust_01 | \`public/models/marble-bust/\` |
| Lentes del busto | Proyecto (geometría procedural) | — | — | \`src/components/webgl/bust-scene.tsx\` |

## Recursos derivados (generados por el proyecto)

| Recurso | Cómo se genera | Fuentes usadas | Ubicación |
|---|---|---|---|
| Imagen Open Graph general y por proyecto | \`pnpm og:generate\` (plantilla HTML renderizada con Chrome) | Logo original, fuentes OFL, portadas listadas arriba | \`public/og.jpg\`, \`public/og/*.jpg\` |
| Favicon, icon.svg, apple-icon | \`pnpm og:generate\` — isotipo original centrado sobre Digital Black, sin alterar | Logo original | \`src/app/\` |
| Imagen fallback del Hero | \`pnpm og:generate --hero <url>\` — captura de la escena WebGL propia | Geometría procedural propia | \`public/images/hero-fallback.webp\` |
| Imagen fallback del busto | \`pnpm og:generate --hero <url>\` — captura del busto de frente | Busto CC0 de Poly Haven + lentes propios | \`public/images/manifesto-bust.webp\` |
`;
await writeFile(join(root, 'ASSET_LICENSES.md'), md);
console.log('✓ ASSET_LICENSES.md y src/data/generated/media.json actualizados');

# 2.0 by Andrea y Juan — sitio web

**THE NEXT VERSION** · _Llevamos tu marca a su mejor versión._

Sitio inmersivo de la agencia 2.0: preloader cinemático, hero WebGL (Three.js +
React Three Fiber) con escultura cromada violeta y cubo neón, storytelling con
scroll (GSAP ScrollTrigger + Lenis), proyectos en recorrido horizontal,
transiciones de página, menú a pantalla completa y cursor personalizado.

Se publica como **sitio estático en Cloudflare Workers** (plan gratuito) con un
único endpoint dinámico para el formulario de contacto.

---

## Requisitos

- Node.js ≥ 20.9 (probado con 22.23)
- pnpm ≥ 10 (probado con 11.22)
- Google Chrome instalado (para pruebas, Lighthouse y generación de imágenes OG).
  Si no está en `/usr/bin/google-chrome`, define `CHROME_PATH`.

## Puesta en marcha

```bash
pnpm install
cp .env.example .env.local      # completa los datos reales cuando existan
pnpm dev                        # http://localhost:3000
```

## Scripts

| Comando                             | Qué hace                                                                                        |
| ----------------------------------- | ----------------------------------------------------------------------------------------------- |
| `pnpm dev`                          | Servidor de desarrollo (Turbopack)                                                              |
| `pnpm build`                        | Exporta el sitio estático a `out/`                                                              |
| `pnpm start`                        | Sirve `out/` en http://localhost:3030 (sin Worker)                                              |
| `pnpm preview`                      | Build + `wrangler dev`: sitio + Worker de contacto en local                                     |
| `pnpm deploy`                       | Build + `wrangler deploy` (ver [docs/DESPLIEGUE.md](docs/DESPLIEGUE.md))                        |
| `pnpm lint` / `pnpm typecheck`      | ESLint / TypeScript estricto                                                                    |
| `pnpm format` / `pnpm format:check` | Prettier (con orden de clases Tailwind)                                                         |
| `pnpm test`                         | Playwright contra el build estático (ejecuta `pnpm build` antes)                                |
| `pnpm assets:fetch`                 | Descarga y optimiza fotos/videos del manifiesto (AVIF/WebP, MP4) y regenera `ASSET_LICENSES.md` |
| `pnpm brand:generate`               | Regenera `src/components/brand/logo-data.ts` desde el SVG original                              |
| `pnpm og:generate [--hero <url>]`   | Genera imágenes Open Graph, favicon/iconos y (opcional) el fallback del hero                    |

## Estructura

```
src/
  app/              rutas (App Router): /, /proyectos, /proyectos/[slug], /servicios,
                    /nosotros, /contacto, /privacidad, 404, sitemap, robots, iconos
  components/
    brand/          logo original (paths exactos del Figma)
    layout/         header, menú, footer, cursor, transiciones, scroll suave
    preloader/      sistema de píxeles: preloader, fuente 5×7, retículas, wipe, tiempos
                    (lo reutilizan la transición de página, las imágenes y el Hero)
    motion/         SplitReveal, Reveal, Parallax, Magnetic, Marquee
    sections/       secciones del home y plantillas de páginas internas
    ui/             botones, tarjetas, imagen, video, formulario…
    webgl/          escena del hero, hover con shader, geometría procedural
  config/           site.ts (datos y env), navigation.ts, motion.ts (tokens)
  data/             servicios, proyectos (demo), metodología, fundadores, media generada
  hooks/ lib/ shaders/ styles/ types/
public/             brand/, images/, videos/, og/, (fonts/, models/, textures/ reservados)
scripts/            assets, logo, OG/iconos, servidor estático
worker/             Cloudflare Worker (POST /api/contact)
tests/              Playwright
docs/               LOGO, CONTENIDO, DESPLIEGUE, DIRECCION-DE-ARTE
```

## Documentación

- [docs/DESPLIEGUE.md](docs/DESPLIEGUE.md) — Cloudflare Workers, dominio, DNS, Turnstile, Resend, R2.
- [docs/CONTENIDO.md](docs/CONTENIDO.md) — cómo cambiar textos, proyectos, fotos, contacto y redes.
- [docs/LOGO.md](docs/LOGO.md) — origen del logo y verificación de integridad.
- [docs/DIRECCION-DE-ARTE.md](docs/DIRECCION-DE-ARTE.md) — sistema visual, motion, accesibilidad, rendimiento y limitaciones conocidas.
- [ASSET_LICENSES.md](ASSET_LICENSES.md) — licencias de cada recurso.

## Estado del contenido

- **Proyectos:** los 6 casos son **demostrativos**, marcas ficticias por industria (restaurante, panadería, barbería, salón de belleza, contadores, taller), marcados como tales en todo el sitio.
- **Fotos de Andrea y Juan:** retratos reales (`assets-src/`).
- **Biografías, correo, WhatsApp y redes:** no se inventaron; se muestran como "por configurar" hasta definir las variables de entorno.
- **Política de privacidad:** plantilla para revisar con un asesor legal.

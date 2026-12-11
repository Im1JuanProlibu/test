# Cómo actualizar el contenido

Todo el contenido vive en archivos TypeScript tipados: si falta un campo o una
imagen no existe, `pnpm typecheck` y `pnpm build` lo detectan.

## Datos de contacto y redes

Se leen de variables de entorno públicas (ver `.env.example`). Mientras estén
vacías el sitio muestra "por configurar" — **no se inventa ningún dato**.

| Variable                                                                    | Dónde aparece                                                             |
| --------------------------------------------------------------------------- | ------------------------------------------------------------------------- |
| `NEXT_PUBLIC_SITE_URL`                                                      | canonical, Open Graph, sitemap, robots, JSON-LD                           |
| `NEXT_PUBLIC_CONTACT_EMAIL`                                                 | contacto, menú, footer, privacidad, alternativa del formulario            |
| `NEXT_PUBLIC_WHATSAPP_NUMBER`                                               | botón WhatsApp (`wa.me` con mensaje inicial). Solo dígitos con indicativo |
| `NEXT_PUBLIC_INSTAGRAM_URL`, `_LINKEDIN_URL`, `_BEHANCE_URL`, `_TIKTOK_URL` | menú, contacto, footer, JSON-LD `sameAs`                                  |
| `NEXT_PUBLIC_TURNSTILE_SITE_KEY`                                            | widget antispam del formulario                                            |

En local van en `.env.local`; en Cloudflare se definen como variables de build
(ver [DESPLIEGUE.md](DESPLIEGUE.md)). Como son públicas, quedan incrustadas en el
HTML al compilar: **cambiar una exige volver a hacer build**.

## Textos generales

- Nombre, eslogan y descripción SEO: `src/config/site.ts`.
- Navegación: `src/config/navigation.ts`.
- Textos de cada sección del home: `src/components/sections/*.tsx` (hero,
  manifesto, services, industry-finder, methodology, about, contact).
- Páginas internas: `src/app/<ruta>/page.tsx` (título, bajada y metadata).

## Servicios

`src/data/services.ts` — 8 entradas con `slug` (ancla en `/servicios#slug`),
título, frase corta, descripción, entregables e imagen.

## Proyectos

`src/data/projects.ts`. Los 6 actuales son **demostrativos** (`demo: true`): se
marcan con la etiqueta "Demo" en tarjetas, índice, caso de estudio y OG.

Son marcas **ficticias** por industria, pensadas para los sectores de los
prospectos (Bogotá, Sabana y Tunja), para enviar a cada prospecto el caso de su
sector:

| Caso           | Industria                            | Enlace                      |
| -------------- | ------------------------------------ | --------------------------- |
| Brasa Sabanera | Restaurantes campestres y asaderos   | `/proyectos/brasa-sabanera` |
| Miga           | Panaderías, pastelerías y cafés      | `/proyectos/miga`           |
| Filo           | Barberías                            | `/proyectos/filo`           |
| Raíz           | Peluquerías, uñas y estética         | `/proyectos/raiz`           |
| Cifra          | Contadores y servicios profesionales | `/proyectos/cifra`          |
| Torque         | Talleres automotrices                | `/proyectos/torque`         |

El selector **«Encuentra tu industria»** (portada y `/proyectos`) sale de esos
mismos objetos: `industry` (nombre e ícono de la opción) y `pitch` (frase corta).
Cada opción abre directamente el caso de esa industria; agregar un caso con esos
campos agrega una opción al selector.

**Páginas de muestra** (`public/demos/`): una web navegable por industria, con
la misma marca ficticia del caso, más un índice (`/demos/index.html`) que las
filtra por lo que hacen (agendar, pedidos, cotizar, fidelizar).

| Archivo | Marca | Interacciones |
| --- | --- | --- |
| `restaurante.html` | Brasa Sabanera | menú por pestañas con pedido, reservas, cotizador de eventos, cómo llegar |
| `panaderia.html` | Miga | horno en vivo, carrito con domicilio, torta a la medida |
| `barberia.html` | Filo | agenda en 4 pasos con barbero, galería filtrable, tarjeta de sellos |
| `peluqueria.html` | Raíz | arma tu cita (precio según largo), simulador de color, test de cabello, reservas |
| `contadores.html` | Cifra | diagnóstico, calendario de vencimientos por NIT, planes mensual/anual, formulario |
| `taller.html` | Torque | cotizador, estado del carro por código (`DEMO20`, `TQ-1234`), aprobar presupuesto, recordatorio de aceite |

Comparten un kit en `public/demos/kit/` (`demo.css` con los componentes y
`demo.js`, que expone `window.Demo`: días, horario abierto/cerrado, toast,
lightbox, comparador, contadores y la vista previa de WhatsApp). Cada página
define su tema con variables CSS en `:root` y su tipografía (`--display`), con
fuentes OFL en `kit/fonts/`. El kit además anima los titulares palabra por
palabra, destapa las fotos con `data-reveal`, y suma barra de progreso, parallax
(`data-parallax`), inclinación 3D (`data-tilt`), textura (`<body data-grain>`)
y una intro corta con la marca (`<body data-intro="Marca">`); todo se desactiva
con «reducir movimiento». Las imágenes se cargan con
`<img data-img="nombre">` desde `public/images/` (las `demo-*` están en
`scripts/assets.manifest.mjs`) y los videos desde `public/videos/`, con rutas
relativas para que funcionen con cualquier `basePath`.

Todo es simulado: nada se guarda ni se envía, y los «mensajes de WhatsApp» son
una vista previa que lo dice. Llevan `noindex` para que los buscadores no las
muestren como negocios reales. Se enlazan con el campo `sample` del proyecto: el
selector de industria y el botón «Ver la página de muestra» de cada caso abren
esa página en una pestaña nueva.

Ninguna usa nombres ni datos de negocios reales (se verificó contra la lista de
prospectos). Fotos de Unsplash y videos de Mixkit (ver `ASSET_LICENSES.md`).

Para publicar un proyecto real:

1. Copia un objeto, cambia `slug`, `title`, `client`, `year`, `category`,
   `services`, `summary` y pon `demo: false`.
2. Añade sus imágenes al manifiesto (ver más abajo) y úsalas en `cover` y en los
   bloques.
3. `blocks` admite: `text` (título + cuerpo), `image` (`layout: 'full' | 'offset'`),
   `video` y `pair` (dos imágenes).
4. Elimina los proyectos demo cuando ya no hagan falta.
5. `pnpm og:generate` para crear su imagen Open Graph (`public/og/<slug>.jpg`).

Las rutas `/proyectos/<slug>` se generan solas (`generateStaticParams`).

## Fundadores (Andrea y Juan)

`src/data/founders.ts`. Retratos **reales** (`assets-src/andrea.png` y
`assets-src/juan.png`, blanco y negro, 3:4), nombre completo, cargo, biografía y
frase personal escritos por ellos. El encabezado de la sección del equipo
(«Dos mentes. Una misma visión.» + texto) está en `teamIntro`, en el mismo
archivo, y se usa en el inicio y en `/nosotros`. Para cambiar una foto:

1. Reemplaza el original en `assets-src/` (mejor en vertical 3:4, la sección
   recorta a esa proporción).
2. Si cambia el nombre del archivo, actualiza `file` en `scripts/assets.manifest.mjs`
   (opcional: `credit: 'Nombre del fotógrafo'`).
3. `pnpm assets:fetch --force` → genera AVIF/WebP y actualiza `ASSET_LICENSES.md`.
4. Para cambiar textos, edita `fullName`, `role`, `bio` o `quote` en `founders.ts`
   (la frase va sin comillas: se añaden al mostrarla).
5. `instagram` y `vsco` son el usuario sin @, `linkedin` la parte tras `/in/` y `website`
   la URL completa del portafolio personal (los enlaces
   se arman sin parámetros de rastreo; `null` si no hay).

La foto de los dos juntos (`assets-src/equipo.png`, recurso `team-together`) va
en `/nosotros`, en la columna «Cómo pensamos».

## Imágenes y videos

Todos los recursos están declarados en `scripts/assets.manifest.mjs` y se
optimizan con `pnpm assets:fetch`:

- Imágenes → `public/images/<name>-{800,1600}.{avif,webp}` + color y blur de carga.
- Videos (Mixkit) → MP4 H.264 de 10 s, 960 px, sin audio + póster WebP.
- Metadatos → `src/data/generated/media.json` (no editar a mano).
- Licencias → `ASSET_LICENSES.md` (no editar a mano la tabla de fotos/videos).

Para cambiar una foto de banco, sustituye su `id` de Unsplash (la parte final de
la URL de la foto) y ejecuta el script. Evita fotos Unsplash+ (el script las
rechaza). Para videos, cambia `slug`/`mixkitId` de Mixkit.

El script cachea metadatos en `scripts/.asset-cache.json` y solo descarga lo
que cambió. Unsplash limita la frecuencia de peticiones: si responde 429, espera
unos minutos y reintenta.

## Imagen fallback del Hero y Open Graph

Con el sitio corriendo en local (`pnpm dev`):

```bash
pnpm og:generate --hero http://localhost:3000/
```

Regenera `public/og.jpg`, `public/og/*.jpg`, `src/app/icon.svg`,
`apple-icon.png`, `favicon.ico` y `public/images/hero-fallback.webp` (captura de
la escena 3D sin textos, usada sin WebGL, en equipos de bajo consumo o con
renderizado por software).

## Política de privacidad

`src/app/privacidad/page.tsx` es una **plantilla**. Debe revisarla un asesor
legal según el país de operación antes del lanzamiento.

# Dirección de arte, motion y calidad

## Concepto

**THE NEXT VERSION.** El sitio se comporta como una marca que se actualiza: el
cuadro neón del logo es el "cursor" de la evolución. Aparece en el preloader,
se convierte en cursor, en viñetas, en el cubo 3D del hero, en las máscaras
de transición y en los indicadores de sección.

De las referencias se tomaron **principios**, no diseños:

- _Lusion_: una escena 3D protagonista que reacciona al cursor y al scroll.
- _Lando Norris_: ritmo editorial, tipografía monumental y energía de color.
- _Obys / Source Unknown_: transiciones con máscaras, crudeza técnica, labels mono.

## Sistema visual

| Rol         | Color                     | Uso                                   |
| ----------- | ------------------------- | ------------------------------------- |
| Fondo       | Digital Black `#100D16`   | base oscura                           |
| Superficie  | Graphite `#1C1C1C`        | fichas, header, tarjetas              |
| Profundidad | Deep Purple `#2D0A5C`     | gradientes, sombras de escena         |
| Acento      | Electric Purple `#7C3AED` | resaltados, 2.0 en 3D, transiciones   |
| Energía     | Neon Lime `#C8FF00`       | CTA, cuadro de marca, contacto        |
| Pausa       | Warm Cream `#F5EFE6`      | manifiesto, nosotros, páginas legales |
| Secundario  | Muted Lavender `#B9B0C6`  | base de los textos secundarios        |

Los textos secundarios usan variantes ajustadas para cumplir WCAG AA
(`--c-muted-on-dark` 7,1:1, `--c-muted-on-light` 6,6:1, `--c-violet-on-dark` 5,9:1).

- **Tipografía:** Space Grotesk (display), Manrope (texto), Space Mono (labels
  técnicos). Escala fluida con `clamp()` en `src/styles/tokens.css`.
- **Chaflán:** las esquinas cortadas (`.chamfer`) derivan del "0" del logo.
- **Retícula:** 4 / 8 / 12 columnas, `--gutter` fluido, ancho máximo 1760 px.
- **Grano:** textura de ruido SVG animada a muy baja opacidad.

## Motion design system

Tokens en `src/config/motion.ts` (y espejo CSS en `tokens.css`):

| Token                | Valor                     |
| -------------------- | ------------------------- |
| Hero                 | 1.2 s                     |
| Texto                | 0.8 s                     |
| Transición de página | ~1.8 s (cubrir 0.55 s)    |
| Menú                 | 0.7 s                     |
| Botón                | 0.3 s                     |
| Hover de proyecto    | 0.5 s                     |
| Scrub                | 0.6                       |
| Easing principal     | `expo.out` / `expo.inOut` |

Coreografía:

1. **Preloader** (una vez por sesión, `src/components/preloader/`), una sola
   timeline de GSAP sobre fondo `#000`:
   - **01 Inicialización (0,4 s):** bloques blancos y algún morado se encienden
     y apagan con suavidad alrededor del centro (Canvas 2D).
   - **02 Pixel Loading (0,6 s + carga):** los píxeles viajan por la retícula
     (movimiento cuantizado) y forman LOADING (matriz 5×7). El progreso es
     REAL: las columnas pasan de gris a blanco a medida que terminan fuentes,
     imágenes prioritarias y el primer frame de la escena WebGL; la columna
     del frente se marca en neón. Brillo sutil en píxeles sueltos mientras espera.
   - **03 Pixel Dissolve (0,45 s):** LOADING se desintegra píxel a píxel.
   - **04 Revelación del logo (0,65 s, solapada 0,2 s):** el SVG ORIGINAL se
     descubre con un `clip-path` de bloques que nace en el cuadro neón; un
     frente de píxeles del color exacto de cada zona (crema o neón) anticipa la
     máscara. Los vectores nunca se tocan.
   - **Presentación (0,4 s)** del logo completo.
   - **05 Pixel Wipe (0,8 s):** un frente cuadrado de bloques (distancia de
     Chebyshev desde el cuadro neón) recorta la capa negra y descubre el Hero;
     el borde se ilumina en neón y morado.
   - **06 Hero:** a los 0,1 s del wipe arrancan la escena 3D, el título,
     la navegación, el cursor y Lenis, bajo los bloques.
   - Salida segura a los 8 s si un recurso no responde (y a los 12 s desde el
     script inicial si la app no llegara a arrancar). Movimiento reducido:
     LOADING estático → logo por fundido corto → página.
   - Total con caché ≈ 3,2 s; en red lenta se prolonga solo la fase 02.
2. **Hero:** título por caracteres con máscara; escena 3D que responde a
   puntero y scroll. En escritorio queda fijado (pin) mientras el título se abre
   y una máscara crema con chaflán crece hasta cubrir la pantalla → Manifiesto.
3. **Manifiesto:** las palabras se rellenan con el scroll; "transformar." recibe
   un bloque violeta.
4. **Servicios:** lista editorial; al pasar el cursor, el título activo se
   ilumina en neón y se desplaza con el cuadro de la marca; el resto se atenúa.
   Sin imágenes flotantes (en táctil, miniatura por fila).
5. **Proyectos:** recorrido horizontal fijado con parallax por tarjeta; video en
   hover; cursor "VER PROYECTO".
6. **Metodología:** pin sin _snap_ (cada etapa tiene una pausa) y el 2.0 que
   se construye: 01 píxeles sueltos y escaneo · 02 los píxeles van al contorno
   del logo y aparecen guías · 03 se rellena · 04 llega el cuadro verde. Una
   etiqueta de versión acompaña: 0.1 → 0.5 → 1.0 → 2.0.
7. **Transiciones de página (mismo lenguaje que el preloader):** un frente de
   bloques negros con borde neón/morado nace donde se hizo clic y cubre la
   pantalla; el destino se escribe en píxeles (fuente 5×7 del LOADING) mientras
   la ruta carga; luego el texto se desintegra y los bloques se retiran desde el
   centro. Si la ruta tarda, el texto «respira»; salida segura a los 6 s.

Movimiento reducido (`prefers-reduced-motion`): sin Lenis, sin pins ni parallax,
preloader sin parpadeos ni desplazamientos; los textos aparecen sin desplazamiento y los videos
muestran solo el póster.

## WebGL

- Isotipo "2.0" en 3D: los trazos originales del logo (`logo-data.ts`, sin
  redibujar ni cambiar proporciones) extruidos con `SVGLoader` +
  `ExtrudeGeometry`, en `MeshPhysicalMaterial` violeta metálico con
  iridiscencia. El "2", el "." y el "0" llegan girando en la intro y luego dan
  una vuelta en ola cada ~6 s. Sin modelos ni HDRI externos: el entorno se
  construye con _Lightformers_ de Drei.
- Cubo neón (`RoundedBox`): ocupa el lugar del cuadro verde del logo, flota y
  con el scroll viaja a la cámara. Partículas cuadradas (ShaderMaterial).
- Busto del Manifiesto (`bust-scene.tsx`): busto de mármol CC0 de Poly Haven
  con lentes propios (cristal violeta → neón), sobre un círculo violeta y un
  aro neón en CSS. Llega de medio lado (~55°) y con el scroll queda de frente
  cuando el recuadro está centrado; sigue un poco el cursor. El canvas se monta
  al acercarse, se pausa fuera de pantalla y, sin WebGL, se ve
  `/images/manifesto-bust.webp` (captura del busto de frente).
- `PerformanceMonitor` baja el DPR si caen los fps; el canvas se pausa fuera de
  pantalla (`frameloop: 'never'`).
- **Fallback estático** (`/images/hero-fallback.webp`, captura de la propia
  escena) cuando: no hay WebGL, el renderizador es por software (SwiftShader,
  llvmpipe…), el dispositivo tiene ahorro de datos, ≤ 2 GB de memoria o ≤ 2 núcleos
  (salvo iPhone/iPad, que siempre reportan 2), si la escena no pinta en 6 s o si
  el navegador descarta el contexto WebGL. Nunca va debajo de la escena en uso
  (es transparente y no coincide en cada pantalla: se verían dos 2.0).
  La detección (`src/lib/webgl-support.ts`) se hace una sola vez por visita y
  decide si se monta el busto del Manifiesto.

## Cursor

Cuadro neón de 12 px (rombo en enlaces, cartela «Ver proyecto» en tarjetas).
Sobre fondos neón —contacto, franja del marquee, menú, botones neón— pasa a
**negro** (`data-tone="dark"`): detecta el fondo real bajo el puntero al
mover, al hacer scroll y mientras algo se anima debajo. En los demás fondos
lleva un contorno oscuro fino para no perderse sobre textos o detalles neón.

## Carga y estabilidad visual

**Todas las cargas hablan el idioma del preloader (píxeles cuadrados):**

- **Imágenes:** cada `<Picture>` muestra un **mosaico de píxeles** con los
  colores reales de la imagen (su miniatura ampliada sin suavizado) y, al
  cargar, la imagen se **revela por bloques** cuando entra en pantalla
  (`src/lib/pixel-reveal.ts` + `PixelImageReveal`, un solo listener global).
  Las prioritarias (LCP) de la carga inicial nunca se ocultan; tras una
  navegación interna también entran por bloques. Sin JavaScript se ven directamente.
- **Escena 3D del Hero:** aparece por bloques desde el centro cuando está lista
  (o su imagen alternativa), con salida segura a los 8 s.
- **Formulario:** el indicador de envío son nueve bloques que se encienden en
  espiral (`PixelLoader`), junto al texto «Enviando…».
- **Secciones fijadas (pin) en escritorio:** con Lenis activo se fijan por
  `transform` en lugar de `position: fixed`; así el inicio y el final de cada
  pin no cuentan como saltos de layout (CLS medido al recorrer el home: 0,00).
  En táctil se mantiene `fixed`.
- **Texturas WebGL del hover de servicios:** cargador propio con 2 reintentos;
  si una imagen falla, esa fila simplemente no muestra imagen (sin errores).
- **Formulario (estados):** _enviando_, _enviado_ y _error_; corta a los 15 s sin
  respuesta y explica en español si falla la red, el servidor o la configuración.

## Accesibilidad

- HTML semántico, un `h1` por página, `lang="es"`, enlace "Saltar al contenido".
- Foco visible en neón; menú con `role="dialog"`, foco atrapado, Escape y
  retorno del foco; el resto de la página queda `inert` mientras está abierto.
- SplitText conserva el texto completo para lectores de pantalla (aria-label
  solo en encabezados).
- Las animaciones de aparición usan `opacity` (no `visibility`) para que el
  contenido siga en el árbol de accesibilidad antes de hacer scroll.
- Formulario con etiquetas, `aria-invalid`, `aria-describedby`, foco en el
  primer error y mensajes con `role="alert"`.
- Cursor personalizado solo con puntero fino; los elementos táctiles mantienen
  su comportamiento nativo.

## Resultados medidos (Lighthouse 13.7, build estático local)

Medido el 9 de diciembre de 2026 contra `out/` servido localmente con Chrome
headless (sin GPU). Informes JSON en `lighthouse/` (no versionados).

| Ruta                | Rend. escritorio | Rend. móvil | Accesibilidad | Buenas prácticas | SEO |
| ------------------- | ---------------- | ----------- | ------------- | ---------------- | --- |
| `/`                 | 94               | 73          | 100           | 100              | 100 |
| `/proyectos`        | 100              | 98          | 100           | 100              | 100 |
| `/proyectos/<caso>` | 100              | 98          | 100           | 100              | 100 |
| `/servicios`        | 100              | 95          | 100           | 100              | 100 |
| `/nosotros`         | 100              | 96          | 100           | 100              | 100 |
| `/contacto`         | 100              | 98          | 100           | 100              | 100 |
| `/privacidad`       | 100              | 97          | 100           | 100              | 100 |

Notas honestas sobre estas cifras:

- **Home móvil 73:** el LCP _simulado_ (9,3 s) incluye la intro del preloader,
  que es parte del concepto y solo ocurre en la primera visita de la sesión.
  El LCP _observado_ en la misma prueba fue 2,4 s.
- Chrome headless no tiene GPU, por lo que Lighthouse ve el **fallback estático**
  del hero, no la escena 3D. En un equipo con GPU la escena 3D agrega trabajo
  real de GPU que estas cifras no reflejan.
- Son mediciones de laboratorio en local; los valores en producción
  (Cloudflare, red real) pueden variar.

## Pruebas automáticas

`pnpm test` (Playwright, 54 pruebas, escritorio + Pixel 7): todas las rutas
cargan sin errores de consola/hidratación, metadatos y canonical presentes,
404, sitemap/robots/JSON-LD, preloader una vez por sesión, menú (foco y
Escape), navegación con transición, validación accesible del formulario,
movimiento reducido y **ausencia de scroll horizontal** en 1920, 1440, 1280,
1024, 768, 430, 390, 375 y 320 px. Además: CLS < 0,1 al recorrer con la rueda
las secciones fijadas, mensajes del formulario ante fallo de red / 503 / 500 y
placeholder + fundido de imágenes con red lenta. Preloader: fases en orden,
`viewBox` y proporción del logo intactos, navegación oculta hasta el Hero,
salida segura con un recurso colgado y versión de movimiento reducido. Cargas
en píxeles: la transición usa el canvas y se retira, y ninguna imagen visible
queda enmascarada al recorrer la página.

## Limitaciones conocidas

- **Figma:** la API/MCP de Figma alcanzó el límite del plan Starter; el logo se
  extrajo desde la app web de Figma (exportación de vectores) y se verificó por
  hash. El resto del archivo (storyboard y estilos) se usó como referencia visual.
- **Bancos de imágenes:** Unsplash limita las peticiones (HTTP 429) y Pexels
  bloquea clientes automatizados; el material actual proviene de Unsplash
  (fotos) y Mixkit (videos). Todo es provisional y está registrado en
  `ASSET_LICENSES.md`.
- **Aviso `THREE.Clock`:** React Three Fiber 9.8 (última estable) usa
  internamente `THREE.Clock`, que three r187 marca como obsoleto. Ese único
  aviso se filtra en `src/components/webgl/three-console.ts` (el resto de
  mensajes de three se mantiene). Retirar el filtro al actualizar a R3F 10.
- **Contenido pendiente:** biografías, fotos reales de Andrea y Juan, proyectos
  reales, correo, WhatsApp y redes. El sitio no inventa ninguno de estos datos.
- **Formulario:** necesita configurar Resend (+ Turnstile recomendado) para
  enviar; hasta entonces responde con un mensaje claro y ofrece el correo.
- **Privacidad:** texto plantilla pendiente de revisión legal.

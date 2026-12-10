# Despliegue en Cloudflare (plan gratuito)

## Arquitectura

```
Navegador ──► Cloudflare (CDN)
                ├── /api/contact  ──► Worker (worker/index.ts) ──► Turnstile + Resend
                └── todo lo demás ──► Static Assets (out/)  ← gratis e ilimitado
```

- `next build` genera HTML/CSS/JS/imágenes estáticos en `out/` (`output: 'export'`).
- `wrangler.jsonc` publica `out/` como **Workers Static Assets**. Solo `/api/*`
  ejecuta el Worker (`run_worker_first`); el resto se sirve sin invocarlo.
- `html_handling: auto-trailing-slash` resuelve `/proyectos` → `proyectos.html`;
  `not_found_handling: 404-page` sirve `404.html` con estado 404.
- No se usa OpenNext: no hay renderizado en servidor; el único código dinámico
  es el formulario y cabe en un Worker de ~5 KB.

Costo: Workers Free (100.000 invocaciones/día al Worker; las peticiones a
archivos estáticos no cuentan). Turnstile y Resend tienen plan gratuito. El
único gasto es el dominio (Cloudflare Registrar lo vende a precio de costo).
Revisa los límites vigentes en la documentación de cada servicio.

## 1. Primer despliegue (subdominio workers.dev)

```bash
pnpm install
pnpm exec wrangler login          # abre el navegador para autorizar tu cuenta
cp .env.example .env.production   # completa NEXT_PUBLIC_* (ver abajo)
pnpm deploy                       # = pnpm build && wrangler deploy
```

Wrangler muestra la URL: `https://dos-punto-cero-web.<tu-subdominio>.workers.dev`.

> Las variables `NEXT_PUBLIC_*` se incrustan **al compilar**. Con `pnpm deploy`
> desde tu equipo se leen de `.env.production` / `.env.local`. Si conectas el
> repositorio a **Workers Builds** (despliegue automático desde Git), defínelas en
> _Workers & Pages → dos-punto-cero-web → Settings → Build → Variables_, con
> comando de build `pnpm build` y de despliegue `pnpm exec wrangler deploy`.

## 2. Dominio

### Opción A — comprar en Cloudflare Registrar

1. Dashboard → **Domain Registration → Register Domains** → busca y compra.
2. El dominio queda automáticamente con DNS de Cloudflare.

### Opción B — dominio comprado en otro registrador

1. Dashboard → **Add a domain** → plan **Free**.
2. Copia los dos nameservers que indica Cloudflare y reemplázalos en tu
   registrador. La propagación suele tardar de minutos a pocas horas.

### Conectar el dominio al Worker

En `wrangler.jsonc` descomenta y ajusta:

```jsonc
"routes": [
  { "pattern": "tu-dominio.com", "custom_domain": true },
  { "pattern": "www.tu-dominio.com", "custom_domain": true }
]
```

y vuelve a ejecutar `pnpm deploy`. Cloudflare crea los registros DNS y el
certificado SSL automáticamente (también se puede hacer en _Worker → Settings →
Domains & Routes → Add → Custom domain_).

Para una sola versión canónica (recomendado `www` o sin `www`, no ambas):
_Rules → Redirect Rules → plantilla "Redirect from WWW to root"_ (o al revés), y
usa esa misma forma en `NEXT_PUBLIC_SITE_URL`.

Después: pon `NEXT_PUBLIC_SITE_URL=https://www.tu-dominio.com` y vuelve a
desplegar (canonical, sitemap, robots y Open Graph usan ese valor).

## 3. Formulario de contacto

Sin configurar, el formulario responde _"El formulario aún no está conectado.
Escríbenos directamente por correo."_ (HTTP 503) y ofrece el correo como
alternativa. Para activarlo:

### Turnstile (antispam, gratis)

1. Dashboard → **Turnstile → Add widget** → hostnames: tu dominio y el
   subdominio `workers.dev`; modo **Managed**.
2. Clave pública → `NEXT_PUBLIC_TURNSTILE_SITE_KEY` (variable de build).
3. Clave secreta → `pnpm exec wrangler secret put TURNSTILE_SECRET_KEY`.

Si solo se define una de las dos, el formulario fallará la verificación:
configura ambas o ninguna.

### Resend (envío de correo)

1. Crea una cuenta en resend.com → **Domains → Add domain** (tu dominio).
2. Copia los registros DNS que muestra Resend (SPF/DKIM, TXT y MX del
   subdominio que indique) en _Cloudflare → DNS → Records_, en modo **DNS only**.
   Espera a que Resend marque el dominio como _Verified_.
3. **API Keys → Create** con permiso _Sending access_ solo para ese dominio.
4. Secretos del Worker:

```bash
pnpm exec wrangler secret put RESEND_API_KEY
pnpm exec wrangler secret put CONTACT_FROM_EMAIL   # ej. "2.0 Web <web@tu-dominio.com>"
pnpm exec wrangler secret put CONTACT_TO_EMAIL     # buzón que recibe (admite varios separados por coma)
```

Opcional: `ALLOWED_ORIGIN` (`https://www.tu-dominio.com`) para rechazar envíos
desde otros orígenes.

### Recibir correo en tu dominio (opcional, gratis)

_Email → Email Routing_ reenvía `hola@tu-dominio.com` a un buzón existente
(Gmail, etc.). Si lo usas, ese es un buen valor para `NEXT_PUBLIC_CONTACT_EMAIL`
y `CONTACT_TO_EMAIL`.

### Probar en local

```bash
cp .dev.vars.example .dev.vars   # completa los secretos de prueba
pnpm preview                     # build + wrangler dev en http://localhost:8787
```

Turnstile ofrece claves de prueba oficiales (siempre aprueban) para desarrollo.

## 4. R2 (opcional)

No hace falta hoy: los videos pesan 5,8 MB en total y el límite de Static
Assets es 25 MiB por archivo. Si en el futuro se publican videos largos:

1. _R2 → Create bucket_ (p. ej. `dos-punto-cero-media`).
2. _Settings → Public access → Custom domain_ → `media.tu-dominio.com`.
3. Sube los MP4 y cambia las rutas `src` en `src/data/generated/media.json`
   (o adapta `scripts/fetch-assets.mjs` para escribir la URL de R2).

## 5. Operación

- Ver despliegues y volver atrás: _Worker → Deployments_ o
  `pnpm exec wrangler rollback`.
- Logs del Worker en vivo: `pnpm exec wrangler tail` (observability está activa
  en `wrangler.jsonc`).
- Antes de cada despliegue:

```bash
pnpm lint && pnpm typecheck && pnpm build && pnpm test
```

## 6. GitHub Pages (vista previa pública)

El repositorio incluye `.github/workflows/pages.yml`: cada push a `main`
construye el sitio y lo publica en GitHub Pages
(`https://<usuario>.github.io/<repositorio>/`).

- Como sitio de proyecto vive bajo `/<repositorio>`. El workflow pasa ese
  prefijo en `NEXT_PUBLIC_BASE_PATH` (y la URL en `NEXT_PUBLIC_SITE_URL`);
  Next lo aplica a enlaces y `/_next/`, y `withBase()` (`src/lib/base-path.ts`)
  a imágenes, videos y texturas. Sin la variable (Cloudflare, dominio propio)
  no hay prefijo.
- Requisito único: _Settings → Pages → Source: GitHub Actions_.
- **Limitación:** GitHub Pages solo sirve archivos estáticos; no ejecuta el
  Worker, así que el formulario de contacto muestra su mensaje de error. Para
  que envíe, despliega en Cloudflare (secciones 1–3).
- Para probar el build con prefijo en local:
  `NEXT_PUBLIC_BASE_PATH=/test pnpm build` y sirve `out/` bajo `/test`.

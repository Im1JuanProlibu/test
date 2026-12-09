/**
 * Cloudflare Worker — 2.0 by Andrea y Juan
 *
 * Sirve el sitio estático (out/) mediante el binding ASSETS y atiende un único
 * endpoint dinámico: POST /api/contact.
 *   1. Valida y sanea los campos del formulario.
 *   2. Descarta bots con un honeypot (`website`) y, si TURNSTILE_SECRET_KEY
 *      está definido, verifica el token de Cloudflare Turnstile.
 *   3. Envía el mensaje por Resend si RESEND_API_KEY, CONTACT_TO_EMAIL y
 *      CONTACT_FROM_EMAIL están configurados. Si no, responde 503 con un
 *      mensaje claro (el formulario ofrece entonces el correo como alternativa).
 *
 * Secretos: `wrangler secret put NOMBRE` (producción) o `.dev.vars` (local).
 */

interface AssetsBinding {
  fetch(request: Request): Promise<Response>;
}

interface Env {
  ASSETS: AssetsBinding;
  TURNSTILE_SECRET_KEY?: string;
  RESEND_API_KEY?: string;
  CONTACT_TO_EMAIL?: string;
  CONTACT_FROM_EMAIL?: string;
  /** Origen permitido para el formulario (opcional, p. ej. https://www.tu-dominio.com) */
  ALLOWED_ORIGIN?: string;
}

type Payload = Record<string, unknown>;

const json = (status: number, body: { ok: boolean; message: string }) =>
  new Response(JSON.stringify(body), {
    status,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'no-store',
      'X-Content-Type-Options': 'nosniff',
    },
  });

const str = (v: unknown, max: number) =>
  typeof v === 'string' ? v.replace(/\s+/g, ' ').trim().slice(0, max) : '';

const multiline = (v: unknown, max: number) =>
  typeof v === 'string' ? v.replace(/\r\n/g, '\n').trim().slice(0, max) : '';

const escapeHtml = (s: string) =>
  s.replace(
    /[&<>"']/g,
    (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]!,
  );

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

async function verifyTurnstile(secret: string, token: string, ip: string | null) {
  const body = new FormData();
  body.append('secret', secret);
  body.append('response', token);
  if (ip) body.append('remoteip', ip);
  const res = await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify', {
    method: 'POST',
    body,
  });
  const data = (await res.json()) as { success?: boolean };
  return data.success === true;
}

async function handleContact(request: Request, env: Env): Promise<Response> {
  if (request.method !== 'POST') {
    return new Response('Method Not Allowed', { status: 405, headers: { Allow: 'POST' } });
  }

  if (env.ALLOWED_ORIGIN) {
    const origin = request.headers.get('Origin');
    if (origin && origin !== env.ALLOWED_ORIGIN) {
      return json(403, { ok: false, message: 'Origen no permitido.' });
    }
  }

  const length = Number(request.headers.get('Content-Length') ?? 0);
  if (length > 20_000) return json(413, { ok: false, message: 'El mensaje es demasiado largo.' });

  let data: Payload;
  try {
    data = (await request.json()) as Payload;
  } catch {
    return json(400, { ok: false, message: 'Solicitud inválida.' });
  }

  // Honeypot: los humanos no ven este campo. Respondemos "ok" para no dar pistas.
  if (str(data.website, 200)) return json(200, { ok: true, message: 'Mensaje enviado.' });

  const name = str(data.name, 120);
  const email = str(data.email, 200);
  const company = str(data.company, 160);
  const service = str(data.service, 120);
  const message = multiline(data.message, 5000);
  const consent = Boolean(data.consent);

  if (name.length < 2 || !EMAIL_RE.test(email) || message.length < 10 || !consent) {
    return json(422, { ok: false, message: 'Revisa los campos del formulario.' });
  }

  if (env.TURNSTILE_SECRET_KEY) {
    const token = str(data['cf-turnstile-response'], 4096);
    const ok = token
      ? await verifyTurnstile(
          env.TURNSTILE_SECRET_KEY,
          token,
          request.headers.get('CF-Connecting-IP'),
        )
      : false;
    if (!ok)
      return json(403, {
        ok: false,
        message: 'No pudimos verificar que eres humano. Inténtalo de nuevo.',
      });
  }

  if (!env.RESEND_API_KEY || !env.CONTACT_TO_EMAIL || !env.CONTACT_FROM_EMAIL) {
    return json(503, {
      ok: false,
      message: 'El formulario aún no está conectado. Escríbenos directamente por correo.',
    });
  }

  const rows: Array<[string, string]> = [
    ['Nombre', name],
    ['Correo', email],
    ['Empresa', company || '—'],
    ['Servicio', service || '—'],
  ];
  const text = `${rows.map(([k, v]) => `${k}: ${v}`).join('\n')}\n\n${message}`;
  const html = `<h2 style="font-family:sans-serif">Nuevo mensaje desde el sitio web</h2>
<table style="font-family:sans-serif;font-size:14px">${rows
    .map(
      ([k, v]) =>
        `<tr><td style="padding:4px 12px 4px 0;color:#666">${k}</td><td>${escapeHtml(v)}</td></tr>`,
    )
    .join('')}</table>
<p style="font-family:sans-serif;font-size:14px;white-space:pre-wrap">${escapeHtml(message)}</p>`;

  const res = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${env.RESEND_API_KEY}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      from: env.CONTACT_FROM_EMAIL,
      to: env.CONTACT_TO_EMAIL.split(',').map((s) => s.trim()),
      reply_to: email,
      subject: `Nuevo contacto web — ${name}${company ? ` (${company})` : ''}`,
      text,
      html,
    }),
  });

  if (!res.ok) {
    console.error('Resend error', res.status, await res.text());
    return json(502, { ok: false, message: 'No pudimos enviar el mensaje. Inténtalo más tarde.' });
  }

  return json(200, { ok: true, message: '¡Gracias! Te responderemos pronto.' });
}

const worker = {
  async fetch(request: Request, env: Env): Promise<Response> {
    const url = new URL(request.url);
    if (url.pathname === '/api/contact') return handleContact(request, env);
    if (url.pathname.startsWith('/api/'))
      return json(404, { ok: false, message: 'No encontrado.' });
    return env.ASSETS.fetch(request);
  },
};

export default worker;

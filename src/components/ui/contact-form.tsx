'use client';

import { Check, LoaderCircle } from 'lucide-react';
import Link from 'next/link';
import Script from 'next/script';
import { useId, useRef, useState } from 'react';
import { siteConfig } from '@/config/site';
import { services } from '@/data/services';
import { cn } from '@/lib/utils';
import { Button } from './button';

type Status = 'idle' | 'sending' | 'success' | 'error';
type Errors = Partial<Record<'name' | 'email' | 'message' | 'consent', string>>;

declare global {
  interface Window {
    turnstile?: { reset: (widget?: string) => void };
  }
}

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

function validate(data: FormData): Errors {
  const errors: Errors = {};
  const name = String(data.get('name') ?? '').trim();
  const email = String(data.get('email') ?? '').trim();
  const message = String(data.get('message') ?? '').trim();
  if (name.length < 2) errors.name = 'Cuéntanos tu nombre.';
  if (!EMAIL_RE.test(email)) errors.email = 'Escribe un correo válido.';
  if (message.length < 10) errors.message = 'Cuéntanos un poco más (mínimo 10 caracteres).';
  if (!data.get('consent')) errors.consent = 'Necesitamos tu autorización para responderte.';
  return errors;
}

/**
 * Formulario de contacto. Envía JSON a /api/contact (Cloudflare Worker con
 * Turnstile + Resend). Si el servicio no está configurado, ofrece el correo
 * como alternativa. Validación accesible: aria-invalid, mensajes asociados y
 * foco al primer error.
 */
export function ContactForm({ tone = 'lime' }: { tone?: 'lime' | 'cream' }) {
  const id = useId();
  const formRef = useRef<HTMLFormElement>(null);
  const [status, setStatus] = useState<Status>('idle');
  const [errors, setErrors] = useState<Errors>({});
  const [serverMessage, setServerMessage] = useState('');
  const [notConfigured, setNotConfigured] = useState(false);
  const siteKey = siteConfig.turnstileSiteKey;

  const onSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = e.currentTarget;
    const data = new FormData(form);
    const found = validate(data);
    setErrors(found);
    if (Object.keys(found).length) {
      const first = Object.keys(found)[0];
      form.querySelector<HTMLElement>(`[name="${first}"]`)?.focus();
      return;
    }
    setStatus('sending');
    setServerMessage('');
    setNotConfigured(false);
    // Sin respuesta en 15 s se aborta: el botón nunca se queda en «Enviando…».
    const controller = new AbortController();
    const timer = window.setTimeout(() => controller.abort(), 15_000);
    try {
      let res: Response;
      try {
        res = await fetch(siteConfig.contactEndpoint, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(Object.fromEntries(data.entries())),
          signal: controller.signal,
        });
      } catch {
        throw new Error(
          controller.signal.aborted
            ? 'El servidor tardó demasiado en responder. Inténtalo de nuevo en un momento.'
            : 'No hay conexión con el servidor. Revisa tu conexión a internet e inténtalo de nuevo.',
        );
      }
      const json = (await res.json().catch(() => ({}))) as { ok?: boolean; message?: string };
      if (!res.ok || !json.ok) {
        setNotConfigured(res.status === 503);
        throw new Error(json.message || 'No pudimos enviar el mensaje. Inténtalo de nuevo.');
      }
      setStatus('success');
      setErrors({});
      form.reset();
    } catch (err) {
      setStatus('error');
      setServerMessage(err instanceof Error ? err.message : 'No pudimos enviar el mensaje.');
      window.turnstile?.reset();
    } finally {
      window.clearTimeout(timer);
    }
  };

  const fieldProps = (name: keyof Errors) => ({
    id: `${id}-${name}`,
    name,
    'aria-invalid': errors[name] ? true : undefined,
    'aria-describedby': errors[name] ? `${id}-${name}-error` : undefined,
  });

  const errorText = (name: keyof Errors) =>
    errors[name] ? (
      <p id={`${id}-${name}-error`} className="field__error" role="alert">
        {errors[name]}
      </p>
    ) : null;

  if (status === 'success') {
    return (
      <div className="grid gap-6 py-10" role="status" aria-live="polite">
        <span className="grid size-16 place-items-center bg-black text-lime">
          <Check className="size-8" aria-hidden="true" />
        </span>
        <p className="t-h2">Mensaje recibido.</p>
        <p className="max-w-md">
          Gracias por escribirnos. Te responderemos pronto para hablar de la próxima versión de tu
          marca.
        </p>
        <Button variant="dark" arrow={false} onClick={() => setStatus('idle')} className="w-fit">
          Enviar otro mensaje
        </Button>
      </div>
    );
  }

  return (
    <form
      ref={formRef}
      noValidate
      onSubmit={onSubmit}
      className={cn('grid gap-8', tone === 'lime' ? 'text-black' : 'text-black')}
      aria-describedby={`${id}-note`}
    >
      {siteKey && (
        <Script src="https://challenges.cloudflare.com/turnstile/v0/api.js" strategy="lazyOnload" />
      )}
      <div className="grid gap-8 md:grid-cols-2">
        <div className="field" data-invalid={!!errors.name}>
          <label className="field__label" htmlFor={`${id}-name`}>
            Nombre *
          </label>
          <input
            {...fieldProps('name')}
            className="field__control"
            autoComplete="name"
            placeholder="Tu nombre"
            required
          />
          {errorText('name')}
        </div>
        <div className="field" data-invalid={!!errors.email}>
          <label className="field__label" htmlFor={`${id}-email`}>
            Correo *
          </label>
          <input
            {...fieldProps('email')}
            type="email"
            className="field__control"
            autoComplete="email"
            placeholder="tu@correo.com"
            required
          />
          {errorText('email')}
        </div>
      </div>

      <div className="grid gap-8 md:grid-cols-2">
        <div className="field">
          <label className="field__label" htmlFor={`${id}-company`}>
            Marca o empresa
          </label>
          <input
            id={`${id}-company`}
            name="company"
            className="field__control"
            autoComplete="organization"
            placeholder="Opcional"
          />
        </div>
        <div className="field">
          <label className="field__label" htmlFor={`${id}-service`}>
            ¿Qué necesitas?
          </label>
          <select id={`${id}-service`} name="service" className="field__control" defaultValue="">
            <option value="">Selecciona un servicio</option>
            {services.map((s) => (
              <option key={s.slug} value={s.title}>
                {s.title}
              </option>
            ))}
            <option value="Otro">Otro / aún no lo sé</option>
          </select>
        </div>
      </div>

      <div className="field" data-invalid={!!errors.message}>
        <label className="field__label" htmlFor={`${id}-message`}>
          Cuéntanos sobre tu proyecto *
        </label>
        <textarea
          {...fieldProps('message')}
          className="field__control"
          rows={4}
          placeholder="Objetivos, tiempos, contexto…"
          required
        />
        {errorText('message')}
      </div>

      {/* Honeypot anti-spam: invisible para personas */}
      <div className="visually-hidden" aria-hidden="true">
        <label htmlFor={`${id}-website`}>No completar</label>
        <input id={`${id}-website`} name="website" tabIndex={-1} autoComplete="off" />
      </div>

      <div className="field" data-invalid={!!errors.consent}>
        <label className="flex items-start gap-3 text-sm" htmlFor={`${id}-consent`}>
          <input
            id={`${id}-consent`}
            name="consent"
            type="checkbox"
            value="si"
            className="mt-0.5 size-5 shrink-0 accent-black"
            aria-invalid={errors.consent ? true : undefined}
            aria-describedby={errors.consent ? `${id}-consent-error` : undefined}
          />
          <span>
            Acepto que 2.0 use estos datos para responder mi solicitud, según la{' '}
            <Link href="/privacidad" className="font-semibold underline underline-offset-4">
              política de privacidad
            </Link>
            .
          </span>
        </label>
        {errorText('consent')}
      </div>

      {siteKey && (
        <div
          className="cf-turnstile"
          data-sitekey={siteKey}
          data-theme="light"
          data-language="es"
        />
      )}

      <div className="flex flex-wrap items-center gap-6">
        <Button
          type="submit"
          variant="dark"
          disabled={status === 'sending'}
          arrow={status !== 'sending'}
        >
          {status === 'sending' ? 'Enviando…' : 'Enviar mensaje'}
        </Button>
        {status === 'sending' && (
          <LoaderCircle className="size-5 animate-spin" aria-hidden="true" />
        )}
        <p id={`${id}-note`} className="label">
          * Campos obligatorios
        </p>
      </div>

      <div aria-live="assertive">
        {status === 'error' && (
          <div className="grid gap-2 border-l-4 border-black bg-black/5 p-4" role="alert">
            <p className="font-semibold">{serverMessage}</p>
            {siteConfig.contact.email ? (
              <p>
                También puedes escribirnos a{' '}
                <a className="font-semibold underline" href={`mailto:${siteConfig.contact.email}`}>
                  {siteConfig.contact.email}
                </a>
                .
              </p>
            ) : notConfigured ? (
              <p>El servicio de envío aún no está configurado en este entorno.</p>
            ) : null}
          </div>
        )}
      </div>
    </form>
  );
}

import { SplitReveal } from '@/components/motion/split-reveal';
import { Arrow } from '@/components/ui/arrow';
import { ContactForm } from '@/components/ui/contact-form';
import { SectionLabel } from '@/components/ui/label';
import { siteConfig } from '@/config/site';
import { cn } from '@/lib/utils';

/** Datos de contacto configurables (variables de entorno). */
export function ContactDetails({ className }: { className?: string }) {
  const { email, whatsappUrl } = siteConfig.contact;
  const value = 'font-display text-xl font-semibold md:text-2xl';
  return (
    <div className={cn('grid gap-6', className)}>
      <div>
        <p className="label mb-2">Correo</p>
        {email ? (
          <a
            href={`mailto:${email}`}
            className={cn(value, 'link-line break-all')}
            data-cursor="link"
          >
            {email}
          </a>
        ) : (
          <p className={cn(value, 'opacity-60')}>Por configurar</p>
        )}
      </div>
      <div>
        <p className="label mb-2">WhatsApp</p>
        {whatsappUrl ? (
          <a
            href={whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            className={cn(value, 'inline-flex items-center gap-3')}
            data-cursor="link"
          >
            Escríbenos <Arrow />
          </a>
        ) : (
          <p className={cn(value, 'opacity-60')}>Por configurar</p>
        )}
      </div>
      <div>
        <p className="label mb-3">Redes</p>
        <ul className="flex flex-wrap gap-x-6 gap-y-2 font-display text-base font-semibold md:text-lg">
          {siteConfig.social.map((s) => (
            <li key={s.label}>
              {s.href ? (
                <a
                  href={s.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2"
                >
                  {s.label} <Arrow />
                </a>
              ) : (
                <span className="opacity-60">{s.label}</span>
              )}
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

/**
 * 07 — Contacto: cierre sobre verde neón. En escritorio el título, los datos y
 * el formulario caben juntos en una pantalla: título y datos a la izquierda,
 * formulario a la derecha, todo centrado en el alto de la vista.
 */
export function Contact({ headingLevel = 'h2' }: { headingLevel?: 'h1' | 'h2' }) {
  return (
    <section
      id="contacto"
      className="relative overflow-hidden bg-lime py-(--space-section) text-black lg:flex lg:min-h-svh lg:items-center lg:pt-28 lg:pb-14"
      data-section="07|Contacto"
      aria-labelledby="contacto-title"
    >
      <div className="shell grid w-full gap-14 lg:grid-cols-12 lg:items-center lg:gap-x-10">
        <div className="lg:col-span-5">
          <SectionLabel index="07" className="mb-6" square={false}>
            <span className="flex items-center gap-3">
              <span className="inline-block size-[0.6em] bg-black" aria-hidden="true" />
              Contacto
            </span>
          </SectionLabel>
          <SplitReveal
            as={headingLevel}
            id="contacto-title"
            className="t-display max-w-[11ch] text-[length:clamp(2.6rem,10.5vw,4.5rem)] uppercase lg:text-[length:clamp(3rem,4.6vw,5.5rem)]"
          >
            ¿Listos para evolucionar?
          </SplitReveal>
          <p className="t-lead mt-6 max-w-sm">
            Cuéntanos dónde está tu marca hoy. Nosotros te ayudamos a construir su próxima versión.
          </p>
          <ContactDetails className="mt-8 lg:mt-10" />
        </div>
        <div className="lg:col-span-7">
          <ContactForm />
        </div>
      </div>
    </section>
  );
}

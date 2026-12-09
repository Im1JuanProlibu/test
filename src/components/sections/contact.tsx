import { SplitReveal } from '@/components/motion/split-reveal';
import { Arrow } from '@/components/ui/arrow';
import { ContactForm } from '@/components/ui/contact-form';
import { SectionLabel } from '@/components/ui/label';
import { siteConfig } from '@/config/site';

/** Datos de contacto configurables (variables de entorno). */
export function ContactDetails() {
  const { email, whatsappUrl } = siteConfig.contact;
  return (
    <div className="grid gap-8">
      <div>
        <p className="label mb-2">Correo</p>
        {email ? (
          <a href={`mailto:${email}`} className="t-h3 link-line break-all" data-cursor="link">
            {email}
          </a>
        ) : (
          <p className="t-h3 opacity-60">Por configurar</p>
        )}
      </div>
      <div>
        <p className="label mb-2">WhatsApp</p>
        {whatsappUrl ? (
          <a
            href={whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="t-h3 inline-flex items-center gap-3"
            data-cursor="link"
          >
            Escríbenos <Arrow />
          </a>
        ) : (
          <p className="t-h3 opacity-60">Por configurar</p>
        )}
      </div>
      <div>
        <p className="label mb-3">Redes</p>
        <ul className="flex flex-wrap gap-x-6 gap-y-2 font-display text-lg font-semibold">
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
 * 07 — Contacto: cierre de alto impacto sobre verde neón.
 */
export function Contact({ headingLevel = 'h2' }: { headingLevel?: 'h1' | 'h2' }) {
  return (
    <section
      id="contacto"
      className="section relative overflow-hidden bg-lime text-black"
      data-section="07|Contacto"
      aria-labelledby="contacto-title"
    >
      <div className="shell">
        <SectionLabel index="07" className="mb-10" square={false}>
          <span className="flex items-center gap-3">
            <span className="inline-block size-[0.6em] bg-black" aria-hidden="true" />
            Contacto
          </span>
        </SectionLabel>
        <SplitReveal
          as={headingLevel}
          id="contacto-title"
          className="t-mega max-w-[11ch] uppercase"
        >
          ¿Listos para evolucionar?
        </SplitReveal>

        <div className="mt-(--space-block) grid gap-16 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <p className="t-lead mb-10 max-w-sm">
              Cuéntanos dónde está tu marca hoy. Nosotros te ayudamos a construir su próxima
              versión.
            </p>
            <ContactDetails />
          </div>
          <div className="lg:col-span-7 lg:col-start-6">
            <ContactForm />
          </div>
        </div>
      </div>
    </section>
  );
}

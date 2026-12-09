import { Logo } from '@/components/brand/logo';
import { Arrow } from '@/components/ui/arrow';
import { TransitionLink } from '@/components/ui/transition-link';
import { legalNav, mainNav } from '@/config/navigation';
import { siteConfig } from '@/config/site';
import { BackToTop } from './back-to-top';

export function SiteFooter() {
  const { email, whatsappUrl } = siteConfig.contact;
  const year = new Date().getFullYear();

  return (
    <footer
      className="relative overflow-hidden bg-graphite pt-(--space-block) text-cream"
      data-inert-when-menu
    >
      <div className="shell grid gap-12 md:grid-cols-12">
        <div className="md:col-span-5">
          <p className="label mb-6 flex items-center gap-3 text-muted">
            <span className="brand-square" aria-hidden="true" /> {siteConfig.concept}
          </p>
          <p className="t-h2 max-w-[14ch]">{siteConfig.slogan}</p>
        </div>

        <nav aria-label="Pie de página" className="md:col-span-3 md:col-start-7">
          <p className="label mb-5 text-muted">Navegación</p>
          <ul className="grid gap-2 font-display text-lg font-medium">
            {mainNav.map((item) => (
              <li key={item.href}>
                <TransitionLink href={item.href} className="link-line">
                  {item.label}
                </TransitionLink>
              </li>
            ))}
          </ul>
        </nav>

        <div className="md:col-span-3">
          <p className="label mb-5 text-muted">Contacto</p>
          <ul className="grid gap-2 font-display text-lg font-medium">
            <li>
              {email ? (
                <a href={`mailto:${email}`} className="link-line">
                  {email}
                </a>
              ) : (
                <span className="text-muted">Correo por configurar</span>
              )}
            </li>
            <li>
              {whatsappUrl ? (
                <a
                  href={whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2"
                >
                  WhatsApp <Arrow />
                </a>
              ) : (
                <span className="text-muted">WhatsApp por configurar</span>
              )}
            </li>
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
                  <span className="text-muted">{s.label}</span>
                )}
              </li>
            ))}
          </ul>
        </div>
      </div>

      {/* Logotipo original a gran escala, sobre su fondo grafito original */}
      <div className="shell mt-(--space-block)">
        <Logo variant="lime" className="w-full" title="2.0 by Andrea y Juan" />
      </div>

      <div className="shell mt-10 flex flex-col gap-4 border-t border-cream/10 py-6 md:flex-row md:items-center md:justify-between">
        <p className="label text-muted">
          © {year} {siteConfig.fullName}. Todos los derechos reservados.
        </p>
        <div className="flex items-center gap-6">
          {legalNav.map((item) => (
            <TransitionLink key={item.href} href={item.href} className="label link-line text-muted">
              {item.label}
            </TransitionLink>
          ))}
          <BackToTop />
        </div>
      </div>
    </footer>
  );
}

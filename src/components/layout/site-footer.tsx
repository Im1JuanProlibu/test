import { Logo } from '@/components/brand/logo';
import { Arrow } from '@/components/ui/arrow';
import { TransitionLink } from '@/components/ui/transition-link';
import { legalNav, mainNav } from '@/config/navigation';
import { siteConfig } from '@/config/site';
import { BackToTop } from './back-to-top';

/**
 * Pie de página: cabe completo en una pantalla. El footer mide el alto de la
 * vista; el texto y la barra inferior toman lo que necesitan y el logotipo
 * ocupa el espacio que queda (escala por alto o por ancho, lo que sea menor).
 */
export function SiteFooter() {
  const { email, whatsappUrl } = siteConfig.contact;
  const year = new Date().getFullYear();

  return (
    <footer
      className="relative flex min-h-svh flex-col overflow-hidden bg-graphite pt-20 text-cream md:h-svh md:min-h-[36rem] md:pt-20"
      data-inert-when-menu
    >
      <div className="shell grid w-full grid-cols-2 gap-x-6 gap-y-8 md:grid-cols-12 md:gap-12">
        <div className="col-span-2 md:col-span-5">
          <p className="label mb-6 flex items-center gap-3 text-muted">
            <span className="brand-square" aria-hidden="true" /> {siteConfig.concept}
          </p>
          <p className="t-h2 max-w-[14ch] text-[length:clamp(1.9rem,6vw,2.6rem)] md:text-[length:clamp(2rem,3.6vw,4rem)]">
            {siteConfig.slogan}
          </p>
        </div>

        <nav aria-label="Pie de página" className="md:col-span-3 md:col-start-7">
          <p className="label mb-5 text-muted">Navegación</p>
          <ul className="grid gap-1.5 font-display text-base font-medium md:gap-2 md:text-lg">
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
          <ul className="grid gap-1.5 font-display text-base font-medium md:gap-2 md:text-lg">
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

      {/* Logotipo original a gran escala y centrado, como marca de agua al 10 %
          sobre su fondo grafito original. Ocupa el alto que sobra sin salirse de
          la pantalla (sus proporciones no cambian). */}
      <div className="shell mt-8 flex min-h-32 w-full flex-1 items-end justify-center md:mt-10 md:min-h-0">
        <Logo
          variant="lime"
          className="h-full max-h-full w-full opacity-10"
          preserveAspectRatio="xMidYMax meet"
          title="2.0 by Andrea y Juan"
        />
      </div>

      <div className="shell mt-6 flex w-full flex-col gap-4 border-t border-cream/10 py-6 md:mt-8 md:flex-row md:items-center md:justify-between">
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

import { LogoMark } from '@/components/brand/logo';
import { Arrow } from '@/components/ui/arrow';
import { TransitionLink } from '@/components/ui/transition-link';
import { legalNav, mainNav } from '@/config/navigation';
import { siteConfig } from '@/config/site';
import { BackToTop } from './back-to-top';

/**
 * Pie de página: cabe completo en una pantalla. El footer mide el alto de la
 * vista: el lema, en grande, ocupa el ancho arriba; navegación y contacto van
 * abajo, sobre la barra legal. La marca «2.0» original (sin la firma) va de
 * fondo, de borde a borde y al 2 % de opacidad, detrás de todo el contenido.
 */
export function SiteFooter() {
  const { email, whatsappUrl } = siteConfig.contact;
  const year = new Date().getFullYear();

  return (
    <footer
      className="relative flex min-h-svh flex-col overflow-hidden bg-graphite pt-20 text-cream md:pt-28"
      data-inert-when-menu
    >
      {/* Marca «2.0» original como fondo (sus proporciones no cambian) */}
      <div
        className="pointer-events-none absolute inset-0 flex items-center justify-center"
        aria-hidden="true"
      >
        <LogoMark
          variant="lime"
          className="h-full w-full opacity-[0.02]"
          preserveAspectRatio="xMidYMid meet"
          title="2.0"
        />
      </div>

      <div className="shell relative flex w-full flex-1 flex-col gap-8 pb-6 md:gap-16 md:pb-10">
        <div>
          <p className="label mb-6 flex items-center gap-3 text-muted">
            <span className="brand-square" aria-hidden="true" /> {siteConfig.concept}
          </p>
          {/* Lema a todo el ancho; el tamaño también se limita por el alto
              (lo que dejan el resto de bloques) para que el footer quepa */}
          <p className="font-display text-[length:clamp(2.4rem,11vw,4.5rem)] leading-[0.95] font-medium tracking-[-0.03em] md:text-[length:min(9.6vw,11.2rem,calc((100svh_-_29rem)/1.9))]">
            {siteConfig.slogan}
          </p>
        </div>

        <div className="mt-auto grid grid-cols-2 gap-x-6 gap-y-8 md:grid-cols-12 md:gap-x-12">
          <nav aria-label="Pie de página" className="md:col-span-5">
            <p className="label mb-5 text-muted md:mb-4">Navegación</p>
            <ul className="grid gap-1.5 font-display text-base font-medium md:flex md:flex-wrap md:gap-x-7 md:gap-y-2 md:text-lg">
              {mainNav.map((item) => (
                <li key={item.href}>
                  <TransitionLink href={item.href} className="link-line">
                    {item.label}
                  </TransitionLink>
                </li>
              ))}
            </ul>
          </nav>

          <div className="md:col-span-7">
            <p className="label mb-5 text-muted md:mb-4">Contacto</p>
            <ul className="grid gap-1.5 font-display text-base font-medium md:flex md:flex-wrap md:gap-x-7 md:gap-y-2 md:text-lg">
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
      </div>

      <div className="shell relative flex w-full flex-col gap-4 border-t border-cream/10 py-6 md:flex-row md:items-center md:justify-between">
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

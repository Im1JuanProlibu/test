import { PageHero } from '@/components/sections/page-hero';
import { siteConfig } from '@/config/site';
import { pageMetadata } from '@/lib/seo';

export const metadata = pageMetadata({
  title: 'Política de privacidad',
  description: 'Cómo tratamos los datos que nos envías a través del formulario de contacto.',
  path: '/privacidad',
});

/**
 * PLANTILLA de política de privacidad. Debe revisarse con un asesor legal
 * según el país de operación antes de publicar el sitio.
 */
export default function PrivacyPage() {
  const email = siteConfig.contact.email;
  return (
    <>
      <PageHero index="00" label="Legal" title="Política de privacidad." tone="light" />
      <section className="on-light pb-(--space-section)">
        <div className="shell">
          <div className="mb-12 max-w-3xl border-l-2 border-violet bg-violet/5 p-5 text-sm">
            <strong>Texto plantilla.</strong> Este documento es un punto de partida y debe ser
            revisado por un asesor legal según la legislación aplicable (por ejemplo, Ley 1581 de
            2012 en Colombia, RGPD en la Unión Europea u otra normativa local) antes de publicar el
            sitio.
          </div>
          <div className="max-w-3xl space-y-10">
            <section>
              <h2 className="t-h3 mb-4">1. Responsable</h2>
              <p>
                {siteConfig.fullName} es responsable del tratamiento de los datos personales
                recibidos a través de este sitio.{' '}
                {email ? (
                  <>
                    Puedes contactarnos en{' '}
                    <a href={`mailto:${email}`} className="link-line">
                      {email}
                    </a>
                    .
                  </>
                ) : (
                  <>El correo de contacto se publicará aquí (pendiente de configuración).</>
                )}
              </p>
            </section>
            <section>
              <h2 className="t-h3 mb-4">2. Datos que recopilamos</h2>
              <p>
                Únicamente los datos que nos envías en el formulario de contacto: nombre, correo
                electrónico, empresa (opcional), servicio de interés y el mensaje.
              </p>
            </section>
            <section>
              <h2 className="t-h3 mb-4">3. Finalidad</h2>
              <p>
                Usamos esos datos solo para responder tu solicitud y, si lo deseas, continuar la
                conversación comercial. No los vendemos ni los cedemos a terceros con fines
                publicitarios.
              </p>
            </section>
            <section>
              <h2 className="t-h3 mb-4">4. Proveedores</h2>
              <p>
                El sitio se aloja en Cloudflare. El formulario puede utilizar Cloudflare Turnstile
                para prevenir spam y un proveedor de correo transaccional (Resend) para hacernos
                llegar tu mensaje. Estos proveedores tratan los datos por cuenta nuestra.
              </p>
            </section>
            <section>
              <h2 className="t-h3 mb-4">5. Conservación</h2>
              <p>
                Conservamos los mensajes mientras sea necesario para atender tu solicitud o mientras
                exista una relación comercial, y luego los eliminamos.
              </p>
            </section>
            <section>
              <h2 className="t-h3 mb-4">6. Tus derechos</h2>
              <p>
                Puedes solicitar acceso, rectificación o eliminación de tus datos, y revocar tu
                autorización en cualquier momento escribiéndonos al correo de contacto.
              </p>
            </section>
            <section>
              <h2 className="t-h3 mb-4">7. Cookies</h2>
              <p>
                Este sitio no utiliza cookies de publicidad ni de analítica. Solo se guarda en tu
                navegador (sessionStorage) un indicador para no repetir la animación de entrada
                durante la misma sesión.
              </p>
            </section>
          </div>
        </div>
      </section>
    </>
  );
}

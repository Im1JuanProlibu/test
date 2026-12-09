import { Contact } from '@/components/sections/contact';
import { pageMetadata } from '@/lib/seo';

export const metadata = pageMetadata({
  title: 'Contacto',
  description:
    'Cuéntanos dónde está tu marca hoy y te ayudamos a construir su próxima versión. Escríbenos y conversemos.',
  path: '/contacto',
});

export default function ContactPage() {
  return (
    <div className="pt-(--header-h)">
      <Contact headingLevel="h1" />
    </div>
  );
}

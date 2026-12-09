import { Contact } from '@/components/sections/contact';
import { PageHero } from '@/components/sections/page-hero';
import { ProjectsIndex } from '@/components/sections/projects-index';
import { pageMetadata } from '@/lib/seo';

export const metadata = pageMetadata({
  title: 'Proyectos',
  description:
    'Casos de estrategia, branding, web inmersiva y campañas. Los proyectos publicados son demostrativos mientras se incorpora el portafolio definitivo.',
  path: '/proyectos',
});

export default function ProjectsPage() {
  return (
    <>
      <PageHero
        index="02"
        label="Proyectos"
        title="El trabajo habla."
        intro="Una muestra del tipo de proyectos que hacemos. Los casos actuales son demostrativos: ilustran el proceso y el nivel de ejecución mientras publicamos el portafolio definitivo."
      />
      <section
        className="bg-black pb-(--space-section) text-cream"
        aria-label="Listado de proyectos"
      >
        <div className="shell">
          <ProjectsIndex />
        </div>
      </section>
      <Contact />
    </>
  );
}

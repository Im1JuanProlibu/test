import { Contact } from '@/components/sections/contact';
import { IndustryFinder } from '@/components/sections/industry-finder';
import { PageHero } from '@/components/sections/page-hero';
import { ProjectsIndex } from '@/components/sections/projects-index';
import { pageMetadata } from '@/lib/seo';

export const metadata = pageMetadata({
  title: 'Proyectos',
  description:
    'Proyectos conceptuales por industria: restaurantes, panaderías, barberías, salones de belleza, contadores y talleres. Marcas ficticias que muestran lo que 2.0 puede crear para tu negocio.',
  path: '/proyectos',
});

export default function ProjectsPage() {
  return (
    <>
      <PageHero
        index="02"
        label="Proyectos"
        title="Cada industria. Una nueva versión."
        intro="Explora cómo transformaríamos distintos tipos de negocio con diseño, estrategia y tecnología. Son proyectos conceptuales: marcas ficticias creadas por 2.0 para mostrar lo que podemos hacer."
      />
      <section
        className="bg-black pb-(--space-section) text-cream"
        aria-label="Listado de proyectos"
      >
        <div className="shell">
          <ProjectsIndex />
        </div>
      </section>
      <IndustryFinder index="02" />
      <Contact />
    </>
  );
}

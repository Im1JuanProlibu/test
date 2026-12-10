import { Parallax } from '@/components/motion/parallax';
import { Reveal } from '@/components/motion/reveal';
import { SplitReveal } from '@/components/motion/split-reveal';
import { FounderPortrait } from '@/components/sections/about';
import { Contact } from '@/components/sections/contact';
import { PageHero } from '@/components/sections/page-hero';
import { StatementMarquee } from '@/components/sections/statement-marquee';
import { SectionLabel } from '@/components/ui/label';
import { Picture } from '@/components/ui/picture';
import { founders, teamIntro } from '@/data/founders';
import { pageMetadata } from '@/lib/seo';

export const metadata = pageMetadata({
  title: 'Nosotros',
  description:
    '2.0 by Andrea y Juan: una agencia creativa que une estrategia, diseño y tecnología para llevar cada marca a su mejor versión.',
  path: '/nosotros',
});

const values = [
  {
    title: 'Evolución, no maquillaje',
    body: 'Cambiar la imagen sin cambiar la marca no alcanza. Trabajamos desde la estrategia hacia la forma.',
  },
  {
    title: 'Criterio + tecnología',
    body: 'Usamos herramientas digitales, 3D e interacción cuando suman a la idea, nunca como adorno.',
  },
  {
    title: 'Equipo cercano',
    body: 'Trabajas directamente con quienes piensan y hacen. Menos capas, más claridad.',
  },
  {
    title: 'Siempre hay una versión siguiente',
    body: 'Lanzar es el comienzo. Medimos, aprendemos y seguimos mejorando.',
  },
];

export default function AboutPage() {
  return (
    <>
      <PageHero
        index="04"
        label="Nosotros"
        title={teamIntro.title}
        tone="light"
        intro={teamIntro.body}
      />

      <section className="on-light pb-(--space-section)" aria-labelledby="fundadores-title">
        <div className="shell">
          <h2 id="fundadores-title" className="visually-hidden">
            Fundadores
          </h2>
          <div className="grid gap-12 md:grid-cols-12">
            <Parallax speed={-0.05} className="md:col-span-5">
              <div>
                <FounderPortrait founder={founders[0]} priority />
              </div>
            </Parallax>
            <Parallax speed={0.08} className="md:col-span-5 md:col-start-8 md:mt-48">
              <div>
                <FounderPortrait founder={founders[1]} />
              </div>
            </Parallax>
          </div>
        </div>
      </section>

      <StatementMarquee />

      <section className="section bg-black text-cream" aria-labelledby="valores-title">
        <div className="shell grid gap-16 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <SectionLabel className="mb-8 text-muted">Cómo pensamos</SectionLabel>
            <SplitReveal as="h2" id="valores-title" className="t-h1">
              Una agencia pensada como un sistema que evoluciona.
            </SplitReveal>
            <figure className="mt-12">
              <div className="chamfer relative aspect-[4/5] overflow-hidden bg-graphite">
                <Parallax speed={0.08} scale={[1.12, 1.02]} className="absolute inset-0">
                  <div className="h-full w-full">
                    <Picture
                      image="team-together"
                      alt="Andrea y Juan, fundadores de 2.0, juntos con buzos de la marca"
                      sizes="(min-width: 1024px) 38vw, 92vw"
                      className="h-full w-full"
                      imgClassName="grayscale"
                    />
                  </div>
                </Parallax>
              </div>
              <figcaption className="label mt-4 flex items-center gap-3 text-muted">
                <span className="size-2 bg-lime" aria-hidden="true" />
                Andrea y Juan · 2.0
              </figcaption>
            </figure>
          </div>
          <Reveal as="ol" items="li" className="flex flex-col lg:col-span-6 lg:col-start-7">
            {values.map((v, i) => (
              <li
                key={v.title}
                className="grid grid-cols-[3rem_1fr] gap-4 border-t border-cream/15 py-8"
              >
                <span className="label text-lime">{String(i + 1).padStart(2, '0')}</span>
                <div>
                  <h3 className="t-h3">{v.title}</h3>
                  <p className="mt-3 text-muted">{v.body}</p>
                </div>
              </li>
            ))}
          </Reveal>
        </div>
      </section>

      <Contact />
    </>
  );
}

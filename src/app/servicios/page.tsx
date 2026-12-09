import { Parallax } from '@/components/motion/parallax';
import { Reveal } from '@/components/motion/reveal';
import { SplitReveal } from '@/components/motion/split-reveal';
import { Contact } from '@/components/sections/contact';
import { Methodology } from '@/components/sections/methodology';
import { PageHero } from '@/components/sections/page-hero';
import { StatementMarquee } from '@/components/sections/statement-marquee';
import { Picture } from '@/components/ui/picture';
import { services } from '@/data/services';
import { pageMetadata } from '@/lib/seo';
import { cn } from '@/lib/utils';

export const metadata = pageMetadata({
  title: 'Servicios',
  description:
    'Estrategia de marca, branding, marketing digital, diseño y desarrollo web, redes sociales, producción audiovisual, publicidad digital y experiencias interactivas.',
  path: '/servicios',
});

export default function ServicesPage() {
  return (
    <>
      <PageHero
        index="03"
        label="Servicios"
        title="Ocho disciplinas. Un mismo equipo."
        intro="Estrategia, creatividad y tecnología trabajando juntas. Puedes contratar una disciplina o un proceso completo: lo definimos según la etapa de tu marca."
      >
        <nav aria-label="Índice de servicios" className="md:col-span-5 md:row-start-1">
          <ol className="grid gap-x-6 gap-y-2 sm:grid-cols-2">
            {services.map((s) => (
              <li key={s.slug}>
                <a
                  href={`#${s.slug}`}
                  className="link-line text-sm text-muted hover:text-cream"
                  data-cursor="link"
                >
                  <span className="label mr-2">{s.index}</span>
                  {s.title}
                </a>
              </li>
            ))}
          </ol>
        </nav>
      </PageHero>

      <div className="bg-black text-cream">
        {services.map((s, i) => (
          <section
            key={s.slug}
            id={s.slug}
            className="scroll-mt-(--header-h) border-t border-cream/15 py-(--space-block)"
            aria-labelledby={`${s.slug}-title`}
          >
            <div className="shell grid items-center gap-10 md:grid-cols-12">
              <div className={cn('md:col-span-6', i % 2 === 1 && 'md:order-2 md:col-start-7')}>
                <p className="label mb-6 text-lime">{s.index} / 08</p>
                <SplitReveal as="h2" id={`${s.slug}-title`} className="t-h1">
                  {s.title}
                </SplitReveal>
                <Reveal className="mt-8 max-w-xl">
                  <p className="t-lead text-cream/85">{s.description}</p>
                </Reveal>
                <Reveal as="ul" items="li" className="mt-10 grid gap-3 sm:grid-cols-2">
                  {s.deliverables.map((d) => (
                    <li key={d} className="flex items-center gap-3 border-b border-cream/15 pb-3">
                      <span className="brand-square" aria-hidden="true" />
                      {d}
                    </li>
                  ))}
                </Reveal>
              </div>
              <div className={cn('md:col-span-5', i % 2 === 1 ? 'md:order-1' : 'md:col-start-8')}>
                <div className="chamfer relative aspect-[4/5] overflow-hidden bg-graphite">
                  <Parallax speed={0.1} scale={[1.2, 1.02]} className="absolute inset-0">
                    <div className="h-full w-full">
                      <Picture
                        image={s.image}
                        alt=""
                        sizes="(min-width: 768px) 40vw, 92vw"
                        className="h-full w-full"
                      />
                    </div>
                  </Parallax>
                </div>
              </div>
            </div>
          </section>
        ))}
      </div>

      <StatementMarquee tone="violet" />
      <Methodology />
      <Contact />
    </>
  );
}

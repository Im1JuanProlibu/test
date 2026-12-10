import { About } from '@/components/sections/about';
import { Contact } from '@/components/sections/contact';
import { Hero } from '@/components/sections/hero';
import { IndustryFinder } from '@/components/sections/industry-finder';
import { Manifesto } from '@/components/sections/manifesto';
import { Methodology } from '@/components/sections/methodology';
import { ProjectsShowcase } from '@/components/sections/projects-showcase';
import { Services } from '@/components/sections/services';
import { StatementMarquee } from '@/components/sections/statement-marquee';

export default function HomePage() {
  return (
    <>
      <Hero />
      <Manifesto />
      <Services />
      <ProjectsShowcase />
      <IndustryFinder />
      <StatementMarquee />
      <Methodology />
      <About />
      <Contact />
    </>
  );
}

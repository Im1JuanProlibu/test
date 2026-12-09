import { Reveal } from '@/components/motion/reveal';
import { SplitReveal } from '@/components/motion/split-reveal';
import { SectionLabel } from '@/components/ui/label';
import { cn } from '@/lib/utils';

/**
 * Cabecera de páginas internas: etiqueta técnica, titular monumental que se
 * revela por líneas al terminar la transición de página y bajada opcional.
 */
export function PageHero({
  index,
  label,
  title,
  intro,
  tone = 'dark',
  className,
  children,
}: {
  index?: string;
  label: string;
  title: string;
  intro?: string;
  tone?: 'dark' | 'light';
  className?: string;
  children?: React.ReactNode;
}) {
  return (
    <header
      className={cn(
        'relative overflow-hidden pt-[calc(var(--header-h)+clamp(4rem,12vh,9rem))] pb-(--space-block)',
        tone === 'light' ? 'on-light' : 'bg-black text-cream',
        className,
      )}
      data-section={`${index ?? '00'}|${label}`}
    >
      <div className="shell">
        <SectionLabel
          index={index}
          className={cn('mb-10', tone === 'light' ? 'text-muted-light' : 'text-muted')}
        >
          {label}
        </SectionLabel>
        <SplitReveal as="h1" className="t-display max-w-[16ch] uppercase" start="top 100%">
          {title}
        </SplitReveal>
        {(intro || children) && (
          <div className="mt-12 grid gap-8 md:grid-cols-12">
            {intro && (
              <Reveal className="md:col-span-6 md:col-start-7 lg:col-span-5 lg:col-start-8">
                <p className="t-lead opacity-80">{intro}</p>
              </Reveal>
            )}
            {children}
          </div>
        )}
      </div>
    </header>
  );
}

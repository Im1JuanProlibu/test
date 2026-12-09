import { Marquee } from '@/components/motion/marquee';
import { cn } from '@/lib/utils';

const words = ['The next version', 'Estrategia', 'Creatividad', 'Tecnología', 'Evolución'];

/** Banda cinética entre secciones. */
export function StatementMarquee({
  tone = 'lime',
  reverse = false,
}: {
  tone?: 'lime' | 'violet';
  reverse?: boolean;
}) {
  return (
    <div
      className={cn(
        'relative overflow-hidden py-5 md:py-7',
        tone === 'lime' ? 'bg-lime text-black' : 'bg-violet text-cream',
      )}
      aria-hidden="true"
    >
      <Marquee speed={70} reverse={reverse}>
        {words.map((w) => (
          <span key={w} className="flex items-center gap-[3rem]">
            <span className="font-display text-[clamp(2rem,5vw,4.5rem)] leading-none font-bold tracking-tight uppercase">
              {w}
            </span>
            <span
              className={cn(
                'block size-[clamp(0.9rem,2vw,1.6rem)]',
                tone === 'lime' ? 'bg-black' : 'bg-lime',
              )}
            />
          </span>
        ))}
      </Marquee>
    </div>
  );
}

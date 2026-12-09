import { Magnetic } from '@/components/motion/magnetic';
import { cn } from '@/lib/utils';
import { Arrow } from './arrow';
import { RollText } from './roll-text';
import { TransitionLink } from './transition-link';

type Variant = 'lime' | 'violet' | 'dark' | 'ghost';

type CommonProps = {
  children: string;
  variant?: Variant;
  arrow?: boolean;
  magnetic?: boolean;
  className?: string;
};

const variantClass: Record<Variant, string> = {
  lime: '',
  violet: 'btn--violet',
  dark: 'btn--dark',
  ghost: 'btn--ghost',
};

function Inner({ children, arrow }: { children: string; arrow: boolean }) {
  return (
    <>
      <RollText>{children}</RollText>
      {arrow && <Arrow className="text-[1.1em]" />}
    </>
  );
}

/** Botón-enlace con texto rodante, flecha animada y efecto magnético. */
export function ButtonLink({
  href,
  children,
  variant = 'lime',
  arrow = true,
  magnetic = true,
  className,
  external = false,
}: CommonProps & { href: string; external?: boolean }) {
  const cls = cn('btn', variantClass[variant], className);
  const link = external ? (
    <a href={href} className={cls} target="_blank" rel="noopener noreferrer" data-cursor="link">
      <Inner arrow={arrow}>{children}</Inner>
    </a>
  ) : (
    <TransitionLink href={href} className={cls} data-cursor="link">
      <Inner arrow={arrow}>{children}</Inner>
    </TransitionLink>
  );
  return magnetic ? <Magnetic>{link}</Magnetic> : link;
}

export function Button({
  children,
  variant = 'lime',
  arrow = true,
  magnetic = true,
  className,
  ...props
}: CommonProps & Omit<React.ButtonHTMLAttributes<HTMLButtonElement>, 'children'>) {
  const btn = (
    <button className={cn('btn', variantClass[variant], className)} data-cursor="link" {...props}>
      <Inner arrow={arrow}>{children}</Inner>
    </button>
  );
  return magnetic ? <Magnetic>{btn}</Magnetic> : btn;
}

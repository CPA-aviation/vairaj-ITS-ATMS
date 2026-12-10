import type { HTMLAttributes, ReactNode } from 'react';
import { Container } from './Container';

export type Surface = 'graphite' | 'raised' | 'bone';

type SectionProps = HTMLAttributes<HTMLElement> & {
  /** Colour surface — alternating graphite / bone creates the editorial rhythm. */
  surface?: Surface;
  /** Vertical rhythm: s = 64→128px, m = 96→200px, l = 128→288px. */
  rhythm?: 's' | 'm' | 'l';
  /** Render children without the page container (full-bleed media). */
  bleed?: boolean;
  children?: ReactNode;
};

/** Page section: applies surface tokens, vertical rhythm and the container. */
export function Section({ surface = 'graphite', rhythm = 'm', bleed = false, className, children, ...rest }: SectionProps) {
  return (
    <section
      data-surface={surface}
      data-rhythm={rhythm}
      className={['l-section', className].filter(Boolean).join(' ')}
      {...rest}
    >
      {bleed ? children : <Container>{children}</Container>}
    </section>
  );
}

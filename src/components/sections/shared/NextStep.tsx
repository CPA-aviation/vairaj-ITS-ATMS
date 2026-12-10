import { useRef } from 'react';
import { Container } from '@/components/layout/Container';
import { Button } from '@/components/ui/Button';
import { usePageReveals } from '@/lib/motion/pageReveals';
import s from './NextStep.module.css';

type LinkSpec = { label: string; to: string };

type NextStepProps = {
  id?: string;
  eyebrow: string;
  title: string;
  text?: string;
  primary: LinkSpec;
  secondary?: LinkSpec;
  surface?: 'graphite' | 'bone';
};

/** Closing band shared by the inner pages: one statement, one clear next step. */
export function NextStep({ id = 'next-step', eyebrow, title, text, primary, secondary, surface = 'graphite' }: NextStepProps) {
  const root = useRef<HTMLElement>(null);
  usePageReveals(root);
  return (
    <section ref={root} className={s.next} data-surface={surface} aria-labelledby={`${id}-title`}>
      <Container className={s.grid}>
        <span className={s.rule} data-reveal="rule" aria-hidden="true" />
        <p className={`t-label ${s.eyebrow}`}>{eyebrow}</p>
        <h2 id={`${id}-title`} className={s.title} data-reveal="lines">
          {title}
        </h2>
        <div className={s.side}>
          {text && (
            <p className={s.text} data-reveal="rise">
              {text}
            </p>
          )}
          <div className={s.actions} data-reveal="stagger">
            <Button to={primary.to} variant="primary" size="large" magnetic>
              {primary.label}
            </Button>
            {secondary && (
              <Button to={secondary.to} variant="link">
                {secondary.label}
              </Button>
            )}
          </div>
        </div>
      </Container>
    </section>
  );
}

import { useRef } from 'react';
import { Container } from '@/components/layout/Container';
import { gsap, SplitText, useGSAP } from '@/lib/motion/gsap';
import { replayTrigger } from '@/lib/motion/reveals';
import { media } from '@/design-system/tokens';
import { ContactForm } from './ContactForm';
import s from './Contact.module.css';

const SUPPORTING =
  "Have a technology requirement, a business challenge or an idea worth developing? Let's start a conversation.";

/** Helpful prompts for a useful first enquiry (guidance only — no promises). */
const PROMPTS = ['The challenge or opportunity', 'Systems or technologies involved', 'Timelines or constraints'];

/**
 * Contact experience (Phase 06). Only verified details may be shown here —
 * config/site.ts has none confirmed yet, so no email, phone or address appear.
 */
export function Contact() {
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const el = root.current!;
      const q = gsap.utils.selector(el);
      const mm = gsap.matchMedia();
      mm.add(media.motionOK, () => {
        const enter = replayTrigger(el, 'top 72%', 'bottom 20%');
        gsap.fromTo(q('[data-c-word]'), { yPercent: 115 }, { yPercent: 0, duration: 1.3, ease: 'expo.out', stagger: 0.08, scrollTrigger: enter });
        gsap.fromTo(q('[data-c-underline]'), { scaleX: 0 }, { scaleX: 1, duration: 1.1, ease: 'expo.inOut', delay: 0.7, scrollTrigger: enter });
        SplitText.create(q('[data-c-support]')[0], {
          type: 'lines',
          // Line/word wrappers keep the text readable as-is; 'auto' would put an
          // aria-label on a <p> (prohibited) and hide the real text from screen readers.
          aria: 'none',
          mask: 'lines',
          autoSplit: true,
          onSplit: (self) =>
            gsap.fromTo(
              self.lines,
              { yPercent: 105 },
              { yPercent: 0, duration: 1.1, ease: 'expo.out', stagger: 0.08, delay: 0.3, scrollTrigger: enter },
            ),
        });
        gsap.fromTo(q('[data-prompt]'), { opacity: 0, x: -16 }, { opacity: 1, x: 0, duration: 0.9, ease: 'expo.out', stagger: 0.08, delay: 0.6, scrollTrigger: enter });
        // Form: each field's underline draws in sequence, then the content settles
        const form = q('[data-contact-form]')[0];
        if (form) {
          const tl = gsap.timeline({ scrollTrigger: replayTrigger(form, 'top 82%', 'bottom 18%') });
          // Entrance borrows the focus line: it sweeps across each field, then hands
          // control back to CSS (so the line only shows on focus / error).
          tl.fromTo(q('[data-line]'), { scaleX: 0, transformOrigin: '0% 50%' }, { scaleX: 1, duration: 0.8, ease: 'expo.inOut', stagger: 0.08 })
            .to(q('[data-line]'), { scaleX: 0, transformOrigin: '100% 50%', duration: 0.6, ease: 'expo.inOut', stagger: 0.08, clearProps: 'transform,transformOrigin' }, '>-0.3')
            .fromTo(
            q('[data-field]'),
            // Form controls keep autoAlpha so they cannot take focus before they appear
            { autoAlpha: 0, y: 14 },
            { autoAlpha: 1, y: 0, duration: 0.9, ease: 'expo.out', stagger: 0.06, clearProps: 'transform' },
            0.15,
          );
        }
      });
    },
    { scope: root },
  );

  return (
    <section ref={root} id="contact" className={s.contact} data-surface="bone" aria-labelledby="contact-title">
      <Container className={s.grid}>
        <div className={s.intro}>
          <p className={`t-label ${s.eyebrow}`}>
            <span className={s.eyebrowIndex}>04</span> Contact
          </p>
          <h2 id="contact-title" className={s.title}>
            <span className={s.mask}>
              <span className={s.word} data-c-word>
                Let's Build
              </span>
            </span>{' '}
            <span className={s.mask}>
              <span className={s.word} data-c-word>
                What
              </span>
            </span>{' '}
            <span className={`${s.mask} ${s.accentMask}`}>
              <span className={`${s.word} ${s.accent}`} data-c-word>
                Matters.
              </span>
              <span className={s.underline} data-c-underline aria-hidden="true" />
            </span>
          </h2>
          <p className={s.support} data-c-support>
            {SUPPORTING}
          </p>
          <div className={s.prompts}>
            <span className="t-label u-text-tertiary">Helpful to include</span>
            <ul role="list">
              {PROMPTS.map((p, i) => (
                <li key={p} data-prompt>
                  <span className="t-index">{String(i + 1).padStart(2, '0')}</span>
                  {p}
                </li>
              ))}
            </ul>
          </div>
        </div>
        <div className={s.formCol}>
          <ContactForm />
        </div>
      </Container>
    </section>
  );
}

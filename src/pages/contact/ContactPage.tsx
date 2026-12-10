import { useRef } from 'react';
import { Link } from 'react-router-dom';
import { Container } from '@/components/layout/Container';
import { ContactForm } from '@/components/sections/contact/ContactForm';
import { usePage } from '@/lib/meta/usePage';
import { usePageReveals } from '@/lib/motion/pageReveals';
import { gsap, useGSAP } from '@/lib/motion/gsap';
import { media } from '@/design-system/tokens';
import { contactItems } from '@/config/company';
import s from './ContactPage.module.css';

const SUPPORT =
  "Have a technology requirement, a business challenge or an idea worth developing? Let's start a conversation.";

/** Filled-in details from config/company.ts only; the block is hidden when there are none. */
const CONTACT = contactItems();

const PROMPTS = ['The challenge or opportunity', 'Systems or technologies involved', 'Timelines or constraints'];

const EXPLORE = [
  { label: 'Technology Capabilities', to: '/capabilities' },
  { label: 'Business Solutions', to: '/solutions' },
  { label: 'Industries', to: '/industries' },
  { label: 'Innovation', to: '/innovation' },
];

/**
 * Dedicated Contact page. Reuses the single ContactForm (and its isolated
 * submitEnquiry handler) from the homepage — there is no second form system.
 * No email, phone or address is shown: none are verified in config/site.ts.
 */
export default function ContactPage() {
  usePage();
  const root = useRef<HTMLDivElement>(null);
  usePageReveals(root);

  useGSAP(
    () => {
      const q = gsap.utils.selector(root.current!);
      const mm = gsap.matchMedia();
      mm.add(media.motionOK, () => {
        gsap
          .timeline({ delay: 0.2 })
          .from(q('[data-hero-word]'), { yPercent: 115, duration: 1.3, ease: 'expo.out', stagger: 0.08 })
          .from(q('[data-hero-rule]'), { scaleX: 0, transformOrigin: '0% 50%', duration: 1.4, ease: 'expo.inOut' }, 0.3)
          .from(q('[data-hero-fade]'), { autoAlpha: 0, y: 16, duration: 1, ease: 'expo.out', stagger: 0.08 }, 0.35)
          .fromTo(q('[data-panel]'), { clipPath: 'inset(100% 0% 0% 0%)' }, { clipPath: 'inset(0% 0% 0% 0%)', duration: 1.4, ease: 'expo.inOut', clearProps: 'clipPath' }, 0.4);
      });
    },
    { scope: root },
  );

  return (
    <div ref={root} className={s.page} data-surface="graphite">
      <section className={s.hero} aria-labelledby="contact-page-title">
        <Container className={s.heroGrid}>
          <p className={`t-label ${s.eyebrow}`} data-hero-fade>
            <span className={s.dot} aria-hidden="true" /> Contact
          </p>
          <h1 id="contact-page-title" className={s.title}>
            <span className={s.mask}>
              <span data-hero-word>Let's Build</span>
            </span>
            <span className={s.mask}>
              <span data-hero-word>
                What <span className={s.accent}>Matters.</span>
              </span>
            </span>
          </h1>
          <span className={s.rule} data-hero-rule aria-hidden="true" />
          <p className={s.support} data-hero-fade>
            {SUPPORT}
          </p>
        </Container>
      </section>

      <section className={s.body} aria-label="Business enquiry">
        <Container className={s.bodyGrid}>
          <aside className={s.side}>
            <div data-hero-fade>
              <h2 className={s.sideTitle}>Helpful to include</h2>
              <ol role="list" className={s.prompts}>
                {PROMPTS.map((p, i) => (
                  <li key={p}>
                    <span className="t-index">{String(i + 1).padStart(2, '0')}</span>
                    {p}
                  </li>
                ))}
              </ol>
            </div>
            {CONTACT.length > 0 && (
              <div data-hero-fade>
                <h2 className={s.sideTitle}>Contact details</h2>
                <dl className={`${s.prompts} ${s.details}`}>
                  {CONTACT.map((c) => (
                    <div key={c.key}>
                      <dt className="t-index">{c.label}</dt>
                      <dd>
                        {c.href ? (
                          <a href={c.href} {...(c.key === 'whatsapp' ? { target: '_blank', rel: 'noopener noreferrer' } : {})}>
                            {c.value}
                            {c.key === 'whatsapp' && <span className="visually-hidden"> (opens WhatsApp)</span>}
                          </a>
                        ) : (
                          c.lines?.map((line, i) => (
                            <span key={i} className={s.detailLine}>
                              {line}
                            </span>
                          ))
                        )}
                      </dd>
                    </div>
                  ))}
                </dl>
              </div>
            )}
            <div data-hero-fade>
              <h2 className={s.sideTitle}>Prefer to explore first?</h2>
              <ul role="list" className={s.explore}>
                {EXPLORE.map((l) => (
                  <li key={l.to}>
                    <Link to={l.to}>
                      <span>{l.label}</span>
                      <svg viewBox="0 0 16 16" aria-hidden="true">
                        <path d="M1 8h13M9 3l5 5-5 5" fill="none" stroke="currentColor" strokeWidth="1.25" />
                      </svg>
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          </aside>

          <div className={s.panel} data-surface="bone" data-panel>
            <div className={s.panelHead}>
              <h2 className={s.panelTitle}>Business enquiry</h2>
              <p className={s.panelText}>Choose the service closest to your need — or “Something else” if you are not sure yet.</p>
            </div>
            <ContactForm />
          </div>
        </Container>
      </section>
    </div>
  );
}

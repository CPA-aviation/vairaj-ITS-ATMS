import { Fragment, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { Container } from '@/components/layout/Container';
import { NextStep } from '@/components/sections/shared/NextStep';
import { industries, type Fit } from '@/config/pages/industries';
import { techCapabilities, techAnchor } from '@/config/pages/techCapabilities';
import { usePage } from '@/lib/meta/usePage';
import { usePageReveals } from '@/lib/motion/pageReveals';
import { gsap, useGSAP } from '@/lib/motion/gsap';
import { media } from '@/design-system/tokens';
import { useLenis } from '@/app/providers/SmoothScrollProvider';
import { scrollToId } from '@/lib/scroll/scrollTo';
import s from './IndustriesPage.module.css';

const FIT_LABEL: Record<Fit, string> = { core: 'Typically central', applies: 'Often relevant' };

export default function IndustriesPage() {
  usePage();
  const root = useRef<HTMLDivElement>(null);
  const lenis = useLenis();
  const [sector, setSector] = useState(0);
  const [col, setCol] = useState<number | null>(null);
  const [rotating, setRotating] = useState(0);
  usePageReveals(root);

  useGSAP(
    (_ctx, contextSafe) => {
      const el = root.current!;
      const q = gsap.utils.selector(el);
      const mm = gsap.matchMedia();
      mm.add(media.motionOK, () => {
        gsap
          .timeline({ delay: 0.2 })
          .from(q('[data-hero-word]'), { yPercent: 115, duration: 1.3, ease: 'expo.out', stagger: 0.08 })
          .from(q('[data-hero-fade]'), { autoAlpha: 0, y: 16, duration: 1, ease: 'expo.out', stagger: 0.07 }, 0.35)
          .from(q('[data-sector-tick]'), { scaleX: 0, transformOrigin: '0% 50%', duration: 0.8, ease: 'expo.out', stagger: 0.05 }, 0.6);

        // Sector name cycles with a scramble while the hero is visible
        const target = q('[data-rotor]')[0];
        let i = 0;
        let timer = 0;
        const step = contextSafe!(() => {
          i = (i + 1) % industries.length;
          setRotating(i);
          gsap.to(target, { duration: 0.6, scrambleText: { text: industries[i].name, chars: 'lowerCase', speed: 0.8, revealDelay: 0.1 }, ease: 'none' });
        });
        const io = new IntersectionObserver(([e]) => {
          window.clearInterval(timer);
          if (e.isIntersecting) timer = window.setInterval(step, 2600);
        });
        io.observe(q('[data-hero]')[0]);
        return () => {
          io.disconnect();
          window.clearInterval(timer);
        };
      });
    },
    { scope: root },
  );

  const jump = (id: string) => (e: React.MouseEvent) => {
    e.preventDefault();
    scrollToId(id, { lenis });
  };
  const current = industries[sector];

  return (
    <div ref={root} className={s.page}>
      {/* ---------------- Hero ---------------- */}
      <section className={s.hero} data-surface="graphite" data-hero aria-labelledby="ind-title">
        <Container className={s.heroGrid}>
          <p className={`t-label ${s.eyebrow}`} data-hero-fade>
            <span className={s.dot} aria-hidden="true" /> Industries
          </p>
          <h1 id="ind-title" className={s.heroTitle}>
            <span className={s.mask}>
              <span data-hero-word>Technology,</span>
            </span>
            <span className={s.mask}>
              <span data-hero-word>applied to</span>
            </span>
            <span className="visually-hidden">many sectors.</span>
          </h1>
          <p className={s.rotor} aria-hidden="true" data-hero-fade>
            <span data-rotor>{industries[0].name}</span>
          </p>
          <div className={s.heroSide} data-hero-fade>
            <p className={s.heroSupport}>
              The same capabilities — software, AI, cloud, infrastructure, security and data — take different shapes in different
              sectors. Here is how they can apply.
            </p>
            <p className={s.disclaimer}>
              <span className={s.dot} aria-hidden="true" />
              Potential application sectors — not client references, partnerships or case studies.
            </p>
          </div>
          <nav className={s.sectorList} aria-label="Sectors on this page">
            <ol role="list">
              {industries.map((ind, i) => (
                <li key={ind.id}>
                  <a href={`#${ind.slug}`} onClick={jump(ind.slug)} data-on={rotating === i}>
                    <span className={s.tick} data-sector-tick aria-hidden="true" />
                    <span className="t-index">{ind.index}</span>
                    {ind.name}
                  </a>
                </li>
              ))}
            </ol>
          </nav>
        </Container>
      </section>

      {/* ---------------- Capability × sector matrix ---------------- */}
      <section className={s.matrixSection} data-surface="bone" aria-labelledby="matrix-title">
        <Container className={s.matrixGrid}>
          <div className={s.matrixHead}>
            <p className="t-label u-text-tertiary">Capability map</p>
            <h2 id="matrix-title" className={s.h2} data-reveal="lines">
              Where capabilities meet sectors.
            </h2>
            <p className={s.matrixText} data-reveal="rise">
              An indicative view of where each technology capability commonly applies. Select a sector to see its potential
              applications.
            </p>
            <ul role="list" className={s.legend} data-reveal="rise">
              <li>
                <span className={`${s.mark} ${s.markCore}`} aria-hidden="true" /> {FIT_LABEL.core}
              </li>
              <li>
                <span className={`${s.mark} ${s.markApplies}`} aria-hidden="true" /> {FIT_LABEL.applies}
              </li>
            </ul>
          </div>

          <div className={s.tableWrap} data-reveal="rise" tabIndex={0} role="region" aria-label="Capability map (scrolls sideways on small screens)">
            <table className={s.table} onMouseLeave={() => setCol(null)}>
              <caption className="visually-hidden">
                Indicative fit of each technology capability by sector. Select a sector row to see potential applications.
              </caption>
              <thead>
                <tr>
                  <th scope="col" className={s.corner}>
                    <span className="visually-hidden">Sector</span>
                  </th>
                  {techCapabilities.map((c, ci) => (
                    <th key={c.id} scope="col" className={s.colHead} data-col-on={col === ci} onMouseEnter={() => setCol(ci)}>
                      <span>{c.short}</span>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {industries.map((ind, ri) => (
                  <tr key={ind.id} data-selected={sector === ri}>
                    <th scope="row" className={s.rowHead}>
                      <button type="button" onClick={() => setSector(ri)} aria-pressed={sector === ri} className={s.rowBtn}>
                        <span className="t-index">{ind.index}</span>
                        {ind.name}
                      </button>
                    </th>
                    {techCapabilities.map((c, ci) => {
                      const fit = ind.fit[c.id];
                      return (
                        <td key={c.id} className={s.cell} data-col-on={col === ci} onMouseEnter={() => setCol(ci)}>
                          {fit ? (
                            <>
                              <span className={`${s.mark} ${fit === 'core' ? s.markCore : s.markApplies}`} aria-hidden="true" />
                              <span className="visually-hidden">{FIT_LABEL[fit]}</span>
                            </>
                          ) : (
                            <span className="visually-hidden">Less common</span>
                          )}
                        </td>
                      );
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <aside className={s.detail} data-surface="graphite" aria-live="polite" aria-label="Selected sector">
            <p className="t-label u-text-tertiary">
              Selected sector · {current.index} / {String(industries.length).padStart(2, '0')}
            </p>
            <h3 className={s.detailTitle} key={current.id}>
              {current.name}
            </h3>
            <p className={s.detailText}>{current.summary}</p>
            <h4 className={s.detailLabel}>Potential applications</h4>
            <ul role="list" className={s.detailList}>
              {current.applications.map((a) => (
                <li key={a}>{a}</li>
              ))}
            </ul>
            <a href={`#${current.slug}`} onClick={jump(current.slug)} className={s.detailLink}>
              Read more about {current.name}
            </a>
          </aside>
        </Container>
      </section>

      {/* ---------------- Sector chapters ---------------- */}
      <section className={s.sectors} data-surface="graphite" aria-labelledby="sectors-title">
        <Container>
          <div className={s.sectorsHead}>
            <p className="t-label u-text-tertiary">Sector by sector</p>
            <h2 id="sectors-title" className={s.h2} data-reveal="lines">
              Eight sectors, each with its own demands.
            </h2>
          </div>
          {industries.map((ind) => {
            const core = techCapabilities.filter((c) => ind.fit[c.id] === 'core');
            return (
              <article key={ind.id} id={ind.slug} className={s.sector} aria-labelledby={`${ind.slug}-title`}>
                <span className={s.sectorRule} data-reveal="rule" aria-hidden="true" />
                <span className={s.sectorIndex}>{ind.index}</span>
                <h3 id={`${ind.slug}-title`} className={s.sectorName} data-reveal="lines">
                  {ind.name}
                </h3>
                <div className={s.sectorBody} data-reveal="rise">
                  <p className={s.sectorSummary}>{ind.summary}</p>
                  <h4 className={s.detailLabel}>Potential applications</h4>
                  <ul role="list" className={s.detailList}>
                    {ind.applications.map((a) => (
                      <li key={a}>{a}</li>
                    ))}
                  </ul>
                  <p className={s.related}>
                    <span className="t-label u-text-tertiary">Key capabilities</span>
                    <span className={s.relatedLinks}>
                      {core.map((c, i) => (
                        <Fragment key={c.id}>
                          <Link to={`/capabilities#${techAnchor(c)}`}>{c.title}</Link>
                          {i < core.length - 1 && <span aria-hidden="true"> / </span>}
                        </Fragment>
                      ))}
                    </span>
                  </p>
                </div>
              </article>
            );
          })}
          <p className={`t-caption ${s.note}`}>
            Sectors are listed as potential areas of application. They do not represent clients, partnerships, case studies or
            results.
          </p>
        </Container>
      </section>

      <NextStep
        id="ind-next"
        surface="bone"
        eyebrow="Your sector"
        title="Working in a sector not listed here?"
        text="The capabilities are general. Tell us about your organisation and we can talk about how they might apply."
        primary={{ label: 'Start a conversation', to: '/contact' }}
        secondary={{ label: 'Explore capabilities', to: '/capabilities' }}
      />
    </div>
  );
}

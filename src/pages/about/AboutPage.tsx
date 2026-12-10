import { useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { Container } from '@/components/layout/Container';
import { Picture } from '@/components/ui/Picture';
import { NextStep } from '@/components/sections/shared/NextStep';
import { images } from '@/config/images';
import { site } from '@/config/site';
import { techCapabilities, techAnchor } from '@/config/pages/techCapabilities';
import { solutions } from '@/config/pages/solutions';
import { counts } from '@/config/counts';
import { companyDetails, leadership } from '@/config/company';
import { usePage } from '@/lib/meta/usePage';
import { usePageReveals } from '@/lib/motion/pageReveals';
import { gsap, useGSAP } from '@/lib/motion/gsap';
import { replayTrigger } from '@/lib/motion/reveals';
import { brand, derived, media } from '@/design-system/tokens';
import { useLenis } from '@/app/providers/SmoothScrollProvider';
import { scrollToId } from '@/lib/scroll/scrollTo';
import s from './About.module.css';

const SUPPORT =
  'We bring together technology, expertise and business capabilities to help organizations navigate an increasingly digital world.';

/* Company facts and leadership from config/company.ts — the section and its
   chapter link appear only once something is filled in there. */
const DETAILS = companyDetails();
const LEADERS = leadership();
const HAS_COMPANY = DETAILS.length > 0 || LEADERS.length > 0;

const CHAPTERS = [
  { id: 'overview', label: 'Overview' },
  { id: 'approach', label: 'Approach' },
  { id: 'capabilities', label: 'Capabilities' },
  { id: 'philosophy', label: 'Philosophy' },
  { id: 'progress', label: 'Progress' },
  ...(HAS_COMPANY ? [{ id: 'company', label: 'Company' }] : []),
];

const PILLARS = [
  { title: 'Technology', text: 'Software, AI, cloud, infrastructure, security, networking and hardware.' },
  { title: 'Expertise', text: 'People who understand both the systems and the work those systems support.' },
  { title: 'Business capability', text: 'Operations, workforce, training and research that reach beyond technology itself.' },
];

const STAGES = [
  { title: 'Understand', text: 'Start with the problem, the people involved and how work happens today — before any technology is chosen.' },
  { title: 'Design', text: 'Shape a solution that fits the organisation: its systems, its constraints and where it wants to go next.' },
  { title: 'Build', text: 'Deliver in clear steps, test along the way and keep the people who will use it close to the work.' },
  { title: 'Evolve', text: 'Measure, support and improve. Good systems keep adapting long after they launch.' },
];

const PRINCIPLES = [
  { title: 'Clarity before complexity', text: 'Understand the need, explain the options plainly and choose the simplest approach that works.' },
  { title: 'Built to last', text: 'Favour solutions that can be maintained, extended and handed over — not only launched.' },
  { title: 'People first', text: 'Technology succeeds when the people who use it are considered from the very start.' },
  { title: 'Secure by default', text: 'Treat security and data protection as part of the design, never as an afterthought.' },
  { title: 'Always learning', text: 'Keep skills current and stay curious about what comes next.' },
];

const COMMITMENT =
  'Progress is not a finish line. It is a commitment renewed with every system we build, every skill we help develop and every question we choose to explore.';

const PROMISES = ['Keep improving what we deliver', 'Invest in skills and learning', 'Explore new technology responsibly'];

/* Ring geometry for the approach diagram: four arcs with gaps */
const R = 118;
const arc = (i: number) => {
  const gap = 0.06;
  const a0 = (i / 4) * Math.PI * 2 - Math.PI / 2 + gap;
  const a1 = ((i + 1) / 4) * Math.PI * 2 - Math.PI / 2 - gap;
  const p = (a: number) => `${160 + R * Math.cos(a)} ${160 + R * Math.sin(a)}`;
  return `M${p(a0)} A${R} ${R} 0 0 1 ${p(a1)}`;
};

export default function AboutPage() {
  usePage();
  const root = useRef<HTMLDivElement>(null);
  const lenis = useLenis();
  const [stage, setStage] = useState(0);
  usePageReveals(root);

  useGSAP(
    () => {
      const el = root.current!;
      const q = gsap.utils.selector(el);
      const mm = gsap.matchMedia();

      mm.add(media.motionOK, () => {
        /* Hero: each line of the headline arrives from a different direction */
        const lines = q('[data-hero-line] > span');
        const tl = gsap.timeline({ delay: 0.25 });
        tl.from(lines[0], { xPercent: -105, duration: 1.3, ease: 'expo.out' })
          .from(lines[1], { yPercent: 110, duration: 1.3, ease: 'expo.out' }, 0.12)
          .from(lines[2], { xPercent: 105, duration: 1.3, ease: 'expo.out' }, 0.24)
          // The image opens from a narrow slit
          .fromTo(q('[data-slit]'), { clipPath: 'inset(0% 42% 0% 42%)' }, { clipPath: 'inset(0% 0% 0% 0%)', duration: 1.8, ease: 'expo.inOut' }, 0.1)
          .from(q('[data-slit] img'), { scale: 1.25, duration: 2.2, ease: 'expo.out' }, 0.1)
          .from(q('[data-hero-fade]'), { autoAlpha: 0, y: 18, duration: 1, ease: 'expo.out', stagger: 0.08 }, 0.45);
        // Scroll: the hero image recedes while the headline drifts up
        gsap.to(q('[data-slit]'), { yPercent: 12, scale: 0.94, ease: 'none', scrollTrigger: { trigger: q('[data-hero]')[0], start: 'top top', end: 'bottom top', scrub: true } });

        /* Commitment: words light up as the statement scrolls through */
        // Colour, not opacity: the unlit state is the tertiary text colour, which
        // still meets contrast (6:1 on bone), so the statement is always readable.
        const commit = q('[data-commit]')[0];
        gsap.fromTo(
          q('[data-commit-word]'),
          { color: derived.graphiteSubtle },
          { color: brand.graphite, ease: 'none', stagger: 0.1, scrollTrigger: { trigger: commit, start: 'top 75%', end: 'bottom 45%', scrub: true } },
        );

        /* Ring arcs draw in */
        gsap.fromTo(
          q('[data-arc]'),
          { strokeDashoffset: 1 },
          { strokeDashoffset: 0, duration: 1.4, ease: 'expo.inOut', stagger: 0.12, scrollTrigger: replayTrigger(q('[data-ring]')[0], 'top 80%') },
        );
      });

      /* Approach: pinned on desktop; progress selects the stage */
      mm.add(`${media.laptop} and ${media.motionOK} and (min-height: 620px)`, () => {
        const section = q('[data-approach]')[0];
        gsap.timeline({
          scrollTrigger: {
            trigger: section,
            start: 'top top',
            end: '+=240%',
            pin: true,
            pinType: lenis ? 'transform' : 'fixed',
            scrub: true,
            onUpdate: (self) => setStage(Math.min(3, Math.floor(self.progress * 4))),
          },
        }).fromTo(q('[data-ring-progress]'), { strokeDashoffset: 1 }, { strokeDashoffset: 0, ease: 'none' });
      });
    },
    { scope: root, dependencies: [lenis], revertOnUpdate: true },
  );

  const commitWords = COMMITMENT.split(' ');

  return (
    <div ref={root} className={s.page}>
      {/* ---------------- Hero ---------------- */}
      <section className={s.hero} data-surface="graphite" data-hero aria-labelledby="about-title">
        <Container className={s.heroGrid}>
          <p className={`t-label ${s.eyebrow}`} data-hero-fade>
            <span className={s.dot} aria-hidden="true" /> About {site.name}
          </p>
          <h1 id="about-title" className={s.heroTitle}>
            <span className={s.heroLine} data-hero-line>
              <span>Technology.</span>
            </span>
            <span className={`${s.heroLine} ${s.heroLine2}`} data-hero-line>
              <span>People.</span>
            </span>
            <span className={`${s.heroLine} ${s.heroLine3}`} data-hero-line>
              <span className={s.accent}>Possibilities.</span>
            </span>
          </h1>
          <p className={s.heroSupport} data-hero-fade>
            {SUPPORT}
          </p>
          <figure className={s.heroFigure}>
            <div className={s.slit} data-slit data-cursor-label="About">
              <Picture image={images.aisle} sizes="(min-width: 1024px) 22vw, (min-width: 640px) 22rem, 100vw" priority />
            </div>
            <figcaption className={`t-label-s ${s.heroCaption}`} data-hero-fade>
              Infrastructure · render
            </figcaption>
          </figure>
          <nav className={s.chapters} aria-label="On this page" data-hero-fade>
            {CHAPTERS.map((c, i) => (
              <a
                key={c.id}
                href={`#${c.id}`}
                onClick={(e) => {
                  e.preventDefault();
                  scrollToId(c.id, { lenis });
                }}
              >
                <span className="t-index">{String(i + 1).padStart(2, '0')}</span>
                {c.label}
              </a>
            ))}
          </nav>
        </Container>
      </section>

      {/* ---------------- 01 Company Overview ---------------- */}
      <section id="overview" className={s.overview} data-surface="bone" aria-labelledby="overview-title">
        <Container className={s.overviewGrid}>
          <p className={`t-label ${s.sectionLabel}`}>
            <span className={s.num}>01</span> Company Overview
          </p>
          <h2 id="overview-title" className={s.statement} data-reveal="lines">
            One organisation, bringing technology and business capability together.
          </h2>
          <div className={s.overviewText} data-reveal="stagger">
            <p>
              {site.name} brings together technology services and business capabilities — from software engineering, artificial
              intelligence and cloud infrastructure to IT-enabled services, workforce solutions, professional development and
              research.
            </p>
            <p>
              The aim is straightforward: to be one place organisations can turn to as their needs grow — whether that means building a
              system, running a process, finding the right people or exploring what comes next.
            </p>
          </div>
          <ol className={s.pillars} role="list">
            {PILLARS.map((p, i) => (
              <li key={p.title} className={s.pillar} data-reveal="rise" data-delay={i * 0.1}>
                <span className={s.pillarRule} data-reveal="rule" aria-hidden="true" />
                <span className="t-index">{String(i + 1).padStart(2, '0')}</span>
                <h3 className={s.pillarTitle}>{p.title}</h3>
                <p className={s.pillarText}>{p.text}</p>
              </li>
            ))}
          </ol>
          <figure className={s.wideFigure}>
            <div className={s.wideFrame} data-reveal="clip" data-from="left" data-cursor-label="Data">
              <div className={s.wideDrift} data-parallax="7">
                <div data-reveal-inner className={s.fill}>
                  <Picture image={images.terrain} sizes="(min-width: 1024px) 84vw, 100vw" />
                </div>
              </div>
            </div>
            <figcaption className={s.caption}>
              <span className="t-label">Data terrain</span>
              <span className="t-caption u-text-secondary">Original render · illustrative</span>
            </figcaption>
          </figure>
        </Container>
      </section>

      {/* ---------------- 02 Our Approach (pinned on desktop) ---------------- */}
      <section id="approach" className={s.approach} data-surface="graphite" data-approach aria-labelledby="approach-title">
        <Container className={s.approachGrid}>
          <div className={s.approachText}>
            <p className={`t-label ${s.sectionLabel}`}>
              <span className={s.num}>02</span> Our Approach
            </p>
            <h2 id="approach-title" className={s.h2} data-reveal="lines">
              From understanding to lasting impact.
            </h2>
            <ol className={s.stages} role="list">
              {STAGES.map((st, i) => (
                <li key={st.title} className={s.stage} data-active={stage === i} data-reveal="rise" data-delay={i * 0.08}>
                  <span className="t-index">{String(i + 1).padStart(2, '0')}</span>
                  <div>
                    <h3 className={s.stageTitle}>{st.title}</h3>
                    <p className={s.stageText}>{st.text}</p>
                  </div>
                </li>
              ))}
            </ol>
          </div>
          <div className={s.ringWrap} aria-hidden="true">
            <svg className={s.ring} viewBox="0 0 320 320" data-ring>
              <circle cx="160" cy="160" r={R} className={s.ringTrack} />
              <circle cx="160" cy="160" r={R} className={s.ringProgress} pathLength={1} data-ring-progress transform="rotate(-90 160 160)" />
              {STAGES.map((st, i) => (
                <path key={st.title} d={arc(i)} pathLength={1} className={`${s.arc} ${stage === i ? s.arcOn : ''}`} data-arc />
              ))}
              {STAGES.map((st, i) => {
                const a = ((i + 0.5) / 4) * Math.PI * 2 - Math.PI / 2;
                return (
                  <text key={st.title} x={160 + (R + 26) * Math.cos(a)} y={160 + (R + 26) * Math.sin(a)} className={`${s.arcLabel} ${stage === i ? s.arcLabelOn : ''}`} textAnchor="middle" dominantBaseline="middle">
                    {String(i + 1).padStart(2, '0')}
                  </text>
                );
              })}
            </svg>
            <div className={s.ringCenter}>
              <span className={s.ringNum}>{String(stage + 1).padStart(2, '0')}</span>
              <span className={s.ringTitle}>{STAGES[stage].title}</span>
            </div>
          </div>
        </Container>
      </section>

      {/* ---------------- 03 Technology & Business Capabilities ---------------- */}
      <section id="capabilities" className={s.caps} data-surface="bone" aria-labelledby="caps-title">
        <Container>
          <div className={s.capsHead}>
            <p className={`t-label ${s.sectionLabel}`}>
              <span className={s.num}>03</span> Technology &amp; Business Capabilities
            </p>
            <h2 id="caps-title" className={s.h2} data-reveal="lines">
              Grounded in technology. Extended into business.
            </h2>
          </div>
          <div className={s.capsSplit}>
            {[
              {
                key: 'tech',
                title: 'Technology',
                count: `${counts.techDisciplines} disciplines`,
                image: images.code,
                to: '/capabilities',
                cta: 'Explore technology capabilities',
                items: techCapabilities.map((c) => ({ label: c.title, to: `/capabilities#${techAnchor(c)}` })),
              },
              {
                key: 'biz',
                title: 'Business',
                count: `${counts.businessSolutions} capabilities`,
                image: images.ops,
                to: '/solutions',
                cta: 'Explore business solutions',
                items: solutions.map((x) => ({ label: x.title, to: `/solutions#${x.slug}` })),
              },
            ].map((col) => (
              <div key={col.key} className={s.capsCol}>
                <div className={s.capsFrame} data-reveal="clip" data-from={col.key === 'tech' ? 'right' : 'left'}>
                  <div data-reveal-inner className={s.fill}>
                    <Picture image={col.image} sizes="(min-width: 1024px) 42vw, 100vw" />
                  </div>
                  <span className={s.capsTag}>
                    <span>{col.title}</span>
                    <span className="t-label-s">{col.count}</span>
                  </span>
                </div>
                <ul role="list" className={s.capsList} data-reveal="stagger">
                  {col.items.map((it) => (
                    <li key={it.to}>
                      <Link to={it.to} className={s.capsLink}>
                        <span>{it.label}</span>
                        <svg viewBox="0 0 16 16" aria-hidden="true">
                          <path d="M1 8h13M9 3l5 5-5 5" fill="none" stroke="currentColor" strokeWidth="1.25" />
                        </svg>
                      </Link>
                    </li>
                  ))}
                </ul>
                <Link to={col.to} className={s.capsMore}>
                  {col.cta}
                </Link>
              </div>
            ))}
          </div>
        </Container>
      </section>

      {/* ---------------- 04 Working Philosophy ---------------- */}
      <section id="philosophy" className={s.philosophy} data-surface="graphite" aria-labelledby="philosophy-title">
        <Container className={s.philoGrid}>
          <div className={s.philoHead}>
            <p className={`t-label ${s.sectionLabel}`}>
              <span className={s.num}>04</span> Our Working Philosophy
            </p>
            <h2 id="philosophy-title" className={s.h2} data-reveal="lines">
              Five principles we hold ourselves to.
            </h2>
          </div>
          <ol role="list" className={s.principles}>
            {PRINCIPLES.map((p, i) => (
              <li key={p.title} className={s.principle} data-reveal="rise">
                <span className={s.principleNum} aria-hidden="true">
                  {String(i + 1).padStart(2, '0')}
                </span>
                <h3 className={s.principleTitle}>{p.title}</h3>
                <p className={s.principleText}>{p.text}</p>
                <span className={s.principleLine} aria-hidden="true" />
              </li>
            ))}
          </ol>
        </Container>
      </section>

      {/* ---------------- 05 Commitment to Progress ---------------- */}
      <section id="progress" className={s.commit} data-surface="bone" aria-labelledby="progress-title">
        <Container className={s.commitGrid}>
          <p className={`t-label ${s.sectionLabel}`} id="progress-title">
            <span className={s.num}>05</span> Our Commitment to Progress
          </p>
          <p className={s.commitText} data-commit>
            {commitWords.map((w, i) => (
              <span key={i} data-commit-word>
                {w}{' '}
              </span>
            ))}
          </p>
          <ul role="list" className={s.promises} data-reveal="stagger">
            {PROMISES.map((p, i) => (
              <li key={p}>
                <span className="t-index">{String(i + 1).padStart(2, '0')}</span>
                {p}
              </li>
            ))}
          </ul>
        </Container>
      </section>

      {/* ---------------- 06 Company details & leadership (only when filled) ---------------- */}
      {HAS_COMPANY && (
        <section id="company" className={s.philosophy} data-surface="graphite" aria-labelledby="company-title">
          <Container className={s.philoGrid}>
            <div className={s.philoHead}>
              <p className={`t-label ${s.sectionLabel}`}>
                <span className={s.num}>06</span> Company
              </p>
              <h2 id="company-title" className={s.h2} data-reveal="lines">
                Who we are, on record.
              </h2>
            </div>
            <div className={s.principles}>
              {DETAILS.length > 0 && (
                <div className={s.companyBlock}>
                  <h3 className={`t-label ${s.companyLabel}`}>Company details</h3>
                  <dl className={s.companyList} data-reveal="stagger">
                    {DETAILS.map((d) => (
                      <div key={d.label}>
                        <dt className="t-index">{d.label}</dt>
                        <dd>{d.value}</dd>
                      </div>
                    ))}
                  </dl>
                </div>
              )}
              {LEADERS.length > 0 && (
                <div className={s.companyBlock}>
                  <h3 className={`t-label ${s.companyLabel}`}>Leadership</h3>
                  <ul role="list">
                    {LEADERS.map((p, i) => (
                      <li key={p.name} className={s.principle} data-reveal="rise">
                        <span className={s.principleNum} aria-hidden="true">
                          {String(i + 1).padStart(2, '0')}
                        </span>
                        <p className={s.principleTitle}>{p.name}</p>
                        <p className={s.principleText}>{p.role}</p>
                        <span className={s.principleLine} aria-hidden="true" />
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          </Container>
        </section>
      )}

      <NextStep
        id="about-next"
        eyebrow="Start a conversation"
        title="Let's talk about what you're building."
        text="Share a technology requirement, a business challenge or an idea worth exploring."
        primary={{ label: 'Contact us', to: '/contact' }}
        secondary={{ label: 'Explore capabilities', to: '/capabilities' }}
      />
    </div>
  );
}

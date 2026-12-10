import { useRef } from 'react';
import { Container } from '@/components/layout/Container';
import { Grid, GridItem } from '@/components/layout/Grid';
import { Section } from '@/components/layout/Section';
import { Button } from '@/components/ui/Button';
import { gsap, useGSAP, motionConditions } from '@/lib/motion/gsap';
import { duration, ease, stagger, brand, derived } from '@/design-system/tokens';
import { pillars } from '@/config/site';
import { usePage } from '@/lib/meta/usePage';
import s from './SystemPage.module.css';

/**
 * INTERNAL design-system specimen for Phase 01 review.
 * All copy on this page is sample setting for typography — not site content.
 */

type Swatch = { name: string; hex: string; role: string };

/** The three brand colours — final, not to be changed in later phases. */
const brandColours = [
  {
    name: 'Graphite',
    token: '--color-graphite',
    hex: brand.graphite,
    fg: brand.bone,
    uses: ['Primary dark backgrounds', 'Navigation and footer', 'Dark sections, cards, containers', 'Text on Bone · 14.5:1'],
  },
  {
    name: 'Bone',
    token: '--color-bone',
    hex: brand.bone,
    fg: brand.graphite,
    uses: ['Primary light backgrounds', 'Text on Graphite · 14.5:1', 'Headings, editorial sections', 'Light content surfaces'],
  },
  {
    name: 'Ignition Orange',
    token: '--color-ignition',
    hex: brand.ignition,
    fg: brand.graphite,
    uses: ['Primary CTAs (graphite text · 5.7:1)', 'Highlighted words, key headings', 'Hover, active and selected states', 'Motion and animation accents'],
  },
];

/** Shades mixed from the brand colours — depth and hierarchy, not new colours. */
const derivedFamilies: { title: string; note: string; swatches: Swatch[] }[] = [
  {
    title: 'Graphite layers',
    note: 'Graphite with 3–12% Bone mixed in',
    swatches: [
      { name: 'Raised', hex: derived.graphiteRaised, role: 'Raised surface' },
      { name: 'Panel', hex: derived.graphitePanel, role: 'Cards, containers' },
      { name: 'Panel hover', hex: derived.graphitePanelHover, role: 'Card hover' },
      { name: 'Solid line', hex: derived.graphiteSolidLine, role: 'Opaque divider' },
      { name: 'Muted', hex: derived.boneMuted, role: 'Text 2° on graphite · 6.7:1' },
      { name: 'Subtle', hex: derived.boneSubtle, role: 'Text 3° on graphite · 5.2:1' },
    ],
  },
  {
    title: 'Bone layers',
    note: 'Bone with 4–30% Graphite; Ignition deepened with Graphite',
    swatches: [
      { name: 'Sunken', hex: derived.boneSunken, role: 'Sunken surface' },
      { name: 'Panel', hex: derived.bonePanel, role: 'Cards on bone' },
      { name: 'Panel hover', hex: derived.bonePanelHover, role: 'Card hover' },
      { name: 'Muted', hex: derived.graphiteMuted, role: 'Text 2° on bone · 8.2:1' },
      { name: 'Subtle', hex: derived.graphiteSubtle, role: 'Text 3° on bone · 6.0:1' },
      { name: 'Ignition ink', hex: derived.ignitionInk, role: 'Orange text on bone · 4.75:1' },
    ],
  },
];

const typeScale = [
  { cls: 't-display-xxl', name: 'Display XXL', spec: 'Archivo 118% · 300 · 56→184px · lh 0.92 · −0.04em', sample: 'Infrastructure' },
  { cls: 't-display-xl', name: 'Display XL', spec: 'Archivo 118% · 400 · 46→128px · lh 0.92 · −0.04em', sample: 'Engineered systems' },
  { cls: 't-display-l', name: 'Display L / H1', spec: 'Archivo 118% · 400 · 38→88px · lh 0.96 · −0.032em', sample: 'Built to operate at scale' },
  { cls: 't-h2', name: 'Heading 2', spec: 'Archivo 108% · 400 · 30→60px · lh 1.04 · −0.024em', sample: 'Cloud computing and infrastructure' },
  { cls: 't-h3', name: 'Heading 3', spec: 'Archivo 108% · 400 · 24→38px · lh 1.15 · −0.014em', sample: 'Data centre and server management' },
  { cls: 't-h4', name: 'Heading 4', spec: 'Archivo 108% · 500 · 20→26px · lh 1.3', sample: 'Cybersecurity and networking' },
  { cls: 't-lead', name: 'Lead', spec: 'Instrument Sans · 400 · 18→24px · lh 1.45', sample: 'Lead paragraphs introduce a section in one or two measured sentences, set in secondary text colour.' },
  { cls: 't-body', name: 'Body', spec: 'Instrument Sans · 400 · 16px · lh 1.6 · max 64ch', sample: 'Body copy is set at sixteen pixels with generous leading and a sixty-four character measure, so long technical descriptions remain comfortable to read on every device.' },
  { cls: 't-nav', name: 'Navigation', spec: 'Instrument Sans · 500 · 15px · +0.005em', sample: 'Capabilities\u2003\u2003Company\u2003\u2003Careers\u2003\u2003Contact' },
  { cls: 't-label', name: 'Label', spec: 'JetBrains Mono · 400 · 12px · caps · +0.08em', sample: '01 — Engineering / 04 capabilities' },
  { cls: 't-caption', name: 'Caption', spec: 'Instrument Sans · 400 · 13px · tertiary', sample: 'Captions annotate imagery and data.' },
];

const spacing = [
  ['1', 4], ['2', 8], ['3', 12], ['4', 16], ['6', 24], ['8', 32], ['12', 48], ['16', 64], ['24', 96], ['32', 128],
] as const;

const motions = [
  { name: 'Reveal', token: 'expo.out · 0.9s', ease: ease.outExpo, dur: duration.slower, use: 'Headlines, images, section entrances' },
  { name: 'Interface', token: 'power3.out · 0.32s', ease: ease.outQuart, dur: duration.base, use: 'Hover, menus, small UI state changes' },
  { name: 'Wipe', token: 'power4.inOut · 0.9s', ease: ease.inOutQuart, dur: duration.slower, use: 'Route transitions, surface changes' },
  { name: 'Exit', token: 'power3.in · 0.32s', ease: ease.inQuart, dur: duration.base, use: 'Elements leaving — always faster than entry' },
];

const headline = ['Engineered', 'for the', 'enterprise.'];

export default function SystemPage() {
  // Internal review page: never indexed, never in the sitemap.
  usePage({ noindex: true, title: 'Design system (internal)', description: 'Internal design-system specimen.' });
  const root = useRef<HTMLDivElement>(null);

  // Page-entrance sample: hairline draws, then masked lines rise.
  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(motionConditions, (ctx) => {
        const { reduceMotion } = ctx.conditions as Record<string, boolean>;
        if (reduceMotion) {
          gsap.from('[data-anim="fade"]', { autoAlpha: 0, duration: duration.fast, ease: 'none' });
          return;
        }
        const tl = gsap.timeline({ defaults: { ease: ease.outExpo } });
        tl.from('[data-anim="rule"]', { scaleX: 0, duration: duration.cinematic })
          .from('[data-anim="line"]', { yPercent: 110, duration: duration.slower + 0.2, stagger: stagger.lines }, 0.15)
          .from('[data-anim="fade"]', { autoAlpha: 0, y: 16, duration: duration.slower, stagger: stagger.items }, 0.55);
      });
    },
    { scope: root },
  );

  const play = (index: number, motionEase: string, dur: number) => {
    const puck = root.current?.querySelector<HTMLElement>(`[data-puck="${index}"]`);
    const track = puck?.parentElement;
    if (!puck || !track) return;
    const distance = track.clientWidth - puck.clientWidth;
    gsap.fromTo(puck, { x: 0 }, { x: distance, ease: motionEase, duration: dur, overwrite: true });
  };

  return (
    <div ref={root}>
      {/* ---------------------------------------------------------- HERO */}
      <section data-surface="graphite">
        <Container>
          <div className={s.top}>
            <span className="t-label">Design System — Phase 01</span>
            <div className={s.topMeta}>
              <span className="t-label u-text-tertiary">Internal specimen</span>
              <span className="t-label u-text-tertiary">v0.1</span>
            </div>
          </div>

          <div className={s.hero}>
            <div className={`${s.heroHead} l-section-head`} style={{ borderTop: 0, paddingTop: 0 }}>
              <span className="t-index" data-anim="fade">00 / Direction</span>
              <span className="t-label u-text-tertiary" data-anim="fade">Sample setting — not site copy</span>
            </div>
            <hr className={`l-rule ${s.drawRule}`} data-anim="rule" data-weight="strong" />
            <Grid>
              <h1 className={`t-display-xxl ${s.heroTitle}`} style={{ marginTop: 'var(--space-8)' }}>
                {headline.map((text, i) => (
                  <span className={s.line} key={text}>
                    <span className={s.lineInner} data-anim="line">
                      {i === 2 ? (
                        <>
                          <em className="t-editorial t-highlight">enterprise</em>.
                        </>
                      ) : (
                        text
                      )}
                    </span>
                  </span>
                ))}
              </h1>
            </Grid>
            <Grid className={s.heroFoot}>
              <GridItem span={{ m: 4, t: 6, l: 5 }} data-anim="fade">
                <p className="t-lead">
                  Graphite and Bone carry the identity; Ignition Orange is reserved for action, emphasis and motion.
                  Typography leads; movement behaves like precision machinery.
                </p>
              </GridItem>
              <GridItem span={{ m: 4, t: 8, l: 5 }} start={{ l: 8 }} data-anim="fade">
                <div className={s.heroActions}>
                  <Button variant="primary">Primary action</Button>
                  <Button variant="secondary">Secondary</Button>
                </div>
              </GridItem>
            </Grid>
          </div>
        </Container>
      </section>

      {/* ---------------------------------------------------------- COLOUR */}
      <Section surface="raised" rhythm="s" aria-labelledby="colour">
        <div className="l-section-head">
          <span className="t-index">01</span>
          <span className="t-label u-text-tertiary">Colour</span>
        </div>
        <Grid className={s.sectionTitle}>
          <GridItem span={{ m: 4, t: 8, l: 7 }}>
            <h2 id="colour" className="t-display-l">
              Graphite, Bone, <em className="t-editorial t-highlight">Ignition</em>.
            </h2>
          </GridItem>
          <GridItem span={{ m: 4, t: 6, l: 4 }} start={{ l: 9 }}>
            <p className="t-body u-text-secondary">
              Three brand colours, final. Every other shade is a mix or an opacity of these three. Components use
              semantic tokens, so a section switches between Graphite and Bone with one attribute.
            </p>
          </GridItem>
        </Grid>

        <div className={s.brandRow}>
          {brandColours.map((c) => (
            <div className={s.brandSwatch} key={c.name} style={{ background: c.hex, color: c.fg }}>
              <div className={s.brandHead}>
                <span className="t-h3">{c.name}</span>
                <span className="t-label">{c.hex}</span>
              </div>
              <ul role="list" className={s.brandUses}>
                {c.uses.map((u) => (
                  <li key={u} className="t-body-s">
                    {u}
                  </li>
                ))}
              </ul>
              <span className="t-label-s">{c.token}</span>
            </div>
          ))}
        </div>

        <div className={s.balance} aria-label="Target colour balance per page">
          <div style={{ flex: 58, background: brand.graphite }} />
          <div style={{ flex: 36, background: brand.bone }} />
          <div style={{ flex: 6, background: brand.ignition }} />
        </div>
        <div className={s.balanceLegend}>
          <span className="t-label u-text-tertiary">Target balance per page</span>
          <span className="t-label u-text-tertiary">Graphite ~55–60% · Bone ~35–40% · Ignition ≤ 5–8%</span>
        </div>

        {derivedFamilies.map((family) => (
          <div className={s.swatchFamily} key={family.title}>
            <div className={s.familyHead}>
              <h3 className="t-h4">{family.title}</h3>
              <span className="t-caption">{family.note}</span>
            </div>
            <div className={s.swatches}>
              {family.swatches.map((sw) => (
                <div className={s.swatch} key={sw.name + sw.hex}>
                  <div className={s.chip} style={{ background: sw.hex }} />
                  <div className={s.swatchMeta}>
                    <span className="t-label">{sw.name}</span>
                    <span className="t-label-s u-text-tertiary">{sw.hex.toUpperCase()}</span>
                    <span className="t-caption">{sw.role}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        ))}
      </Section>

      {/* ---------------------------------------------------------- TYPE */}
      <Section surface="graphite" rhythm="s" aria-labelledby="type">
        <div className="l-section-head">
          <span className="t-index">02</span>
          <span className="t-label u-text-tertiary">Typography</span>
        </div>
        <Grid className={s.sectionTitle}>
          <GridItem span={{ m: 4, t: 8, l: 8 }}>
            <h2 id="type" className="t-display-l">
              Type is the <em className="t-editorial">architecture</em>.
            </h2>
          </GridItem>
        </Grid>

        <Grid className={s.familyGrid}>
          {[
            { label: 'Display', name: 'Archivo — expanded', style: { fontFamily: 'var(--font-display)', fontStretch: '118%', fontWeight: 300 } },
            { label: 'Text', name: 'Instrument Sans', style: { fontFamily: 'var(--font-text)' } },
            { label: 'Editorial accent', name: 'Newsreader italic', style: { fontFamily: 'var(--font-editorial)', fontStyle: 'italic', fontWeight: 300 } },
            { label: 'Technical', name: 'JetBrains Mono', style: { fontFamily: 'var(--font-mono)' } },
          ].map((f) => (
            <GridItem span={{ m: 4, t: 4, l: 3 }} key={f.label} className={s.familyCard}>
              <span className="t-label u-text-tertiary">{f.label}</span>
              <div className={s.familyGlyph} style={f.style}>
                Ag
              </div>
              <span className="t-body-s">{f.name}</span>
            </GridItem>
          ))}
        </Grid>

        {typeScale.map((t) => (
          <div className={s.typeRow} key={t.name}>
            <div className={s.typeMeta}>
              <span className="t-label">{t.name}</span>
              <span className="t-caption">{t.spec}</span>
            </div>
            <div className={t.cls}>{t.sample}</div>
          </div>
        ))}
      </Section>

      {/* ---------------------------------------------------------- GRID */}
      <Section surface="bone" rhythm="s" aria-labelledby="grid">
        <div className="l-section-head">
          <span className="t-index">03</span>
          <span className="t-label u-text-tertiary">Grid &amp; spacing</span>
        </div>
        <Grid className={s.sectionTitle}>
          <GridItem span={{ m: 4, t: 8, l: 7 }}>
            <h2 id="grid" className="t-display-l">
              Measured in <em className="t-editorial">columns</em>.
            </h2>
          </GridItem>
          <GridItem span={{ m: 4, t: 6, l: 4 }} start={{ l: 9 }}>
            <p className="t-body u-text-secondary">
              4 columns on mobile, 8 on tablet, 12 from 1024px. Margins scale 20→80px, gutters 16→32px. Resize the
              window to see the grid re-form.
            </p>
          </GridItem>
        </Grid>
        <Grid className={s.gridDemo} aria-hidden="true">
          {Array.from({ length: 12 }, (_, i) => (
            <div className={`${s.col} t-label-s`} key={i}>
              {String(i + 1).padStart(2, '0')}
            </div>
          ))}
        </Grid>
        <div style={{ marginTop: 'var(--space-16)' }}>
          {spacing.map(([token, px]) => (
            <div className={s.spaceRow} key={token}>
              <span className="t-label">space-{token}</span>
              <span className="t-label u-text-tertiary">{px}px</span>
              <div className={s.spaceBar} style={{ width: px * 2 }} />
            </div>
          ))}
        </div>
      </Section>

      {/* ---------------------------------------------------------- COMPONENTS */}
      <Section surface="graphite" rhythm="s" aria-labelledby="components">
        <div className="l-section-head">
          <span className="t-index">04</span>
          <span className="t-label u-text-tertiary">Actions</span>
        </div>
        <Grid className={s.sectionTitle}>
          <GridItem span={{ m: 4, t: 8, l: 8 }}>
            <h2 id="components" className="t-display-l">
              Square corners, <em className="t-editorial">precise</em> states.
            </h2>
          </GridItem>
        </Grid>
        <div className={s.buttonBoard}>
          <div className={s.buttonPanel} data-surface="graphite">
            <span className="t-label u-text-tertiary">On graphite — hover to see the wipe</span>
            <Button variant="primary">Primary — Ignition</Button>
            <Button variant="secondary">Secondary</Button>
            <Button variant="inverse">Inverse</Button>
            <Button variant="link">Text link</Button>
            <Button variant="secondary" disabled>
              Disabled
            </Button>
          </div>
          <div className={s.buttonPanel} data-surface="bone">
            <span className="t-label u-text-tertiary">On bone</span>
            <Button variant="primary">Primary — Ignition</Button>
            <Button variant="secondary">Secondary</Button>
            <Button variant="inverse">Inverse</Button>
            <Button variant="link">Text link</Button>
            <Button variant="primary" size="large">
              Large
            </Button>
          </div>
        </div>
      </Section>

      {/* ---------------------------------------------------------- MOTION */}
      <Section surface="raised" rhythm="s" aria-labelledby="motion">
        <div className="l-section-head">
          <span className="t-index">05</span>
          <span className="t-label u-text-tertiary">Motion</span>
        </div>
        <Grid className={s.sectionTitle}>
          <GridItem span={{ m: 4, t: 8, l: 7 }}>
            <h2 id="motion" className="t-display-l">
              Fast start, <em className="t-editorial t-highlight">long</em> settle.
            </h2>
          </GridItem>
          <GridItem span={{ m: 4, t: 6, l: 4 }} start={{ l: 9 }}>
            <p className="t-body u-text-secondary">
              No bounce, no elastic, no spin. Select a curve to run it. With reduced motion enabled, the page entrance
              above becomes a short fade.
            </p>
          </GridItem>
        </Grid>
        {motions.map((m, i) => (
          <div className={s.motionRow} key={m.name}>
            <div>
              <Button variant="link" arrow={false} onClick={() => play(i, m.ease, m.dur)}>
                Run {m.name}
              </Button>
            </div>
            <div className="t-caption">
              <span className="t-label" style={{ display: 'block', color: 'var(--text-primary)' }}>
                {m.token}
              </span>
              {m.use}
            </div>
            <div className={s.track}>
              <div className={s.puck} data-puck={i} />
            </div>
          </div>
        ))}
      </Section>

      {/* ---------------------------------------------------------- IA */}
      <Section surface="bone" rhythm="m" aria-labelledby="pillars">
        <div className="l-section-head">
          <span className="t-index">06</span>
          <span className="t-label u-text-tertiary">Proposed information architecture</span>
        </div>
        <Grid className={s.sectionTitle}>
          <GridItem span={{ m: 4, t: 8, l: 8 }}>
            <h2 id="pillars" className="t-display-l">
              Twelve capabilities, <em className="t-editorial t-highlight">four</em> pillars.
            </h2>
          </GridItem>
        </Grid>
        <Grid className={s.pillars}>
          {pillars.map((p) => (
            <GridItem span={{ m: 4, t: 4, l: 3 }} key={p.id} className={s.pillar}>
              <span className="t-index">{p.index}</span>
              <h3 className={`t-h3 ${s.pillarTitle}`}>{p.title}</h3>
              <ul role="list" className={s.capList}>
                {p.capabilities.map((c, i) => (
                  <li key={c.slug} className="t-body-s">
                    <span className="t-index">{String(i + 1).padStart(2, '0')}</span>
                    {c.title}
                  </li>
                ))}
              </ul>
            </GridItem>
          ))}
        </Grid>
        <p className={`t-caption ${s.note}`}>
          Grouping and pillar names are a Phase 01 proposal for approval. Capability names are from the brief.
        </p>
      </Section>
    </div>
  );
}

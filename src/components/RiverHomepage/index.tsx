import { type CSSProperties, type ReactNode } from 'react'
import { SectionWrapper } from 'site-builder-foundation'
import { RIVER_PROD_CLUB } from '../river/shared'

// ── River homepage — faithful clone ──────────────────────────────────────────
//
// Mirrors the Squarespace River Golf Training demo's "fluid-engine" 24-column
// grid layout exactly. Each section sets its own row count + block positions
// (grid-area: row/col/row/col on the 26-track grid: 1 gutter + 24 content + 1
// gutter). Row height scales with container width × 0.0215 (Squarespace's
// scaling factor). 11px row+column gaps everywhere.
//
// Body copy is original — written to fit each section's structural function.
// Short factual labels (program names, location, credentials) match the demo
// since they're functional, not creative content.

const GEIST = "'Geist', 'Helvetica Neue', Helvetica, Arial, sans-serif"
const GEIST_MONO = "'Geist Mono', 'SF Mono', Menlo, monospace"
const ASSET = (name: string) => `/river/${name}`

// Palette (matches RIVER_THEME_PACK):
//   white #FFFFFF  light-accent #F1ECE3  accent #475C46  dark-accent #26342A  black #0B0B0B
const CREAM = '#F1ECE3'
const FOREST = '#475C46'
const DARK_FOREST = '#26342A'
const NEAR_BLACK = '#0B0B0B'
const PALE_TEXT = '#C9D0BD'
// Soft blue/lavender from the River template's secondary palette — used as
// the Testimonial section's section bg per the source.
const BLUE_MIST = '#DDE3E8'

interface RiverHomepageProps {
  disabled?: boolean
  onSectionPicked?: (sectionId: string, blockName: string) => void
  onNavigateToPdp?: (slug: string) => void
}

export default function RiverHomepage({ disabled = false, onSectionPicked = noop, onNavigateToPdp }: RiverHomepageProps) {
  return (
    <>
      <FluidStyles />
      <Hero disabled={disabled} onSectionPicked={onSectionPicked} />
      <ValueProps disabled={disabled} onSectionPicked={onSectionPicked} />
      <Testimonial disabled={disabled} onSectionPicked={onSectionPicked} />
      <Programs disabled={disabled} onSectionPicked={onSectionPicked} onNavigateToPdp={onNavigateToPdp} />
      <Instructor disabled={disabled} onSectionPicked={onSectionPicked} />
      <Stories disabled={disabled} onSectionPicked={onSectionPicked} />
      <FaqSection disabled={disabled} onSectionPicked={onSectionPicked} />
      <Offer disabled={disabled} onSectionPicked={onSectionPicked} />
      <FooterSection disabled={disabled} onSectionPicked={onSectionPicked} />
    </>
  )
}

// Split renders so App.tsx can interleave the shared divider 1 machinery
// (Add Section / AI orb / inserted-sections / GenerateSectionDivider chat)
// between the hero and the rest of the River sections — same pattern as
// Adrienne where divider 1 sits between hero and split.
export function RiverHero({ disabled = false, onSectionPicked = noop }: RiverHomepageProps) {
  return (
    <>
      <FluidStyles />
      <Hero disabled={disabled} onSectionPicked={onSectionPicked} />
    </>
  )
}

// Per-section exports so App.tsx can interleave a SeamRail between every
// adjacent pair. The seam topology itself is discovered at runtime by
// useDiscoveredSeams (walks the rendered DOM for `data-section-id`); these
// exports just give the homepage's section ordering a name for JSX
// interleaving. Order matches the demo: hero → value-props → testimonial →
// programs → instructor → stories → offer → footer.
//
// `RiverAfterDiv1` / `RiverAfterDiv2` are kept as back-compat aliases.

export function RiverValueProps({ disabled = false, onSectionPicked = noop }: RiverHomepageProps) {
  return <ValueProps disabled={disabled} onSectionPicked={onSectionPicked} />
}

export function RiverTestimonial({ disabled = false, onSectionPicked = noop }: RiverHomepageProps) {
  return <Testimonial disabled={disabled} onSectionPicked={onSectionPicked} />
}

export function RiverPrograms({ disabled = false, onSectionPicked = noop, onNavigateToPdp }: RiverHomepageProps) {
  return <Programs disabled={disabled} onSectionPicked={onSectionPicked} onNavigateToPdp={onNavigateToPdp} />
}

export function RiverInstructor({ disabled = false, onSectionPicked = noop }: RiverHomepageProps) {
  return <Instructor disabled={disabled} onSectionPicked={onSectionPicked} />
}

export function RiverStories({ disabled = false, onSectionPicked = noop }: RiverHomepageProps) {
  return <Stories disabled={disabled} onSectionPicked={onSectionPicked} />
}

export function RiverFaq({ disabled = false, onSectionPicked = noop }: RiverHomepageProps) {
  return <FaqSection disabled={disabled} onSectionPicked={onSectionPicked} />
}

export function RiverOffer({ disabled = false, onSectionPicked = noop }: RiverHomepageProps) {
  return <Offer disabled={disabled} onSectionPicked={onSectionPicked} />
}

export function RiverFooter({ disabled = false, onSectionPicked = noop }: RiverHomepageProps) {
  // Self-contained for cross-page reuse — the FooterSection uses .river-fluid
  // / .river-h2 / .river-eyebrow CSS defined inside <FluidStyles>. When the
  // homepage renders this footer it already has FluidStyles mounted at the
  // top of its render path; duplicate <style> tags are inert.
  return (
    <>
      <FluidStyles />
      <FooterSection disabled={disabled} onSectionPicked={onSectionPicked} />
    </>
  )
}

export function RiverAfterDiv1({ disabled = false, onSectionPicked = noop }: RiverHomepageProps) {
  return (
    <>
      <RiverValueProps disabled={disabled} onSectionPicked={onSectionPicked} />
      <RiverTestimonial disabled={disabled} onSectionPicked={onSectionPicked} />
    </>
  )
}

export function RiverAfterDiv2({ disabled = false, onSectionPicked = noop, onNavigateToPdp }: RiverHomepageProps) {
  return (
    <>
      <Programs disabled={disabled} onSectionPicked={onSectionPicked} onNavigateToPdp={onNavigateToPdp} />
      <Instructor disabled={disabled} onSectionPicked={onSectionPicked} />
      <Stories disabled={disabled} onSectionPicked={onSectionPicked} />
      <FaqSection disabled={disabled} onSectionPicked={onSectionPicked} />
      <Offer disabled={disabled} onSectionPicked={onSectionPicked} />
      <FooterSection disabled={disabled} onSectionPicked={onSectionPicked} />
    </>
  )
}

// Back-compat alias for the default export's full render.
export function RiverRest({ disabled = false, onSectionPicked = noop }: RiverHomepageProps) {
  return (
    <>
      <RiverAfterDiv1 disabled={disabled} onSectionPicked={onSectionPicked} />
      <RiverAfterDiv2 disabled={disabled} onSectionPicked={onSectionPicked} />
    </>
  )
}

const noop = () => {}

// ── Fluid-engine primitives ──────────────────────────────────────────────────
//
// CSS variables let each section override its own row count + theme colors.
// Grid columns: minmax(gutter,1fr) + repeat(24, cell) + minmax(gutter,1fr).
// Row height: container-width × 0.0215 (Squarespace's scaling factor).

function FluidStyles() {
  return (
    <style>{`
      .river-fluid {
        /* Site gutter — fixed 28px left/right page margins per demo. */
        --river-gutter: 28px;
        --river-max: 1500px;
        --river-container: min(var(--river-max), calc(100vw - var(--river-gutter) * 2));
        --river-cell: calc((var(--river-container) - 11px * 23) / 24);
        --river-row: calc(var(--river-container) * 0.0215);

        display: grid;
        position: relative;
        grid-template-columns:
          minmax(calc(var(--river-gutter) - 11px), 1fr)
          repeat(24, minmax(0, var(--river-cell)))
          minmax(calc(var(--river-gutter) - 11px), 1fr);
        row-gap: 11px;
        column-gap: 11px;
        width: 100%;
        box-sizing: border-box;
        font-family: ${GEIST};
      }
      .river-block { display: flex; box-sizing: border-box; }
      .river-block-content { display: flex; flex-direction: column; width: 100%; }
      .river-h1 {
        font-family: ${GEIST};
        font-weight: 400;
        font-size: clamp(48px, 6vw, 96px);
        line-height: 1.05;
        letter-spacing: -0.018em;
        margin: 0;
      }
      .river-h2 {
        font-family: ${GEIST};
        font-weight: 400;
        font-size: clamp(34px, 3.8vw, 56px);
        line-height: 1.1;
        letter-spacing: -0.012em;
        margin: 0;
      }
      .river-h3 {
        font-family: ${GEIST};
        font-weight: 400;
        font-size: clamp(24px, 2.2vw, 32px);
        line-height: 1.22;
        letter-spacing: -0.008em;
        margin: 0;
      }
      .river-h4 {
        font-family: ${GEIST};
        font-weight: 400;
        font-size: 18px;
        line-height: 1.4;
        letter-spacing: 0.01em;
        margin: 0;
      }
      .river-eyebrow {
        font-family: ${GEIST_MONO};
        font-weight: 400;
        font-size: 12px;
        line-height: 1.5;
        letter-spacing: 0.08em;
        text-transform: uppercase;
        margin: 0;
      }
      /* Body text — Geist 300 (Light) per the demo's lighter visual weight. */
      .river-body {
        font-family: ${GEIST};
        font-weight: 300;
        font-size: 15px;
        line-height: 1.55;
        margin: 0;
      }
      /* Value-prop paragraphs in section 2 — Geist 300 (Light) set in a
         narrow column, justified + hyphenated to produce the demo's tight,
         uniform editorial column. */
      .river-body--mono {
        font-family: ${GEIST};
        font-weight: 300;
        font-size: 15px;
        line-height: 1.55;
        letter-spacing: 0;
        margin: 0;
        text-align: justify;
        hyphens: auto;
        -webkit-hyphens: auto;
        text-justify: inter-word;
      }
      .river-stat-big {
        font-family: ${GEIST};
        font-weight: 300;
        font-size: clamp(120px, 14vw, 220px);
        line-height: 0.95;
        letter-spacing: -0.045em;
        margin: 0;
      }
      .river-hr {
        width: 100%;
        height: 0;
        border: 0;
        border-top: 1px solid currentColor;
        opacity: 0.55;
        margin: 0;
      }
      /* All images on River pages get a soft, consistent corner radius
         that matches the demo's photography treatment. */
      .river-image {
        border-radius: 14px;
        overflow: hidden;
      }
      /* Pill button — fully rounded corners per River template style. */
      .river-btn {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        padding: 14px 26px;
        font-family: ${GEIST};
        font-size: 14px;
        font-weight: 400;
        letter-spacing: 0;
        text-transform: none;
        border: 1px solid currentColor;
        border-radius: 9999px;
        background: transparent;
        color: currentColor;
        cursor: default;
        white-space: nowrap;
        line-height: 1;
      }
      .river-btn--fill {
        background: currentColor;
        border-color: currentColor;
      }
      .river-btn--fill > span { color: var(--river-btn-text, ${NEAR_BLACK}); }
      .river-btn--sm {
        padding: 11px 20px;
        font-size: 12px;
      }
      .river-btn--lg {
        padding: 18px 32px;
        font-size: 15px;
      }
    `}</style>
  )
}

// Map data-section-theme to the foreground/background pair so the section
// inherits the demo's intended palette role without callers needing to pass
// hex values manually (and accidentally passing the wrong one).
// Section-theme → bg/fg roles. In the River demo, `bright` resolves to
// near-white (NOT the saturated cream of the palette light-accent); the
// cream only appears as the explicit Shape backdrop on the value-props
// top half. `light` is the same near-white. Keeping them visually equal
// matches the demo's two-tone strategy: pale section bg + cream Shape.
const THEME_COLORS: Record<'black' | 'bright' | 'dark' | 'light', { bg: string; color: string }> = {
  black:  { bg: NEAR_BLACK,  color: '#FFFFFF' },
  bright: { bg: '#FFFFFF',   color: NEAR_BLACK },
  dark:   { bg: DARK_FOREST, color: '#FFFFFF' },
  light:  { bg: '#FFFFFF',   color: NEAR_BLACK },
}

function Section({
  id,
  label,
  theme,
  rows,
  disabled,
  onSectionPicked,
  bgImage,
  bgImageBleedTop = 0,
  children,
  bg,
  color,
}: {
  id: string
  label: string
  theme: 'black' | 'bright' | 'dark' | 'light'
  rows: number
  disabled: boolean
  onSectionPicked: (sectionId: string, blockName: string) => void
  bgImage?: string
  /** How many px the bg image should bleed ABOVE the section's top edge —
   *  used by the Hero to extend the photo up under the transparent header. */
  bgImageBleedTop?: number
  children: ReactNode
  bg?: string
  color?: string
}) {
  const resolved = THEME_COLORS[theme]
  const fg = color ?? resolved.color
  const sectionBg = bg ?? resolved.bg
  return (
    <SectionWrapper sectionId={id} sectionLabel={label} disabled={disabled} onBlockPicked={onSectionPicked}>
      <section
        data-section-id={id}
        data-section-theme={theme}
        style={{
          position: 'relative',
          width: '100%',
          background: sectionBg,
          color: fg,
          // overflow visible only when the bg image bleeds up; everything
          // else still clips its content to the section bounds.
          overflow: bgImageBleedTop > 0 ? 'visible' : 'hidden',
        }}
      >
        {bgImage && (
          <>
            <img
              src={bgImage}
              alt=""
              style={{
                position: 'absolute',
                left: 0,
                right: 0,
                top: -bgImageBleedTop,
                bottom: 0,
                width: '100%',
                height: `calc(100% + ${bgImageBleedTop}px)`,
                objectFit: 'cover',
                objectPosition: 'center 50%',
                zIndex: 0,
              }}
            />
            {/* Top-down scrim so the transparent site header's white nav
                reads against whatever's at the top of the hero photo
                (grass, sky, etc.). Only applied when the bg image bleeds
                up — i.e. when there's a header overlaying it. */}
            {bgImageBleedTop > 0 && (
              <div
                aria-hidden
                style={{
                  position: 'absolute',
                  top: -bgImageBleedTop,
                  left: 0,
                  right: 0,
                  height: 180,
                  background: 'linear-gradient(180deg, rgba(0,0,0,0.40) 0%, rgba(0,0,0,0.10) 60%, rgba(0,0,0,0) 100%)',
                  zIndex: 0,
                  pointerEvents: 'none',
                }}
              />
            )}
          </>
        )}
        <div
          className="river-fluid"
          style={{
            position: 'relative',
            zIndex: 1,
            gridTemplateRows: `repeat(${rows}, minmax(var(--river-row), auto))`,
          } as CSSProperties}
        >
          {children}
        </div>
      </section>
    </SectionWrapper>
  )
}

function Block({
  area,
  hAlign = 'flex-start',
  vAlign = 'flex-start',
  children,
  style,
  className,
}: {
  area: string // "row/col/row/col" — fed straight to grid-area
  hAlign?: 'flex-start' | 'center' | 'flex-end' | 'stretch'
  vAlign?: 'flex-start' | 'center' | 'flex-end' | 'stretch'
  children: ReactNode
  style?: CSSProperties
  className?: string
}) {
  return (
    <div
      className={`river-block ${className ?? ''}`}
      style={{
        gridArea: area,
        alignItems: vAlign,
        justifyContent: hAlign,
        ...style,
      }}
    >
      {children}
    </div>
  )
}

// Shape backdrop (Squarespace's "rectangle" block — used as cream panel under
// the value-prop grid in §2 and the lead testimonial in §5). Renders first in
// DOM order so subsequent content siblings paint on top via natural stacking.
function Shape({ area, color = CREAM }: { area: string; color?: string }) {
  return <div style={{ gridArea: area, background: color }} />
}

// Value-section icon — 88px line-art glyph darkened with a CSS filter so the
// pale PNG renders as confident dark stroke on cream. The icon sits in a
// fixed-size cell; the bottom edge aligns with the paragraph below it.
function ValueIcon({ area, src }: { area: string; src: string }) {
  return (
    <Block area={area} vAlign="flex-end" hAlign="flex-start">
      <img
        src={ASSET(src)}
        alt=""
        style={{
          width: 88,
          height: 88,
          objectFit: 'contain',
          display: 'block',
          // Force the pale line-art to render as near-black on the cream bg.
          filter: 'brightness(0)',
          opacity: 0.92,
        }}
      />
    </Block>
  )
}

// ── §1 HERO ──────────────────────────────────────────────────────────────────
// Background image (River_S9). 19 rows. H1 at 12/2/16/19, HR at 16/2/17/26,
// eyebrow at 17/2/18/12. White text over photo with light tint.

function Hero({ disabled, onSectionPicked }: { disabled: boolean; onSectionPicked: (s: string, b: string) => void }) {
  return (
    <Section
      id="river-hero"
      label="Hero"
      theme="black"
      rows={19}
      disabled={disabled}
      onSectionPicked={onSectionPicked}
      bgImage={ASSET('hero-bg.jpg')}
      // Bleed the hero photo up under the 80px-tall transparent site header
      // so visually the image extends to the very top of the canvas.
      bgImageBleedTop={80}
    >
      <Block area="12 / 2 / 16 / 19" vAlign="flex-end">
        <h1 className="river-h1" style={{ color: '#FFFFFF' }}>
          Premier golf instruction, grounded in patient, deliberate practice.
        </h1>
      </Block>
      <Block area="16 / 2 / 17 / 26" vAlign="center">
        <hr className="river-hr" style={{ color: '#FFFFFF' }} />
      </Block>
      <Block area="17 / 2 / 18 / 12" vAlign="center">
        <p className="river-eyebrow" style={{ color: '#FFFFFF' }}>
          ● Private &amp; small-group lessons, decades of teaching experience
        </p>
      </Block>
    </Section>
  )
}

// ── §2 VALUE PROPS ───────────────────────────────────────────────────────────
// Cream-bg section. 24 rows. Staggered zigzag of 4 icon+caption pairs on the
// left half + tall aerial photo on the right (cols 14-26).

function ValueProps({ disabled, onSectionPicked }: { disabled: boolean; onSectionPicked: (s: string, b: string) => void }) {
  return (
    <Section
      id="river-value-props"
      label="Value"
      theme="bright"
      rows={25}
      disabled={disabled}
      onSectionPicked={onSectionPicked}
      bg={CREAM}
    >
      <ValueIcon area="2 / 2 / 5 / 5" src="icon-2.png" />
      <Block area="5 / 2 / 7 / 6">
        <p className="river-body--mono" style={{ color: NEAR_BLACK }}>
          For golfers at every stage — welcoming new players, returning players, and seasoned competitors seeking sharper perspective.
        </p>
      </Block>

      <ValueIcon area="7 / 8 / 10 / 11" src="icon-1.png" />
      <Block area="10 / 8 / 12 / 12">
        <p className="river-body--mono" style={{ color: NEAR_BLACK }}>
          Purposeful coaching focused on high-impact refinements that translate directly to better performance.
        </p>
      </Block>

      <ValueIcon area="13 / 2 / 16 / 5" src="icon-4.png" />
      <Block area="16 / 2 / 18 / 6">
        <p className="river-body--mono" style={{ color: NEAR_BLACK }}>
          Training with a diagnostic, long-term approach focused on decision-making, evaluation, and sustainable development.
        </p>
      </Block>

      <ValueIcon area="18 / 8 / 21 / 11" src="icon-3.png" />
      <Block area="21 / 8 / 23 / 12">
        <p className="river-body--mono" style={{ color: NEAR_BLACK }}>
          Lasting results that build clarity, confidence, and a game designed to hold up over time.
        </p>
      </Block>

      <Block area="2 / 14 / 24 / 26" vAlign="stretch" hAlign="stretch" className="river-image">
        <img
          src={ASSET('support-aerial.jpg')}
          alt=""
          style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }}
        />
      </Block>
    </Section>
  )
}

// ── §3 TESTIMONIAL ───────────────────────────────────────────────────────────
// Soft-blue bg section. 19 rows. Trevor portrait left (cols 2-11), large pull-
// quote + attribution + stat eyebrows on the right (cols 13-26).

function Testimonial({ disabled, onSectionPicked }: { disabled: boolean; onSectionPicked: (s: string, b: string) => void }) {
  return (
    <Section
      id="river-testimonial"
      label="Testimonial"
      theme="bright"
      rows={19}
      disabled={disabled}
      onSectionPicked={onSectionPicked}
      bg={BLUE_MIST}
    >
      <Block area="2 / 2 / 18 / 11" vAlign="stretch" hAlign="stretch" className="river-image">
        <img
          src={ASSET('testimonial-trevor.jpg')}
          alt=""
          style={{ width: '100%', height: '100%', objectFit: 'cover', objectPosition: 'center 30%', display: 'block' }}
        />
      </Block>
      <Block area="2 / 13 / 9 / 26" vAlign="flex-end">
        <h2 className="river-h2" style={{ color: NEAR_BLACK }}>
          What we work on in lessons actually shows up on the course now. Ball flight is cleaner, and my scores keep
          trending in the right direction.
        </h2>
      </Block>
      <Block area="10 / 13 / 11 / 20">
        <p className="river-eyebrow" style={{ color: FOREST }}>— Trevor C., Returning Player</p>
      </Block>
      <Block area="16 / 13 / 18 / 17">
        <p className="river-eyebrow" style={{ color: NEAR_BLACK }}>
          ▸ Handicap 14 → 9 &nbsp; · &nbsp; Index 18 → 12
        </p>
      </Block>
      <Block area="16 / 20 / 18 / 26">
        <p className="river-eyebrow" style={{ color: NEAR_BLACK }}>
          ▸ Avg. score 92 → 85 &nbsp; · &nbsp; Scoring low-90s → mid-80s
        </p>
      </Block>
    </Section>
  )
}

// ── §3 PROGRAMS ──────────────────────────────────────────────────────────────
// 34 rows. Top-left intro: eyebrow (2/2/3/5), H2 (3/2/6/8), View All button
// (2/10/4/14). Right-side feature image spans 1/14/27/27 — tall, sits behind
// the upper card row. Left-half: 2×2 product cards.

const programs = [
  {
    name: 'Private Lesson',
    image: 'program-private.jpg',
    price: 'From $200',
    description: 'One-on-one coaching tailored to your swing, your goals, and the changes most likely to lower your scores.',
  },
  {
    name: 'Group Lesson',
    image: 'program-group.jpg',
    price: 'From $140',
    description: 'Small-group sessions (3-4 players) focused on shared fundamentals with individual feedback on each swing.',
  },
  {
    name: 'New Student Assessment',
    image: 'program-assessment.jpg',
    price: '$150',
    description: 'Diagnostic intake covering ball flight, contact, mechanics, and goals. Forms the basis of every plan.',
  },
  {
    name: 'Club Fitting',
    image: RIVER_PROD_CLUB,
    price: 'From $200',
    description: 'A guided equipment session to help you choose the right clubs for your swing, style, and goals — removing guesswork and improving feel, fit, and performance.',
  },
]

// The Club Fitting card is the only program that currently routes to a PDP.
const CLUB_FITTING_SLUG = 'club-fitting'

function Programs({ disabled, onSectionPicked, onNavigateToPdp }: { disabled: boolean; onSectionPicked: (s: string, b: string) => void; onNavigateToPdp?: (slug: string) => void }) {
  return (
    <Section
      id="river-programs"
      label="Programs"
      theme="bright"
      rows={34}
      disabled={disabled}
      onSectionPicked={onSectionPicked}
    >
      {/* Feature image — right half of the section, flush to the viewport's
          right edge with no border-radius, pinned from the section top to
          the section bottom (matches the source template's full-bleed
          right column treatment). */}
      <img
        src={ASSET('program-feature.jpg')}
        alt=""
        style={{
          position: 'absolute',
          top: 0,
          right: 0,
          bottom: 0,
          width: '50%',
          height: '100%',
          objectFit: 'cover',
          display: 'block',
          zIndex: 0,
          borderRadius: 0,
        }}
      />

      {/* Intro */}
      <Block area="2 / 2 / 3 / 5">
        <p className="river-eyebrow" style={{ color: FOREST }}>Training Programs</p>
      </Block>
      <Block area="3 / 2 / 6 / 9">
        <h2 className="river-h2" style={{ color: NEAR_BLACK }}>Begin your work on the game.</h2>
      </Block>
      <Block area="2 / 10 / 4 / 14" vAlign="center" hAlign="flex-end">
        <button className="river-btn" style={{ color: NEAR_BLACK }}>View All Programs</button>
      </Block>

      {/* 2×2 product cards (left half) */}
      <ProgramCard area="7 / 2 / 21 / 8"   {...programs[0]} />
      <ProgramCard area="7 / 8 / 21 / 14"  {...programs[1]} />
      <ProgramCard area="22 / 2 / 33 / 8"  {...programs[2]} />
      <ProgramCard
        area="22 / 8 / 33 / 14"
        {...programs[3]}
        onClick={onNavigateToPdp ? () => onNavigateToPdp(CLUB_FITTING_SLUG) : undefined}
      />
    </Section>
  )
}

function ProgramCard({ area, name, image, price, description, onClick }: { area: string; name: string; image: string; price: string; description: string; onClick?: () => void }) {
  const imageSrc = /^https?:\/\//.test(image) ? image : ASSET(image)
  return (
    <Block area={area} style={{ zIndex: 1 }}>
      <div
        className="river-block-content"
        style={{ gap: 16, height: '100%', cursor: onClick ? 'pointer' : undefined }}
        onClick={onClick}
      >
        <div className="river-image" style={{ width: '100%', aspectRatio: '4 / 3', background: CREAM }}>
          <img
            src={imageSrc}
            alt={name}
            style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }}
          />
        </div>
        <h3 className="river-h4" style={{ color: NEAR_BLACK, fontSize: 19, fontWeight: 400 }}>{name}</h3>
        <p className="river-body" style={{ color: DARK_FOREST, fontSize: 14, lineHeight: 1.55, flexGrow: 1 }}>
          {description}
        </p>
        <div style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          paddingTop: 10,
          marginTop: 'auto',
        }}>
          <span className="river-eyebrow" style={{ color: NEAR_BLACK, fontSize: 13, letterSpacing: 0, textTransform: 'none' }}>{price}</span>
          <button
            className="river-btn river-btn--sm"
            style={{ color: NEAR_BLACK }}
            onClick={onClick ? (e) => e.stopPropagation() : undefined}
          >Add to Cart</button>
        </div>
      </div>
    </Block>
  )
}

// ── §4 INSTRUCTOR ────────────────────────────────────────────────────────────
// 24 rows. Left: portrait full-height (2/2/24/12). Right column staggered:
// eyebrow inner-edge (2/14/3/17), bio outer-right (2/19/11/26), button
// (11/19/13/26), credentials bottom-right (21/19/23/25).

function Instructor({ disabled, onSectionPicked }: { disabled: boolean; onSectionPicked: (s: string, b: string) => void }) {
  return (
    <Section
      id="river-instructor"
      label="Instructor"
      theme="dark"
      rows={24}
      disabled={disabled}
      onSectionPicked={onSectionPicked}
    >
      <Block area="2 / 2 / 24 / 12" vAlign="stretch" hAlign="stretch" className="river-image">
        <img
          src={ASSET('instructor-portrait.png')}
          alt=""
          style={{ width: '100%', height: '100%', objectFit: 'cover', objectPosition: 'center top', display: 'block' }}
        />
      </Block>

      {/* "YOUR INSTRUCTOR" eyebrow — narrow column at the inner edge of
          the right half, anchored opposite the body copy column. */}
      <Block area="2 / 13 / 3 / 17">
        <p className="river-eyebrow" style={{ color: '#FFFFFF', letterSpacing: '0.18em' }}>Your Instructor</p>
      </Block>

      {/* Body copy — Geist regular (proportional) set justified with
          hyphenation, no H2 above. Follows directly from the eyebrow. */}
      <Block area="2 / 18 / 12 / 26">
        <div className="river-block-content" style={{ gap: 14 }}>
          <p className="river-body" style={{ color: '#FFFFFF', fontSize: 15, lineHeight: 1.55 }}>
            With more than 20 years in the game and over 15,000 hours of teaching, River brings a clear, disciplined approach to instruction. As a certified teaching professional, his background across competitive play and player development shapes a method rooted in fundamentals, ball flight, and individual mechanics. He helps golfers understand their power, build consistency, and make confident decisions on the course — always through calm guidance, precise adjustments, and steady progress over time.
          </p>
          <p className="river-body" style={{ color: '#FFFFFF', fontSize: 15, lineHeight: 1.55, marginTop: 12 }}>
            River offers private instruction, focused game evaluations, and equipment guidance, each tailored to a player's goals. For both new and returning students, the aim is consistent: clear feedback, measurable improvement, and a teaching relationship built to support long-term growth.
          </p>
        </div>
      </Block>

      {/* Learn More — pill button below body copy */}
      <Block area="13 / 18 / 15 / 23">
        <button className="river-btn" style={{ color: '#FFFFFF' }}>Learn More</button>
      </Block>

      {/* Credentials list — mixed-case Geist regular (not uppercase mono),
          anchored to the bottom-right of the section per the demo. */}
      <Block area="20 / 18 / 24 / 26" vAlign="flex-end">
        <ul style={{ display: 'flex', flexDirection: 'column', gap: 2, padding: 0, margin: 0, listStyle: 'none', width: '100%' }}>
          {[
            'Master-Level Certified Teaching Professional',
            'Senior Certified Instructor in Swing Analysis',
            'Certified Short Game Instruction Specialist',
            'Certified Equipment & Fitting Advisor',
          ].map((c) => (
            <li
              key={c}
              style={{
                display: 'flex',
                gap: 8,
                alignItems: 'baseline',
                color: '#FFFFFF',
                fontFamily: GEIST,
                fontSize: 14,
                fontWeight: 400,
                lineHeight: 1.5,
              }}
            >
              <span style={{ color: '#FFFFFF', flexShrink: 0 }}>▸</span>
              <span>{c}</span>
            </li>
          ))}
        </ul>
      </Block>
    </Section>
  )
}

// ── §5 CLIENT STORIES ────────────────────────────────────────────────────────
// 37 rows. Top region: cream card on left (1/2/19/14) with eyebrow, large H3
// pull-quote, attribution + stats. Right: tall portrait (1/14/19/26) with
// "78%" overlay H1 white + caption underneath. Then full-width HR. Then 3
// client rows: name (h4) + small portrait + 3 stat eyebrows + trailing HR.
// Final CTA: full-width "Begin Your Training" button.

// Note: filenames here reflect what each file actually contains in the demo:
//   - `client-paloma.jpg` (downloaded from River-A8) = Camille E.'s portrait
//   - `client-camille.jpg` (downloaded from River_A10) = the lead-quote
//     portrait used as the big right-column hero in §5
// The names are kept because they match the original /public/river/ paths.
const clients = [
  { name: 'Camille E.', image: 'client-paloma.jpg', stats: ['Handicap 22 → 15', 'Index 23.1 → 16.2', 'Avg. score High-90s → Low-80s'] },
  { name: 'Pierce A.',  image: 'client-pierce.jpg', stats: ['Handicap 18 → 12', 'Index 19.5 → 13.4', 'Avg. score Mid-90s → Low-80s'] },
  { name: 'Jenny W.',   image: 'client-jenny.jpg',  stats: ['Handicap 10 → 6',  'Index 11.2 → 6.8',  'Avg. score High-80s → Low-80s'] },
]

function Stories({ disabled, onSectionPicked }: { disabled: boolean; onSectionPicked: (s: string, b: string) => void }) {
  // Each client row is 4 rows tall: row 21-23 / 25-27 / 29-31, HR at 23/27/31.
  return (
    <Section
      id="river-stories"
      label="Client Stories"
      theme="light"
      rows={37}
      disabled={disabled}
      onSectionPicked={onSectionPicked}
    >
      {/* Left cream card */}
      <Shape area="1 / 2 / 19 / 14" color={CREAM} />

      <Block area="2 / 4 / 3 / 13">
        <p className="river-eyebrow" style={{ color: FOREST }}>Client Stories &amp; Performance</p>
      </Block>
      <Block area="5 / 4 / 14 / 13">
        <h3 className="river-h3" style={{ color: NEAR_BLACK, fontSize: 'clamp(28px, 2.6vw, 40px)', lineHeight: 1.18, fontWeight: 400 }}>
          River's coaching tightened my swing and dropped my handicap by several strokes. The improvement in scoring and
          confidence has been immediate.
        </h3>
      </Block>
      <Block area="16 / 4 / 17 / 9">
        <p className="river-eyebrow" style={{ color: NEAR_BLACK }}>— Paloma R.</p>
      </Block>
      <Block area="16 / 9 / 17 / 13">
        <p className="river-eyebrow" style={{ color: NEAR_BLACK }}>▸ Scoring Low-90s → High-80s</p>
      </Block>

      {/* Right portrait with 78% overlay — the demo's River_A10.jpg, which
          (in our /public/river/) is the file named client-camille.jpg. */}
      <Block area="1 / 14 / 19 / 26" vAlign="stretch" hAlign="stretch" className="river-image" style={{ position: 'relative' }}>
        <img
          src={ASSET('client-camille.jpg')}
          alt=""
          style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover', display: 'block' }}
        />
        <div style={{ position: 'absolute', inset: 0, padding: '6% 8%', display: 'flex', flexDirection: 'column', justifyContent: 'space-between', color: '#FFFFFF' }}>
          <span className="river-stat-big" style={{ color: '#FFFFFF', textShadow: '0 2px 18px rgba(0,0,0,0.25)' }}>78%</span>
          <p className="river-body" style={{ color: '#FFFFFF', maxWidth: '34ch', textShadow: '0 1px 8px rgba(0,0,0,0.35)' }}>
            of returning players measurably lowered their scoring average within one season of training.
          </p>
        </div>
      </Block>

      {/* Full-width divider */}
      <Block area="19 / 2 / 20 / 27" vAlign="center">
        <hr className="river-hr" style={{ color: NEAR_BLACK }} />
      </Block>

      {/* 3 client rows */}
      {clients.map((c, i) => {
        const rowStart = 21 + i * 4 // 21, 25, 29
        const hrRow = rowStart + 2  // 23, 27, 31
        return (
          <ClientRow key={c.name} client={c} rowStart={rowStart} hrRow={hrRow} />
        )
      })}

      {/* CTA — stops at col 26 to respect the right gutter, matching the
          rest of the section's content alignment. */}
      <Block area="33 / 2 / 35 / 26" vAlign="center" hAlign="center">
        <button
          className="river-btn river-btn--fill"
          style={{ color: NEAR_BLACK, width: '100%', maxWidth: 'none', padding: '20px 24px' } as CSSProperties & { '--river-btn-text'?: string }}
        >
          <span style={{ color: '#FFFFFF' }}>Begin Your Training</span>
        </button>
      </Block>
    </Section>
  )
}

function ClientRow({ client, rowStart, hrRow }: { client: typeof clients[number]; rowStart: number; hrRow: number }) {
  const [s1, s2, s3] = client.stats
  return (
    <>
      <Block area={`${rowStart} / 2 / ${rowStart + 1} / 5`} vAlign="center">
        <h4 className="river-h4" style={{ color: NEAR_BLACK }}>{client.name}</h4>
      </Block>
      <Block area={`${rowStart - 1} / 5 / ${rowStart + 2} / 7`} vAlign="stretch" hAlign="stretch" className="river-image">
        <img src={ASSET(client.image)} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }} />
      </Block>
      <Block area={`${rowStart} / 8 / ${rowStart + 1} / 12`} vAlign="center">
        <p className="river-eyebrow" style={{ color: NEAR_BLACK }}>▸ {s1}</p>
      </Block>
      <Block area={`${rowStart} / 13 / ${rowStart + 1} / 19`} vAlign="center">
        <p className="river-eyebrow" style={{ color: NEAR_BLACK }}>▸ {s2}</p>
      </Block>
      <Block area={`${rowStart} / 20 / ${rowStart + 1} / 27`} vAlign="center">
        <p className="river-eyebrow" style={{ color: NEAR_BLACK }}>▸ {s3}</p>
      </Block>
      <Block area={`${hrRow} / 2 / ${hrRow + 1} / 27`} vAlign="center">
        <hr className="river-hr" style={{ color: NEAR_BLACK }} />
      </Block>
    </>
  )
}

// ── §5.5 FAQS ────────────────────────────────────────────────────────────────
// Cream-bg section. Portrait image left half (cols 2-12), FAQ list right half
// (cols 14-26). First row hardcoded open with expanded answer; remaining 7 are
// closed with a `+` icon. Visual-only — no toggle interactivity per spec.

const FAQ_CREAM_BG = '#fffaef'
const FAQ_INK = '#17221c'

const FAQ_ROWS = [
  { question: 'What should I wear to a lesson?', open: true },
  { question: 'Do I need to bring my own clubs to a lesson?' },
  { question: 'Are sessions held regardless of weather?' },
  { question: 'Can I use the practice facilities before or after my lesson?' },
  { question: 'How often should I book a lesson to see results?' },
  { question: 'What technology is used during the sessions?' },
  { question: 'What is the policy for rescheduling?' },
  { question: 'Is there a place to change or store my clubs at the facility?' },
] as const

function PlusIcon() {
  return (
    <svg width="25" height="20" viewBox="0 0 25 20" xmlns="http://www.w3.org/2000/svg" aria-hidden>
      <line x1="12.5" y1="1" x2="12.5" y2="19" stroke={FAQ_INK} strokeWidth="1" />
      <line x1="2" y1="10" x2="23" y2="10" stroke={FAQ_INK} strokeWidth="1" />
    </svg>
  )
}

function MinusIcon() {
  return (
    <svg width="25" height="20" viewBox="0 0 25 20" xmlns="http://www.w3.org/2000/svg" aria-hidden>
      <line x1="2" y1="10" x2="23" y2="10" stroke={FAQ_INK} strokeWidth="1" />
    </svg>
  )
}

function FaqSection({ disabled, onSectionPicked }: { disabled: boolean; onSectionPicked: (s: string, b: string) => void }) {
  return (
    <Section
      id="river-faq"
      label="FAQs"
      theme="bright"
      rows={30}
      disabled={disabled}
      onSectionPicked={onSectionPicked}
      bg={FAQ_CREAM_BG}
    >
      {/* Portrait — left half, full vertical span */}
      <Block area="2 / 2 / 30 / 13" vAlign="stretch" hAlign="stretch">
        <img
          src={ASSET('homepage-faq-portrait.jpg')}
          alt=""
          style={{
            width: '100%',
            height: '100%',
            maxHeight: 870,
            objectFit: 'cover',
            display: 'block',
            borderRadius: 10,
          }}
        />
      </Block>

      {/* FAQ right column — heading group + list */}
      <Block area="2 / 14 / 30 / 26">
        <div className="river-block-content" style={{ gap: 0, width: '100%' }}>
          <p
            className="river-eyebrow"
            style={{
              color: FAQ_INK,
              fontFamily: GEIST_MONO,
              fontSize: 14,
              letterSpacing: 0,
              lineHeight: 1.06,
              textTransform: 'uppercase',
              marginBottom: 16,
            }}
          >
            FAQS
          </p>
          <h2
            className="river-h2"
            style={{
              color: FAQ_INK,
              fontFamily: GEIST,
              fontWeight: 300,
              fontSize: 42,
              letterSpacing: '-0.022em',
              lineHeight: 1.13,
              marginBottom: 80,
            }}
          >
            Preparing for your training.
          </h2>

          <ul style={{ listStyle: 'none', padding: 0, margin: 0, width: '100%' }}>
            {FAQ_ROWS.map((row, i) => {
              const isLast = i === FAQ_ROWS.length - 1
              const open = 'open' in row && row.open
              return (
                <li
                  key={row.question}
                  style={{
                    borderTop: `0.75px solid ${FAQ_INK}`,
                    borderBottom: isLast ? `0.75px solid ${FAQ_INK}` : 'none',
                    padding: '28px 0',
                  }}
                >
                  <div
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'flex-start',
                      gap: 24,
                    }}
                  >
                    <span
                      style={{
                        fontFamily: GEIST,
                        fontWeight: 300,
                        fontSize: 18,
                        letterSpacing: '-0.022em',
                        color: FAQ_INK,
                        lineHeight: 1.4,
                      }}
                    >
                      {row.question}
                    </span>
                    <span style={{ flexShrink: 0, paddingTop: 4 }}>
                      {open ? <MinusIcon /> : <PlusIcon />}
                    </span>
                  </div>
                  {open && (
                    <div style={{ marginTop: 20, display: 'flex', flexDirection: 'column', gap: 16 }}>
                      <p
                        style={{
                          fontFamily: GEIST,
                          fontWeight: 300,
                          fontSize: 18,
                          letterSpacing: '-0.022em',
                          color: FAQ_INK,
                          lineHeight: 1.5,
                          margin: 0,
                        }}
                      >
                        When you arrive for your lesson, we recommend wearing comfortable golf attire that allows for a full range of motion throughout your swing. Traditional golf dress is encouraged, including collared shirts, golf polos, quarter-zips, golf skirts, shorts, or slacks. Soft-spike golf shoes or athletic sneakers are preferred for stability and comfort on the range. Please avoid denim, tank tops, cutoffs, or clothing with offensive graphics. Most importantly, come dressed for the weather and ready to enjoy the game in a relaxed, professional environment.
                      </p>
                      <p
                        style={{
                          fontFamily: GEIST,
                          fontWeight: 300,
                          fontSize: 14,
                          letterSpacing: '-0.022em',
                          color: FAQ_INK,
                          lineHeight: 1.5,
                          maxWidth: 577,
                          margin: 0,
                        }}
                      >
                        All students are expected to wear standard golf attire. This includes a collared shirt and tailored golf slacks or shorts. Denim, cargo shorts, and gym wear are not permitted on the practice grounds. For footwear, please wear golf shoes with soft spikes or clean athletic sneakers.
                      </p>
                    </div>
                  )}
                </li>
              )
            })}
          </ul>
        </div>
      </Block>
    </Section>
  )
}

// ── §6 OFFER ─────────────────────────────────────────────────────────────────
// 15 rows. H2 left (2/2/5/14), button top-right (2/21/4/26), full-width photo
// fills lower 2/3 (8/2/16/26).

function Offer({ disabled, onSectionPicked }: { disabled: boolean; onSectionPicked: (s: string, b: string) => void }) {
  return (
    <Section
      id="river-offer"
      label="Offer"
      theme="black"
      rows={15}
      disabled={disabled}
      onSectionPicked={onSectionPicked}
    >
      <Block area="2 / 2 / 6 / 16" vAlign="center">
        <h2 className="river-h2" style={{ color: '#FFFFFF' }}>
          Free club fitting with the purchase of any 3-lesson private package.
        </h2>
      </Block>
      <Block area="2 / 20 / 4 / 26" vAlign="center" hAlign="flex-end">
        <button className="river-btn river-btn--fill" style={{ color: '#FFFFFF' }}>
          <span style={{ color: NEAR_BLACK }}>Book Private Lessons</span>
        </button>
      </Block>
      {/* Image fills lower portion of section with a hard max-height so it
          doesn't stretch tall when other rows auto-expand. */}
      <Block area="8 / 2 / 16 / 26" vAlign="stretch" hAlign="stretch" className="river-image">
        <img
          src={ASSET('cta-bg.jpg')}
          alt=""
          style={{
            width: '100%',
            height: '100%',
            maxHeight: 420,
            objectFit: 'cover',
            objectPosition: 'center 45%',
            display: 'block',
          }}
        />
      </Block>
    </Section>
  )
}

// ── §7 FOOTER ────────────────────────────────────────────────────────────────
// 11 rows. Top: brand wordmark (2/2/4/8) + contact tagline (2/16/5/26).
// Bottom: 4 small text columns on row 8-10.

function FooterSection({ disabled, onSectionPicked }: { disabled: boolean; onSectionPicked: (s: string, b: string) => void }) {
  return (
    <Section
      id="river-footer"
      label="Footer"
      theme="black"
      rows={11}
      disabled={disabled}
      onSectionPicked={onSectionPicked}
    >
      <Block area="2 / 2 / 4 / 9">
        <h4 className="river-h2" style={{ color: '#FFFFFF', fontSize: 'clamp(28px, 2.4vw, 36px)' }}>
          River Golf Training
        </h4>
      </Block>
      <Block area="2 / 16 / 5 / 26">
        <p className="river-h4" style={{ color: '#FFFFFF', fontSize: 'clamp(18px, 1.6vw, 22px)', lineHeight: 1.4, fontWeight: 400, maxWidth: '40ch' }}>
          For questions on lessons, packages, or selecting the right place to start, get in touch:{' '}
          <span style={{ textDecoration: 'underline', textUnderlineOffset: 4 }}>info@example.com</span>
        </p>
      </Block>

      <Block area="6 / 2 / 7 / 27">
        <hr className="river-hr" style={{ color: '#FFFFFF' }} />
      </Block>

      <Block area="8 / 2 / 10 / 6">
        <p className="river-eyebrow" style={{ color: PALE_TEXT }}>Bandon, Oregon</p>
      </Block>
      <Block area="8 / 9 / 10 / 14">
        <p className="river-eyebrow" style={{ color: PALE_TEXT }}>Master-Level Certified Golf Instructor</p>
      </Block>
      <Block area="8 / 16 / 10 / 20">
        <div style={{ display: 'flex', gap: 24 }}>
          <span className="river-eyebrow" style={{ color: '#FFFFFF' }}>Book a Lesson</span>
          <span className="river-eyebrow" style={{ color: '#FFFFFF' }}>Contact</span>
        </div>
      </Block>
      <Block area="8 / 23 / 10 / 27" hAlign="flex-end">
        <div style={{ display: 'flex', gap: 24 }}>
          <span className="river-eyebrow" style={{ color: '#FFFFFF' }}>Instagram</span>
          <span className="river-eyebrow" style={{ color: '#FFFFFF' }}>LinkedIn</span>
        </div>
      </Block>
    </Section>
  )
}

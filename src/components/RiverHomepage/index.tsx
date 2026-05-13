import { type CSSProperties } from 'react'
import { SectionWrapper } from 'site-builder-foundation'

// ── River homepage ───────────────────────────────────────────────────────────
//
// A faithful clone of the Squarespace River template's golf-instruction demo
// (river-fluid-demo.squarespace.com), rebuilt as a stack of 7 SectionWrapper-
// hosted sections that participate in the prototype's section editor + AI
// generation machinery.
//
// Sections (top → bottom):
//   1. Hero            — full-bleed image, dark theme
//   2. Value + Story   — 4-icon feature row over a testimonial card
//   3. Programs grid   — dark theme, headline + 4 product tiles
//   4. Instructor      — light theme, split portrait + bio + credentials
//   5. Client Stories  — dark theme, lead testimonial + 78% stat + 3 client cards
//   6. Offer CTA       — full-bleed image, headline + filled button
//   7. Footer          — black theme, 4-column site footer
//
// Each section wraps its content in `data-section-theme` so the foundation's
// emitSectionThemeCSS rules drive the bg/text colors and the Section Theme
// dropdown can re-assign them per-section. Heading uses Geist; eyebrow labels
// use Geist Mono.

const ASSET = (name: string) => `/river/${name}`

// SectionWrapper.onBlockPicked is required, so each inner section defaults
// to this no-op when the optional prop isn't provided.
const noop = () => {}

const GEIST = "'Geist', 'Helvetica Neue', Helvetica, Arial, sans-serif"
const GEIST_MONO = "'Geist Mono', 'SF Mono', Menlo, monospace"

interface RiverHomepageProps {
  disabled?: boolean
  onSectionPicked?: (sectionId: string, blockName: string) => void
}

export default function RiverHomepage({ disabled = false, onSectionPicked }: RiverHomepageProps) {
  return (
    <>
      <Hero disabled={disabled} onSectionPicked={onSectionPicked} />
      <ValueAndStory disabled={disabled} onSectionPicked={onSectionPicked} />
      <ProgramsGrid disabled={disabled} onSectionPicked={onSectionPicked} />
      <Instructor disabled={disabled} onSectionPicked={onSectionPicked} />
      <ClientStories disabled={disabled} onSectionPicked={onSectionPicked} />
      <OfferCta disabled={disabled} onSectionPicked={onSectionPicked} />
      <Footer disabled={disabled} onSectionPicked={onSectionPicked} />
    </>
  )
}

// ── Shared building blocks ───────────────────────────────────────────────────

const Eyebrow = ({ children, color = 'currentColor' }: { children: React.ReactNode; color?: string }) => (
  <span
    style={{
      fontFamily: GEIST_MONO,
      fontSize: 12,
      fontWeight: 400,
      letterSpacing: '0.12em',
      textTransform: 'uppercase',
      color,
      display: 'inline-block',
    }}
  >
    {children}
  </span>
)

const PrimaryButton = ({ label, invert = false }: { label: string; invert?: boolean }) => (
  <button
    type="button"
    style={{
      fontFamily: GEIST,
      fontSize: 13,
      fontWeight: 500,
      letterSpacing: '0.08em',
      textTransform: 'uppercase',
      padding: '16px 28px',
      background: invert ? '#FFFFFF' : '#0B0B0B',
      color: invert ? '#0B0B0B' : '#FFFFFF',
      border: 'none',
      borderRadius: 0,
      cursor: 'default',
      whiteSpace: 'nowrap',
    }}
  >
    {label}
  </button>
)

// Container that mirrors the foundation section model: max-width content
// inside a section with consistent gutters. The demo uses ~1500px content
// width with ~64px horizontal padding.
const SectionInner = ({ children, style }: { children: React.ReactNode; style?: CSSProperties }) => (
  <div style={{
    maxWidth: 1500,
    margin: '0 auto',
    padding: '120px 64px',
    boxSizing: 'border-box',
    width: '100%',
    ...style,
  }}>{children}</div>
)

// ── Section 1: Hero ──────────────────────────────────────────────────────────

function Hero({ disabled, onSectionPicked = noop }: { disabled: boolean; onSectionPicked?: (sectionId: string, blockName: string) => void }) {
  return (
    <SectionWrapper sectionId="river-hero" sectionLabel="Hero" disabled={disabled} onBlockPicked={onSectionPicked}>
      <section
        data-section-theme="black"
        style={{
          position: 'relative',
          width: '100%',
          minHeight: '92vh',
          color: '#FFFFFF',
          fontFamily: GEIST,
          background: '#0B0B0B',
          overflow: 'hidden',
        }}
      >
        <img
          src={ASSET('hero-bg.jpg')}
          alt=""
          style={{
            position: 'absolute',
            inset: 0,
            width: '100%',
            height: '100%',
            objectFit: 'cover',
            objectPosition: 'center 55%',
            display: 'block',
          }}
        />
        {/* Subtle bottom gradient to anchor the headline */}
        <div style={{
          position: 'absolute',
          inset: 0,
          background: 'linear-gradient(180deg, rgba(0,0,0,0.05) 0%, rgba(0,0,0,0.0) 30%, rgba(0,0,0,0.45) 100%)',
        }} />
        <div style={{
          position: 'absolute',
          inset: 0,
          display: 'flex',
          alignItems: 'flex-end',
        }}>
          <div style={{ width: '100%', padding: '0 64px 88px' }}>
            <h1 style={{
              fontFamily: GEIST,
              fontWeight: 400,
              fontSize: 'clamp(48px, 6.2vw, 96px)',
              lineHeight: 1.04,
              letterSpacing: '-0.015em',
              maxWidth: '15ch',
              margin: 0,
              color: '#FFFFFF',
            }}>
              Premier golf instruction, grounded in steady, deliberate progress.
            </h1>
          </div>
        </div>
      </section>
    </SectionWrapper>
  )
}

// ── Section 2: Value props row + testimonial card ────────────────────────────

const valueProps = [
  { icon: 'icon-1.png', text: 'For golfers at every stage of their game, from new players to seasoned competitors.' },
  { icon: 'icon-2.png', text: 'Training built around a diagnostic, long-term approach to swing and short game.' },
  { icon: 'icon-3.png', text: 'Purposeful instruction focused on the highest-impact refinements you can make.' },
  { icon: 'icon-4.png', text: 'Lasting results — measurable, repeatable improvement, season after season.' },
]

function ValueAndStory({ disabled, onSectionPicked = noop }: { disabled: boolean; onSectionPicked?: (sectionId: string, blockName: string) => void }) {
  return (
    <SectionWrapper sectionId="river-value" sectionLabel="Value & Story" disabled={disabled} onBlockPicked={onSectionPicked}>
      <section
        data-section-theme="bright"
        style={{
          background: '#F1ECE3',
          color: '#0B0B0B',
          fontFamily: GEIST,
          width: '100%',
        }}
      >
        <SectionInner>
          {/* 4-icon value-prop row */}
          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(4, 1fr)',
            gap: 48,
            paddingBottom: 96,
            borderBottom: '1px solid rgba(11,11,11,0.12)',
          }}>
            {valueProps.map((vp, i) => (
              <div key={i} style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
                <img src={ASSET(vp.icon)} alt="" style={{ width: 44, height: 44, display: 'block', objectFit: 'contain' }} />
                <p style={{
                  fontSize: 15,
                  lineHeight: 1.5,
                  color: '#26342A',
                  margin: 0,
                  maxWidth: '28ch',
                }}>{vp.text}</p>
              </div>
            ))}
          </div>

          {/* Testimonial card */}
          <div style={{
            display: 'grid',
            gridTemplateColumns: '1fr 1.15fr',
            gap: 64,
            paddingTop: 96,
            alignItems: 'center',
          }}>
            <div style={{
              aspectRatio: '4 / 5',
              overflow: 'hidden',
              background: '#0B0B0B',
            }}>
              <img
                src={ASSET('testimonial-trevor.jpg')}
                alt="Trevor C., returning player"
                style={{ width: '100%', height: '100%', objectFit: 'cover', objectPosition: 'center 30%', display: 'block' }}
              />
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 32 }}>
              <Eyebrow color="#475C46">Player Story</Eyebrow>
              <blockquote style={{
                fontFamily: GEIST,
                fontSize: 'clamp(22px, 2.1vw, 32px)',
                fontWeight: 400,
                lineHeight: 1.32,
                letterSpacing: '-0.005em',
                color: '#0B0B0B',
                margin: 0,
                maxWidth: '22ch',
              }}>
                The work we do in lessons actually shows up on the course now. My ball flight is cleaner and my scores are
                trending in the right direction.
              </blockquote>
              <div style={{ fontSize: 14, color: '#475C46', letterSpacing: '0.04em', textTransform: 'uppercase' }}>
                — Trevor C., Returning Player
              </div>
              <div style={{
                display: 'grid',
                gridTemplateColumns: '1fr 1fr',
                gap: 24,
                paddingTop: 16,
                borderTop: '1px solid rgba(11,11,11,0.12)',
              }}>
                <StatChip label="Handicap" before="14" after="9" />
                <StatChip label="Avg. Score" before="92" after="85" />
              </div>
            </div>
          </div>
        </SectionInner>
      </section>
    </SectionWrapper>
  )
}

function StatChip({ label, before, after }: { label: string; before: string; after: string }) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
      <Eyebrow color="#475C46">{label}</Eyebrow>
      <div style={{
        fontFamily: GEIST_MONO,
        fontSize: 18,
        color: '#0B0B0B',
        letterSpacing: '0.02em',
      }}>
        <span style={{ opacity: 0.5 }}>{before}</span>
        <span style={{ margin: '0 10px', opacity: 0.5 }}>→</span>
        <span>{after}</span>
      </div>
    </div>
  )
}

// ── Section 3: Programs grid ─────────────────────────────────────────────────

const programs = [
  { name: 'Private Lesson', image: 'program-private.jpg', price: 'From $180' },
  { name: 'Group Lesson', image: 'program-group.jpg', price: 'From $90' },
  { name: 'New Student Assessment', image: 'program-assessment.jpg', price: '$150' },
  { name: '9-Hole Game Assessment', image: 'program-9hole.jpg', price: '$240' },
]

function ProgramsGrid({ disabled, onSectionPicked = noop }: { disabled: boolean; onSectionPicked?: (sectionId: string, blockName: string) => void }) {
  return (
    <SectionWrapper sectionId="river-programs" sectionLabel="Programs" disabled={disabled} onBlockPicked={onSectionPicked}>
      <section
        data-section-theme="dark"
        style={{
          background: '#26342A',
          color: '#F1ECE3',
          fontFamily: GEIST,
          width: '100%',
        }}
      >
        <SectionInner>
          <div style={{
            display: 'grid',
            gridTemplateColumns: '1fr 1.6fr',
            gap: 96,
            alignItems: 'flex-start',
          }}>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 24, position: 'sticky', top: 120 }}>
              <Eyebrow color="#C9D0BD">Training Programs</Eyebrow>
              <h2 style={{
                fontFamily: GEIST,
                fontWeight: 400,
                fontSize: 'clamp(36px, 4vw, 60px)',
                lineHeight: 1.1,
                letterSpacing: '-0.01em',
                margin: 0,
                color: '#FFFFFF',
                maxWidth: '14ch',
              }}>
                Begin your work on the game.
              </h2>
              <p style={{
                fontSize: 15,
                lineHeight: 1.55,
                color: '#C9D0BD',
                margin: 0,
                maxWidth: '38ch',
              }}>
                Programs are open to every skill level. Each starts with a diagnostic and is shaped around the changes that
                will move your scores the most — verified on video and on the course.
              </p>
            </div>

            <div style={{
              display: 'grid',
              gridTemplateColumns: '1fr 1fr',
              gap: 24,
            }}>
              {programs.map((p) => (
                <article key={p.name} style={{
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 16,
                }}>
                  <div style={{
                    aspectRatio: '4 / 3',
                    overflow: 'hidden',
                    background: '#0B0B0B',
                  }}>
                    <img
                      src={ASSET(p.image)}
                      alt={p.name}
                      style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }}
                    />
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline' }}>
                    <h3 style={{
                      fontFamily: GEIST,
                      fontWeight: 500,
                      fontSize: 19,
                      letterSpacing: '-0.005em',
                      margin: 0,
                      color: '#FFFFFF',
                    }}>{p.name}</h3>
                    <span style={{
                      fontFamily: GEIST_MONO,
                      fontSize: 12,
                      color: '#C9D0BD',
                      letterSpacing: '0.04em',
                    }}>{p.price}</span>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </SectionInner>
      </section>
    </SectionWrapper>
  )
}

// ── Section 4: Instructor bio ────────────────────────────────────────────────

const credentials = [
  'Master-Level Certified Teaching Professional',
  'Senior Certified Instructor, Swing Analysis',
  'Certified Short-Game Instruction Specialist',
  'Certified Equipment & Fitting Advisor',
]

function Instructor({ disabled, onSectionPicked = noop }: { disabled: boolean; onSectionPicked?: (sectionId: string, blockName: string) => void }) {
  return (
    <SectionWrapper sectionId="river-instructor" sectionLabel="Instructor" disabled={disabled} onBlockPicked={onSectionPicked}>
      <section
        data-section-theme="light"
        style={{
          background: '#FFFFFF',
          color: '#0B0B0B',
          fontFamily: GEIST,
          width: '100%',
        }}
      >
        <SectionInner>
          <div style={{
            display: 'grid',
            gridTemplateColumns: '0.85fr 1fr',
            gap: 96,
            alignItems: 'center',
          }}>
            <div style={{
              aspectRatio: '4 / 5',
              overflow: 'hidden',
              background: '#F1ECE3',
            }}>
              <img
                src={ASSET('instructor-portrait.png')}
                alt="River's instructor portrait"
                style={{ width: '100%', height: '100%', objectFit: 'cover', objectPosition: 'center top', display: 'block' }}
              />
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 32 }}>
              <Eyebrow color="#475C46">Your Instructor</Eyebrow>
              <h2 style={{
                fontFamily: GEIST,
                fontWeight: 400,
                fontSize: 'clamp(32px, 3.4vw, 48px)',
                lineHeight: 1.14,
                letterSpacing: '-0.01em',
                margin: 0,
                maxWidth: '18ch',
              }}>
                Two decades of teaching, calmly applied.
              </h2>
              <p style={{
                fontSize: 16,
                lineHeight: 1.6,
                color: '#26342A',
                margin: 0,
                maxWidth: '52ch',
              }}>
                Over 15,000 teaching hours across new and returning players. The method is fundamentals first: ball flight,
                contact, and mechanics, evaluated with video and on-course observation. The goal is durable change, not
                quick fixes.
              </p>
              <ul style={{
                display: 'flex',
                flexDirection: 'column',
                gap: 12,
                padding: 0,
                margin: '12px 0 0',
                listStyle: 'none',
                borderTop: '1px solid rgba(11,11,11,0.12)',
                paddingTop: 24,
              }}>
                {credentials.map((c) => (
                  <li key={c} style={{
                    display: 'flex',
                    alignItems: 'baseline',
                    gap: 16,
                    fontFamily: GEIST_MONO,
                    fontSize: 13,
                    color: '#0B0B0B',
                    letterSpacing: '0.02em',
                  }}>
                    <span style={{ color: '#475C46' }}>►</span>
                    <span>{c}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </SectionInner>
      </section>
    </SectionWrapper>
  )
}

// ── Section 5: Client stories ────────────────────────────────────────────────

const clients = [
  { name: 'Camille E.', image: 'client-camille.jpg', stats: [['HCI', '23.1 → 16.2'], ['Avg.', 'High-90s → low-80s']] as const },
  { name: 'Pierce A.', image: 'client-pierce.jpg', stats: [['HCP', '18 → 12'], ['Avg.', 'Mid-90s → low-80s']] as const },
  { name: 'Jenny W.', image: 'client-jenny.jpg', stats: [['HCP', '10 → 6'], ['Avg.', 'High-80s → low-80s']] as const },
]

function ClientStories({ disabled, onSectionPicked = noop }: { disabled: boolean; onSectionPicked?: (sectionId: string, blockName: string) => void }) {
  return (
    <SectionWrapper sectionId="river-stories" sectionLabel="Client Stories" disabled={disabled} onBlockPicked={onSectionPicked}>
      <section
        data-section-theme="black"
        style={{
          background: '#0B0B0B',
          color: '#FFFFFF',
          fontFamily: GEIST,
          width: '100%',
        }}
      >
        <SectionInner>
          <Eyebrow color="#C9D0BD">Client Stories &amp; Performance</Eyebrow>

          {/* Lead testimonial */}
          <div style={{
            display: 'grid',
            gridTemplateColumns: '0.9fr 1.3fr',
            gap: 96,
            alignItems: 'center',
            marginTop: 32,
            paddingBottom: 96,
            borderBottom: '1px solid rgba(255,255,255,0.12)',
          }}>
            <div style={{
              aspectRatio: '4 / 5',
              overflow: 'hidden',
              background: '#26342A',
            }}>
              <img src={ASSET('client-paloma.jpg')} alt="Paloma R." style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }} />
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
              <blockquote style={{
                fontFamily: GEIST,
                fontWeight: 400,
                fontSize: 'clamp(26px, 2.6vw, 40px)',
                lineHeight: 1.28,
                letterSpacing: '-0.005em',
                margin: 0,
                color: '#FFFFFF',
                maxWidth: '22ch',
              }}>
                River's coaching tightened my swing and dropped my handicap by several strokes. The improvement in scoring
                and confidence has been immediate.
              </blockquote>
              <div style={{ fontSize: 13, color: '#C9D0BD', letterSpacing: '0.06em', textTransform: 'uppercase' }}>
                — Paloma R.
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 24, paddingTop: 16 }}>
                <DarkStat label="Handicap" value="22 → 15" />
                <DarkStat label="Avg. Scoring" value="Low-90s → high-80s" />
              </div>
            </div>
          </div>

          {/* 78% stat strip */}
          <div style={{
            display: 'grid',
            gridTemplateColumns: '0.8fr 1fr',
            gap: 64,
            alignItems: 'center',
            padding: '96px 0',
            borderBottom: '1px solid rgba(255,255,255,0.12)',
          }}>
            <div style={{
              fontFamily: GEIST,
              fontSize: 'clamp(96px, 14vw, 220px)',
              fontWeight: 300,
              lineHeight: 1,
              letterSpacing: '-0.04em',
              color: '#FFFFFF',
            }}>78%</div>
            <p style={{
              fontSize: 18,
              lineHeight: 1.5,
              color: '#C9D0BD',
              margin: 0,
              maxWidth: '34ch',
            }}>
              of returning players measurably lowered their scoring average within one season of training.
            </p>
          </div>

          {/* 3-card client row */}
          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(3, 1fr)',
            gap: 32,
            paddingTop: 96,
          }}>
            {clients.map((c) => (
              <article key={c.name} style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
                <div style={{
                  aspectRatio: '4 / 5',
                  overflow: 'hidden',
                  background: '#26342A',
                }}>
                  <img src={ASSET(c.image)} alt={c.name} style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }} />
                </div>
                <h4 style={{
                  fontFamily: GEIST,
                  fontWeight: 500,
                  fontSize: 18,
                  letterSpacing: '0.04em',
                  textTransform: 'uppercase',
                  color: '#FFFFFF',
                  margin: 0,
                }}>{c.name}</h4>
                <dl style={{
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 8,
                  margin: 0,
                  paddingTop: 8,
                  borderTop: '1px solid rgba(255,255,255,0.12)',
                }}>
                  {c.stats.map(([k, v]) => (
                    <div key={k} style={{ display: 'flex', justifyContent: 'space-between', fontFamily: GEIST_MONO, fontSize: 13 }}>
                      <dt style={{ color: '#C9D0BD' }}>{k}</dt>
                      <dd style={{ color: '#FFFFFF', margin: 0 }}>{v}</dd>
                    </div>
                  ))}
                </dl>
              </article>
            ))}
          </div>
        </SectionInner>
      </section>
    </SectionWrapper>
  )
}

function DarkStat({ label, value }: { label: string; value: string }) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
      <Eyebrow color="#C9D0BD">{label}</Eyebrow>
      <div style={{ fontFamily: GEIST_MONO, fontSize: 16, color: '#FFFFFF' }}>{value}</div>
    </div>
  )
}

// ── Section 6: Offer CTA ─────────────────────────────────────────────────────

function OfferCta({ disabled, onSectionPicked = noop }: { disabled: boolean; onSectionPicked?: (sectionId: string, blockName: string) => void }) {
  return (
    <SectionWrapper sectionId="river-offer" sectionLabel="Offer" disabled={disabled} onBlockPicked={onSectionPicked}>
      <section
        data-section-theme="black"
        style={{
          position: 'relative',
          width: '100%',
          minHeight: 420,
          color: '#FFFFFF',
          fontFamily: GEIST,
          background: '#0B0B0B',
          overflow: 'hidden',
        }}
      >
        <img
          src={ASSET('cta-bg.jpg')}
          alt=""
          style={{
            position: 'absolute',
            inset: 0,
            width: '100%',
            height: '100%',
            objectFit: 'cover',
            objectPosition: 'center 40%',
            opacity: 0.85,
            display: 'block',
          }}
        />
        <div style={{
          position: 'absolute',
          inset: 0,
          background: 'linear-gradient(90deg, rgba(0,0,0,0.55) 0%, rgba(0,0,0,0.2) 100%)',
        }} />
        <div style={{ position: 'relative' }}>
          <SectionInner style={{ padding: '120px 64px' }}>
            <div style={{ display: 'grid', gridTemplateColumns: '1.6fr 1fr', gap: 64, alignItems: 'center' }}>
              <h2 style={{
                fontFamily: GEIST,
                fontWeight: 400,
                fontSize: 'clamp(32px, 3.4vw, 52px)',
                lineHeight: 1.14,
                letterSpacing: '-0.01em',
                margin: 0,
                color: '#FFFFFF',
                maxWidth: '20ch',
              }}>
                Free club fitting with the purchase of any 3-lesson private package.
              </h2>
              <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
                <PrimaryButton label="Book Private Lessons" invert />
              </div>
            </div>
          </SectionInner>
        </div>
      </section>
    </SectionWrapper>
  )
}

// ── Section 7: Footer ────────────────────────────────────────────────────────

function Footer({ disabled, onSectionPicked = noop }: { disabled: boolean; onSectionPicked?: (sectionId: string, blockName: string) => void }) {
  return (
    <SectionWrapper sectionId="river-footer" sectionLabel="Footer" disabled={disabled} onBlockPicked={onSectionPicked}>
      <footer
        data-section-theme="black"
        style={{
          background: '#0B0B0B',
          color: '#FFFFFF',
          fontFamily: GEIST,
          width: '100%',
        }}
      >
        <SectionInner style={{ padding: '96px 64px 64px' }}>
          <div style={{
            display: 'grid',
            gridTemplateColumns: '1.4fr 1fr 1fr 1fr',
            gap: 48,
            alignItems: 'flex-start',
            paddingBottom: 64,
            borderBottom: '1px solid rgba(255,255,255,0.12)',
          }}>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
              <h4 style={{
                fontFamily: GEIST,
                fontWeight: 500,
                fontSize: 22,
                letterSpacing: '0.02em',
                margin: 0,
                color: '#FFFFFF',
              }}>River Golf Training</h4>
              <div style={{ fontSize: 14, color: '#C9D0BD', lineHeight: 1.6 }}>
                Bandon, Oregon
                <br />
                Master-Level Certified Golf Instructor
              </div>
            </div>
            <FooterColumn title="Contact" items={['info@example.com']} />
            <FooterColumn title="Visit" items={['Book a Lesson', 'Contact']} />
            <FooterColumn title="Follow" items={['Instagram', 'LinkedIn']} />
          </div>
          <div style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            paddingTop: 32,
            fontFamily: GEIST_MONO,
            fontSize: 12,
            color: '#7A8377',
            letterSpacing: '0.04em',
          }}>
            <span>© River Golf Training</span>
            <span>Designed with River — a Squarespace template</span>
          </div>
        </SectionInner>
      </footer>
    </SectionWrapper>
  )
}

function FooterColumn({ title, items }: { title: string; items: string[] }) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
      <Eyebrow color="#C9D0BD">{title}</Eyebrow>
      <ul style={{ margin: 0, padding: 0, listStyle: 'none', display: 'flex', flexDirection: 'column', gap: 8 }}>
        {items.map((it) => (
          <li key={it} style={{ fontSize: 15, color: '#FFFFFF', lineHeight: 1.5 }}>{it}</li>
        ))}
      </ul>
    </div>
  )
}

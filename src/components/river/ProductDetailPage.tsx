// Product detail page — Club Fitting variant per `figma-pdp-spec.md`
// (Figma node 133:2867). Renders only the page-body sections; the River
// header is supplied by App.tsx (`HeaderSectionWrapper` when
// `brandWordmark === 'river'`) and the footer is reused from
// `src/components/RiverHomepage` (`RiverFooter` → `FooterSection`).
//
// Sections (in order):
//   1. Product hero            — pdp-club-fitting-hero
//   2. About founder           — pdp-club-fitting-founder
//   3. FAQ "What To Expect"    — pdp-club-fitting-faq
//   4. Client Reviews          — pdp-club-fitting-reviews
//   5. CTA Banner              — pdp-club-fitting-cta
//   + RiverFooter from RiverHomepage
//
// Verbatim copy for the `club-fitting` product comes from figma-pdp-spec.md
// (title, "from $200.00" price, description, founder stats, Lorenzo F.
// review, CTA heading). For non-club-fitting slugs the page falls back to
// the lastmile-demo two-column layout so other PDP slugs still render.

import React from 'react'
import {
  PROGRAMS,
  getProduct,
  fromPriceLabel,
  formatPrice,
  RIVER_SANS_STACK,
  RIVER_MONO_STACK,
  RIVER_BODY_WEIGHT,
  RIVER_HEADING_WEIGHT,
  RIVER_INSTRUCTOR_IMAGE,
  RIVER_CTA_IMAGE,
  RIVER_PROD_CLUB,
  type Product,
} from './shared'
import { RiverFooter } from '../RiverHomepage'
import type { SeamedSectionEntry } from '../../App'

// Page-wide colors lifted verbatim from figma-pdp-spec.md.
const PAGE_BG = '#fffaef'
const TEXT_PRIMARY = '#191a1a'
const FOUNDER_BG = '#17221c'
const REVIEW_CARD_BG = '#e1e5e5'
const CTA_BG = '#0B0B0B' // matches RiverFooter's NEAR_BLACK so the CTA section and the footer below it read as one continuous block

// Figma-cache asset URLs (7-day TTL — fallbacks when no CDN constant matches).
const FIGMA_HERO_IMG = 'https://www.figma.com/api/mcp/asset/371fdec6-b0be-4e97-98ef-a8e4781e2319' // hero product (indoor w/ TV + mats)
const FIGMA_FOUNDER_IMG = 'https://www.figma.com/api/mcp/asset/83012c11-d9cf-4b6b-a3ce-75c25c606776' // coastal scene — golfer mid-swing, two silhouettes foreground (Figma 133:2923)
const FIGMA_REVIEW_IMG = 'https://www.figma.com/api/mcp/asset/7411bcbb-ad67-4c1d-a9b3-d805eca696e5' // driving range — golfer in white, practice bucket (Figma 133:2969)
const FIGMA_CTA_IMG = 'https://www.figma.com/api/mcp/asset/1dfa77c4-7ba8-488a-83ae-b4d8d8c8bc31' // course panorama

// Add-on rows shown beneath the Add To Cart pill. Lifted from the Figma
// frame's right-column list (two products, both reusable from the PROGRAMS
// catalog). Each entry is keyed by slug so prices / images stay in sync
// with shared.tsx — only the variant flag is local to this view.
type AddOn = { slug: string; withVariant: boolean }
const HERO_ADDONS: AddOn[] = [
  { slug: 'private-lesson', withVariant: true },
  { slug: 'new-student-assessment', withVariant: false },
]

// FAQ rows — verbatim from figma-pdp-spec.md § 4.
const FAQ_ITEMS = [
  'What should I expect during a club fitting session?',
  'Do I need to bring my current clubs?',
  'What is the recommended attire for a fitting?',
  'Will I be pressured to buy new clubs immediately?',
  'Is the fitting brand-specific?',
] as const

// Section list for Phase 1.2 seam mounting — interior pages share the
// homepage's seam-key page identifier (`pageId === 'river'`) so any
// in-flight insertion key remains valid through page swaps. The footer is
// deliberately rendered OUTSIDE the seamed list (no `data-section-id` in
// the list means no insertable seam above/below it on PDP) — keeping
// footer-adjacent insertions homepage-only avoids cross-page section
// leakage via the only id (`river-footer`) that would otherwise appear in
// more than one page's static section list.
function buildPdpSectionList(product: Product): SeamedSectionEntry[] {
  return [
    { id: 'pdp-club-fitting-hero',     render: () => <ClubFittingHero product={product} /> },
    { id: 'pdp-club-fitting-founder',  render: () => <AboutFounderSection /> },
    { id: 'pdp-club-fitting-faq',      render: () => <FaqSection /> },
    { id: 'pdp-club-fitting-reviews',  render: () => <ClientReviewsSection /> },
    { id: 'pdp-club-fitting-cta',      render: () => <CtaBannerSection /> },
  ]
}

export default function ProductDetailPage({
  slug,
  renderSeamedSections,
}: {
  slug: string
  renderSeamedSections: (sections: ReadonlyArray<SeamedSectionEntry>) => React.ReactNode[]
}) {
  const product = getProduct(slug)
  if (!product) {
    return (
      <div style={{
        padding: '120px 36px',
        fontFamily: RIVER_SANS_STACK,
        color: TEXT_PRIMARY,
        background: PAGE_BG,
        minHeight: 480,
      }}>
        Product not found
      </div>
    )
  }
  // The figma spec is keyed to the Club Fitting product. Other slugs render
  // the simpler upstream layout so navigation still resolves end-to-end.
  if (product.slug !== 'club-fitting') {
    return <GenericProductDetail product={product} />
  }
  return (
    <div style={{
      minHeight: '100%',
      background: PAGE_BG,
      fontFamily: RIVER_SANS_STACK,
      WebkitFontSmoothing: 'antialiased',
      color: TEXT_PRIMARY,
    }}>
      {renderSeamedSections(buildPdpSectionList(product))}
      <RiverFooter disabled />
    </div>
  )
}

// ── Section 1: Product hero ─────────────────────────────────────────────────

function ClubFittingHero({ product }: { product: Product }) {
  return (
    <section
      data-section-id="pdp-club-fitting-hero"
      style={{
        background: PAGE_BG,
        padding: '20px 0 50px',
        display: 'flex',
        justifyContent: 'center',
      }}
    >
      <div style={{
        display: 'flex',
        gap: 41,
        alignItems: 'flex-start',
        width: '100%',
        maxWidth: 1440,
        padding: '0 28px',
        boxSizing: 'border-box',
      }}>
        <div style={{
          flex: '0 0 570px',
          display: 'flex',
          flexDirection: 'column',
          gap: 12,
        }}>
          <h1 style={{
            margin: 0,
            fontFamily: RIVER_SANS_STACK,
            fontSize: 66,
            fontWeight: 300,
            letterSpacing: '-3.3px',
            lineHeight: 1,
            color: TEXT_PRIMARY,
            paddingBottom: 26,
          }}>
            Club Fitting
          </h1>
          <div style={{
            fontFamily: RIVER_SANS_STACK,
            fontSize: 22,
            fontWeight: 300,
            letterSpacing: '-1.1px',
            color: TEXT_PRIMARY,
          }}>
            from $200.00
          </div>
          <p style={{
            margin: 0,
            maxWidth: 566,
            fontFamily: RIVER_SANS_STACK,
            fontSize: 21,
            fontWeight: 300,
            lineHeight: 1.18,
            letterSpacing: '-1.05px',
            color: TEXT_PRIMARY,
          }}>
            {product.excerpt}
          </p>

          <div style={{
            display: 'flex',
            flexDirection: 'column',
            gap: 11,
            alignItems: 'stretch',
            marginTop: 8,
          }}>
            <div style={{
              fontFamily: RIVER_SANS_STACK,
              fontSize: 14,
              fontWeight: 600,
              letterSpacing: '-0.308px',
              color: TEXT_PRIMARY,
            }}>
              Fitting Type:
            </div>
            <FittingTypeSelect />
          </div>

          <AddToCartPill label="Add To Cart" />

          <div style={{
            display: 'flex',
            flexDirection: 'column',
            gap: 7,
            alignItems: 'stretch',
            overflow: 'hidden',
            marginTop: 14,
          }}>
            {HERO_ADDONS.map((row) => {
              const addon = PROGRAMS.find(p => p.slug === row.slug)
              if (!addon) return null
              return <AddOnRow key={row.slug} product={addon} withVariant={row.withVariant} />
            })}
          </div>
        </div>

        <div style={{ flex: '1 1 0', minWidth: 0 }}>
          <img
            src={RIVER_PROD_CLUB || FIGMA_HERO_IMG}
            alt="Club fitting setup"
            style={{
              width: '100%',
              height: 582,
              maxWidth: 779,
              objectFit: 'cover',
              display: 'block',
            }}
          />
        </div>
      </div>
    </section>
  )
}

function FittingTypeSelect() {
  // Phase 1.1 — visual only (closed state, no interactivity beyond hover).
  return (
    <div style={{
      position: 'relative',
      height: 50,
      border: `1px solid ${TEXT_PRIMARY}`,
      borderRadius: 90,
      padding: 16,
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-between',
      boxSizing: 'border-box',
      background: 'transparent',
    }}>
      <span style={{
        fontFamily: RIVER_SANS_STACK,
        fontSize: 14,
        fontWeight: 300,
        color: '#8c8b87',
      }}>
        Select Fitting Type
      </span>
      <svg width="17" height="18" viewBox="0 0 17 18" fill="none" aria-hidden="true">
        <path d="M3 7l5.5 5L14 7" stroke={TEXT_PRIMARY} strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    </div>
  )
}

function AddToCartPill({ label }: { label: string }) {
  return (
    <div style={{
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      border: `1px solid ${TEXT_PRIMARY}`,
      borderRadius: 90,
      height: 50,
      padding: '0 20px',
      fontFamily: RIVER_SANS_STACK,
      fontSize: 15,
      fontWeight: 300,
      letterSpacing: '-0.75px',
      color: TEXT_PRIMARY,
      cursor: 'default',
      marginTop: 4,
    }}>
      {label}
    </div>
  )
}

function AddOnRow({ product, withVariant }: { product: Product; withVariant: boolean }) {
  return (
    <div style={{
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-between',
      gap: 8,
      padding: 8,
      border: '0.5px solid black',
    }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 11 }}>
        <img
          src={product.image}
          alt={product.title}
          style={{ width: 63, height: 63, objectFit: 'cover', display: 'block' }}
        />
        <div style={{
          display: 'flex',
          flexDirection: 'column',
          gap: 6,
          width: 183,
        }}>
          <div style={{
            fontFamily: RIVER_SANS_STACK,
            fontSize: 16,
            fontWeight: 300,
            letterSpacing: '-0.8px',
            color: TEXT_PRIMARY,
            lineHeight: 1.1,
          }}>
            {product.title}
          </div>
          <div style={{
            fontFamily: RIVER_SANS_STACK,
            fontSize: 13,
            fontWeight: 300,
            letterSpacing: '-0.65px',
            color: TEXT_PRIMARY,
            lineHeight: 1.1,
          }}>
            {fromPriceLabel(product)}
          </div>
        </div>
      </div>
      <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
        {withVariant && (
          <div style={{
            width: 196,
            height: 40,
            border: '1px solid #8c8b87',
            borderRadius: 90,
            padding: '12px 16px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            boxSizing: 'border-box',
            fontFamily: RIVER_SANS_STACK,
            fontSize: 14,
            fontWeight: 300,
            color: '#8c8b87',
            background: 'transparent',
          }}>
            <span>Select Lesson Amount</span>
            <svg width="14" height="14" viewBox="0 0 17 18" fill="none" aria-hidden="true">
              <path d="M3 7l5.5 5L14 7" stroke="#8c8b87" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </div>
        )}
        <div style={{
          width: 60,
          height: 40,
          background: '#191a1a',
          color: '#fffcf5',
          padding: '12px 16px',
          borderRadius: 90,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          boxSizing: 'border-box',
          fontFamily: RIVER_SANS_STACK,
          fontSize: 14,
          fontWeight: 300,
          letterSpacing: '-0.308px',
          cursor: 'default',
        }}>
          Add
        </div>
      </div>
    </div>
  )
}

// ── Section 2: About founder ────────────────────────────────────────────────

function AboutFounderSection() {
  // Spec calls for two paragraphs separated by an empty paragraph. No
  // verbatim copy in figma-pdp-spec.md beyond the stats; copy is written to
  // fit the layout (Geist Light 18px, leading 1.27, max width 679px).
  return (
    <section
      data-section-id="pdp-club-fitting-founder"
      style={{
        position: 'relative',
        width: '100%',
        background: FOUNDER_BG,
        color: '#FFFFFF',
        overflow: 'hidden',
      }}
    >
      <div style={{
        position: 'relative',
        width: '100%',
        maxWidth: 1440,
        margin: '0 auto',
        minHeight: 826,
        padding: '23px 28px',
        boxSizing: 'border-box',
        display: 'grid',
        gridTemplateColumns: '561px 1fr',
        columnGap: 56,
        alignItems: 'flex-start',
      }}>
        <img
          src="/river/pdp-founder-coastal.jpg"
          alt="River — coastal golf scene"
          style={{
            width: 561,
            height: 780,
            objectFit: 'cover',
            display: 'block',
            borderRadius: 10,
          }}
        />
        <div style={{
          display: 'flex',
          flexDirection: 'column',
          gap: 32,
          maxWidth: 679,
          paddingTop: 127,
        }}>
          <div style={{
            display: 'flex',
            flexDirection: 'row',
            gap: 36,
            alignItems: 'flex-start',
            marginBottom: 8,
          }}>
            <FounderStat value="1-4 hours" label="SESSION LENGTH" />
            <FounderStat value="All levels" label="SKILL" />
            <FounderStat value="Indoor" label="LOCATION" />
          </div>
          <div style={{
            fontFamily: RIVER_SANS_STACK,
            fontSize: 18,
            fontWeight: 300,
            lineHeight: 1.27,
            letterSpacing: '-0.396px',
            color: '#FFFFFF',
            textAlign: 'justify',
          }}>
            <p style={{ margin: 0 }}>
              A great fit isn&rsquo;t about chasing the newest equipment — it&rsquo;s about finding the
              clubs that match the way you actually move. I start every fitting by understanding
              your goals, then work backward through your swing, ball flight, and current set to
              identify what&rsquo;s helping and what&rsquo;s holding you back.
            </p>
            <p style={{ margin: 0, height: '1.27em' }}>&nbsp;</p>
            <p style={{ margin: 0 }}>
              Sessions blend on-launch-monitor data with patient, conversational coaching, so you
              leave understanding why a certain shaft, lie angle, or loft works for your game.
              No pressure, no upsell — just a clearer picture of the equipment that lets you
              play your best golf.
            </p>
          </div>
        </div>
      </div>
    </section>
  )
}

function FounderStat({ value, label }: { value: string; label: string }) {
  return (
    <div style={{
      display: 'flex',
      flexDirection: 'column',
      gap: 10,
      minWidth: 200,
    }}>
      <div style={{
        fontFamily: RIVER_SANS_STACK,
        fontSize: 22,
        fontWeight: 300,
        letterSpacing: '-0.484px',
        color: '#FFFFFF',
        lineHeight: 1,
      }}>
        {value}
      </div>
      <div style={{
        fontFamily: RIVER_MONO_STACK,
        fontSize: 14,
        fontWeight: 300,
        letterSpacing: 0,
        textTransform: 'uppercase',
        color: '#FFFFFF',
        lineHeight: 1,
      }}>
        {label}
      </div>
    </div>
  )
}

// ── Section 3: FAQ "What To Expect" ─────────────────────────────────────────

function FaqSection() {
  return (
    <section
      data-section-id="pdp-club-fitting-faq"
      style={{
        background: PAGE_BG,
        width: '100%',
      }}
    >
      <div style={{
        width: '100%',
        maxWidth: 1440,
        margin: '0 auto',
        minHeight: 559,
        padding: '73px 30px',
        boxSizing: 'border-box',
        display: 'grid',
        gridTemplateColumns: '328px 1fr',
        columnGap: 24,
        alignItems: 'flex-start',
      }}>
        <div style={{
          fontFamily: RIVER_MONO_STACK,
          fontSize: 14,
          fontWeight: 300,
          letterSpacing: 0,
          textTransform: 'uppercase',
          color: FOUNDER_BG,
          lineHeight: 1.2,
        }}>
          What To Expect
        </div>
        <div style={{ maxWidth: 1028 }}>
          {FAQ_ITEMS.map((q, i) => (
            <FaqRow key={q} question={q} isLast={i === FAQ_ITEMS.length - 1} />
          ))}
        </div>
      </div>
    </section>
  )
}

function FaqRow({ question, isLast }: { question: string; isLast: boolean }) {
  return (
    <div style={{
      borderTop: `0.75px solid ${FOUNDER_BG}`,
      borderBottom: isLast ? `0.75px solid ${FOUNDER_BG}` : 'none',
      padding: '18px 0',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-between',
      gap: 24,
    }}>
      <span style={{
        flex: '1 1 auto',
        fontFamily: RIVER_SANS_STACK,
        fontSize: 22,
        fontWeight: 300,
        letterSpacing: '-0.484px',
        color: FOUNDER_BG,
        textAlign: 'justify',
        lineHeight: 1.2,
      }}>
        {question}
      </span>
      <svg width="25" height="20" viewBox="0 0 25 20" fill="none" aria-hidden="true">
        <path d="M5 7l7.5 7L20 7" stroke={FOUNDER_BG} strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    </div>
  )
}

// ── Section 4: Client reviews ───────────────────────────────────────────────

function ClientReviewsSection() {
  return (
    <section
      data-section-id="pdp-club-fitting-reviews"
      style={{
        background: PAGE_BG,
        width: '100%',
      }}
    >
      <div style={{
        position: 'relative',
        width: '100%',
        maxWidth: 1440,
        margin: '0 auto',
        minHeight: 896,
        padding: '34px 20px',
        boxSizing: 'border-box',
      }}>
        <div style={{
          fontFamily: RIVER_MONO_STACK,
          fontSize: 14,
          fontWeight: 300,
          letterSpacing: 0,
          textTransform: 'uppercase',
          color: TEXT_PRIMARY,
          whiteSpace: 'nowrap',
          marginBottom: 24,
        }}>
          Client Reviews
        </div>
        <div style={{
          display: 'grid',
          gridTemplateColumns: '572px 453px',
          gap: 24,
          justifyContent: 'flex-end',
          alignItems: 'flex-start',
        }}>
          <div style={{
            width: 572,
            height: 705,
            background: REVIEW_CARD_BG,
            borderRadius: 8,
            padding: '38px 39px',
            boxSizing: 'border-box',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'space-between',
            overflow: 'hidden',
          }}>
            <blockquote style={{
              margin: 0,
              fontFamily: RIVER_SANS_STACK,
              fontSize: 42,
              fontWeight: 300,
              lineHeight: 1.13,
              letterSpacing: '-0.924px',
              color: '#000000',
              textIndent: 'calc(-0.45 * 42px)',
            }}>
              &ldquo;I always thought I wasn&rsquo;t &lsquo;good enough&rsquo; for a fitting, but River
              proved me wrong. We found the perfect shaft for my swing and it eliminated my
              slice almost overnight. Best investment I&rsquo;ve made in my game.&rdquo;
            </blockquote>
            <div style={{
              fontFamily: RIVER_MONO_STACK,
              fontSize: 14,
              fontWeight: 400,
              letterSpacing: 0,
              textTransform: 'uppercase',
              color: '#10110c',
              textAlign: 'justify',
            }}>
              &ndash; Lorenzo F.
            </div>
          </div>
          <img
            src="/river/pdp-review-driving-range.jpg"
            alt="Lorenzo F. — driving range"
            style={{
              width: 453,
              height: 705,
              objectFit: 'cover',
              display: 'block',
              borderRadius: 8,
            }}
          />
        </div>
      </div>
    </section>
  )
}

// ── Section 5: CTA Banner ───────────────────────────────────────────────────

function CtaBannerSection() {
  return (
    <section
      data-section-id="pdp-club-fitting-cta"
      style={{
        background: CTA_BG,
        color: '#FFFFFF',
        width: '100%',
      }}
    >
      <div style={{
        position: 'relative',
        width: '100%',
        maxWidth: 1440,
        margin: '0 auto',
        minHeight: 612,
        padding: '24px 21px',
        boxSizing: 'border-box',
        display: 'flex',
        flexDirection: 'column',
        gap: 48,
      }}>
        <div style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'flex-start',
          gap: 32,
        }}>
          <h2 style={{
            margin: 0,
            maxWidth: 688,
            fontFamily: RIVER_SANS_STACK,
            fontSize: 42,
            fontWeight: 300,
            lineHeight: 1.13,
            letterSpacing: '-0.924px',
            color: '#FFFFFF',
          }}>
            Get a free club fitting with a purchase of a 3-private lesson package.
          </h2>
          <div style={{
            width: 274,
            padding: 20,
            border: '1px solid #FFFFFF',
            borderRadius: 70,
            boxSizing: 'border-box',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontFamily: RIVER_SANS_STACK,
            fontSize: 18,
            fontWeight: 300,
            letterSpacing: '-0.396px',
            color: '#FFFFFF',
            cursor: 'default',
            flexShrink: 0,
          }}>
            Book Private Lessons
          </div>
        </div>
        <img
          src={RIVER_CTA_IMAGE || FIGMA_CTA_IMG}
          alt="Course panorama"
          style={{
            width: '100%',
            maxWidth: 1403,
            height: 353,
            objectFit: 'cover',
            display: 'block',
            borderRadius: 10,
            marginTop: 'auto',
          }}
        />
      </div>
    </section>
  )
}

// ── Fallback for non-club-fitting slugs ─────────────────────────────────────
// Lifted-but-simplified upstream layout so other product slugs still render
// end-to-end. Used only when the user puts an unusual slug in localStorage.

function GenericProductDetail({ product }: { product: Product }) {
  return (
    <div style={{
      minHeight: '100%',
      background: PAGE_BG,
      fontFamily: RIVER_SANS_STACK,
      WebkitFontSmoothing: 'antialiased',
      color: TEXT_PRIMARY,
    }}>
      <section
        data-section-id={`pdp-${product.slug}-detail`}
        style={{
          display: 'grid',
          gridTemplateColumns: 'minmax(0, 0.42fr) minmax(0, 0.58fr)',
          columnGap: 56,
          padding: '40px 36px 80px',
          alignItems: 'start',
        }}
      >
        <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
          <h1 style={{
            margin: 0,
            fontFamily: RIVER_SANS_STACK,
            fontSize: 56,
            fontWeight: RIVER_HEADING_WEIGHT,
            letterSpacing: '-0.03em',
            lineHeight: 1.05,
          }}>
            {product.title}
          </h1>
          <div style={{
            fontFamily: RIVER_SANS_STACK,
            fontSize: 16,
            fontWeight: RIVER_BODY_WEIGHT,
            letterSpacing: '-0.01em',
          }}>
            {product.onSale && product.originalPrice != null ? (
              <>
                <span style={{ marginRight: 10 }}>{`Sale Price: ${formatPrice(product.salePrice ?? 0)}`}</span>
                <span style={{ textDecoration: 'line-through', color: '#9E9E9E' }}>{formatPrice(product.originalPrice)}</span>
              </>
            ) : (
              fromPriceLabel(product)
            )}
          </div>
          <p style={{
            margin: 0,
            fontFamily: RIVER_SANS_STACK,
            fontSize: 15,
            fontWeight: RIVER_BODY_WEIGHT,
            letterSpacing: '-0.01em',
            lineHeight: 1.6,
            maxWidth: 520,
          }}>
            {product.excerpt}
          </p>
          <AddToCartPill label={product.ctaLabel ?? 'Add To Cart'} />
        </div>
        <div>
          <img
            src={product.image}
            alt={product.title}
            style={{
              width: '100%',
              height: 'auto',
              maxHeight: 720,
              aspectRatio: '4 / 3',
              objectFit: 'cover',
              display: 'block',
              borderRadius: 8,
            }}
          />
        </div>
      </section>
      <RiverFooter disabled />
    </div>
  )
}

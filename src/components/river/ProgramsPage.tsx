// Programs index page — port of lastmile-demo `src/river/ProgramsPage.tsx`
// with editor-scaffolding stripped:
//
//  - Removed `EditorShell` / `DividerSeam` / `InsertedSectionsAt` /
//    `SectionFrame` imports (this codebase has no shell wrappers; sections
//    are plain `<section data-section-id="…">`).
//  - Removed `react-router-dom` (no Link / useParams in this prototype);
//    product links now render as plain anchors with a Phase 1.2 TODO.
//
// Header is supplied by App.tsx via `HeaderSectionWrapper` whenever
// `brandWordmark === 'river'`; footer is reused from `RiverHomepage`.
//
// No verbatim Figma spec exists yet for this page — the layout is the
// upstream lastmile-demo design. Iterate later if needed.

import React, { useState } from 'react'
import {
  PROGRAMS,
  PROGRAMS_HERO,
  RIVER_LIONEL_IMAGE,
  RIVER_MONO_STACK,
  RIVER_SANS_STACK,
  RIVER_BODY_WEIGHT,
  RIVER_HEADING_WEIGHT,
  PillButton,
  fromPriceLabel,
  type Product,
} from './shared'
import { RiverFooter } from '../RiverHomepage'
import { saveRiverPdpSlug } from '../../utils/sitePages'
import type { SeamedSectionEntry } from '../../App'

const FAQ_ITEMS = [
  'Who are these lessons/assessments best suited for?',
  'What should I expect during a session?',
  'Do I need to bring anything or prepare ahead of time?',
  'How do I know which lesson/assessment is right for me?',
] as const

function navHandler(e: React.MouseEvent) {
  // TODO Phase 1.2 — wire navigation by reading slug → saveRiverPdpSlug →
  // setActivePageId('river-pdp'). Phase 1.1 leaves links visual-only.
  e.preventDefault()
}

// Section list for Phase 1.2 seam mounting — see ProductDetailPage for the
// rationale on excluding the footer from the seamed list.
const PROGRAMS_SECTIONS: ReadonlyArray<SeamedSectionEntry> = [
  { id: 'programs-hero',    render: () => <ProgramsHero /> },
  { id: 'programs-filters', render: () => <FiltersBar /> },
  { id: 'programs-grid',    render: () => <ProductGrid /> },
  { id: 'programs-lionel',  render: () => <LionelReviewSection /> },
  { id: 'programs-faq',     render: () => <FaqSection /> },
]

export default function ProgramsPage({
  renderSeamedSections,
}: {
  renderSeamedSections: (sections: ReadonlyArray<SeamedSectionEntry>) => React.ReactNode[]
}) {
  return (
    <div style={{
      minHeight: '100%',
      background: '#F6F2EA',
      fontFamily: RIVER_SANS_STACK,
      WebkitFontSmoothing: 'antialiased',
      color: '#0E0E0E',
    }}>
      {renderSeamedSections(PROGRAMS_SECTIONS)}
      <RiverFooter disabled />
    </div>
  )
}

// ── Hero ───────────────────────────────────────────────────────────────────

function ProgramsHero() {
  const HERO_HEIGHT = 540
  return (
    <section
      data-section-id="programs-hero"
      style={{ position: 'relative', width: '100%', height: HERO_HEIGHT, overflow: 'visible' }}
    >
      {/* Hero image bleeds up 80px to extend behind the transparent River
          header — matches the homepage hero's bgImageBleedTop pattern so the
          image carries through the nav bar instead of stopping at the seam. */}
      <img
        src={PROGRAMS_HERO.image}
        alt="Sweeping green with red flag"
        style={{
          position: 'absolute',
          left: 0,
          right: 0,
          top: -80,
          width: '100%',
          height: 'calc(100% + 80px)',
          objectFit: 'cover',
          objectPosition: 'center 40%',
          display: 'block',
          zIndex: 0,
        }}
      />
      <div style={{
        position: 'absolute',
        bottom: 56,
        left: 0,
        right: 0,
        padding: '0 36px',
        display: 'flex',
        flexDirection: 'column',
        zIndex: 4,
      }}>
        <h1 style={{
          margin: 0,
          fontFamily: RIVER_SANS_STACK,
          fontSize: 56,
          fontWeight: RIVER_HEADING_WEIGHT,
          letterSpacing: '-0.03em',
          lineHeight: 1.05,
          color: '#FAFAFA',
          maxWidth: 720,
        }}>
          {PROGRAMS_HERO.headline}
        </h1>
        <div style={{
          borderTop: '1px solid rgba(250,250,250,0.55)',
          width: '100%',
          marginTop: 64,
        }} />
        <div style={{
          marginTop: 24,
          fontSize: 11,
          fontWeight: 400,
          letterSpacing: '0.08em',
          textTransform: 'uppercase',
          color: '#FAFAFA',
          display: 'flex',
          alignItems: 'center',
          gap: 12,
          fontFamily: RIVER_MONO_STACK,
        }}>
          <span style={{ display: 'inline-block', width: 7, height: 7, borderRadius: '50%', background: '#FAFAFA' }} />
          {PROGRAMS_HERO.eyebrow}
        </div>
      </div>
    </section>
  )
}

// ── Filters bar ────────────────────────────────────────────────────────────

function FiltersBar() {
  return (
    <section
      data-section-id="programs-filters"
      style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        padding: '36px 36px 24px',
      }}
    >
      <div style={{
        fontFamily: RIVER_MONO_STACK,
        fontSize: 11,
        letterSpacing: '0.08em',
        textTransform: 'uppercase',
        color: '#0E0E0E',
        fontWeight: 400,
      }}>
        Filters
      </div>
      <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
        <span style={{
          fontFamily: RIVER_SANS_STACK,
          fontSize: 13,
          color: '#0E0E0E',
          letterSpacing: '-0.01em',
          textDecoration: 'underline',
          textUnderlineOffset: 3,
          cursor: 'pointer',
        }}>Clear</span>
        <span style={{
          padding: '10px 22px',
          border: '1px solid rgba(14,14,14,0.45)',
          borderRadius: 999,
          fontFamily: RIVER_SANS_STACK,
          fontSize: 13,
          fontWeight: RIVER_BODY_WEIGHT,
          letterSpacing: '-0.01em',
          color: '#0E0E0E',
          cursor: 'default',
        }}>Filter</span>
      </div>
    </section>
  )
}

// ── Product grid ───────────────────────────────────────────────────────────

function ProductGrid() {
  return (
    <section
      data-section-id="programs-grid"
      style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(3, minmax(0, 1fr))',
        gap: 36,
        padding: '0 36px 80px',
      }}
    >
      {PROGRAMS.map((p) => (
        <ProductGridCard key={p.slug} product={p} />
      ))}
    </section>
  )
}

function ProductGridCard({ product }: { product: Product }) {
  const hasOptions = product.variants.length > 1
  const ctaLabel = product.ctaLabel ?? 'Add To Cart'
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      <a
        href="#"
        onClick={(e) => {
          // Phase 1.2 will wire navigation to the PDP. For now stash the
          // slug so the user can manually flip activePageId in localStorage
          // and have the right product show.
          saveRiverPdpSlug(product.slug)
          navHandler(e)
        }}
        style={{ display: 'block', textDecoration: 'none', color: 'inherit' }}
      >
        <div style={{
          position: 'relative',
          width: '100%',
          aspectRatio: '4 / 3',
          background: '#E4E4E0',
          overflow: 'hidden',
          borderRadius: 8,
        }}>
          <img
            src={product.image}
            alt={product.title}
            style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }}
          />
          {product.onSale && (
            <span style={{
              position: 'absolute',
              top: 12,
              right: 12,
              padding: '6px 12px',
              background: '#0E0E0E',
              color: '#FAFAFA',
              fontFamily: RIVER_SANS_STACK,
              fontSize: 12,
              fontWeight: RIVER_BODY_WEIGHT,
              letterSpacing: '-0.01em',
              borderRadius: 4,
            }}>Sale</span>
          )}
        </div>
      </a>
      <div>
        <a
          href="#"
          onClick={(e) => { saveRiverPdpSlug(product.slug); navHandler(e) }}
          style={{
            display: 'block',
            fontFamily: RIVER_SANS_STACK,
            fontSize: 18,
            fontWeight: RIVER_BODY_WEIGHT,
            letterSpacing: '-0.02em',
            color: '#0E0E0E',
            marginBottom: 6,
            textDecoration: 'none',
          }}
        >
          {product.title}
        </a>
        <div style={{
          fontFamily: RIVER_SANS_STACK,
          fontSize: 13,
          fontWeight: RIVER_BODY_WEIGHT,
          color: '#5C5C5C',
          letterSpacing: '-0.01em',
        }}>
          {product.onSale && product.originalPrice != null ? (
            <>
              <span style={{ marginRight: 8 }}>{`Sale Price: $${product.salePrice?.toFixed(2)}`}</span>
              <span style={{ textDecoration: 'line-through', color: '#9E9E9E' }}>{`$${product.originalPrice.toFixed(2)}`}</span>
            </>
          ) : (
            fromPriceLabel(product)
          )}
        </div>
      </div>
      {hasOptions && (
        <VariantSelect product={product} />
      )}
      <div>
        <PillButton fullWidth>{ctaLabel}</PillButton>
      </div>
    </div>
  )
}

function VariantSelect({ product }: { product: Product }) {
  const [value, setValue] = useState<string>('')
  const placeholder = product.variantOptionName === 'Value'
    ? 'Select Value'
    : `Select ${product.variantOptionName ?? 'Option'}`
  return (
    <div style={{ position: 'relative' }}>
      <select
        value={value}
        onChange={(e) => setValue(e.target.value)}
        style={{
          width: '100%',
          padding: '14px 36px 14px 22px',
          border: '1px solid rgba(14,14,14,0.45)',
          borderRadius: 999,
          fontFamily: RIVER_SANS_STACK,
          fontSize: 13,
          fontWeight: RIVER_BODY_WEIGHT,
          letterSpacing: '-0.01em',
          color: value ? '#0E0E0E' : '#9E9E9E',
          background: 'transparent',
          appearance: 'none',
          WebkitAppearance: 'none',
          cursor: 'pointer',
        }}
      >
        <option value="" disabled>{placeholder}</option>
        {product.variants.map((v) => {
          const label = product.variantOptionName ? v.attributes[product.variantOptionName] : ''
          return (
            <option key={label || v.price} value={label}>{label}</option>
          )
        })}
      </select>
      <span aria-hidden="true" style={{
        position: 'absolute',
        right: 18,
        top: '50%',
        transform: 'translateY(-50%)',
        pointerEvents: 'none',
        color: '#0E0E0E',
        fontSize: 10,
      }}>▾</span>
    </div>
  )
}

// ── Lionel review section ──────────────────────────────────────────────────

function LionelReviewSection() {
  return (
    <section
      data-section-id="programs-lionel"
      style={{
        padding: '80px 36px 80px',
        display: 'grid',
        gridTemplateColumns: 'minmax(0, 0.18fr) minmax(0, 0.42fr) minmax(0, 0.40fr)',
        columnGap: 28,
        alignItems: 'stretch',
      }}
    >
      <div>
        <div style={{
          fontFamily: RIVER_MONO_STACK,
          fontSize: 11,
          letterSpacing: '0.08em',
          textTransform: 'uppercase',
          color: '#0E0E0E',
          fontWeight: 400,
        }}>
          Client Reviews
        </div>
      </div>
      <div style={{
        background: '#E4E4E0',
        padding: '36px 48px',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
        minHeight: 520,
        borderRadius: 8,
      }}>
        <h2 style={{
          margin: 0,
          fontFamily: RIVER_SANS_STACK,
          fontSize: 32,
          fontWeight: RIVER_HEADING_WEIGHT,
          letterSpacing: '-0.02em',
          lineHeight: 1.18,
          color: '#0E0E0E',
        }}>
          {'“'}I came in wanting to tighten up my swing and play more consistently, and River helped me do exactly that. His instruction is clear and focused, and I{'’'}ve seen real improvement in my game. I{'’'}m excited to keep working with him.{'”'}
        </h2>
        <div style={{
          fontFamily: RIVER_MONO_STACK,
          fontSize: 11,
          letterSpacing: '0.08em',
          textTransform: 'uppercase',
          color: '#0E0E0E',
          fontWeight: 400,
          marginTop: 24,
          paddingLeft: 8,
        }}>
          {'–'} Lionel F.
        </div>
      </div>
      <div>
        <img
          src={RIVER_LIONEL_IMAGE}
          alt="Golfer resting on club, coastal course"
          style={{ width: '100%', height: '100%', minHeight: 520, objectFit: 'cover', display: 'block', borderRadius: 8 }}
        />
      </div>
    </section>
  )
}

// ── FAQs ───────────────────────────────────────────────────────────────────

function FaqSection() {
  const [openIdx, setOpenIdx] = useState<number | null>(null)
  return (
    <section
      data-section-id="programs-faq"
      style={{
        padding: '60px 36px 100px',
        display: 'grid',
        gridTemplateColumns: 'minmax(0, 0.18fr) minmax(0, 1fr)',
        columnGap: 28,
      }}
    >
      <div>
        <div style={{
          fontFamily: RIVER_MONO_STACK,
          fontSize: 11,
          letterSpacing: '0.08em',
          textTransform: 'uppercase',
          color: '#0E0E0E',
          fontWeight: 400,
        }}>
          FAQs
        </div>
      </div>
      <div style={{ borderTop: '1px solid rgba(14,14,14,0.18)' }}>
        {FAQ_ITEMS.map((q, i) => (
          <FaqRow
            key={q}
            question={q}
            open={openIdx === i}
            onToggle={() => setOpenIdx(openIdx === i ? null : i)}
          />
        ))}
      </div>
    </section>
  )
}

function FaqRow({ question, open, onToggle }: { question: string; open: boolean; onToggle: () => void }) {
  return (
    <div style={{ borderBottom: '1px solid rgba(14,14,14,0.18)' }}>
      <button
        type="button"
        onClick={onToggle}
        style={{
          width: '100%',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          padding: '24px 8px',
          background: 'transparent',
          border: 'none',
          cursor: 'pointer',
          fontFamily: RIVER_SANS_STACK,
          fontSize: 16,
          fontWeight: RIVER_BODY_WEIGHT,
          letterSpacing: '-0.02em',
          color: '#0E0E0E',
          textAlign: 'left',
        }}
      >
        <span>{question}</span>
        <span aria-hidden="true" style={{
          width: 22,
          height: 22,
          display: 'inline-flex',
          alignItems: 'center',
          justifyContent: 'center',
          color: '#0E0E0E',
          fontSize: 18,
          lineHeight: 1,
        }}>{open ? '−' : '+'}</span>
      </button>
      {open && (
        <div style={{
          padding: '0 8px 24px',
          fontFamily: RIVER_SANS_STACK,
          fontSize: 14,
          fontWeight: RIVER_BODY_WEIGHT,
          color: '#5C5C5C',
          letterSpacing: '-0.01em',
          lineHeight: 1.6,
        }}>
          Description text goes here
        </div>
      )}
    </div>
  )
}

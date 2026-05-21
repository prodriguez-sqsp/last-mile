// Shared assets, fonts, and reusable presentational components for the
// River Golf Training interior pages (programs index + PDP).
//
// Ported from lastmile-demo with router + editor-scaffolding stripped:
//  - `Link` / `useParams` / `Navigate` (react-router-dom) removed; navigation
//    is wired via plain anchors with a Phase 1.2 TODO.
//  - `EditorShell` / `DividerSeam` / `InsertedSectionsAt` / `SectionFrame`
//    imports dropped — sections render plainly with `data-section-id` so the
//    parent App's auto-discovery (useDiscoveredSeams) can find them.

import React from 'react'

// ── Asset URLs ──────────────────────────────────────────────────────────────

export const CDN = 'https://images.squarespace-cdn.com/content/v1/6938ac938d1c3c3341eb9c69'

export const RIVER_HERO_IMAGE = `${CDN}/81fcfcc8-dd33-4962-a18d-2cccfd38e2f6/River_S9.jpg?format=2500w`
export const RIVER_HERO_SUPPORT_IMAGE = `${CDN}/47be1dc6-ef9d-42ca-b8c6-80c12a5df627/River_S1.jpg?format=1500w`
export const RIVER_TREVOR_IMAGE = `${CDN}/37aa3807-f88e-483f-a00e-2295995e7f0c/River-A9.jpg?format=1500w`
export const RIVER_COASTAL_IMAGE = `${CDN}/3892973d-d834-4e7f-b283-bde018c16ef6/River_S4.jpg?format=1500w`
export const RIVER_INSTRUCTOR_IMAGE = `${CDN}/a806fa07-2b4c-4496-a282-3670c15d7c0b/River_A1.png?format=1500w`
export const RIVER_BLUR_IMAGE = `${CDN}/a6051fc5-f5a9-475f-ab33-fea43a054b38/River_A10.jpg?format=1500w`
export const RIVER_CTA_IMAGE = `${CDN}/2e42b1c1-4cca-4a30-b808-c03887ca1a2b/River_S2.jpg?format=1500w`

// Programs page hero — sweeping green w/ red flag on aerial wide shot
export const RIVER_PROGRAMS_HERO_IMAGE = `${CDN}/1768508950424-AI8WU8P2HHAHGENDVEWS/River_S2.jpg?format=2500w`

// Lionel client review portrait (programs page)
export const RIVER_LIONEL_IMAGE = `${CDN}/87eb1c11-4f8e-4632-bc31-32c46671187b/River-AI-6.jpg?format=1500w`

// Product images
export const RIVER_PROD_PRIVATE = `${CDN}/1296b77b-9c30-49fa-a31c-531129b63f62/River-S9-2.jpg?format=1500w`
export const RIVER_PROD_GROUP = `${CDN}/d917dbaa-6a82-436d-bfec-b2485ace3c76/River-S7-2.jpg?format=1500w`
export const RIVER_PROD_NEW = `${CDN}/21c44194-f78f-4d46-9a7b-5c01b537d2ef/River_S6.jpg?format=1500w`
export const RIVER_PROD_9HOLE = `${CDN}/d1b5739a-ae1c-4f7c-964b-a0d874a0ea70/River-S3.jpg?format=1500w`
export const RIVER_PROD_CLUB = `${CDN}/d57f63c9-da53-44bb-a1cb-66a8dbe05c1e/River_A11.jpg?format=1500w`
export const RIVER_PROD_GIFT = `${CDN}/1d903e94-86cf-4911-b424-eaf5df858dcd/River-GiftCard.jpg?format=1500w`

// ── Fonts ───────────────────────────────────────────────────────────────────

export const RIVER_MONO_STACK = '"Geist Mono", "JetBrains Mono", "SF Mono", ui-monospace, Menlo, Consolas, monospace'
export const RIVER_SANS_STACK = '"Geist", "Inter", "Helvetica Neue", Helvetica, Arial, sans-serif'
export const RIVER_BODY_WEIGHT = 300
export const RIVER_HEADING_WEIGHT = 300

// ── Product catalog ─────────────────────────────────────────────────────────

export type ProductVariant = {
  attributes: Record<string, string>
  price: number
}

export type Product = {
  slug: string
  title: string
  image: string
  excerpt: string
  variants: ProductVariant[]
  variantOptionName?: string
  salePrice?: number
  originalPrice?: number
  onSale?: boolean
  ctaLabel?: string
  optionLabel?: string
}

export const PROGRAMS_HERO = {
  eyebrow: 'Explore Programs',
  headline: 'Refine your game through thoughtful instruction.',
  image: RIVER_PROGRAMS_HERO_IMAGE,
}

export const PROGRAMS: Product[] = [
  {
    slug: 'private-lesson',
    title: 'Private Lesson',
    image: RIVER_PROD_PRIVATE,
    excerpt: 'For golfers of all levels, focused on building strong fundamentals and steady, meaningful improvement over time, using technology to validate insights and accelerate learning.',
    variantOptionName: 'Lesson Amount',
    optionLabel: 'Lesson Amount:',
    variants: [
      { attributes: { 'Lesson Amount': 'Single Lesson' }, price: 200 },
      { attributes: { 'Lesson Amount': 'Pack of 3 Lessons' }, price: 540 },
      { attributes: { 'Lesson Amount': 'Pack of 4 Lessons' }, price: 700 },
      { attributes: { 'Lesson Amount': 'Pack of 5 Lessons' }, price: 825 },
    ],
  },
  {
    slug: 'group-lesson',
    title: 'Group Lesson',
    image: RIVER_PROD_GROUP,
    excerpt: 'Small-group coaching that blends individual feedback with shared learning—ideal for sharpening fundamentals while training alongside friends or partners.',
    variantOptionName: 'Lesson Amount',
    optionLabel: 'Lesson Amount:',
    variants: [
      { attributes: { 'Lesson Amount': 'Single Lesson' }, price: 140 },
      { attributes: { 'Lesson Amount': 'Pack of 3 Lessons' }, price: 380 },
      { attributes: { 'Lesson Amount': 'Pack of 4 Lessons' }, price: 500 },
      { attributes: { 'Lesson Amount': 'Pack of 5 Lessons' }, price: 600 },
    ],
  },
  {
    slug: 'new-student-assessment',
    title: 'New Student Assessment',
    image: RIVER_PROD_NEW,
    excerpt: 'A comprehensive evaluation of your game to establish a shared baseline and clear direction before ongoing instruction.',
    variants: [{ attributes: {}, price: 250 }],
  },
  {
    slug: '9-hole-game-assessment',
    title: '9-Hole Game Assessment',
    image: RIVER_PROD_9HOLE,
    excerpt: 'On-course private instruction that reveals the full picture of your game—what’s working, what needs work, and where to focus next.',
    onSale: true,
    salePrice: 325,
    originalPrice: 375,
    variants: [{ attributes: {}, price: 375 }],
  },
  {
    slug: 'club-fitting',
    title: 'Club Fitting',
    image: RIVER_PROD_CLUB,
    // Verbatim from figma-pdp-spec.md.
    excerpt: 'A guided equipment session to help you choose the right clubs for your swing, style, and goals—removing guesswork and improving feel, fit, and performance.',
    variants: [{ attributes: {}, price: 200 }],
  },
  {
    slug: 'gift-card',
    title: 'Gift Card',
    image: RIVER_PROD_GIFT,
    excerpt: 'A simple way to put coaching toward better golf—usable for any lesson, assessment, or on-course session, based on individual goals and interests.',
    variantOptionName: 'Value',
    optionLabel: 'Value:',
    ctaLabel: 'Purchase',
    variants: [
      { attributes: { Value: '$25.00' }, price: 25 },
      { attributes: { Value: '$50.00' }, price: 50 },
      { attributes: { Value: '$75.00' }, price: 75 },
      { attributes: { Value: '$100.00' }, price: 100 },
      { attributes: { Value: '$150.00' }, price: 150 },
      { attributes: { Value: '$200.00' }, price: 200 },
    ],
  },
]

export function getProduct(slug: string): Product | undefined {
  return PROGRAMS.find((p) => p.slug === slug)
}

export function formatPrice(amount: number): string {
  return `$${amount.toFixed(2)}`
}

export function fromPriceLabel(p: Product): string {
  if (p.onSale && p.salePrice != null) return formatPrice(p.salePrice)
  if (p.variants.length > 1) {
    const min = Math.min(...p.variants.map((v) => v.price))
    return `from ${formatPrice(min)}`
  }
  return formatPrice(p.variants[0]?.price ?? 0)
}

// ── Reusable presentational components ──────────────────────────────────────

function navHandler(e: React.MouseEvent) {
  // TODO Phase 1.2: wire navigation via setActivePageId.
  e.preventDefault()
}

export function PillButton({
  children,
  light = false,
  dark = false,
  filled = false,
  fullWidth = false,
}: {
  children: React.ReactNode
  light?: boolean
  dark?: boolean
  filled?: boolean
  fullWidth?: boolean
}) {
  const palette = filled
    ? { bg: '#0E0E0E', fg: '#FAFAFA', border: '#0E0E0E' }
    : dark || light
      ? { bg: 'transparent', fg: '#FAFAFA', border: 'rgba(250,250,250,0.7)' }
      : { bg: 'transparent', fg: '#0E0E0E', border: 'rgba(14,14,14,0.45)' }
  return (
    <span style={{
      display: fullWidth ? 'flex' : 'inline-flex',
      width: fullWidth ? '100%' : undefined,
      alignItems: 'center',
      justifyContent: 'center',
      padding: '14px 32px',
      border: `1px solid ${palette.border}`,
      borderRadius: 999,
      color: palette.fg,
      background: palette.bg,
      fontFamily: RIVER_SANS_STACK,
      fontSize: 14,
      fontWeight: RIVER_BODY_WEIGHT,
      letterSpacing: '-0.02em',
      whiteSpace: 'nowrap',
      cursor: 'default',
    }}>
      {children}
    </span>
  )
}

// ── Persistent header — matches figma-pdp-spec.md section 1 ─────────────────
// Re-implemented from the figma spec (Geist Light 18px nav, centered semibold
// wordmark, "Book a Lesson" bordered pill on the right). The lastmile-demo
// version used a cart icon + thinner type — figma supersedes.

export function RiverHeader() {
  return (
    <nav style={{
      position: 'relative',
      height: 73,
      background: '#fffaef',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-between',
      padding: '0 36px',
      fontFamily: RIVER_SANS_STACK,
      WebkitFontSmoothing: 'antialiased',
      zIndex: 5,
    }}>
      <div style={{ flex: '1 0 0', display: 'flex', alignItems: 'center', gap: 28 }}>
        {[
          { label: 'Programs', active: true },
          { label: 'About', active: false },
          { label: 'Contact', active: false },
        ].map((item) => (
          <a
            key={item.label}
            href="#"
            onClick={navHandler}
            style={{
              fontSize: 18,
              fontWeight: 300,
              color: '#191a1a',
              lineHeight: 1,
              cursor: 'pointer',
              letterSpacing: '-0.9px',
              fontFamily: RIVER_SANS_STACK,
              textDecoration: item.active ? 'underline' : 'none',
              textUnderlineOffset: 4,
            }}
          >
            {item.label}
          </a>
        ))}
      </div>
      <div style={{ flex: '0 0 auto', display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
        <a
          href="#"
          onClick={navHandler}
          style={{
            fontFamily: RIVER_SANS_STACK,
            fontSize: 18,
            fontWeight: 600,
            letterSpacing: '-0.9px',
            color: '#191a1a',
            lineHeight: 1,
            cursor: 'pointer',
            whiteSpace: 'nowrap',
            textDecoration: 'none',
          }}
        >
          River Golf Training
        </a>
      </div>
      <div style={{ flex: '1 0 0', display: 'flex', alignItems: 'center', justifyContent: 'flex-end' }}>
        <span style={{
          display: 'inline-flex',
          alignItems: 'center',
          justifyContent: 'center',
          height: 43,
          padding: '10px 32px',
          border: '1px solid #191a1a',
          color: '#191a1a',
          fontSize: 16,
          fontWeight: 400,
          letterSpacing: '-0.032px',
          whiteSpace: 'nowrap',
          cursor: 'default',
          borderRadius: 56,
          fontFamily: RIVER_SANS_STACK,
        }}>
          Book a Lesson
        </span>
      </div>
    </nav>
  )
}

// ── CTA + Footer (used on Programs page; PDP has its own per-spec) ──────────
// Kept for ProgramsPage. The PDP renders its own CTA banner + footer inline
// because figma-pdp-spec.md specifies a different layout (full-bleed banner
// image, 4-column footer).

export function RiverCtaSection() {
  return (
    <div style={{ background: '#0D0D0D', color: '#FAFAFA' }}>
      <div style={{
        display: 'flex',
        alignItems: 'flex-start',
        justifyContent: 'space-between',
        gap: 48,
        padding: '90px 36px 70px',
      }}>
        <h3 style={{
          margin: 0,
          fontFamily: RIVER_SANS_STACK,
          fontSize: 42,
          fontWeight: RIVER_HEADING_WEIGHT,
          lineHeight: 1.18,
          letterSpacing: '-0.03em',
          maxWidth: 880,
        }}>
          Get a free club fitting with a purchase of<br/>a 3-private lesson package.
        </h3>
        <div style={{ flex: '0 0 auto', paddingTop: 6 }}>
          <PillButton light>Book Private Lessons</PillButton>
        </div>
      </div>
      <div style={{ padding: '0 36px 36px' }}>
        <img
          src={RIVER_CTA_IMAGE}
          alt="Golf flag on green"
          style={{ width: '100%', height: 380, objectFit: 'cover', display: 'block', borderRadius: 8 }}
        />
      </div>
    </div>
  )
}

export function RiverFooter() {
  return (
    <footer style={{
      background: '#0D0D0D',
      color: '#E5E5E5',
      padding: '24px 36px 56px',
      fontFamily: RIVER_SANS_STACK,
      fontSize: 14,
      fontWeight: RIVER_BODY_WEIGHT,
      letterSpacing: '-0.02em',
    }}>
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'minmax(0, 1fr) minmax(0, 1fr)',
        gap: 36,
        alignItems: 'flex-start',
        paddingBottom: 120,
      }}>
        <div style={{
          fontFamily: RIVER_SANS_STACK,
          fontSize: 16,
          fontWeight: 600,
          color: '#FAFAFA',
          letterSpacing: '-0.02em',
        }}>
          River Golf Training
        </div>
        <div>
          <p style={{ margin: 0, lineHeight: 1.55, color: '#C8C8C8', maxWidth: 460 }}>
            For guidance on lessons, packages, or selecting the right place to start, get in touch:
          </p>
          <p style={{
            margin: '24px 0 0',
            color: '#FAFAFA',
            fontWeight: 600,
            fontFamily: RIVER_SANS_STACK,
          }}>
            info@example.com
          </p>
        </div>
      </div>
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'minmax(0, 1fr) minmax(0, 1fr) minmax(0, 1fr) minmax(0, 1fr)',
        gap: 36,
        alignItems: 'flex-start',
      }}>
        <p style={{ margin: 0, lineHeight: 1.6, color: '#C8C8C8' }}>
          Master-Level Certified<br/>Golf Instructor
        </p>
        <p style={{ margin: 0, lineHeight: 1.6, color: '#C8C8C8' }}>
          Bandon,<br/>Oregon
        </p>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 6, color: '#FAFAFA' }}>
          <span style={{ textDecoration: 'underline', textUnderlineOffset: 3, cursor: 'pointer' }}>Book a Lesson</span>
          <span style={{ textDecoration: 'underline', textUnderlineOffset: 3, cursor: 'pointer' }}>Contact</span>
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 6, color: '#FAFAFA' }}>
          <span style={{ textDecoration: 'underline', textUnderlineOffset: 3, cursor: 'pointer' }}>Instagram</span>
          <span style={{ textDecoration: 'underline', textUnderlineOffset: 3, cursor: 'pointer' }}>LinkedIn</span>
        </div>
      </div>
    </footer>
  )
}

// Plain anchor used inside pages where the source used <Link to="…">.
// Phase 1.2 will wire up via setActivePageId.
export function NavAnchor({
  children,
  style,
}: {
  children: React.ReactNode
  style?: React.CSSProperties
}) {
  return (
    <a href="#" onClick={navHandler} style={style}>
      {children}
    </a>
  )
}

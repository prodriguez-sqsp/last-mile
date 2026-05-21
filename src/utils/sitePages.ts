import { createContext, useContext } from 'react'
import { themePacks } from 'site-builder-foundation'
import type { ThemePack } from 'site-builder-foundation'

// ── Site-page model ──────────────────────────────────────────────────────────
//
// A "site page" bundles the Squarespace site-theme pack with the page-level
// copy/imagery that the canvas renders. Switching pages swaps both at once:
//   1. ThemePack → CSS variables + section-theme palette + button styles
//   2. PageContent → the hardcoded hero/about copy + brand wordmark
//
// The Raquel page is the original prototype design (Clarkson + warm rose).
// The River page is modeled on Squarespace's River template demo —
// editorial sans-serif, warm-neutral palette with a terracotta accent.

export type SitePageId = 'raquel' | 'river' | 'river-pdp' | 'river-programs'

/** Starter-suggestion chip shape used by the floating chat row.
 *  `short` is the chip label; `verbose` is the prompt that ghost-types into
 *  the chat input on hover and commits on tap. */
export interface StarterSuggestion {
  short: string
  verbose: string
}

export interface PageContent {
  /** Site toolbar page name (top chrome). */
  pageName: string
  /** Site toolbar subtitle. */
  pageSubtitle: string
  /** Brand wordmark rendered in the in-canvas site nav. */
  brandWordmark: 'sudospace' | 'river'
  /** Header nav link labels. */
  navItems: readonly string[]
  /** Hero headline — full-bleed display text. */
  heroHeadline: string
  /** Hero body copy. */
  heroBody: string
  /** Hero CTA link label. */
  heroCta: string
  /** Code block default image (the photo rendered inside the live-code block). */
  codeBlockImage: string
  /** About-section paragraph. */
  aboutBody: string
  /** Screenshot rendered in the split section. */
  screenshotImage: string
  /** Screenshot alt text. */
  screenshotAlt: string
  /** Bottom-section external URL label. */
  externalUrl: string
  /** Starter suggestions for the in-canvas AI chat. Each inner array is one
   *  pool of 3 chips; the refresh button cycles to the next pool and wraps. */
  starterSuggestionPools: readonly (readonly StarterSuggestion[])[]
  /** Optional canvas background color. When set, the canvas root paints this
   *  color so the transparent River header reveals it instead of the toolbar
   *  bg. Used by interior pages (PDP, Programs) whose first section is a
   *  solid color rather than a bleeding hero image. Omit for the homepage —
   *  its hero's `bgImageBleedTop` handles the carry-through. */
  canvasBackground?: string
  /** Optional foreground color for the in-canvas River nav (text, wordmark,
   *  cart icon, Book a Lesson pill border). Defaults to `#FFFFFF` — works
   *  when the header overlays a dark hero photo (homepage, Programs). Set
   *  to a dark value (e.g. `#191a1a`) on interior pages with a light
   *  canvas bg (PDP) so the nav stays legible. */
  headerForeground?: string
}

// ── Starter-suggestion pools, per page ───────────────────────────────────────

const RAQUEL_SUGGESTIONS: readonly (readonly StarterSuggestion[])[] = [
  [
    { short: 'Minimal, high-taste image strip', verbose: 'A minimal, high-taste editorial image strip across the canvas' },
    { short: 'List of notable collaborators', verbose: 'Editorial-style name list of notable collaborators' },
    { short: 'Short philosophical statement', verbose: 'A short philosophical statement set as a pull quote' },
  ],
  [
    { short: 'Recent press & features', verbose: 'Recent press and feature mentions, marquee-style' },
    { short: 'Editorial photo grid', verbose: 'An editorial-tone photo grid with a subtle hover lift' },
    { short: 'Clients I’ve worked with', verbose: 'Clients I’ve worked with, presented as a tasteful logo wall' },
  ],
  [
    { short: 'Quote about my craft', verbose: 'A quote about my craft, set as a hero centerpiece' },
    { short: 'Studio process, in 3 steps', verbose: 'My studio process, summarized in three numbered steps' },
    { short: 'A short bio with one image', verbose: 'A short bio paired with one striking portrait' },
  ],
  [
    { short: 'Selected works, no chrome', verbose: 'Selected works, presented edge-to-edge with no chrome' },
    { short: 'A timeline of recent projects', verbose: 'A timeline of recent projects with hover-revealed details' },
    { short: 'What I’m available for', verbose: 'What I’m currently available for, framed as a clear callout' },
  ],
]

// River = golf-instruction service brand. Pool 0 covers the three patterns
// the section generator nails best for a service site (Index card grid,
// horizontal snap gallery, JS-driven mini-demo). Pool 1 is the refresh
// catalog — variants on the same three patterns so the user keeps seeing
// on-brand options without redundancy.
const RIVER_SUGGESTIONS: readonly (readonly StarterSuggestion[])[] = [
  [
    { short: 'Lesson packages, side-by-side', verbose: 'Lesson packages laid out side-by-side as a clean three-tier index' },
    { short: 'Range tour, scroll-through', verbose: 'A scroll-through tour of the range, bay by bay, in a horizontal snap gallery' },
    { short: 'Pick a club, see the trajectory', verbose: 'An interactive ball-flight demo — pick a club and watch the trajectory arc render' },
  ],
  [
    { short: 'Skills index, driving to putting', verbose: 'An index of skills from driving to putting, each with its own icon and one-line teaching note' },
    { short: 'Meet the coaches, hover for bio', verbose: 'A coach roster grid where each headshot reveals a short bio and specialty on hover' },
    { short: '4-step swing checklist', verbose: 'A four-step pre-shot routine — stance, grip, backswing, follow-through — animated as you scroll' },
  ],
]

export interface SitePage {
  id: SitePageId
  themePack: ThemePack
  content: PageContent
}

// ── ThemePack: Raquel (Clarkson Pink) ────────────────────────────────────────
// Re-export the foundation's existing "clarkson_pink" pack as Raquel's pack.

const clarksonPink = themePacks.find((p) => p.name === 'clarkson_pink')
if (!clarksonPink) {
  throw new Error('sitePages: foundation themePacks is missing clarkson_pink')
}
export const RAQUEL_THEME_PACK: ThemePack = clarksonPink

// ── ThemePack: River ─────────────────────────────────────────────────────────
// Modeled after Squarespace's River template: clean warm-neutral palette
// with a sage-green accent, editorial Tenor-Sans display + Inter body,
// minimal squared buttons with uppercase tracking.

// 5-slot palette contract (per Squarespace 7.1 Color Section Themes):
// slots are arranged by luminance gradient (0 lightest → 4 darkest), and
// slot 2 (accent) MUST sit in a mid-luminance band — bright enough that
// dark-text section themes (`dark-2`, `darkest-2`) read on it, dark enough
// that white-text section themes (`lightest-2`, `light-2`) read on it.
// Empirically L* ≈ 0.20–0.30 in WCAG luminance. The section-theme role
// table in `site-builder-foundation` derives every `(buttonBg, buttonText)`
// pair from this contract; if accent drops to slot 3/4 luminance, four
// themes (`bright-1`, `bright-2`, `dark-2`, `darkest-2`) collapse to
// foreground-on-background sameness. The brand's deep fairway green
// (#26342A) belongs in slot 3, not slot 2 — slot 2 carries a brighter
// sage that still reads as the same brand family.
//                white      light-accent  accent       dark-accent  black
// palette idx:   0          1             2            3            4
//   --paletteWhite, --paletteLightAccent, --paletteAccent,
//   --paletteDarkAccent, --paletteBlack
export const RIVER_THEME_PACK: ThemePack = {
  pack: 'custom',
  name: 'river',
  color: {
    packs: ['custom'],
    palette: ['#FFFFFF', '#F1ECE3', '#7A9377', '#26342A', '#0B0B0B'],
    background: 0,
    headings: 4,
    body: 4,
    buttons: [4, 0],
    buttonsNoFill: [4, 0],
    buttonsPreview: [0, 4],
    buttonsNoFillPreview: [4, 0],
    form: [0, 4, 0, 4],
  },
  fonts: {
    packs: ['custom'],
    // River uses Geist for both heading + body, with Geist Mono as the eyebrow
    // / label voice. Foundation's useSiteThemes auto-injects the Google Fonts
    // <link> tags via googleFontsQuery (loadFontsForTheme).
    // Demo's Google Fonts query: Geist 300/400/600/700 (no 500). Matching
    // exactly so weight 500 isn't available — anything I declare at 500
    // falls back to 400, matching the demo's lighter visual weight.
    headingFont: {
      name: 'Geist',
      style: { fontFamily: "'Geist', 'Helvetica Neue', sans-serif", fontWeight: 400, fontStyle: 'normal' },
      className: 'geist',
      googleFontsQuery: 'Geist:wght@300;400;600;700',
    },
    paragraphFont: {
      name: 'Geist',
      style: { fontFamily: "'Geist', 'Helvetica Neue', sans-serif", fontWeight: 400, fontStyle: 'normal' },
      className: 'geist',
      googleFontsQuery: 'Geist:wght@300;400;600;700',
    },
  },
  buttons: {
    packs: ['custom'],
    // River uses fully-rounded pill buttons (Squarespace "pill" shape with
    // a 9999px corner radius). Sentence-case (not uppercase) per demo style.
    primary: {
      fill: true,
      shape: 'pill',
      borderRadius: ['9999px', '9999px', '9999px', '9999px'],
      padding: { x: '1.6em', y: '0.95em' },
      outline: '0px',
      textTransform: 'none',
      fontWeight: 500,
    },
    secondary: {
      fill: false,
      shape: 'pill',
      borderRadius: ['9999px', '9999px', '9999px', '9999px'],
      padding: { x: '1.6em', y: '0.95em' },
      outline: '1px',
      textTransform: 'none',
      fontWeight: 500,
    },
    tertiary: {
      fill: false,
      shape: 'underline',
      borderRadius: ['0em', '0em', '0em', '0em'],
      padding: { x: '0em', y: '0.5em' },
      outline: '1px',
      textTransform: 'none',
      fontWeight: 500,
    },
  },
  form: {
    packs: ['custom'],
    input: { fill: false, shape: 'underline', outline: '1px', borderRadius: ['0em', '0em', '0em', '0em'] },
    option: { button: false, fill: false, shape: 'square', outline: '1px', borderRadius: ['0em', '0em', '0em', '0em'] },
  },
}

// ── Page registry ────────────────────────────────────────────────────────────

export const SITE_PAGES: readonly SitePage[] = [
  {
    id: 'river',
    themePack: RIVER_THEME_PACK,
    content: {
      pageName: 'River Golf',
      pageSubtitle: 'Homepage · Published',
      brandWordmark: 'river',
      navItems: ['Programs', 'About', 'Contact'],
      heroHeadline: 'River',
      heroBody: 'River homepage demo.',
      heroCta: 'Book a Lesson',
      codeBlockImage: '/assets/adrienne.png',
      aboutBody: '',
      screenshotImage: '/adrienne-diary.png',
      screenshotAlt: 'River template homepage demo',
      externalUrl: '',
      starterSuggestionPools: RIVER_SUGGESTIONS,
    },
  },
  // Interior River pages — share the River themePack, contextJson, brand
  // wordmark, and starter-suggestion pools with the homepage. Header is
  // auto-applied by App.tsx when `brandWordmark === 'river'`; footer is
  // imported directly from RiverHomepage in each interior page component.
  {
    id: 'river-programs',
    themePack: RIVER_THEME_PACK,
    content: {
      pageName: 'Programs',
      pageSubtitle: 'Page · Published',
      brandWordmark: 'river',
      navItems: ['Programs', 'About', 'Contact'],
      heroHeadline: 'Programs',
      heroBody: '',
      heroCta: 'Book a Lesson',
      codeBlockImage: '/assets/adrienne.png',
      aboutBody: '',
      screenshotImage: '/adrienne-diary.png',
      screenshotAlt: 'River programs index',
      externalUrl: '',
      starterSuggestionPools: RIVER_SUGGESTIONS,
    },
  },
  {
    id: 'river-pdp',
    themePack: RIVER_THEME_PACK,
    content: {
      pageName: 'Club Fitting',
      pageSubtitle: 'Product Detail · Published',
      brandWordmark: 'river',
      navItems: ['Programs', 'About', 'Contact'],
      heroHeadline: 'Club Fitting',
      heroBody: '',
      heroCta: 'Add To Cart',
      codeBlockImage: '/assets/adrienne.png',
      aboutBody: '',
      screenshotImage: '/adrienne-diary.png',
      screenshotAlt: 'Club Fitting product detail',
      externalUrl: '',
      starterSuggestionPools: RIVER_SUGGESTIONS,
      canvasBackground: '#fffaef',
      headerForeground: '#191a1a',
    },
  },
  {
    id: 'raquel',
    themePack: RAQUEL_THEME_PACK,
    content: {
      pageName: 'Adrienne',
      pageSubtitle: 'Page · Published',
      brandWordmark: 'sudospace',
      navItems: ['Products', 'Templates', 'Resources'],
      heroHeadline: 'Adrienne',
      heroBody: 'Photographer Adrienne Raquel uses Squarespace to share her portfolio.',
      heroCta: 'See All Customers',
      codeBlockImage: '/assets/adrienne.png',
      aboutBody:
        "New York City-based photographer and art director Adrienne Raquel uses Squarespace to power her online presence. Adrienne's imagery is playful and vibrant, but it's also very meaningful.",
      screenshotImage: '/adrienne-diary.png',
      screenshotAlt: "Adrienne Raquel's portfolio website",
      externalUrl: 'ADRIENNERAQUEL.COM →',
      starterSuggestionPools: RAQUEL_SUGGESTIONS,
    },
  },
]

export const DEFAULT_PAGE_ID: SitePageId = 'river'

export function getSitePage(id: SitePageId): SitePage {
  return SITE_PAGES.find((p) => p.id === id) ?? SITE_PAGES[0]
}

// ── localStorage persistence ─────────────────────────────────────────────────

const STORAGE_KEY = 'code-canvas-pro:active-site-page'

export function loadActivePageId(): SitePageId {
  if (typeof window === 'undefined') return DEFAULT_PAGE_ID
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY)
    if (raw === 'raquel' || raw === 'river' || raw === 'river-pdp' || raw === 'river-programs') return raw
  } catch {
    // ignore (private mode, etc.)
  }
  return DEFAULT_PAGE_ID
}

export function saveActivePageId(id: SitePageId): void {
  if (typeof window === 'undefined') return
  try {
    window.localStorage.setItem(STORAGE_KEY, id)
  } catch {
    // ignore
  }
}

// ── River PDP slug persistence ──────────────────────────────────────────────
// The PDP page reads a single slug (one product at a time) from localStorage.
// Phase 1.2 will wire navigation that writes this key when a product tile is
// clicked; for now it's a manual lever exposed for dev/demo.

const PDP_SLUG_STORAGE_KEY = 'code-canvas-pro:river-pdp-slug'
const DEFAULT_PDP_SLUG = 'club-fitting'

export function loadRiverPdpSlug(): string {
  if (typeof window === 'undefined') return DEFAULT_PDP_SLUG
  try {
    const raw = window.localStorage.getItem(PDP_SLUG_STORAGE_KEY)
    if (raw && typeof raw === 'string' && raw.length > 0) return raw
  } catch {
    // ignore
  }
  return DEFAULT_PDP_SLUG
}

export function saveRiverPdpSlug(slug: string): void {
  if (typeof window === 'undefined') return
  try {
    window.localStorage.setItem(PDP_SLUG_STORAGE_KEY, slug)
  } catch {
    // ignore
  }
}

// ── React context for the active page ────────────────────────────────────────
// Lets nested canvas components (e.g. VerticalSplitSection) read pageContent
// without threading the value through SiteCanvas's prop signature.

export const SitePageContext = createContext<SitePage>(SITE_PAGES[0])

export function useSitePage(): SitePage {
  return useContext(SitePageContext)
}

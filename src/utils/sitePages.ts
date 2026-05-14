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

export type SitePageId = 'raquel' | 'river'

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
}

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
// with a deep terracotta accent, editorial Tenor-Sans display + Inter body,
// minimal squared buttons with uppercase tracking.

// Palette pulled from the demo's theme attributes: dark sections use near-black
// over course-green imagery, light sections are off-white / paper neutral, the
// accent is the muted fairway green sampled from the hero photography.
//                white      light-accent  accent       dark-accent  black
// palette idx:   0          1             2            3            4
//   --paletteWhite, --paletteLightAccent, --paletteAccent,
//   --paletteDarkAccent, --paletteBlack
export const RIVER_THEME_PACK: ThemePack = {
  pack: 'custom',
  name: 'river',
  color: {
    packs: ['custom'],
    palette: ['#FFFFFF', '#F1ECE3', '#475C46', '#26342A', '#0B0B0B'],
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
      pageName: 'Home',
      pageSubtitle: 'Page · Published',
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
    if (raw === 'raquel' || raw === 'river') return raw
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

// ── React context for the active page ────────────────────────────────────────
// Lets nested canvas components (e.g. VerticalSplitSection) read pageContent
// without threading the value through SiteCanvas's prop signature.

export const SitePageContext = createContext<SitePage>(SITE_PAGES[0])

export function useSitePage(): SitePage {
  return useContext(SitePageContext)
}

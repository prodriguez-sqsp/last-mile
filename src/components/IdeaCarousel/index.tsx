import React, { useState, useEffect, useRef, type CSSProperties } from 'react'
import type { IdeaItem } from '../../hooks/useIdeaGeneration'
import {
  emitButtonPackStyleTag,
  themePacks,
  type ButtonPack,
} from 'site-builder-foundation'
import { canonicalizeImageUrls } from '../../utils/canonicalizeImageUrls'
import { emitTunedSectionThemeCSS } from '../../utils/tunedSectionThemes'
import { IFRAME_ELEMENT_INTERACTION } from '../../utils/iframeElementInteraction'

// Default palette matches the clarkson_pink ThemePack for when no live
// palette is passed (e.g. address-bar section thumbnails that don't have
// access to the site theme state).
const DEFAULT_PALETTE: string[] = ['#FFFFFF', '#e8b4b3', '#c48988', '#8b5e5d', '#000000']

// Default button pack — pulled from the same ThemePack as the default
// palette so structural button styles line up with the fallback colors.
const DEFAULT_BUTTON_PACK: ButtonPack = themePacks[0].buttons

const CLARKSON = 'Clarkson, "Helvetica Neue", Helvetica, Arial, sans-serif'

// ── Iframe shims: JS libraries + live theme CSS ─────────────────────────────

const IFRAME_JS_SHIMS = `<script type="importmap">{"imports":{"three":"https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.js","three/addons/":"https://cdn.jsdelivr.net/npm/three@0.170.0/examples/jsm/"}}</script>
<script src="https://cdn.jsdelivr.net/npm/gsap@3.12.7/dist/gsap.min.js"><\/script>`

// ── Brand-specific iframe CSS ────────────────────────────────────────────────
//
// Two kinds of things go here:
//
//   1. Font assets that foundations doesn't ship — Clarkson is a Turley
//      local font file, so the @font-face and font-family vars live here.
//
//   2. Legacy brand-color aliases (--brand-accent, --brand-salmon, etc.) for
//      back-compat with LLM output generated under older system prompts that
//      told it to use var(--brand-*). These are NOT hardcoded hex values —
//      they map directly to the live --palette-* variables emitted by the
//      foundations section-themes CSS. When the user swaps palettes via the
//      Site Themes panel, every old-style section recolors automatically
//      because its --brand-accent reference resolves to the new palette.
//
// Anything that would be a hardcoded hex value belongs in the foundations
// emit, not here. The only literal strings in this block are font names
// (Clarkson) and Helvetica fallbacks.

const IFRAME_BRAND_CSS = `<style id="brand-css">
@font-face {
  font-family: 'Clarkson';
  src: local('Clarkson');
}

:root {
  /* Font family aliases — Geist for River with Helvetica fallback. Geist
     Mono is reserved for eyebrows / overlines per the demo's typography.
     Fonts are brand assets, not theme tokens, so they're literal strings
     here. */
  --font-family-heading: 'Geist', 'Helvetica Neue', Helvetica, Arial, sans-serif;
  --font-family-body:    'Geist', 'Helvetica Neue', Helvetica, Arial, sans-serif;
  --font-family-header:  'Geist', 'Helvetica Neue', Helvetica, Arial, sans-serif;
  --font-family-eyebrow: 'Geist Mono', 'SF Mono', Menlo, monospace;
  --brand-font-display:  'Geist', 'Helvetica Neue', Helvetica, Arial, sans-serif;
  --font-brand:          'Geist', 'Helvetica Neue', Helvetica, Arial, sans-serif;

  /* Legacy brand color aliases — wired to the LIVE THEME tokens, not the
     raw palette. This means old generated sections that reference
     var(--background-color) or var(--brand-accent) etc. automatically
     follow the active section theme. When the user swaps a section to
     Light 1, var(--theme-bg) inside that scope becomes the light accent
     palette color, and every brand alias below picks it up via cascade.

     Each section in an iframe has its own data-section-theme attribute;
     the [data-section-theme="..."] rules from emitSectionThemeCSS define
     the --theme-* values inside that scope. The brand aliases here pull
     from those scoped values automatically. */
  --background-color: var(--theme-bg);
  --c-bg:             var(--theme-bg);
  --brand-bg-alt:     var(--theme-bg);

  --brand-dark:       var(--theme-text);
  --color-paragraph:  var(--theme-text);

  --brand-accent:     var(--theme-accent);
  --brand-salmon:     var(--theme-accent);
  --brand-rose:       var(--theme-accent);
  --brand-coral:      var(--theme-accent);

  /* ── Structured typography roles ──
     Deterministic typographic identity for THIS site. Parallel to the
     color role system: section-gen MUST reference these vars instead of
     hardcoding font-weight / letter-spacing / line-height / text-transform.
     Family stays free (already locked via --font-family-*). Size is the
     only dimension the generator is allowed to choose per intent.
     Values here mirror the River template's CSS — heading 400 with
     slightly negative tracking, body 300 (light) at 1.55 line-height,
     Geist-Mono uppercase eyebrows. */
  --heading-font-weight:      400;
  --heading-letter-spacing:   -0.018em;
  --heading-line-height:      1.05;
  --heading-text-transform:   none;

  --subheading-font-weight:   400;
  --subheading-letter-spacing: -0.012em;
  --subheading-line-height:   1.1;
  --subheading-text-transform: none;

  --body-font-weight:         300;
  --body-letter-spacing:      0;
  --body-line-height:         1.55;
  --body-text-transform:      none;

  --feature-body-font-weight: 300;
  --feature-body-letter-spacing: -0.005em;
  --feature-body-line-height: 1.35;
  --feature-body-text-transform: none;

  --eyebrow-font-weight:      400;
  --eyebrow-letter-spacing:   0.08em;
  --eyebrow-line-height:      1.5;
  --eyebrow-text-transform:   uppercase;

  /* Misc legacy vars referenced by the starter hero (non-color) */
  --color-primary-hsl: 207, 100%, 47%;
  --s-font-sm:         12px;
  --border-width:      1px;

  /* Rosetta UI tokens — INSIDE iframes only.
     These exist for editor chrome (panels, toolbars) in the parent
     document, where they stay literal. But generated section HTML
     sometimes references them anyway (e.g. background: var(--rosetta-bg-base)),
     and inside an iframe there's no editor chrome, only content. So
     inside iframes we tie them to the active theme so they cascade with
     section theme changes. */
  --rosetta-bg-base:        var(--theme-bg);
  --rosetta-bg-default:     var(--theme-bg);
  --rosetta-fg-default:     var(--theme-text);
  --rosetta-fg-muted:       var(--theme-muted);
  --rosetta-border-default: var(--theme-border);
}

html, body {
  font-family: var(--font-family-body);
  color: var(--theme-text, var(--palette-black));
  margin: 0;
}

/* Typography runtime guard — projects the structured role tokens above
   onto the elements most likely to carry display / heading / body /
   eyebrow treatments, so a section emitted with a bare <h1> still picks
   up the site's deterministic weight / tracking / line-height / case
   without the LLM having to wire each property by hand. The role-token
   indirection means the same selectors render correctly per-branch:
   only the :root values above need to change.

   Section-gen is still expected to reference the vars explicitly when
   styling custom classes; these defaults are the safety net. */
h1, h2,
:is(.display, .hero-title, .headline, [class*="display-"], [class*="hero-title"], [class*="headline-"]) {
  font-family: var(--font-family-heading);
  font-weight: var(--heading-font-weight);
  letter-spacing: var(--heading-letter-spacing);
  line-height: var(--heading-line-height);
  text-transform: var(--heading-text-transform);
}

h3, h4,
:is(.subheadline, .subheading, [class*="subheadline-"], [class*="subheading-"]) {
  font-family: var(--font-family-heading);
  font-weight: var(--subheading-font-weight);
  letter-spacing: var(--subheading-letter-spacing);
  line-height: var(--subheading-line-height);
  text-transform: var(--subheading-text-transform);
}

:is(.eyebrow, .overline, .kicker, [class*="eyebrow"], [class*="overline"], [class*="kicker"]) {
  font-family: var(--font-family-eyebrow, var(--font-family-heading));
  font-weight: var(--eyebrow-font-weight);
  letter-spacing: var(--eyebrow-letter-spacing);
  line-height: var(--eyebrow-line-height);
  text-transform: var(--eyebrow-text-transform);
}

:is(.lead, .intro, .feature-body, [class*="lead-"], [class*="intro-"], [class*="feature-body"]) {
  font-weight: var(--feature-body-font-weight);
  letter-spacing: var(--feature-body-letter-spacing);
  line-height: var(--feature-body-line-height);
  text-transform: var(--feature-body-text-transform);
}
</style>`

// Schema update listener — receives postMessage from parent to update CSS
// custom properties, swap the theme CSS block wholesale, or change the
// section theme attribute on a specific section.
const IFRAME_SCHEMA_SHIM = `<script>
window.addEventListener('message', function(e) {
  if (!e.data || !e.data.type) return;
  if (e.data.type === 'schema-update') {
    var props = e.data.properties || {};
    for (var key in props) {
      if (Object.prototype.hasOwnProperty.call(props, key)) {
        document.documentElement.style.setProperty(key, props[key]);
      }
    }
  } else if (e.data.type === 'theme-css-update') {
    var el = document.getElementById('section-themes-css');
    if (el && typeof e.data.css === 'string') {
      el.textContent = e.data.css;
    }
  } else if (e.data.type === 'button-pack-css-update') {
    var btnEl = document.getElementById('button-pack-css');
    if (btnEl && typeof e.data.css === 'string') {
      btnEl.textContent = e.data.css;
    }
  } else if (e.data.type === 'section-theme-change') {
    var sectionId = e.data.sectionId;
    var themeId = e.data.themeId;
    if (!sectionId || !themeId) return;
    // Match by [data-sid] first, then by id, then fall back to the first <section>
    var target = document.querySelector('[data-sid="' + sectionId + '"]')
      || document.getElementById(sectionId)
      || document.querySelector('section');
    if (target) {
      target.setAttribute('data-section-theme', themeId);
    }
  }
});
<\/script>`

/**
 * Wrap raw generated HTML in the full iframe environment — importmap, GSAP,
 * message-bus shim, section-theme CSS, and button-pack CSS for the given
 * palette + button pack.
 *
 * The theme CSS is emitted into a `<style id="section-themes-css">` element
 * (matching the foundations `useSiteThemes` injection id) so the parent
 * can replace its contents via postMessage (`theme-css-update`) without
 * rebuilding the srcdoc. The button-pack CSS is emitted into a sibling
 * `<style id="button-pack-css">` element with the same hot-swap contract
 * (`button-pack-css-update`), and MUST be injected after the theme CSS so
 * the `--theme-button-*` custom properties it references are defined first.
 */
export function wrapSrcdoc(
  html: string,
  palette: string[] = DEFAULT_PALETTE,
  buttonPack: ButtonPack = DEFAULT_BUTTON_PACK,
): string {
  // Canonicalize image URLs — idempotent, so HTML that was already
  // canonicalized at ingest (stored section HTML) is passed through
  // unchanged, while raw idea HTML from the streaming pipeline (idea
  // preview cards, address-bar thumbnails) still gets patched here.
  const patched = canonicalizeImageUrls(html)
  // Brand CSS first so its vars/font are defined before section-themes CSS
  // (which may resolve --theme-* refs against --palette-* values), and so
  // that any element that just inherits font-family gets Clarkson by default.
  // Section themes are auto-tuned for the live palette — for mid-luminance
  // accents (typical brand colors) the vendor's default buttonText choices
  // collapse contrast in 4 themes (rebound), and the baseline anchor/heading
  // selectors are wrapped in :where() so author class rules can override
  // them without doubling up classes for specificity.
  const themeStyle = `<style id="section-themes-css">${emitTunedSectionThemeCSS(palette)}</style>`
  // Button pack CSS last so it can reference the `--theme-button-bg` /
  // `--theme-button-text` custom properties set up by themeStyle above.
  const buttonStyle = emitButtonPackStyleTag(buttonPack)
  const shims = IFRAME_JS_SHIMS + IFRAME_SCHEMA_SHIM + IFRAME_ELEMENT_INTERACTION + IFRAME_BRAND_CSS + themeStyle + buttonStyle
  if (patched.includes('<head>')) {
    return patched.replace('<head>', '<head>' + shims)
  }
  return shims + patched
}

// ── Skeleton shimmer ─────────────────────────────────────────────────────────

function SkeletonCard({ index = 0, exiting = false }: { index?: number; exiting?: boolean }) {
  const [entered, setEntered] = useState(false)
  useEffect(() => { requestAnimationFrame(() => setEntered(true)) }, [])
  return (
    <div style={{
      ...cardStyle,
      ...shimmerBlock,
      position: 'relative',
      aspectRatio: '16/9',
      opacity: exiting ? 0 : entered ? 1 : 0,
      transform: exiting ? 'scale(0.85) translateY(12px)' : entered ? 'scale(1)' : 'scale(0.95)',
      transformOrigin: 'center',
      transition: exiting
        ? `opacity 250ms ease-out ${(2 - index) * 80}ms, transform 250ms ease-out ${(2 - index) * 80}ms`
        : `opacity 400ms cubic-bezier(0.22, 1, 0.36, 1) ${index * 120}ms, transform 400ms cubic-bezier(0.22, 1, 0.36, 1) ${index * 120}ms`,
    }}>
      <InnerRing />
    </div>
  )
}

// ── Idea Card ────────────────────────────────────────────────────────────────

function IdeaCard({ idea, onSelect, index = 0, exiting = false, palette, buttonPack }: { idea: IdeaItem; onSelect: (rect: DOMRect) => void; index?: number; exiting?: boolean; palette?: string[]; buttonPack?: ButtonPack }) {
  const [previewReady, setPreviewReady] = useState(false)
  // Skip the entry fade when this IdeaCard is replacing an in-flight
  // SkeletonCard (i.e., mounts mid-stream with _partial: true). The
  // skeleton was already at opacity 1, so the swap should be a seamless
  // shimmer→shimmer handoff with no opacity dip. Fresh mounts (e.g., a
  // non-partial idea appearing without a prior skeleton) keep the
  // staggered entry animation.
  const [entered, setEntered] = useState<boolean>(() => idea._partial === true)
  const cardRef = useRef<HTMLDivElement>(null)
  const [cardW, setCardW] = useState(0)

  useEffect(() => { requestAnimationFrame(() => setEntered(true)) }, [])

  useEffect(() => {
    if (idea.htmlContent && !idea._partial) {
      setPreviewReady(true)
    }
  }, [idea.htmlContent, idea._partial])

  useEffect(() => {
    if (!cardRef.current) return
    const obs = new ResizeObserver(([entry]) => {
      setCardW(entry.contentRect.width)
    })
    obs.observe(cardRef.current)
    return () => obs.disconnect()
  }, [])

  const iframeW = 1200
  const iframeH = 800
  const scale = cardW > 0 ? cardW / iframeW : 0.3

  return (
    <div
      ref={cardRef}
      onClick={(e) => {
        e.stopPropagation()
        const rect = cardRef.current?.getBoundingClientRect()
        console.log('[IdeaCard] clicked, rect:', !!rect, 'htmlContent:', !!idea.htmlContent, '_partial:', idea._partial)
        if (rect) onSelect(rect)
      }}
      style={{
        ...cardStyle,
        cursor: 'pointer',
        aspectRatio: '16/9',
        padding: 0,
        position: 'relative',
        opacity: exiting ? 0 : entered ? 1 : 0,
        transform: exiting ? 'scale(0.92) translateY(8px)' : entered ? 'scale(1)' : 'scale(0.95)',
        transformOrigin: 'center',
        transition: exiting
          ? `opacity 250ms ease-out ${(2 - index) * 80}ms, transform 250ms ease-out ${(2 - index) * 80}ms`
          : `opacity 400ms cubic-bezier(0.22, 1, 0.36, 1) ${index * 120}ms, transform 400ms cubic-bezier(0.22, 1, 0.36, 1) ${index * 120}ms, box-shadow 0.2s ease`,
      }}
      onMouseEnter={e => {
        e.currentTarget.style.boxShadow = '0px 12px 28px 0px rgba(0,0,0,0.1), 0px 4px 10px 0px rgba(0,0,0,0.06)'
        e.currentTarget.style.transform = 'scale(1.02)'
        e.currentTarget.style.transition = 'transform 220ms cubic-bezier(0.22, 1, 0.36, 1), box-shadow 200ms ease'
      }}
      onMouseLeave={e => {
        e.currentTarget.style.boxShadow = cardStyle.boxShadow as string
        e.currentTarget.style.transform = 'scale(1)'
        e.currentTarget.style.transition = 'transform 220ms cubic-bezier(0.22, 1, 0.36, 1), box-shadow 200ms ease'
      }}
    >
      {previewReady && idea.htmlContent ? (
        <iframe
          srcDoc={wrapSrcdoc(idea.htmlContent, palette, buttonPack)}
          sandbox="allow-scripts"
          style={{
            border: 'none',
            width: iframeW,
            height: iframeH,
            transform: `scale(${scale})`,
            transformOrigin: 'top left',
            pointerEvents: 'none',
            position: 'absolute',
            top: 0,
            left: 0,
          }}
          title={idea.title || 'Idea preview'}
        />
      ) : (
        <div style={{ ...shimmerBlock, width: '100%', height: '100%', borderRadius: 8 }} />
      )}
      <InnerRing />
    </div>
  )
}

// ── Failed Card ──────────────────────────────────────────────────────────────

// Persistent "this slot couldn't generate" state. Replaces the silent
// empty slot that the carousel used to render when a position's intent
// preflight or idea-gen call failed. Carries an inline Try Again
// affordance so the user can re-roll just this slot without re-running
// the whole pipeline.
function FailedCard({ index = 0, onRetry }: { index?: number; onRetry: () => void }) {
  const [entered, setEntered] = useState(false)
  const [hovered, setHovered] = useState(false)
  useEffect(() => { requestAnimationFrame(() => setEntered(true)) }, [])
  return (
    <div style={{
      ...cardStyle,
      ...shimmerBlock,
      position: 'relative',
      aspectRatio: '16/9',
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center',
      gap: 10,
      opacity: entered ? 1 : 0,
      transform: entered ? 'scale(1)' : 'scale(0.95)',
      transformOrigin: 'center',
      transition: `opacity 400ms cubic-bezier(0.22, 1, 0.36, 1) ${index * 120}ms, transform 400ms cubic-bezier(0.22, 1, 0.36, 1) ${index * 120}ms`,
    }}>
      <div style={{
        fontFamily: CLARKSON,
        fontSize: 12,
        color: '#767676',
        letterSpacing: 0.2,
        position: 'relative',
        zIndex: 1,
      }}>
        Couldn't generate this variant
      </div>
      <button
        type="button"
        onClick={(e) => { e.stopPropagation(); onRetry() }}
        onMouseEnter={() => setHovered(true)}
        onMouseLeave={() => setHovered(false)}
        style={{
          position: 'relative',
          zIndex: 1,
          display: 'inline-flex',
          alignItems: 'center',
          height: 32,
          padding: '0 14px',
          borderRadius: 999,
          border: 'none',
          background: hovered ? 'rgba(0,0,0,0.06)' : 'rgba(255,255,255,0.55)',
          color: '#0E0E0E',
          fontFamily: CLARKSON,
          fontSize: 12,
          fontWeight: 500,
          letterSpacing: 0.4,
          textTransform: 'uppercase',
          cursor: 'pointer',
          transition: 'background 160ms ease',
        }}
      >
        Try Again
      </button>
      <InnerRing />
    </div>
  )
}

// ── Carousel ─────────────────────────────────────────────────────────────────

interface IdeaCarouselProps {
  ideas: IdeaItem[]
  isGenerating: boolean
  error?: string | null
  isExiting?: boolean
  onDismiss: () => void
  onSelectIdea?: (idea: IdeaItem, cardRect: DOMRect) => void
  palette?: string[]
  buttonPack?: ButtonPack
  // Positions whose initial generation failed; rendered as FailedCards.
  failedPositions?: Set<number>
  // Positions currently in a retry cycle; rendered as SkeletonCards.
  retryingPositions?: Set<number>
  // Handler for a Try Again tap. No-op if undefined (retry feature off).
  onRetryPosition?: (position: number) => void
  // Expected position numbers for the active page's spectrum. Drives
  // the carousel grid, the per-slot skeleton/idea/failure rendering,
  // and the single-variant full-gap shimmer (length === 1) on Raquel.
  // Falls back to [0, 1, 2] when omitted so legacy callers keep their
  // 3-up grid.
  expectedPositions?: number[]
}

export default function IdeaCarousel({ ideas, isGenerating, error, isExiting: exitingProp = false, onSelectIdea, onDismiss, palette, buttonPack, failedPositions, retryingPositions, onRetryPosition, expectedPositions }: IdeaCarouselProps) {
  const positions = expectedPositions ?? [0, 1, 2]
  const isSingleVariant = positions.length === 1
  const hasFiredDismiss = useRef(false)

  // When isExiting becomes true: cards fade out, then call onDismiss
  useEffect(() => {
    if (!exitingProp || hasFiredDismiss.current) return
    hasFiredDismiss.current = true
    // After staggered card exit (last card: 160ms delay + 250ms anim = 410ms)
    setTimeout(() => onDismiss(), 450)
  }, [exitingProp, onDismiss])

  const exiting = exitingProp

  return (
    <div style={{
      position: 'relative',
      width: '100%',
      height: '100%',
      // Generation-scrim tint. Defaults to the warm-pink Raquel scrim
      // (Figma node 30:3587). Body-level CSS var override lets the active
      // site theme (e.g. River → cool sage) swap it without touching JSX.
      background: 'var(--scrim-bg, #fdf6f6)',
      zIndex: 10,
    }}>
      {/* Top inner shadow — replaced the old linear-gradient with the
          Figma-specified inset box-shadow (inset 0 4px 27.1px rgba(0,0,0,0.11))
          which is applied as a top-level overlay in buildGenerationContent
          so it spans the whole scrim, not just the carousel. */}

      {/* Error message */}
      {error && (
        <div style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          height: 320,
          fontFamily: CLARKSON,
          fontSize: 13,
          color: '#ff6b6b',
        }}>
          {error}
        </div>
      )}

      {/* Single-variant case (Raquel): one shimmer block fills the entire
          scrim gap instead of skeleton cards. The shimmer remains visible
          for as long as the position has no rendered idea — once the live
          variant lands we collapse the loader and surface the IdeaCard. */}
      {!error && isSingleVariant && (() => {
        const pos = positions[0]
        const idea = ideas.find(item => item.position === pos)
        const failed = failedPositions?.has(pos)
        if (idea && !idea._partial) {
          // Center the single rendered IdeaCard in the gap. Reuses the
          // same max-width + padding as the 3-up grid so the card lands
          // at the same visual width.
          return (
            <div style={{
              display: 'flex',
              justifyContent: 'center',
              alignItems: 'center',
              maxWidth: 1200,
              margin: '0 auto',
              padding: '0 24px',
              height: '100%',
            }}>
              <div style={{ width: '33%', minWidth: 320 }}>
                <IdeaCard
                  idea={idea}
                  onSelect={(rect) => onSelectIdea?.(idea, rect)}
                  index={0}
                  exiting={exiting}
                  palette={palette}
                  buttonPack={buttonPack}
                />
              </div>
            </div>
          )
        }
        if (failed && onRetryPosition) {
          return (
            <div style={{
              display: 'flex',
              justifyContent: 'center',
              alignItems: 'center',
              height: '100%',
            }}>
              <FailedCard index={0} onRetry={() => onRetryPosition(pos)} />
            </div>
          )
        }
        // Default: full-gap shimmer for the loading window. Fills the
        // carousel container (which is itself sized by SeamRail's gap
        // div), so the entire 350px scrim shimmers as one block.
        return <FullGapShimmer exiting={exiting} />
      })()}

      {/* Card grid (3-variant default — every non-Raquel page). */}
      {!error && !isSingleVariant && (
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(3, 1fr)',
          gap: 22,
          maxWidth: 1200,
          margin: '0 auto',
          padding: '0 24px',
          height: '100%',
          alignContent: 'center',
          transformOrigin: 'center',
        }}>
          {positions.map((pos, i) => {
            const idea = ideas.find(item => item.position === pos)
            if (idea) return <IdeaCard key={`idea-${pos}`} idea={idea} onSelect={(rect) => onSelectIdea?.(idea, rect)} index={i} exiting={exiting} palette={palette} buttonPack={buttonPack} />
            if (isGenerating || retryingPositions?.has(pos)) return <SkeletonCard key={`skel-${i}`} index={i} exiting={exiting} />
            if (failedPositions?.has(pos) && onRetryPosition) return <FailedCard key={`failed-${pos}`} index={i} onRetry={() => onRetryPosition(pos)} />
            return null
          })}
        </div>
      )}

      {/* Bottom inner shadow removed — chip area extends below carousel */}
    </div>
  )
}

// ── Shared styles ────────────────────────────────────────────────────────────

const cardStyle: CSSProperties = {
  background: '#FFFFFF',
  borderRadius: 8,
  boxShadow: '0px 9px 20px 0px rgba(0,0,0,0.05), 0px 2px 6px 0px rgba(0,0,0,0.04)',
  overflow: 'hidden',
}

// Inner white ring — painted as an absolutely-positioned overlay child
// instead of an inset box-shadow on the card, because inset shadows render
// BELOW child elements (per CSS spec). Once the card's iframe / shimmer
// fills the box, an inset shadow gets occluded. Render this LAST inside
// the card so it paints on top of everything.
function InnerRing() {
  return (
    <div
      aria-hidden
      style={{
        position: 'absolute',
        inset: 0,
        borderRadius: 8,
        boxShadow: 'inset 0 0 0 1px rgba(255,255,255,0.22)',
        pointerEvents: 'none',
      }}
    />
  )
}

const shimmerBlock: CSSProperties = {
  borderRadius: 8,
  // Two-stop gradient driven by CSS vars so the active site theme can
  // re-tint without touching this file. Defaults match the warm-pink
  // Raquel shimmer; River sets cool sage on document.body.
  background: 'linear-gradient(90deg, var(--shimmer-a, #EBE3E3) 25%, var(--shimmer-b, #F4ECEC) 50%, var(--shimmer-a, #EBE3E3) 75%)',
  backgroundSize: '200% 100%',
  animation: 'shimmer 1.5s ease-in-out infinite',
}

// FullGapShimmer — single shimmer block that fills the entire carousel
// scrim. Used on Raquel's 1-variant flow so the gap never shows three
// empty skeleton cards. The block honors the same `--scrim-bg` /
// `--shimmer-a/b` CSS vars as the 3-up skeletons, so site-theme swaps
// continue to retint it. Edge-to-edge — the entire scrim background
// IS the loader, so no inset / no borderRadius. The scrim is the
// loader; the loader is the scrim.
function FullGapShimmer({ exiting }: { exiting?: boolean }) {
  return (
    <div
      style={{
        position: 'absolute',
        inset: 0,
        ...shimmerBlock,
        borderRadius: 0,
        opacity: exiting ? 0 : 1,
        transition: exiting
          ? 'opacity 250ms ease-out, transform 250ms ease-out'
          : undefined,
        transform: exiting ? 'scale(0.99) translateY(6px)' : undefined,
      }}
    />
  )
}

// Inject shimmer keyframes once
if (typeof document !== 'undefined' && !document.getElementById('idea-shimmer-style')) {
  const style = document.createElement('style')
  style.id = 'idea-shimmer-style'
  style.textContent = `@keyframes shimmer { 0% { background-position: 200% 0; } 100% { background-position: -200% 0; } }
input[placeholder="Make it real"] + button { display: none !important; }`
  document.head.appendChild(style)
}

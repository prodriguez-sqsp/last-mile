# Section Preview Mode — architecture guide

> **Read this before touching `src/components/PreviewMode/`,
> `src/utils/iframeElementInteraction.ts`, the `composeRefinementPrompt`
> path in `App.tsx`, or anything that wires the preview overlay into
> the divider 1 gap.** Several behaviors are load-bearing in
> non-obvious ways and easy to break with surface-level changes.

## What it is

Section Preview Mode is the interstitial between **tap a variant card**
and **commit to the page**. The user gets a full-fidelity preview of
the chosen section, can leave element-anchored comments
(Figma/agentation style), submit those plus optional follow-up text to
trigger an in-place LLM regen that **preserves the layout**, and
finally clicks **Add to Page** to commit.

Same primitive doubles as "Ask Follow Up" — clicking that on a
committed section re-enters Preview Mode for the same content.

## Flow

```
Variant card
   │  tap
   │  capture cardRect + GSD pill rect → setPreviewState({...})
   ▼
PreviewMode mounts inside divider 1 gap (App.tsx ~3390)
   │  shared-element morph: card rect → natural rect (450ms)
   │  bottom chrome fades in (240ms)
   │  iframe loads srcDoc → IIFE attaches listeners → posts iframe-ready
   │  host receives ready → posts EDIT_MODE active=true
   │  iframe activates → mousedown handler now annotation-aware
   ▼
User clicks an element → mousedown (capture) →
   element-click postMessage → host opens CommentModal
   pin appears at element's iframe-internal rect
   chip appears in BottomChrome strip above the pill
   ▼
User submits → composeRefinementPrompt() with existing HTML+schema as baseline
   PillChrome visualState → 'collapsed'
   SubmitOrb → thinking video glyph
   chips + pins dissolve (opacity → 0)
   shimmer overlay mounts (z-index 5, animated white sweep)
   lastGoodHtmlRef freezes the prior iframe content under the shimmer
   regenerateIdeaInPlace streams new HTML into the same idea slot
   ▼
Stream completes → idea._partial flips false → isRegenerating false
   shimmer unmounts, chips/pins fade back, pill expands, orb returns to arrow
   ▼
Add to Page → commitIdeaToPage()
   if idea.id matches an existing InsertedSection → UPDATE in place (Ask Follow Up path)
   else → INSERT as a new section
```

## Load-bearing patterns

### 1. Iframe-ready handshake (NOT timed retries)

`src/utils/iframeElementInteraction.ts` posts
`{ type: 'code-canvas:iframe-ready' }` at the **end** of its IIFE,
after every listener is attached. `PreviewMode/index.tsx` listens for
that and only then sends `EDIT_MODE`. **Do not regress to timer-based
retries** — they raced the IIFE and silently dropped messages when
content was slow (THREE.js parse errors etc.). The handshake is the
one mechanism that's race-free.

`activeTargetRef` / `isRegeneratingRef` exist so the ready listener
can read current state without re-binding when those values change.

### 2. capture-phase mousedown for annotation hit-testing

Annotation triggers on `mousedown` (capture phase) on `document` —
not `click`. THREE.js OrbitControls and similar canvas-level handlers
swallow `click` via `preventDefault`/`stopPropagation`, but
capture-phase mousedown on document fires before any element-level
listener. **Do not switch this back to click.**

### 3. Anchor / form clicks ALWAYS preventDefault

The `onClick` handler in `iframeElementInteraction.ts` swallows
`a[href]`, `form`, `button[type=submit]` clicks **regardless of edit
mode**. Without this, opening a comment modal turned edit mode off →
clicking an `<a>` inside the iframe navigated the iframe to a blank
page. The blanket guard is intentional: the preview iframe is a
non-interactive surface.

### 4. CSS specificity guard for overlays

`App.tsx` applies `pointer-events: auto !important` to every
descendant of the active-seam wrapper while preview is active (it's
the only way to keep the iframe + chrome interactive when the canvas
ancestor matches `:has(> [data-section-id])` and gets
`pointer-events: none`). The active wrapper is matched by a
**dynamically-injected stylesheet keyed off `activeSeamKey`** —
see `previewSeamCss` in `src/App.tsx` (around line 3377):

```ts
const previewCarveOutKey = activeSeamKey ?? '__no-active-seam__'
const previewSeamCss = `
  body[data-preview-active="true"] [data-divider="${previewCarveOutKey}"],
  body[data-preview-active="true"] [data-divider="${previewCarveOutKey}"] * {
    pointer-events: auto !important;
    user-select: auto !important;
  }
`
```

There is **no literal `[data-divider="1"]` selector anywhere**. Preview
Mode works at every seam because the carve-out follows the active
key. The `__no-active-seam__` fallback is a deliberate no-match
sentinel so the stylesheet is always present (avoids React unmount
flicker) but the rule matches nothing when no seam is active.

Side effect: any overlay inside PreviewMode that wants to be
**transparent to clicks** still needs a higher-specificity rule. The
ring overlay (`.preview-section-ring`) and shimmer
(`.preview-section-shimmer`) both have explicit guards in
PreviewMode's `<style>` block. The selector uses bare `[data-divider]`
(not `[data-divider="1"]`) since only one PreviewMode is mounted at a
time and the seam-key value is parameterized in App.tsx — see
PreviewMode/index.tsx around line 537:

```css
body[data-preview-active="true"] [data-divider] .preview-section-ring,
body[data-preview-active="true"] [data-divider] .preview-section-shimmer {
  pointer-events: none !important;
}
```

When adding a new overlay div, **either** give it a class and add it
to that selector, **or** conditionally render it (only mount when
needed) so the click-eater problem doesn't exist.

The shimmer is conditionally rendered (`{isRegenerating && ...}`)
specifically because its inner sweep div has no class — easier to
omit it entirely than chase nested specificity.

### 5. Pin positioning via `position: absolute` siblings of iframe

`CommentPin` is rendered as a sibling of the iframe **inside the
morph container**. That puts the pin in the same scrolling subtree as
the iframe content, so scroll-tracking is automatic — no rAF loop
needed for scroll, only for layout reflow inside the iframe.

The pin's initial JSX position is computed from
`annotation.target.iframeInternalRect` (captured at click time inside
the iframe's own coordinate space). The rAF tick rewrites left/top on
layout shifts; scrolling is handled by being inside the scrollable
subtree.

**Do not portal pins to body or position them `fixed`.** That was the
prior approach and required complex rAF + scroll-event tracking, and
still missed frames during canvas scroll.

### 6. `lastGoodHtmlRef` — frozen content during regen

`useIdeaGeneration.regenerateIdeaInPlace` clears `htmlContent: ''`
when streaming starts. Without intervention, PreviewMode's iframe
would reload to a blank document. PreviewMode snapshots the prior
non-empty `htmlContent` in a ref and uses it during regen so the user
sees the previous section frozen under the shimmer instead of a flash
of empty.

### 7. `injectedIdea` for Ask Follow Up

When the user clicks **Ask Follow Up** on a committed
InsertedSection, `handleSectionAskFollowUp` wraps the section in a
synthetic IdeaItem with `id: section.id` and stuffs it in
`previewState.injectedIdea`. PreviewMode reads from this instead of
the live `ideas[]` array (which is empty post-commit).

Two consequences:

- App.tsx **filters out** the InsertedSection whose id matches
  `previewState.injectedIdea.id` so it doesn't render alongside the
  preview overlay (would visually duplicate).
- `commitIdeaToPage` **detects** ideas whose `id` matches an existing
  InsertedSection and updates that section in place rather than
  inserting a duplicate.

### 8. `isRegenerating` is per-variant, not global

`isRegenerating={previewIdeaForActive?._partial === true}` — derived
from the previewed idea's `_partial` flag, not the global
`isGenerating`. Without this, tapping variant 1 while variants 2+3
are still streaming would gray out the bottom chrome and disable
annotation. The per-variant flag is correct because only the
previewed slot's regen affects this preview session.

## Refinement prompt — how layout preservation works

`composeRefinementPrompt` (App.tsx) builds the user message for
`regenerateIdeaInPlace`. The model is given:

1. `Refine the existing "{title}" section in place.`
2. Five explicit "preserve the section as-is" constraints (no
   restyle, no restructure, no copy swap, no imagery substitution).
3. **The full existing `htmlContent` in a fenced block** as the
   baseline.
4. **The existing schema** (JSON.stringify'd) so field names /
   bindings / tabs stay stable.
5. The annotations as element-specific change requests.
6. The free-text follow-up framed narrowly ("apply only if it
   explicitly requests a change; do NOT use it as license to redesign
   unrelated parts").
7. A no-op fallback ("re-emit the section unchanged") when both
   annotations and follow-up are empty.

The previous version re-injected `activePrompt` (the original
generation prompt). **Do not put that back** — it implicitly invited
the model to re-execute the original brief from scratch and was the
root cause of "I just wanted to change one word and it returned a
totally different section."

## Layout in App.tsx

```
<canvas>
  <SectionWrapper> hero </SectionWrapper>
  {InsertedSection at d1, FILTERED to skip previewState.injectedIdea?.id}
  <div data-divider="1">
    <div>
      <div style={{ height: previewModeGapTarget }}>
        {carousel layer (z-index 10)}
        {preview overlay (z-index 20) ← PreviewMode mounts here}
      </div>
    </div>
  </div>
</canvas>
```

`body[data-preview-active="true"]` is the global gate that engages
the pointer-events lockdown + GSD-pill hide + section-FAB hide. Set
in a `useEffect` driven by `previewState && !previewState.exiting`.

## Files to know

- `src/components/PreviewMode/index.tsx` — orchestrator, message
  routing, morph, pin tracking, shimmer
- `src/components/PreviewMode/BottomChrome.tsx` — All Variants /
  Prev-Next / pill / Add to Page; portal'd to `document.body`; FLIP
  morph from the seam pill rect to docked
- `src/components/PreviewMode/CommentModal.tsx` — pill modal anchored
  below clicked element; iframe-mousedown postMessage drives
  click-outside dismiss
- `src/components/PreviewMode/CommentPin.tsx` — numbered pin,
  position: absolute, dissolves on regen
- `src/components/PreviewMode/types.ts` — `PreviewState`,
  `CommentTarget`, `Annotation`
- `src/components/SectionToolbar/index.tsx` — toolbar that replaces
  the Edit Section FAB on committed sections (per Figma 80:11376)
- `src/utils/iframeElementInteraction.ts` — the iframe IIFE; ready
  handshake + capture-phase mousedown + anchor preventDefault +
  schemaField extraction
- `src/App.tsx` — `previewState`, `composeRefinementPrompt`,
  `commitIdeaToPage` (in-place update path),
  `handleSectionAskFollowUp`, the InsertedSection filter, the
  `body[data-preview-active]` CSS rules

## Gotchas

- **Adding a new full-coverage div inside PreviewMode**: it WILL
  intercept clicks because of the `[data-divider="1"] *` auto-rule.
  Either conditionally render it, give it a class with a guard
  selector, or set `pointer-events: none !important` via a sufficiently
  specific selector.
- **Adding a new postMessage from iframe → host**: the message types
  are namespaced `code-canvas:*` and the host's listeners check
  `e.source === iframe.contentWindow`. Mirror the pattern.
- **Modifying `composeRefinementPrompt`**: keep the "five constraints
  + existing HTML + existing schema" structure. Each one is
  load-bearing for layout preservation.
- **HMR doesn't replace iframe `srcDoc`**: when changing
  `iframeElementInteraction.ts` or `wrapSrcdoc`, you need a hard
  refresh (`cmd+shift+r`) or the change won't reach previously-mounted
  iframes.
- **Console diagnostic logs** (`[code-canvas] iframe-ready`,
  `[code-canvas] activate (editMode=true)`, `[code-canvas] mousedown
  ... editMode=...`, `[code-canvas] element-click posted ...`) are
  intentionally kept. They make "is the chain working?" instantly
  observable. Remove them only after you have a better diagnostic
  story in place.

# Generate Section Divider — Architecture Guide

The chat / orb / split-mode experience between two sections. This doc is the
**load-bearing reference** — read it before changing anything in
`src/components/GenerateSectionDivider/` or App.tsx's divider integration.

For the historical record of how this was built (sessions, decisions, design
iterations), see `CHANGELOG-generate-section-redesign.md`.

---

## Architecture Overview

```
src/components/GenerateSectionDivider/
├── index.tsx          ← orchestrator + state machine + portal-to-body
├── PillChrome.tsx     ← white pill chrome (textarea, +, glow ring, dropdown)
├── PersistentOrb.tsx  ← single DOM node orb, lives across all states
├── AddSectionButton.tsx
├── ChatGlow.tsx       ← conic-gradient halo + orbiting glow particles
├── icons.tsx          ← Rosetta Plus, BeaconBg halo, ArrowUp
├── keyframes.ts       ← injected once into <head>
└── __test__.tsx       ← `?test=generate` standalone page
```

The orchestrator (`index.tsx`) owns the state machine and renders three
absolutely-positioned children — closed-state row, pill chrome, persistent
orb — **portaled to `document.body`** so position-fixed coordinates resolve
to the viewport (not to whatever ancestor in the canvas tree happens to
have a `transform`).

Position is driven by **CSS variables on `document.body`**, not React
state, for sub-frame scroll latency.

---

## State Machine (8 states)

```
                                  [pipeline]
closed → opening → open → collapsing → thinking → reopening → open-followup
   ↑                ↓
   └─── closing ────┘   (Esc / click-outside dismiss, inverse of opening)

closed ⇢ cancelling ⇢ closed   (external generate-cancel mid-thinking)
```

| State | Orb position | Glyph | Notes |
|-------|--------------|-------|-------|
| `closed` | slot (right of AddSection) | `ai-video` | Proximity-gated (mouse within 22px of seam) |
| `opening` (500ms) | slot → submit-X | `ai-video` → `arrow` cross-fade | Pill width 54 → 560; shell active → inactive |
| `open` | submit-X | `arrow` (inactive submit unless typed) | Steady — chat awaits input |
| `closing` (500ms) | submit-X → slot | `arrow` → `ai-video` cross-fade | Inverse of opening |
| `collapsing` (500ms) | submit-X → seam center | `arrow` → `thinking-video` | Triggered by submit; gap opens 0 → 350 |
| `thinking` | seam center | `thinking-video` | Pipeline running; pill chrome invisible |
| `reopening` (500ms) | seam center → submit-X | `thinking-video` → `arrow` | On `phase === 'complete'` OR `requestFollowupReopen` rising edge; mirrors opening |
| `open-followup` | submit-X | `arrow` | Steady follow-up chat. Placeholder = "Preview a variant or ask a follow-up" by default, or `followupPlaceholder` (e.g. "Craft something else") when reached via `requestFollowupReopen` while pipeline is still running |
| `cancelling` (560ms) | seam center (no slide) | `thinking-video` | External cancel; orb shrinks 1→0.65 + fades opacity 1→0 in place |

Transitions are timed via `setTimeout` in `index.tsx`. Pipeline-driven
transitions (`open → collapsing`, `thinking → reopening`, `* → cancelling`)
fire from a `useEffect` watching `generating` + `phase` + `requestFollowupReopen`
props.

**Rising-edge detection on `generating`.** The `open → collapsing` trigger
fires only when `generating` flips false → true (a fresh submit), not while
it stays true. Without this, a parent-driven reopen via
`requestFollowupReopen` mid-pipeline would land in `open-followup`, the
effect would re-run, and `generating=true` would immediately collapse the
chat again — flicker loop. The `prevGeneratingRef` keeps the trigger
edge-only. Same pattern on `requestFollowupReopen` itself so the early
reopen fires once per rising edge, not every render.

---

## Key Architectural Decisions

### 1. Persistent-orb (one DOM node across all states)

`<PersistentOrb>` is a SINGLE React element that lives across every state.
Its `x` slides via CSS `left` transition (500ms). Its glyph cross-fades
via opacity (300ms — both AI-video and arrow render simultaneously). Its
shell properties (bg, border, shadow, scale) cross-fade 300ms when
flipping between active and inactive submit states.

There is **NO swap and NO mount/unmount** — coordinating two separate
elements with timing tweaks always reads as two elements, no matter how
hard you try.

### 2. Portal to `document.body`

`createPortal(<>...</>, document.body)` in `index.tsx`.

`position: fixed` is normally relative to the viewport, but **any**
ancestor with a non-`none` `transform` / `filter` / `perspective` /
`will-change: transform` becomes the containing block. The canvas tree
contains such ancestors (sometimes intermittently, e.g., during
animations applying identity transforms). Portaling to `document.body`
guarantees viewport-relative coordinates.

### 3. CSS variables for the seam anchor

App.tsx writes `--gsd-d1-anchor-x` / `--gsd-d1-anchor-y` on `document.body`
directly inside an rAF-batched scroll listener — **no React rerender**.

GSD reads them via `top: var(--gsd-d1-anchor-y)` and
`left: calc(var(--gsd-d1-anchor-x) + ${offset}px)`.

Position updates in a single browser frame, identical cadence to native
scroll. The React state version (`divider1Anchor`) is kept as a fallback
for non-scroll updates (resize, mount) and for proximity calculations.

### 4. rAF loop during layout transitions

When the section gap height-transitions 0 ↔ 350, the lower section's `top`
moves continuously over 400ms but **scroll events don't fire**.

Solution: an effect keyed on the `splitMode1ForAnchor` flag runs an rAF
loop for 600ms, re-measuring `getBoundingClientRect` of the lower section
every frame and writing the CSS vars. Orb glides smoothly with the moving
seam.

```ts
useEffect(() => {
  let rafId = 0
  const stopAt = performance.now() + 600
  const tick = () => {
    /* measure + write vars */
    if (performance.now() < stopAt) rafId = requestAnimationFrame(tick)
  }
  rafId = requestAnimationFrame(tick)
  return () => cancelAnimationFrame(rafId)
}, [splitMode1ForAnchor])
```

#### ⚠️ INVARIANT — keep `gap1Tier` in lockstep with the gap's height expression

**The orb (and chat pill) MUST track the lower section's seam during every
gap-height animation, including any new height tiers added later.** The
orb's position is read from `--gsd-d1-anchor-y`, which only updates
while the rAF loop is running, which only runs when `gap1Tier` changes
value.

Two pieces in App.tsx control gap behavior — they must mirror each
other:

| Gate | Drives | Notes |
| ---- | ------ | ----- |
| Gap `height` expression on the wrapping `<div>` | The visual gap-height (0 / 350 / 420 today) | Determines where the lower section sits |
| `gap1Tier` enum (`closed` / `normal` / `clarifying`) | Re-runs the 600ms rAF re-measure loop on every transition | Keeps the orb glued to the moving lower seam |

**Every condition you add that changes the gap's height MUST also be
reflected in `gap1Tier`.** Animating the gap to a new height without
updating `gap1Tier` leaves the rAF loop dormant, the anchor CSS var
stays at the pre-transition y, and the orb sits at the old seam
while the lower section moves out from under it.

Tiers and their current trigger conditions:
- `closed` — no other condition true; gap = 0
- `clarifying` — `clarifyingState?.dividerIndex === 1`; gap = 420 (taller
  to fit the question stack with breathing room)
- `normal` — `keepDividerOpen === 1` OR `activeDividerIndex === 1 &&
  (isGenerating || ideas.length > 0 || ideaError != null)`; gap = 350
  (sized for the IdeaCarousel)

If you introduce a new height tier (e.g. for a richer preview, a
follow-up flow with its own surface, a debug freeze, etc.), add a new
case to the enum so transitions in and out of that tier fire the rAF
loop. Visual test: open the gap from any new path AND transition
between two non-`closed` tiers — the orb should glide with the lower
section in both cases, not snap or sit still.

Divider 0 / 2 / 3 use the shared `useDividerAnchor` helper which today
only re-measures on scroll/resize, not on gap-open. If those dividers
ever animate their gaps, port this same pattern (and invariant) over.

### 5. MutationObserver-driven `effectiveSubmitActive`

Hovering a starter chip ghost-types the verbose prompt into the textarea.
That text would normally activate the submit button (non-empty value) —
but the user hasn't really committed.

`PillChrome` attaches a `MutationObserver` to its textarea watching for
`data-ghosted="active"` (set by App.tsx's `ghostTypeValue`, cleared by
`commitChatInput`). When ghosted, `effectiveSubmitActive = false`, which
drives the visible `[data-submit-state]` marker AND the orb's
`submitActive` prop. `handleSubmit` is also gated.

### 6. Multi-line auto-grow via `useEffect` on `[value]`

The original handler measured `scrollHeight` inside the `input` event,
which works for keystrokes but **fails for one-shot chip commits** (full
text injected via `setTextareaValue` in a single event) — the resize
wouldn't fire until the user typed an extra character.

Solution: measurement runs in a `useEffect` keyed on `value` so it executes
after React commits the new value prop. Vendor's
`style.height = 'auto'` reset is required before measurement —
otherwise scrollHeight reports the constrained visible height (textarea
is `top:0; bottom:0`) and feedback-loops the pill into a tower.

### 7. Pill height → orb Y offset

Orb is portaled and anchored to `seamY`. Pill grows downward when
multi-line, so its bottom-right corner (where the orb belongs) drifts
away from the seam.

PillChrome reports its `pillHeight` via callback. Orchestrator computes
`orbYOffset = (pillHeight - 54) / 2` only in `open` / `open-followup`
states. Orb's Y becomes `calc(var(--gsd-d1-anchor-y) + ${orbYOffset}px)`
— tracks the pill's bottom-right corner regardless of height.

### 8. Proximity gate for closed-row visibility

AddSection + AI orb only surface when the cursor is within 22px (vertical)
of the seam Y. Tracked via a single `mousemove` listener that reads the
LIVE CSS var `--gsd-d1-anchor-y` (not React state) so it stays accurate
during scroll. After dismiss, proximity is suppressed for 300ms so the
cursor sitting on the seam doesn't immediately re-trigger the row.

### 9. Inline icon tray in multi-line state

When the pill grows multi-line (e.g., from a long chip-commit), the `+`
button cross-fades out and the dropdown's three actions (Site assets /
Custom collection / Store inventory) inline horizontally at the bottom
tray of the pill. Each is a 42×42 circular button with the action's
icon centered. The leftmost button (Site assets) sits at `left:6` —
exactly where the `+` was — for a smooth swap. Subsequent buttons at
`left:6 + i*38` (boxes overlap by 4px; with the default `scale(0.9)`
the visible circles still have a thin gap, reading as a tightly-packed
cluster). Each button has a delayed (500ms) tooltip with its label,
portaled to `document.body` so it escapes the inner pill's
`overflow: hidden`.

In single-line, the `+` button + dropdown popover are the affordance.
In multi-line, the inline tray replaces them. The textarea's
`padding-left` shifts `54 → 22` so the prompt text visually aligns
with the leftmost icon's glyph.

### 10. Mirror-element for auto-grow measurement

Initial implementations measured `textarea.scrollHeight` directly with
`style.height='auto'` and `style.bottom='auto'` resets to free the
textarea from its `top:0; bottom:0` constraints. This was racy across
React render commits — chip-commit one-shots could land before the
textarea reflowed. The current implementation creates a hidden mirror
`<div>` with the same width / padding / font / line-height, copies the
textarea's value, and reads `mirror.offsetHeight`. No constraints, no
reflow racing. The `useEffect` is keyed on `[value, effectiveSubmitActive]`
because flipping `effectiveSubmitActive` toggles the textarea's
padding-right (54 → 149) via CSS, shrinking the content area and
potentially forcing previously-fitting text to wrap.

---

## Integration Touchpoints (App.tsx)

```ts
// State in SiteCanvas
const [divider1Anchor, setDivider1Anchor] = useState(...)        // resize / mount
const [divider1ChatOpen, setDivider1ChatOpen] = useState(false)  // GSD callback

// Drives FloatingSuggestionRow + FloatingBlurScrim visibility (replaces
// the vendor-driven `expandedDivider === 1`).

// Scroll listener (rAF-batched) writes:
document.body.style.setProperty('--gsd-d1-anchor-x', `${x}px`)
document.body.style.setProperty('--gsd-d1-anchor-y', `${y}px`)

// rAF loop on splitMode1ForAnchor change → 600ms re-measure during gap
// height transition.

// ESC short-circuit for divider 1 — instant dismiss, no carousel-exit wait
if (e.key === 'Escape' && activeDividerIndex !== null) {
  if (activeDividerIndex === 1) dismissIdeas(activeDividerIndex)
  else setIsCarouselExiting(true)
}

// Legacy orb / follow-up gated for vendor-driven dividers only
{orbDividerIndex !== 1 && <TravelOrb ... />}
{orbDividerIndex !== 1 && <FollowUpChatPill ... />}

// handlePromptSubmit short-circuit
if (dividerIndex === 1) {
  generateIdeas(prompt, dividerIndex)
  dismissPanelRef.current?.()
  return
}

// Render
<GenerateSectionDivider
  dividerIndex={1}
  generating={activeDividerIndex === 1 && isGenerating}
  phase={activeDividerIndex === 1 ? pipelineStatus.phase : 'idle'}
  anchor={divider1Anchor}
  anchorVarPrefix="gsd-d1"
  closedProximityThreshold={22}
  onChatOpenChange={setDivider1ChatOpen}
  onPromptSubmit={(prompt) => onPromptSubmit(prompt, 1)}
  onAddSectionClick={(e) => onAddSectionClick?.(e, 1)}
  attachMenuItems={addSectionMenuDivider === 1 ? addSectionMenuItems : undefined}
/>
```

The divider 1 outer wrapper is `position: relative; zIndex: 50` (NOT vendor's
`floatWrapStyle` — see Gotcha #4 below). The inner gap div height-transitions
0 ↔ 350px to drive the section split.

---

## Gotchas — Don't Repeat These Mistakes

These are concrete failure modes encountered during the build. Each one cost
real time. Read them before extending the architecture.

### G1. Don't coordinate two DOM elements with timing tweaks

Originally we had separate `<AIIcon>` (closed) + `<ChatPill>` with internal
submit (open). Swapping always read as two elements ("the submit orb rolls
out a beat later"). No timing fix worked. Use one persistent DOM node.

### G2. `position: fixed` traps on ancestor transforms

Even an identity-matrix `transform: matrix(1,0,0,1,0,0)` on an ancestor
becomes a containing block for fixed-positioned descendants. The
canvas tree has these. Always portal to `document.body`.

### G3. Don't drive scroll-tracking position from React state

`useState({x, y})` updated in a scroll listener has 1-2 frame visible lag.
Use CSS variables written directly to `document.body` in an
rAF-batched listener. React renders catch up async; CSS var reads are
synchronous with paint.

### G4. Don't snap the wrapper to `height: 0`

Vendor's `floatWrapStyle(splitMode)` returns `{ height: 0 }` when idle. If
you wrap GSD in this and then height-transition the inner gap div from 350
→ 0, the OUTER snaps to 0 the instant `splitMode` flips false — short-
circuiting the inner's transition. The inner is just overflowing the now-
collapsed outer.

Use `position: relative` (no explicit height) on the outer. Let the inner
gap div drive natural height.

### G5. `style.height = 'auto'` doesn't fully free a `top:0; bottom:0` textarea

But scrollHeight still reports content height regardless. The Auto-grow
`useEffect` (Decision #6) needs the height-reset trick to avoid feedback-
looping the pill into a tower. Empty values must short-circuit measurement
entirely.

### G6. Don't render the gap content with `{splitMode && <gap>}`

Conditional render means the gap appears/disappears instantly, defeating
any height transition on the wrapper. Render the wrapper unconditionally
with `height: splitMode ? 350 : 0; transition: height 400ms` and gate the
INNER content on `splitMode`.

### G7. `ToolboxDrawer` listens for document `mousedown`, not `click`

If the `+` button toggles `attachMenuOpen` on `onClick`, the drawer's
outside-click handler closes the menu on mousedown FIRST, then onClick
re-opens it (`!false = true`). Add `onMouseDown={(e) => e.stopPropagation()}`
to the `+` button so the drawer doesn't see the mousedown event.

### G8. Dropdown clipping from `overflow: hidden`

The inner pill div has `overflow: hidden` (rounded-corner mask). Render the
attach dropdown as a SIBLING of the inner pill (still inside
`.chat-glow-wrap`, which has `overflow: visible`), not nested inside.

### G9. `ToolboxDrawer` has hardcoded `left: 11`

For its typical editor-toolbar use case. Override with
`style={{ left: 0 }}` to flush-align with the chat window's left edge.

### G10. `data-ghosted` change requires MutationObserver

App.tsx's `ghostTypeValue` sets `ta.dataset.ghosted = 'active'` directly,
without dispatching an attribute-change React event. The orchestrator
can't read this via DOM query in render — use a MutationObserver in
PillChrome and report up via callback.

### G11. Anchor pinned to static section, not first-inserted

For divider 1, anchor on `[data-section-id="split"]` directly, NOT the
first inserted section at div 1. Inserted sections render BELOW the
divider chat trigger, so anchoring on them would move the chat row
mid-page when sections are inserted.

### G12. Per-state Y transition introduces scroll lag

Adding `top 500ms` to the orb's transition list makes it lag the seam
during scroll (anchor.y updates instantly via CSS var; transition delays
the visual update). Only `left` should transition for state-driven slides.
Y tracks anchor instantly.

### G13. `useLayoutEffect` for slot measurement, not `useEffect`

The orb's closed-state X is captured from the AddSection slot's
`getBoundingClientRect`. Use `useLayoutEffect` so the measurement runs
synchronously after DOM mutation, before paint — the orb's first paint
uses the measured X (not the fallback `+253` submit position).

### G14. Pipeline cancel during `thinking` needs explicit transition

The state machine doesn't auto-transition `thinking → closed` when
`generating` flips false externally (e.g., user pressed Esc, App.tsx
called `dismissIdeas`). Without an explicit `cancelling` state, the orb
stays in thinking mode forever. The `cancelling` lifecycle (Decision #1
table above) handles this with a 560ms staged dismissal.

### G15. SuggestionChip's hover cleanup MUST soft-stop, never hard-cancel

`SuggestionChip`'s ghost-type effect in App.tsx calls `handle.stop()`
in its cleanup. Do NOT change this back to `handle.cancel()` — that
re-introduces a layout-shift loop that bites any verbose prompt long
enough to wrap to a second line in the chat input:

1. Cursor on chip → ghost-typing starts → textarea fills with verbose
2. Text wraps to line 2 → chat pill auto-expands → chip row's
   `top: calc(seamY + pillHeight/2 + 32)` pushes the row down → chip
   slides out from under the cursor → mouseleave fires
3. With hard-cancel: textarea wiped → pill collapses → chip snaps
   back under cursor → mouseenter → typing restarts from char 0 →
   loop until user moves cursor far away
4. With soft-stop: ticker pauses, textarea + ghosted flag persist,
   pill stays expanded, chip stays in its pushed-down position. No
   bounce, no loop. The user can physically follow the chip down to
   re-hover and resume.

The resume path lives at the top of `ghostTypeValue` — same-text
requests no longer hard-cancel + restart; they call `handle.resume()`
which re-engages the ticker reading length from `ta.value.length` so
typing continues from where it stopped. Hard cancel (`handle.cancel()`)
still fires on chip-to-chip transitions (different verbose), commit,
and row-close (`cancelActiveGhost` in `FloatingSuggestionRow`'s
`visible=false` effect).

Earlier attempts froze the chip row's `top` calc to a snapshot
`pillHeight` while typing. That broke the loop but also prevented the
row from pushing down when the chat input expanded — which was the
original design intent. The soft-stop approach keeps live tracking
intact and was the right fix in the end. If you find yourself
introducing a "freeze pillHeight during typing" mechanism, you're
solving the wrong half of the problem.

### G16. Seam identity is a composite of stable section-id pairs — never derive it from DOM order or index

Seam keys are composed via the `buildSeamKey(pageId, aboveId, belowId)`
helper in `src/hooks/useDiscoveredSeams.ts`:

```
${pageId}::${sectionAboveId ?? '__top__'}::${sectionBelowId ?? '__bottom__'}
```

The key is **stable** across DOM-order shifts caused by section
insertion: inserting a section between A and B replaces the
`A::B` seam with `A::inserted::B` and `inserted::B` (plus the
unchanged seams elsewhere on the page), but no existing seam's
identity drifts. `insertedSections[].dividerKey` foreign keys
survive intact.

Do NOT derive seam identity from any of: array index inside
`discoveredSeams`, DOM-order position of the seam wrapper, a counter
you incremented while iterating sections, the rendered y-coordinate.
All of those shift the moment a new section lands. The composite key
is the only stable handle.

If you need a seam identity for a NEW conceptual seam (e.g., a
synthetic "after the last section" append seam), build the key
explicitly with sentinels — see `SEAM_TOP_MARKER` / `SEAM_BOTTOM_MARKER`
exported from `useDiscoveredSeams.ts`. Do not invent a new numbering
scheme.

Historical context: this replaces a numeric `dividerIndex` foreign
key that was insertion-order (not visual-order) and required
walking every consumer in lockstep when adding a new seam. The
composite-key model removes that whole class of coordination cost.

---

## How To Extend

### Migrate divider 0

Currently divider 0 (between header and hero) still uses vendor's
`<AddSectionDivider>`. To migrate:

1. Add `divider0Anchor` state in `SiteCanvas`, computed from
   `[data-section-id="hero"]` (or the first inserted section at div 0
   if any — this is the opposite rule from divider 1; for div 0,
   inserted sections render BEFORE hero, so anchor = first inserted
   section's top, falling back to hero).
2. Add scroll listener writing `--gsd-d0-anchor-x/y`.
3. Add the splitMode0 rAF loop (parallel to splitMode1's).
4. Replace `<AddSectionDivider>` for divider 0's top instance with
   `<GenerateSectionDivider dividerIndex={0} anchorVarPrefix="gsd-d0"
   ...>`. Same prop shape as divider 1.
5. Gate `TravelOrb` / `FollowUpChatPill` on `orbDividerIndex !== 0` (in
   addition to `!== 1`).
6. Add `handlePromptSubmit(prompt, 0)` short-circuit.

### Add a new chat state

States are a discriminated union (`ChatStateStatus`) in `index.tsx`.
Adding a state requires:

1. Add to the union.
2. Add a case to `orbXOffsetForState`, `orbGlyphForState`,
   `orbClickForState`, `pillVisualState`, `orbDisableHover`,
   `closedRowOpacity`, `showPillChrome` switches.
3. Add the lifecycle `useEffect` (timeout-driven exit) if needed.
4. Wire the entry transition from existing states.
5. Verify the orb visible/dismissing/compact props all evaluate
   correctly for the new state.

### Remove the legacy orbital code

After both dividers are on GSD:

1. Delete `src/components/TravelOrb/` and `src/components/FollowUpChatPill/`.
2. Delete legacy GSD files (kept for reference but unused):
   `ChatPill.tsx`, `AIIcon.tsx`, `BigThinkingGlyph.tsx`.
3. Remove App.tsx state: `orbMode`, `orbOrigin`, `orbTarget`,
   `orbDividerIndex`, `chatInnerPillEl`, `chatOuterWrapEl`, the
   submit-button-rect capture useEffect.
4. Remove App.tsx CSS overrides on `[style*="promptCollapse"]` and
   `--chat-collapse-translateY`.
5. Remove the MutationObserver effect that drives `expandedDivider` —
   it was for vendor's `.chat-glow-wrap` detection.
6. Remove `vendor/`-side imports of `AddSectionDivider` from App.tsx.

### Test in isolation

Mount `<GenerateSectionDividerTestPage>` via `?test=generate` URL param.
Debug strip lets you scrub through all 8 states directly. Use this when
iterating on individual state visuals before the live integration.

---

## Backlog (current)

- **Divider 0 — intentionally simplified, not migrated.** Per user
  decision (2026-05-07), divider 0 (header ↔ hero) does NOT host the
  chat / Generate Section experience. Both buttons (Add Section + AI
  orb) just fire the prototype's confetti effect. See `App.tsx` near
  the divider 0 wrapper for the inline `DummyAIOrb` + `AddSectionButton`
  row. If this changes in the future, the migration recipe is in
  "How to extend → Migrate divider 0" above.
- ~~**Bottom-instance divider 1**~~ — **Resolved.** Rather than
  migrating a second instance, the divider 1 wrapper now renders
  AFTER the inserted sections in JSX order, so a single GSD instance
  always sits at the lastInserted/split seam. New sections insert
  ABOVE the wrapper (added to the array, rendered earlier). One
  trigger, naturally "add another to the end."
- ~~**Phase D cleanup**~~ — **Resolved.** Vendor `<AddSectionDivider>`
  is no longer imported. Deleted: `src/components/TravelOrb/`,
  `src/components/FollowUpChatPill/`, and the unused legacy GSD
  `ChatPill.tsx` / `AIIcon.tsx` / `BigThinkingGlyph.tsx`. Removed
  App.tsx orb state (`orbMode` / `orbOrigin` / `orbTarget` /
  `orbDividerIndex`), the `expandedDivider` MutationObserver, the
  `chatInnerPillEl` / `chatOuterWrapEl` portal targets, the submit-
  button-rect capture in `handlePromptSubmit`, and CSS overrides
  targeting `[style*="promptCollapse"]` / `--chat-collapse-translateY`.
- **Cursor-follow parallax** — vendor's pill X-translate based on mouse
  proximity (`vendor index.js:1998-2010`). Not yet ported.
- **Variant occasionally fails to generate** — `useIdeaGeneration.ts`
  silently leaves an empty slot when one parallel request fails. See
  `TODO.md`.

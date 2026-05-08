# Generate Section XP Redesign — 2026-05-07 session

> **⚠ This is the historical session log.**
>
> For the **current architecture** — the load-bearing patterns, gotchas,
> and how-to-extend reference — read **`GENERATE_SECTION_DIVIDER.md`**
> instead. That doc ages with the code; this one ages with the session.
>
> This changelog stays as the source of truth for **why** the rewrite
> happened and the specific debugging journey. Useful when something
> mysterious turns up and you want to trace its origin. Not useful as a
> primary reference — specifics here drift as the architecture evolves.

Major rewrite of the chat / orb / split-mode experience. Replaced the
vendored `<AddSectionDivider>` with a local `<GenerateSectionDivider>`
(`src/components/GenerateSectionDivider/`). Vendor's chat-input is no
longer rendered anywhere in the app.

**End state (2026-05-07):**
- **Divider 0** (header ↔ hero): simplified to two inert buttons
  (AddSection + AI orb) that fire confetti on click. Proximity-gated
  (mouse within 22px of seam fades them in). No chat experience.
  Decision: header seam isn't a natural place for the chat XP.
- **Divider 1** (hero ↔ split): full GSD experience. Single instance
  always sits at the lastInserted/split seam (wrapper renders AFTER
  inserted sections in JSX order). New sections insert above the
  wrapper — naturally "add another to the end."
- **Phase D cleanup landed**: deleted TravelOrb, FollowUpChatPill,
  legacy GSD files (ChatPill, AIIcon, BigThinkingGlyph), all
  vendor-related App.tsx state (orbMode/orbOrigin/orbTarget/
  orbDividerIndex), MutationObserver for expandedDivider, portal
  targets (chatInnerPillEl/chatOuterWrapEl), and CSS overrides for
  promptCollapse / chat-collapse-translateY. AddSectionDivider import
  is gone.

**Outstanding** (not blocking):
- Cursor-follow parallax for the pill (chips parallax already works).
- Variant occasionally fails to generate — pipeline-level bug; see
  `TODO.md`.

---

## Why this rebuild

The vendored `AddSectionDivider` glued together the chat input, the AI orb,
the section-split animation, and the carousel via vendor-internal state. We
were composing the rest of the experience (TravelOrb, FollowUpChatPill,
ThinkingStatusRow, VariantsCounter, SubmitTooltip) around it via:

- DOM queries against `.chat-glow-wrap` to find vendor's pill
- A `MutationObserver` watching for vendor's wrap to flip `expandedDivider`
- CSS `:has()` selectors against `[data-submit-state]` for visibility
- Portals into vendor's inner pill / outer wrap for VariantsCounter +
  SubmitTooltip
- App-level CSS overrides extending vendor's `promptCollapse` keyframe

The result: any change to the chat experience meant fighting vendor.
Migrating off it puts us in control of the entire flow as one component.

---

## End-state architecture

```
src/components/GenerateSectionDivider/
├── index.tsx          ← orchestrator + 8-state machine + portal-to-body
├── PillChrome.tsx     ← white pill chrome (textarea, +, glow ring)
├── PersistentOrb.tsx  ← single DOM node orb, lives across all states
├── AddSectionButton.tsx
├── ChatGlow.tsx       ← conic-gradient halo + orbiting glow particles
├── icons.tsx          ← Rosetta plus, beacon halo, arrow
├── keyframes.ts
└── __test__.tsx       ← `?test=generate` standalone page
```

The orchestrator is **portaled to `document.body`** to escape ancestor
`transform` containing-block traps. Position tracking is driven by **CSS
variables on `document.body`** that App.tsx writes directly in a scroll
listener — bypasses React's render cycle for sub-frame latency.

---

## State machine (8 states)

```
closed → opening → open → collapsing → thinking → reopening → open-followup
                              ↑                                     ↓
                              └─────────────────────────────────────┘
              ↓
           closing (inverse-of-opening dismiss)

           cancelling (external generate-cancel: centered + scale-down + fade)
```

- **closed**: AddSection button + AI orb in slot, proximity-gated (mouse
  must be within 22px of seam to surface them).
- **opening** (500ms): orb travels slot → submit-X. Pill chrome unfurls
  width 54 → 560. Glyph cross-fades AI-video → arrow. Shell transitions
  from dark active → inactive (transparent, light-gray arrow, scale 0.85).
- **open**: steady. Submit-active gating: arrow stays inactive while
  textarea is empty OR `data-ghosted="active"` (chip-hover ghost-type).
- **closing** (500ms): inverse of opening. Orb slides back to slot.
  AddSection slides in from `translateX(-28)` over 300ms with opacity
  fade-in 160ms.
- **collapsing → thinking → reopening → open-followup**: pipeline-driven.
  Orb travels to seam center, glyph cross-fades to thinking-video.
  Sections gap-animate 0 ↔ 350px.
- **cancelling** (560ms total): external cancel mid-generation. Orb stays
  centered at seam, scales 1 → 0.65 over 600ms, fades opacity 1 → 0
  starting at 100ms (160ms duration). Travels up with collapsing gap via
  the rAF anchor loop. After 600ms → closed with proximity suppressed
  300ms so the cursor sitting on the seam doesn't immediately re-trigger.

---

## Key tricks discovered (gotchas the next session should know)

### 1. Portal-to-body to escape ancestor transforms

**Problem**: `position: fixed` is normally relative to the viewport, but ANY
ancestor with a non-`none` `transform`/`filter`/`perspective`/`will-change:
transform` becomes the containing block instead. We had a parent in the
canvas tree with `transform: matrix(1, 0, 0, 1, 0, 0)` (identity, but not
`none`) that offset our orb by ~272px.

**Fix**: `createPortal(<>...</>, document.body)` in
`GenerateSectionDivider/index.tsx`. `document.body` has no transform, so our
fixed-positioned children are correctly viewport-relative.

### 2. CSS variables for sub-frame scroll latency

**Problem**: React state-driven anchor (`useState({x, y})` updated in a
scroll listener) has 1-2 frame lag — visible as the orb dragging behind the
page during scroll.

**Fix**: App.tsx scroll listener writes `--gsd-d1-anchor-x` /
`--gsd-d1-anchor-y` on `document.body` directly via
`requestAnimationFrame`, no React rerender. GSD reads them via
`top: var(--gsd-d1-anchor-y)` and `left: calc(var(--gsd-d1-anchor-x) +
${offset}px)`. Position updates in a single browser frame, identical
cadence to native scroll.

The React state version (`divider1Anchor`) is still kept as a fallback for
non-scroll updates (resize, layout shifts, initial mount) and for proximity
calculations.

### 3. rAF loop while split-mode transitions

**Problem**: When sections push apart for the carousel (350px gap), the
lower section's `top` moves continuously over 400ms. Scroll events don't
fire — only layout shift. The orb would snap to the new anchor instead of
gliding with the section.

**Fix**: An effect keyed on the splitMode flag runs an rAF loop for 600ms,
re-measuring `getBoundingClientRect` of `[data-section-id="split"]` every
frame and writing the CSS vars. Orb glides smoothly with the moving seam.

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

### 4. Don't snap the wrapper to height: 0

**Problem**: We initially used vendor's `floatWrapStyle(splitMode)` which
returned `{ height: 0, overflow: visible }` when idle and `{ position:
relative }` when split. That snap of the OUTER's height to 0 the instant
`splitMode` flipped false short-circuited the inner gap div's 400ms
transition — the inner was just overflowing the now-collapsed outer and
not visibly transitioning.

**Fix**: Drop the float-wrap dance for divider 1. Outer wrapper is
permanent `position: relative`; inner gap div height-transitions
0 ↔ 350px directly. Wrapper height follows naturally.

### 5. Persistent-orb (one DOM node, no swap)

**Problem**: Originally we had separate `<AIIcon>` (closed-state) and
`<ChatPill submit-button>` (open-state) components. Swapping between them
ALWAYS read as two elements ("the Submit orb rolls out a beat later"),
regardless of timing tweaks.

**Fix**: A single `<PersistentOrb>` DOM node lives across all states. Its
`x` slides via CSS `left` transition (500ms). Its glyph cross-fades via
opacity (300ms — both AI-video and arrow render simultaneously). Its
shell properties (bg, border, shadow, scale) cross-fade 300ms when
flipping between active and inactive submit states. There is NO swap and
NO mount/unmount — it's React-stable across the entire chat lifecycle.

### 6. Ghost-typing → inactive submit (MutationObserver)

**Problem**: Hovering a suggestion chip ghost-types the verbose prompt
into the textarea via `setTextareaValue` → dispatches `input` event →
React onChange → `setPromptValue(value)` → submitActive=true → orb
activates. But the user hasn't actually committed.

**Fix**: PillChrome attaches a `MutationObserver` to its textarea
watching for `data-ghosted="active"` (set by App.tsx's `ghostTypeValue`,
cleared by `commitChatInput`). When ghosted, `effectiveSubmitActive =
false`, which drives both the visible `[data-submit-state]` marker AND
the orb's `submitActive` prop. `handleSubmit` is also gated so the orb
click is a no-op during ghost.

### 7. Pill multi-line auto-grow via useEffect on [value]

**Problem**: The original `handleChange` measured `scrollHeight` inside
the input event handler. Worked for keystrokes but **failed for one-shot
chip commits** (full text injected via `setTextareaValue` in a single
event) — the resize wouldn't fire until the user typed an extra
character.

**Fix**: Move the measurement into a `useEffect` keyed on `value` so it
runs after React commits the new value prop. ALSO: keep vendor's
`style.height = 'auto'` reset before measuring, otherwise scrollHeight
reports the constrained visible height (textarea has `top:0; bottom:0`)
and feedback-loops the pill into a 600px tower. Skip the measurement
when value is empty.

### 8. Multi-line pill → orb Y offset

**Problem**: Orb is portaled, anchored to `seamY`. Pill grows downward
when multi-line, so its bottom-right corner (where the orb belongs)
drifts away from the seam. Orb ends up at the pill's top instead of
bottom.

**Fix**: PillChrome reports its `pillHeight` via callback. Orchestrator
computes `orbYOffset = (pillHeight - 54) / 2` only in `open` /
`open-followup` states (not during transitions). Orb's Y becomes
`calc(var(--gsd-d1-anchor-y) + ${orbYOffset}px)` — tracks the pill's
bottom-right corner regardless of height.

### 9. Useffect-driven orb-X-offset during scroll lag

The `closedOrbX` (slot position captured via `useLayoutEffect` on the
slot's `getBoundingClientRect`) is in absolute viewport coords. To make
it work alongside the CSS-var anchor, we store an **offset from
anchor.x** (`closedOrbX - anchor.x`) and recompose with `calc(var(--anchor-x)
+ ${offset}px)` so the X tracks scroll-driven anchor changes too.

### 10. Dropdown clip from `overflow: hidden`

**Problem**: Attach-context dropdown was rendered inside the inner pill
div which has `overflow: hidden` (for the rounded-corner background).
Dropdown got clipped at the pill's top edge.

**Fix**: Render dropdown as a SIBLING of the inner pill (still inside
`.chat-glow-wrap`, which has `overflow: visible`). Position relative to
the wrap with `bottom: 48` so it sits just above the `+` button
regardless of pill height (single-line vs multi-line).

### 11. ToolboxDrawer's hardcoded `left: 11`

The shared `ToolboxDrawer` component has an internal `left: 11` for its
typical editor-toolbar use case. Override with `style={{ left: 0 }}` so
it aligns flush with the chat window's left edge.

### 12. Tap-toggle conflict with outside-click

**Problem**: Clicking the `+` button while the dropdown was open caused
it to close (via ToolboxDrawer's outside-click handler) AND immediately
re-open (via the button's `onClick` toggling `!attachMenuOpen` — the
menu was just set to false, !false = true).

**Fix**: `onMouseDown={(e) => e.stopPropagation()}` on the `+` button.
ToolboxDrawer listens on document-level `mousedown` (not `click`); stopping
propagation at the button means the drawer's outside-click handler
doesn't see the event, so it doesn't pre-close. Then the button's
`onClick` flips state once → open → closed.

### 13. Proximity gate for closed-row visibility

AddSection + AI orb only surface when the cursor is within 22px (vertical)
of the seam Y. Tracked via a single `mousemove` listener that reads the
LIVE CSS var `--gsd-d1-anchor-y` (not React state) so it stays accurate
during scroll. After dismiss, proximity is suppressed for 300ms so the
cursor sitting on the seam doesn't immediately re-trigger the row.

### 14. Anchor pinned to split's top, ignoring inserted sections

For divider 1, anchor uses
`document.querySelector('[data-section-id="split"]')` directly — NOT
"first inserted section at div 1". Inserted sections render BELOW the
divider chat trigger, so anchoring on them would move the chat row
mid-page when sections are inserted. Anchoring on `split` keeps the chat
consistently at the hero/split seam regardless of insertions.

---

## Inventory of integration touchpoints in App.tsx

```ts
// Mounted in SiteCanvas:
const [divider1Anchor, setDivider1Anchor] = useState(...)        // resize/mount path
const [divider1ChatOpen, setDivider1ChatOpen] = useState(false)  // GSD callback

// Drives FloatingSuggestionRow + FloatingBlurScrim visibility (replaces
// the vendor-driven `expandedDivider === 1`).

// Scroll listener (rAF-batched) writes:
document.body.style.setProperty('--gsd-d1-anchor-x', ...)
document.body.style.setProperty('--gsd-d1-anchor-y', ...)

// rAF loop on splitMode1ForAnchor change → 600ms re-measure.

// ESC handler short-circuit:
if (activeDividerIndex === 1) dismissIdeas(activeDividerIndex)
else setIsCarouselExiting(true)

// TravelOrb / FollowUpChatPill gated:
{orbDividerIndex !== 1 && <TravelOrb ... />}
{orbDividerIndex !== 1 && <FollowUpChatPill ... />}

// handlePromptSubmit short-circuit:
if (dividerIndex === 1) {
  generateIdeas(prompt, dividerIndex)
  dismissPanelRef.current?.()
  return
}
```

---

## Visual-design corrections during the session

- Variants counter number font-weight: 500 → 400 (medium → regular)
- Variants counter +/− glyphs: `#949494` → `#666666` (matches the count)
- Submit tooltip: removed leading "Run" label — opens straight with credit
  glyph + count
- AddSection slide-in on dismiss: `-28px → 0` over 300ms via CSS keyframe
  (rAF dance was unreliable across browsers)
- Inactive submit token: transparent bg, no border, no shadow, scale 0.85,
  arrow `#D3D3D3` (matches the prior vendor `[data-submit-state="disabled"]`
  styling exactly)
- Plus glyph: 12×12 native viewBox per Figma source (path
  `M5.25 5.25V0H6.75V5.25H12V6.75H6.75V12H5.25V6.75H0V5.25H5.25Z`).
  Identical to vendor's `Rt` shape, just authored at the canonical Figma
  viewBox.
- Plus → close: 0° → 45° rotation over 250ms when attach menu opens

---

## Known issue (not yet fixed)

**Variant occasionally fails to load** — empty gray slot among 2 successful
variants.

Root cause: `useIdeaGeneration.ts:230` uses `Promise.allSettled` over N
parallel `executeRequest` calls (one per variant). If a single request hits
Anthropic's `overloaded_error`, stream truncation, or malformed JSON, that
position stays empty. Pipeline only flips to `error` phase when ALL ideas
fail, so partial-success cases silently render empty cards.

Diagnostic: browser console shows `[pipeline] Position N done. Content
length: <low>` followed by no `Idea emitted` line for that position.

Possible mitigations (not yet implemented):
1. Per-position retry with backoff if stream returned `<N` tokens
2. Surface "1 of 3 variants failed" inline error
3. Add a "regenerate this slot" button on empty cards
4. Increase `max_tokens` per request

See `TODO.md` for the issue note.

---

## Backlog

- **Bottom-instance divider 1**: when sections are inserted at div 1, a
  second `<AddSectionDivider>` (still vendor) renders below them. Migrate
  to GSD too — same anchor would target the section *after* the last
  inserted, with similar splitMode wiring.
- **Divider 0**: still vendor. Same migration as divider 1, anchoring on
  hero's top edge or first-inserted-at-div0.
- **Cleanup once both dividers migrated**: delete `src/components/TravelOrb/`,
  `src/components/FollowUpChatPill/`, the legacy ChatPill / AIIcon /
  BigThinkingGlyph in `src/components/GenerateSectionDivider/` (they're
  unused), the App.tsx CSS overrides on `[style*="promptCollapse"]` and
  `--chat-collapse-translateY`, and the vendor `AddSectionDivider` import.
- **Cursor-follow parallax**: vendor's pill X-translate based on mouse
  proximity (`vendor index.js:1998-2010`). Not yet ported to GSD.
- **FloatingBlurScrim** is currently driven by `divider1ChatOpen`. Tested
  enough for divider 1; check edge cases.

---

## Test setup

- Standalone test page: `?test=generate` mounts
  `<GenerateSectionDividerTestPage>` which lets you scrub through all 8
  states via debug-strip buttons. Use this when iterating on individual
  states.
- Live integration: open the app, scroll to divider 1 (between hero and
  split), hover the seam (within 22px), and run through the flow.

---

## Don't repeat these mistakes

- Don't try to coordinate two separate elements (AIIcon + submit button)
  with timing tweaks. Use one persistent DOM node.
- Don't write style.top to a portaled fixed-positioned element from React
  state during scroll — the rerender lag is visible.
- Don't run `style.height = 'auto'` measurement on a textarea with `top:0;
  bottom:0` and expect scrollHeight to be content-sized. The constraint
  wins for THIS textarea but doesn't for content measurement, so empty
  measurements can feedback-loop. The `useEffect` on [value] guards
  against runaway by only measuring on actual value changes.
- Don't conditionally render the wrapper for the gap div with
  `{splitMode && <gap>}` — animate the height instead, so the transition
  fires.
- Don't use vendor's `floatWrapStyle` for divider 1 anymore — its idle
  case (`height:0; overflow:visible`) defeats the inner height
  transition.
- Don't read `data-ghosted` from the textarea via DOM query in the
  orchestrator — use a `MutationObserver` in PillChrome and pass via
  callback. The DOM query path doesn't react to attribute changes.

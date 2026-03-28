# Thumbnail-to-Section FLIP Transition — Design Spec

## Problem

When a user selects a generated idea thumbnail, the section just materializes on the page with a fade. There's no visual connection between the card they tapped and the full-width section that appears. The transition feels disconnected.

## Goal

The selected thumbnail card smoothly scales up and flies into its final position as a full-width section. The other cards dissolve, the surrounding sections slide apart to make room, and the clone crossfades into the real iframe. One continuous 600ms motion.

## Design

### Choreography (3 phases, ~600ms)

#### Phase 1: Capture + Dissolve (0–150ms)

1. On card click, immediately capture the card's `getBoundingClientRect()` — screen position, width, height
2. Clone the card DOM element (or reparent it) to a `position: fixed` overlay container outside the carousel flow
3. Fade out the other two cards (opacity → 0, 150ms ease-out)
4. Trigger carousel dismiss — AddSectionDivider's `generationContent` is removed, causing the gap to begin collapsing

#### Phase 2: FLIP Fly + Section Split (150–550ms)

1. Insert the real InsertedSection into the page flow with `opacity: 0` and `height: 0`
2. Transition the section's wrapper height from `0` to measured height over 400ms — this pushes the surrounding sections apart simultaneously
3. Scroll the page to position the section:
   - **Section fits in viewport**: centered vertically
   - **Section taller than viewport**: top-aligned with 5% of prior section visible above
4. Compute the section's destination rect via `getBoundingClientRect()`
5. Animate the clone from captured position/size → destination position/size:
   - `transform: translate3d(deltaX, deltaY, 0) scaleX(sX) scaleY(sY)`
   - Duration: 400ms
   - Easing: `cubic-bezier(0.22, 1.12, 0.36, 1)` (overshoot, matches hero FLIP)
6. The surrounding sections slide apart at the same time as the clone flies — everything moves together

#### Phase 3: Crossfade (500–600ms)

1. Fade in the real iframe section (`opacity: 0 → 1`, 100ms ease)
2. Remove the clone from the overlay

### Implementation approach

#### New component: `FLIPOverlay`

A portal-rendered fixed-position container that holds the flying clone during the transition. Mounts when a card is selected, unmounts after crossfade completes.

```tsx
interface FLIPOverlayProps {
  sourceRect: DOMRect        // Card's captured position
  targetRect: DOMRect | null // Section's measured position (null until measured)
  children: React.ReactNode  // The card content to animate
  onComplete: () => void     // Called when transition finishes
}
```

#### Modified flow in SiteCanvas

1. `onSelectIdea` no longer immediately inserts the section. Instead:
   - Captures card rect
   - Stores the idea's HTML + metadata in a `pendingSection` state
   - Sets `flipState: 'capturing'`
2. The FLIP overlay renders the clone at the captured position
3. After 150ms (other cards dissolved), `flipState: 'flying'`:
   - Inserts the real section (invisible, height transitioning from 0)
   - Computes target rect
   - Clone animates to target
4. After 400ms, `flipState: 'crossfading'`:
   - Real section fades in
   - Clone fades out
5. After 100ms, `flipState: null`:
   - Overlay unmounts
   - Normal InsertedSection is fully visible

#### Section height transition

InsertedSection wrapper gets a new `animateIn` prop. When true:
- Starts at `height: 0, overflow: hidden`
- Transitions to `height: ${measured}px` over 400ms with same easing as the clone flight
- This pushes surrounding sections apart simultaneously

#### Scroll positioning

Same retry logic as current, but fires at the start of Phase 2 (before the clone starts flying) so the destination is in the viewport when the clone arrives.

### What changes

| File | Change |
|------|--------|
| `src/App.tsx` (SiteCanvas) | Add `pendingSection` + `flipState` state, modify `onSelectIdea` to capture rect, add FLIP overlay rendering |
| `src/App.tsx` (InsertedSection) | Add `animateIn` prop for height transition |
| `src/components/IdeaCarousel/index.tsx` | Expose card ref to parent via callback so rect can be captured, add `onSelectWithRect` callback |
| New: `src/components/FLIPOverlay/index.tsx` | Fixed-position portal that animates the clone |

### Measurements

- Card thumbnail: ~380px wide × 213px tall (16:9 at ~1/3 of 1200px container)
- Full section: ~100vw × 600-1200px
- Scale factor: roughly 3x horizontal, variable vertical
- Clone contains a 1200×800 iframe at thumbnail scale — gets blurry during scale-up but the crossfade to real iframe at the end makes it seamless

### Easing

- Card dissolve: `ease-out`, 150ms
- Clone flight: `cubic-bezier(0.22, 1.12, 0.36, 1)`, 400ms (overshoot, matches hero)
- Section height grow: same easing, 400ms (synchronized)
- Crossfade: `ease`, 100ms
- Scroll: `smooth` behavior (browser-native)

### Edge cases

- **Section height not measured yet when clone needs target**: Retry loop (200ms intervals, up to 10 attempts) — same pattern as current scroll-to-section
- **User hits ESC during transition**: Cancel the FLIP, remove clone, remove pending section
- **Very tall sections (>viewport)**: Clone flies to top of section with 5% offset, not center

## Verification

1. Click a thumbnail → card grows from its position into full-width section
2. Other two cards fade out simultaneously
3. Surrounding sections slide apart as the section space grows
4. Section appears centered in viewport (or top-aligned with 5% slack if tall)
5. No flash, no jump, no gap between clone removal and real section appearance
6. ESC during transition cancels cleanly
7. Works for both divider positions (index 0 and 1)

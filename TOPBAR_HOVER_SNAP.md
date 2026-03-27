# Topbar Hover & Snap-to UI — Implementation Guide

## Architecture Overview

The hover/drag/snap behavior is split across three files:

- **`src/components/IDEPanel/index.tsx`** — Layout, sizing, CSS classes, HandleArea component
- **`src/hooks/useDrag.ts`** — Mouse tracking, state management, hover/drag/snap logic
- **`src/styles/animations.css`** — CSS transition rules per panel state class

## The Core Mechanic: marginTop + Spacer Cancellation

The panel grows upward without shifting its content. This relies on a precise balance:

```
panel-box {
  height: PANEL_FLOATING_H + topGrowth + bottomGrowth
  marginTop: -topGrowth
}

HandleArea (spacer inside panel-box) {
  height: topGrowth
}
```

**How it works:**
1. `marginTop: -topGrowth` pulls the box upward by N pixels
2. The HandleArea spacer inside the box pushes content down by the same N pixels
3. These cancel out — content stays at the exact same Y position
4. The box visually extends upward, creating space for the drag indicator and snap UI

**CRITICAL: If you break this balance, content will jump.** Both `marginTop` and the spacer height must change by the same amount, at the same time, with the same transition timing.

## State Machine

```
Panel States: 'floating' | 'snapped-left' | 'snapped-right'

Hover States (from useDrag):
  isExpanded    — mouse is over the handle/header area
  snapHint      — 'left' | 'right' | null (mouse in corner zones)
  isDragging    — actively dragging the panel
  isUnsnapping  — transitional state when dragging out of docked
```

## topGrowth Calculation

```ts
const topGrowth = (isSnapped || isExpanded || isDragging)
  ? (snapHint && !isDragging ? HANDLE_AREA_SNAP_H : HANDLE_AREA_H)
  : 0
```

| State | topGrowth | Why |
|-------|-----------|-----|
| Idle (floating, no hover) | 0 | Nothing to show |
| Hover (center) | HANDLE_AREA_H (17px) | Show drag pill |
| Hover (corners) | HANDLE_AREA_SNAP_H (28px) | Show snap icons + labels |
| Dragging | HANDLE_AREA_H (17px) | Keep pill visible while dragging |
| Snapped (default) | HANDLE_AREA_H (17px) | Always show drag pill when docked |
| Snapped + hover corners | HANDLE_AREA_SNAP_H (28px) | Show snap UI |

## Hover Detection Architecture

Hover is detected by **two separate elements** that both carry `hoverZoneProps`:

1. **Hover entry strip** — A 15px tall absolute div at the top of the panel (`zIndex: 5`). This is how the mouse first enters the hover zone from the panel header area.

2. **HandleArea div** — The spacer div inside the panel-box. Carries both `hoverZoneProps` and `dragRegionProps`. This keeps hover active when the mouse moves up into the revealed handle area.

3. **Header div** — Also carries `hoverZoneProps`. Keeps hover active when mouse is over the header buttons.

**The 50ms leave timer** (`leaveTimer` in useDrag) bridges gaps between these elements. When the mouse leaves one element to enter another (e.g., handle area → header), `onMouseLeave` fires on the first, starting a 50ms timer. `onMouseEnter` on the second cancels the timer before it fires. Without this, `isExpanded` would flicker false briefly.

## Snap Hint Detection

Corner zones are `SNAP_CORNER_FRACTION` (12%) of panel width at each edge. The `onHoverMove` handler tracks cursor X position relative to the panel:

- **Left 12%** → `snapHint = 'left'` (unless already snapped-left)
- **Right 12%** → `snapHint = 'right'` (unless already snapped-right)
- **Center** → `snapHint = null`

`snapBarPosition` is a normalized -1 to 1 value tracking cursor X across the full panel width. The drag pill uses this to follow the cursor smoothly before flying to the edge.

## CSS Class → Transition Mapping

| Class | Applied when | Transition behavior |
|-------|-------------|-------------------|
| `is-snapped` | Docked left/right | Spring overshoot on transform; height/margin-top/border-radius animate |
| `is-expanded` | Hover active | Smooth transform + height/margin-top |
| `is-dragging` | Actively dragging | `transition: none !important` — instant cursor following |
| `is-unsnapping` | First 450ms of drag-from-dock | Smooth transitions (inverse of snap animation) |
| _(none of the above)_ | Idle floating | Smooth collapse transitions |

**CRITICAL: `is-dragging` kills ALL transitions.** This is why `is-unsnapping` exists — it provides a 450ms window where the panel animates from docked → floating size before `is-dragging` takes over.

## Known Pitfalls

### 1. Content jumping on state change
**Cause:** `marginTop` and spacer height changing by different amounts or at different speeds.
**Fix:** They must always equal each other and use identical transition timing in CSS. The `.panel-box` transition rules in `animations.css` must include `margin-top` with the same duration/easing as `height`.

### 2. Hover flicker between elements
**Cause:** Mouse moving from one hover zone element to another fires leave → enter with a gap.
**Fix:** The 50ms `leaveTimer` in `useDrag.ts`. If you add new elements to the hover zone, they must also carry `hoverZoneProps` so `onMouseEnter` cancels the timer.

### 3. Snap UI clipped by header
**Cause:** The header has `background: '#fff'` and a high `zIndex`. If the HandleArea's z-index is lower, the header paints over the snap icons.
**Fix:** HandleArea has `zIndex: 7`, header has `zIndex: 6`. The HandleArea must be higher.

### 4. Snap buttons not clickable
**Cause:** An overlay div (drag region, hover zone) sitting above the snap buttons with higher z-index, intercepting clicks.
**Fix:** The current design puts `hoverZoneProps` and `dragRegionProps` directly on the HandleArea div. Snap buttons are children and use `e.stopPropagation()` to prevent drag initiation. Don't add overlays above the HandleArea that block pointer events.

### 5. Docked editor content shifting on snap hint
**Cause:** `marginTop` changing when snap hint activates/deactivates.
**Fix:** For both states, `marginTop: -topGrowth` and spacer `height: topGrowth` must match. The CSS transition on `.is-snapped .panel-box` must include `margin-top` with the same timing as the spacer's inline `transition: height`.

### 6. Panel appearing at (0,0) on mount
**Cause:** `basePosition` ref initialized to `{x:0, y:0}` before container size is known.
**Fix:** Compute initial position eagerly from `containerRef.current.getBoundingClientRect()` in the component body, not in a useEffect.

### 7. Unsnap transition missing (instant jump to floating size)
**Cause:** `is-dragging` class applied immediately, killing transitions.
**Fix:** `isUnsnapping` state provides a 450ms window with `is-unsnapping` class (smooth transitions). `is-dragging` is suppressed during this window: `isDragging && !isUnsnapping ? 'is-dragging' : ''`.

### 8. Adding `overflow: hidden` to HandleArea
**Cause:** The snap icons may extend beyond the spacer bounds, especially during the transition from HANDLE_AREA_H to HANDLE_AREA_SNAP_H.
**Fix:** HandleArea uses `overflow: 'visible'`. Never set it to `hidden` or the snap icons will be clipped during height transitions.

### 9. Using `transform` on the outer panel div for growth
**Cause:** Shifting the panel via `translate3d` Y offset to "grow upward" moves ALL content including the header and code editor.
**Fix:** Use the `marginTop`/spacer approach instead. The transform should only change for actual panel repositioning (drag, snap), never for hover growth.

### 10. Stale closures in document-level listeners
**Cause:** `mousemove` and `mouseup` handlers are added to `document` in `onMouseDown`. If they capture state directly, they'll use stale values.
**Fix:** `useDrag` uses `useRef` wrappers (`handleMouseMoveRef`, `handleMouseUpRef`) with stable function references (`stableMouseMove`, `stableMouseUp`). Always access current state through `.current` refs, not closure variables.

## Constants Reference

```ts
PANEL_W = 575              // Panel width
PANEL_FLOATING_H = 500     // Floating panel height (without growth)
PANEL_MARGIN = 11           // Margin from container edges
HANDLE_AREA_H = 17          // Default handle area height (drag pill only)
HANDLE_AREA_SNAP_H = 28     // Handle area height with snap UI
SNAP_CORNER_FRACTION = 0.12 // 12% of panel width triggers snap hint
SNAP_EDGE_ZONE = 0.15       // 15% of container width triggers snap during drag
DRAG_THRESHOLD = 2           // Pixels of movement before drag initiates
```

## Animation Timing

All hover/expand transitions use `0.45s cubic-bezier(0.22, 1, 0.36, 1)` — a graceful ease-out. The snap-to-dock transition uses `0.5s cubic-bezier(0.34, 1.56, 0.64, 1)` — an overshoot spring. The drag pill follows the cursor at `0.18s` for snappy tracking, and flies to edges at `0.55s`.

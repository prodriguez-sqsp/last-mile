# Section Landing — Simplified Design

## Problem

When a user selects a thumbnail, the section appears somewhere on the page but not where the user is looking. Previous attempts (FLIP overlay, retry scroll loops) were overengineered and didn't work reliably. The thumbnail also hangs for ~150ms before anything happens.

## Design

### Principle: eye stays in the same place

The carousel has a center point. The user's eye is focused there. The new section should appear at that exact vertical position — so the user never has to look somewhere else.

### Flow (all synchronous, no delays)

1. **Click thumbnail** → capture the carousel wrapper's center Y in scroll-container coordinates:
   ```
   carouselCenterY = carouselElement.offsetTop + carouselElement.offsetHeight / 2
   ```

2. **Instant dismiss** — clear ideas, collapse carousel, insert section — all on the same tick. No 150ms Phase 1 delay.

3. **Wait for section to measure** — poll iframe content height (existing pattern, ~100-300ms).

4. **Scroll** so the section's center aligns with the captured carousel center:
   ```
   sectionCenterY = sectionElement.offsetTop + sectionHeight / 2
   scrollTo = sectionCenterY - (carouselCenterY - scroller.scrollTop)
   ```
   This puts the section's center at the same viewport Y as the carousel's center was.

5. **Spring easing** — use a custom scroll animation with `cubic-bezier(0.22, 1.3, 0.36, 1)` overshoot so surrounding sections bounce apart slightly.

6. **Section fades in** — existing `opacity: 0 → 1` transition via `measured` state.

### What to remove

- `FLIPOverlay` component (delete `src/components/FLIPOverlay/`)
- `flipState` state machine in SiteCanvas
- `animateIn` prop on InsertedSection
- 3-phase choreography (capturing/flying/crossfading)
- The Phase 1 150ms delay

### What to keep

- The `measured` opacity fade-in on InsertedSection
- The carousel's card exit dissolve (`isExiting` for ESC)
- Section ref tracking for editor positioning

## Files to modify

| File | Change |
|------|--------|
| `src/App.tsx` | Remove flipState, simplify onSelectIdea to capture+insert+scroll, remove animateIn, delete FLIPOverlay import |
| `src/components/FLIPOverlay/index.tsx` | Delete |
| `src/components/IdeaCarousel/index.tsx` | Keep cardRect callback (useful for future), no other changes |

## Verification

1. Click thumbnail → section appears at same vertical position as carousel was
2. No hang/delay — instant response
3. Surrounding sections spring apart with slight overshoot
4. Section fades in once measured
5. ESC still works during generation
6. Works for both divider positions

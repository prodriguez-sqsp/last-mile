# Thumbnail-to-Section FLIP Transition Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** When a user selects an idea thumbnail, the card smoothly scales up and flies into its final page position as a full-width section, while surrounding sections slide apart to make room.

**Architecture:** A `FLIPOverlay` component renders the flying clone at fixed position. IdeaCarousel exposes card rects via a callback. InsertedSection gains an `animateIn` mode that transitions height from 0→measured. SiteCanvas orchestrates the 3-phase choreography via a `flipState` state machine.

**Tech Stack:** React, inline styles, `getBoundingClientRect()`, CSS transitions, `requestAnimationFrame`

---

### Task 1: Create FLIPOverlay component

**Files:**
- Create: `src/components/FLIPOverlay/index.tsx`

- [ ] **Step 1: Create the component file**

```tsx
import React, { useEffect, useState, useRef } from 'react'
import { wrapSrcdoc } from '../IdeaCarousel'

interface FLIPOverlayProps {
  htmlContent: string
  sourceRect: DOMRect
  targetRect: DOMRect | null
  phase: 'capturing' | 'flying' | 'crossfading' | null
  onComplete: () => void
}

export default function FLIPOverlay({ htmlContent, sourceRect, targetRect, phase, onComplete }: FLIPOverlayProps) {
  const [style, setStyle] = useState<React.CSSProperties>({})
  const completeFired = useRef(false)

  useEffect(() => {
    if (phase === 'capturing') {
      // Position clone exactly where the card was
      setStyle({
        position: 'fixed',
        left: sourceRect.left,
        top: sourceRect.top,
        width: sourceRect.width,
        height: sourceRect.height,
        zIndex: 9999,
        borderRadius: 8,
        overflow: 'hidden',
        boxShadow: '0px 9px 20px 0px rgba(0,0,0,0.05)',
        transition: 'none',
        opacity: 1,
      })
    }

    if (phase === 'flying' && targetRect) {
      // FLIP: animate from source to target
      requestAnimationFrame(() => {
        requestAnimationFrame(() => {
          setStyle({
            position: 'fixed',
            left: targetRect.left,
            top: targetRect.top,
            width: targetRect.width,
            height: targetRect.height,
            zIndex: 9999,
            borderRadius: 0,
            overflow: 'hidden',
            boxShadow: 'none',
            transition: 'all 400ms cubic-bezier(0.22, 1.12, 0.36, 1)',
            opacity: 1,
          })
        })
      })
    }

    if (phase === 'crossfading') {
      setStyle(prev => ({
        ...prev,
        opacity: 0,
        transition: 'opacity 100ms ease',
      }))
      if (!completeFired.current) {
        completeFired.current = true
        setTimeout(() => onComplete(), 100)
      }
    }
  }, [phase, sourceRect, targetRect, onComplete])

  if (!phase) return null

  // Render a scaled iframe matching the thumbnail appearance
  const iframeW = 1200
  const iframeH = 800
  const currentW = phase === 'capturing' ? sourceRect.width : (targetRect?.width ?? sourceRect.width)
  const scale = currentW / iframeW

  return (
    <div style={style}>
      <iframe
        srcDoc={wrapSrcdoc(htmlContent)}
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
        title="FLIP transition"
      />
    </div>
  )
}
```

- [ ] **Step 2: Verify TypeScript compiles**

Run: `npx tsc --noEmit`
Expected: No errors

---

### Task 2: Expose card rect from IdeaCarousel

**Files:**
- Modify: `src/components/IdeaCarousel/index.tsx`

- [ ] **Step 1: Change `onSelectIdea` callback signature to include rect**

In `IdeaCarouselProps`, change:
```tsx
onSelectIdea?: (idea: IdeaItem) => void
```
to:
```tsx
onSelectIdea?: (idea: IdeaItem, cardRect: DOMRect) => void
```

- [ ] **Step 2: Pass cardRef rect in IdeaCard's onClick**

Change `IdeaCard`'s `onSelect` prop type from `() => void` to `(rect: DOMRect) => void`.

In IdeaCard's onClick handler:
```tsx
onClick={() => {
  const rect = cardRef.current?.getBoundingClientRect()
  if (rect) onSelect(rect)
}}
```

- [ ] **Step 3: Wire through in the carousel's card rendering**

Where IdeaCard is rendered:
```tsx
<IdeaCard
  key={pos}
  idea={idea}
  onSelect={(rect) => onSelectIdea?.(idea, rect)}
  index={i}
/>
```

- [ ] **Step 4: Verify TypeScript compiles**

Run: `npx tsc --noEmit`
Expected: No errors (will have type errors in App.tsx callers — fixed in Task 4)

---

### Task 3: Add `animateIn` mode to InsertedSection

**Files:**
- Modify: `src/App.tsx` (InsertedSection component, ~line 1771)

- [ ] **Step 1: Add `animateIn` prop**

Add to InsertedSection's props:
```tsx
animateIn?: boolean
```

- [ ] **Step 2: Modify wrapper style for height animation**

When `animateIn` is true, the wrapper starts at height 0 and transitions to the measured height:

Replace the wrapper style block:
```tsx
const wrapperStyle: React.CSSProperties = {
  width: '100%',
  position: 'relative',
  opacity: animateIn ? (measured ? 1 : 0) : (measured ? 1 : 0),
  transition: animateIn
    ? 'height 400ms cubic-bezier(0.22, 1.12, 0.36, 1), opacity 100ms ease 500ms'
    : 'opacity 0.3s ease',
  overflow: animateIn ? 'hidden' : undefined,
  height: animateIn ? (measured ? height : 0) : undefined,
}
```

When `animateIn` is true:
- Height transitions from 0 to measured value over 400ms (matching clone flight)
- Opacity fades in after 500ms delay (Phase 3 crossfade)
- `overflow: hidden` during the height transition

When `animateIn` is false (or after animation completes):
- Current behavior — simple opacity fade

- [ ] **Step 3: Remove explicit `height` from iframe when `animateIn` is false**

The iframe style already uses `height` from state. No change needed — but ensure the wrapper `height` prop only applies during `animateIn`.

- [ ] **Step 4: Verify TypeScript compiles**

Run: `npx tsc --noEmit`

---

### Task 4: Orchestrate the FLIP in SiteCanvas

**Files:**
- Modify: `src/App.tsx` (SiteCanvas component + App component)

- [ ] **Step 1: Add FLIP state to SiteCanvas**

In SiteCanvas, add state:
```tsx
const [flipState, setFlipState] = useState<{
  phase: 'capturing' | 'flying' | 'crossfading' | null
  sourceRect: DOMRect
  htmlContent: string
  sectionId: string
  dividerIndex: number
  ideaTitle: string
} | null>(null)
```

- [ ] **Step 2: Replace the `onSelectIdea` handler**

In both AddSectionDivider `generationContent` blocks (divider index 0 and 1), change the `onSelectIdea` callback:

```tsx
onSelectIdea={(idea, cardRect) => {
  if (!idea.htmlContent) return
  const sid = `idea-${Date.now()}`
  const title = idea.title || 'Section'

  // Phase 1: Capture card position, start dissolve
  setFlipState({
    phase: 'capturing',
    sourceRect: cardRect,
    htmlContent: idea.htmlContent,
    sectionId: sid,
    dividerIndex: 0, // or 1 for second divider
    ideaTitle: title,
  })

  // After 150ms: dismiss carousel, insert section, start flying
  setTimeout(() => {
    setInsertedSections(prev => [...prev, {
      id: sid, html: idea.htmlContent!, dividerIndex: 0, code: '', schemaValues: {}, title
    }])
    onDismissIdeas(0) // or 1
    onIdeaTransform?.(idea.htmlContent!, title, sid)

    // Wait for section to measure, then fly
    const startFlying = (attempt = 0) => {
      const el = sectionRefs.current.get(sid)
      const scroller = canvasRef.current
      if (!el || !scroller) {
        if (attempt < 20) setTimeout(() => startFlying(attempt + 1), 100)
        return
      }
      const elRect = el.getBoundingClientRect()
      if (elRect.height < 10 && attempt < 20) {
        setTimeout(() => startFlying(attempt + 1), 100)
        return
      }

      // Scroll to position
      const scrollerRect = scroller.getBoundingClientRect()
      const viewportH = scrollerRect.height
      const elH = elRect.height
      const elTopInScroller = elRect.top - scrollerRect.top + scroller.scrollTop
      if (elH < viewportH) {
        scroller.scrollTo({ top: Math.max(0, elTopInScroller - (viewportH - elH) / 2), behavior: 'smooth' })
      } else {
        scroller.scrollTo({ top: Math.max(0, elTopInScroller - viewportH * 0.05), behavior: 'smooth' })
      }

      // Measure target rect after scroll settles
      setTimeout(() => {
        const targetRect = el.getBoundingClientRect()
        setFlipState(prev => prev ? { ...prev, phase: 'flying', targetRect } as any : null)

        // Phase 3: crossfade after flight
        setTimeout(() => {
          setFlipState(prev => prev ? { ...prev, phase: 'crossfading' } : null)
        }, 400)
      }, 300)
    }
    startFlying()
  }, 150)
}}
```

- [ ] **Step 3: Mark the newly inserted section with `animateIn`**

When rendering InsertedSection, pass `animateIn={true}` if the section was just inserted via FLIP:

```tsx
<InsertedSection
  key={s.id}
  sectionId={s.id}
  html={s.html}
  animateIn={flipState?.sectionId === s.id}
  // ... other props
/>
```

- [ ] **Step 4: Render FLIPOverlay in SiteCanvas**

At the end of SiteCanvas's return, before the closing fragment:

```tsx
{flipState && (
  <FLIPOverlay
    htmlContent={flipState.htmlContent}
    sourceRect={flipState.sourceRect}
    targetRect={(flipState as any).targetRect ?? null}
    phase={flipState.phase}
    onComplete={() => setFlipState(null)}
  />
)}
```

- [ ] **Step 5: Add `isExiting` to IdeaCarousel during FLIP Phase 1**

When `flipState?.phase === 'capturing'`, the other cards should dissolve. Pass `isExiting={true}` to the IdeaCarousel during this phase. Modify the carousel's `isExiting` prop:

```tsx
isExiting={(isCarouselExiting && activeDividerIndex === 0) || (flipState?.phase === 'capturing' && flipState?.dividerIndex === 0)}
```

- [ ] **Step 6: Remove the old scroll-to-section logic**

Delete the `scrollToSection` retry logic from the `onSelectIdea` handlers — it's now handled inside the FLIP orchestration (Step 2).

- [ ] **Step 7: Pass `flipState` type through properly**

Add `targetRect` to the flipState type:
```tsx
const [flipState, setFlipState] = useState<{
  phase: 'capturing' | 'flying' | 'crossfading' | null
  sourceRect: DOMRect
  targetRect?: DOMRect
  htmlContent: string
  sectionId: string
  dividerIndex: number
  ideaTitle: string
} | null>(null)
```

- [ ] **Step 8: Handle ESC during FLIP**

In the ESC key handler, if `flipState` is active, cancel the transition:
```tsx
if (e.key === 'Escape' && flipState) {
  setFlipState(null)
  // Remove the pending section if it was inserted
  setInsertedSections(prev => prev.filter(s => s.id !== flipState.sectionId))
  return
}
```

- [ ] **Step 9: Verify TypeScript compiles**

Run: `npx tsc --noEmit`
Expected: No errors

---

### Task 5: Wire FLIPOverlay import and verify end-to-end

**Files:**
- Modify: `src/App.tsx` (SiteCanvas imports)

- [ ] **Step 1: Add import**

At top of App.tsx:
```tsx
import FLIPOverlay from './components/FLIPOverlay'
```

- [ ] **Step 2: Create FLIPOverlay directory**

```bash
mkdir -p src/components/FLIPOverlay
```

- [ ] **Step 3: Final TypeScript check**

Run: `npx tsc --noEmit`

- [ ] **Step 4: Manual verification**

1. Open `localhost:5173`
2. Submit a prompt, wait for 3 thumbnails
3. Click a thumbnail → card should fly from its position to full-width section
4. Other cards dissolve during flight
5. Surrounding sections slide apart as section height grows
6. Real iframe fades in at the end, clone disappears
7. Section centered in viewport (or top-aligned with 5% slack if tall)
8. Hit ESC during transition → cancels cleanly
9. Test both divider positions

---

## Verification Checklist

| # | Test | Expected |
|---|------|----------|
| 1 | Click thumbnail | Card flies from card position to section position |
| 2 | Other cards | Dissolve during Phase 1 (150ms) |
| 3 | Surrounding sections | Slide apart as section height grows (400ms) |
| 4 | Crossfade | Real iframe appears, clone disappears (100ms) |
| 5 | Short section | Centered in viewport |
| 6 | Tall section | Top-aligned with 5% prior section visible |
| 7 | ESC during FLIP | Cancels cleanly, section removed |
| 8 | Both dividers | Works for index 0 and 1 |
| 9 | No banding | No colored gaps below section |

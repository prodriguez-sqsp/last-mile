# Fluid Chat-to-Carousel Transition Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Make the chat window and carousel thumbnails feel like one continuous component — chat dissolves in-place, carousel grows into the same gap space, no re-collapsing.

**Architecture:** Modify AddSectionDivider in site-builder-foundation to accept a `generationContent` prop and a `keepExpandedAfterSubmit` flag. When the user submits a prompt, the chat input dissolves but the gap stays open. The carousel renders inside the gap via `generationContent`, growing the height to accommodate thumbnails.

**Tech Stack:** React, site-builder-foundation (local linked package), inline styles

---

### Task 1: Add props to AddSectionDivider

**Files:**
- Modify: `/Users/prodriguez/Desktop/site-builder-foundation/src/components/AddSectionDivider.tsx:159-165`

- [ ] **Step 1: Add new props to interface**

```tsx
interface AddSectionDividerProps {
  onClick?: (e: React.MouseEvent) => void
  onPromptSubmit?: (prompt: string) => void
  aiStatesPath?: string
  expandEffect?: React.ReactNode
  keepExpandedAfterSubmit?: boolean
  generationContent?: React.ReactNode
  generationHeight?: number
}
```

- [ ] **Step 2: Destructure new props**

At line 167, add to destructuring:
```tsx
function AddSectionDivider({ onClick, onPromptSubmit, aiStatesPath = '/assets/ai-states', expandEffect, keepExpandedAfterSubmit, generationContent, generationHeight }: AddSectionDividerProps) {
```

- [ ] **Step 3: Add `submitted` state**

After line 174:
```tsx
const [submitted, setSubmitted] = useState(false)
```

- [ ] **Step 4: Modify handleSubmit to conditionally keep expanded**

At lines 275-285, change `setExpanded(false)` to be conditional:
```tsx
const handleSubmit = useCallback((e: React.MouseEvent) => {
  e.stopPropagation()
  if (onPromptSubmit) {
    onPromptSubmit(promptValue)
  } else {
    onClick?.(e)
  }
  if (keepExpandedAfterSubmit) {
    setSubmitted(true)
  } else {
    setExpanded(false)
  }
  setPromptValue('')
  setComposerHeight(54)
}, [onClick, onPromptSubmit, promptValue, keepExpandedAfterSubmit])
```

- [ ] **Step 5: Same for handleInputKeyDown**

At lines 287-297:
```tsx
const handleInputKeyDown = useCallback((e: React.KeyboardEvent) => {
  if (e.key === 'Enter' && !e.shiftKey && promptValue.trim()) {
    e.preventDefault()
    if (onPromptSubmit) {
      onPromptSubmit(promptValue)
    }
    if (keepExpandedAfterSubmit) {
      setSubmitted(true)
    } else {
      setExpanded(false)
    }
    setPromptValue('')
    setComposerHeight(54)
  }
}, [onPromptSubmit, promptValue, keepExpandedAfterSubmit])
```

- [ ] **Step 6: Adjust gap height to accommodate generation content**

At line 338, the height calculation:
```tsx
height: expanded
  ? (submitted && generationHeight ? generationHeight : composerHeight + 184)
  : 0,
```

- [ ] **Step 7: Render generationContent when submitted**

After the expandEffect block (~line 345), add:
```tsx
{submitted && generationContent && (
  <div style={{
    position: 'absolute',
    inset: 0,
    zIndex: 2,
  }}>
    {generationContent}
  </div>
)}
```

- [ ] **Step 8: Hide chat UI when submitted**

Wrap the chat input container with opacity/visibility based on `submitted`:
The chat input area should fade out when `submitted` is true. Add to the chat container's style:
```tsx
opacity: submitted ? 0 : 1,
transform: submitted ? 'scale(1.05)' : 'scale(1)',
transition: 'opacity 250ms ease-out, transform 250ms ease-out',
pointerEvents: submitted ? 'none' as const : 'auto' as const,
```

- [ ] **Step 9: Add reset method — when generationContent is removed, reset submitted**

```tsx
useEffect(() => {
  if (!generationContent && submitted) {
    setSubmitted(false)
    setExpanded(false)
  }
}, [generationContent, submitted])
```

- [ ] **Step 10: Rebuild site-builder-foundation**

Run: `cd /Users/prodriguez/Desktop/site-builder-foundation && npm run build`

---

### Task 2: Wire carousel into AddSectionDivider's generationContent

**Files:**
- Modify: `src/App.tsx` (SiteCanvas component, both divider instances)

- [ ] **Step 1: Remove the conditional hide of dividers**

Remove the `{!(activeDividerIndex === 0 && ...)}` wrapping — dividers are always rendered now.

- [ ] **Step 2: Move IdeaCarousel inside AddSectionDivider as generationContent**

Instead of rendering IdeaCarousel as a sibling after AddSectionDivider, pass it as `generationContent` prop:

```tsx
<AddSectionDivider
  onClick={(e) => onAddSectionClick?.(e, 0)}
  onPromptSubmit={(prompt) => onPromptSubmit(prompt, 0)}
  keepExpandedAfterSubmit
  generationHeight={320}
  generationContent={
    activeDividerIndex === 0 && (isGenerating || ideas.length > 0 || ideaError)
      ? <IdeaCarousel ideas={ideas} isGenerating={isGenerating} error={ideaError} isExiting={isCarouselExiting && activeDividerIndex === 0} onDismiss={() => onCarouselExitComplete?.()} onSelectIdea={(idea) => { ... }} />
      : undefined
  }
/>
```

- [ ] **Step 3: Remove the standalone IdeaCarousel block**

Delete the `{activeDividerIndex === 0 && ...}` block that renders IdeaCarousel as a sibling.

- [ ] **Step 4: Repeat for divider index 1**

Same changes for the second AddSectionDivider.

- [ ] **Step 5: Verify TypeScript compiles**

Run: `npx tsc --noEmit`

---

### Task 3: Update IdeaCarousel to work inside the gap

**Files:**
- Modify: `src/components/IdeaCarousel/index.tsx`

- [ ] **Step 1: Remove height expansion from IdeaCarousel**

The gap height is now controlled by AddSectionDivider's `generationHeight`. IdeaCarousel should render at 100% height of its container, no self-managed height transition:

```tsx
<div style={{
  position: 'relative',
  width: '100%',
  height: '100%',
  background: '#E7E7E7',
  zIndex: 10,
}}>
```

Remove `EXPAND_HEIGHT`, `EXPAND_DURATION`, `visible` state, and the height transition.

- [ ] **Step 2: Verify fluid transition**

Submit prompt → chat dissolves (250ms) → gap grows to 320px → skeleton cards cascade in → final cards replace skeletons.

---

## Verification

1. Open chat window → type prompt → submit → chat dissolves in-place, gap stays open and grows to 320px
2. Skeleton cards cascade in with stagger (0ms, 120ms, 240ms)
3. Ideas load → final cards replace skeletons with same cascade
4. ESC → cards fade out, gap collapses back to 0, divider hover buttons return
5. No "Add Section" buttons visible during generation
6. No gap closing and reopening between chat and carousel states
7. Second divider is non-interactive while first is active

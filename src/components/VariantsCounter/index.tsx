import React from 'react'

const CLARKSON = 'Clarkson, "Helvetica Neue", Helvetica, Arial, sans-serif'

interface VariantsCounterProps {
  count: number
  onChange: (next: number) => void
  min?: number
  max?: number
  /** Optional hover-change callback — used by the new
   *  GenerateSectionDivider so the orchestrator can shrink the orb in
   *  lockstep with the counter expanding. The legacy App.tsx mount
   *  doesn't pass this; it relies purely on the `:has(:hover)` CSS
   *  rules. */
  onHoverChange?: (hovered: boolean) => void
}

export default function VariantsCounter({
  count,
  onChange,
  min = 1,
  max = 5,
  onHoverChange,
}: VariantsCounterProps) {
  const canDec = count > min
  const canInc = count < max

  // Visibility is driven by `:has([data-submit-state="active"])` on the
  // chat-glow-wrap (see CSS) — no React prop needed. This keeps the
  // textarea's controlled-value path free of cross-tree re-renders on
  // every keystroke.
  return (
    <div
      className="variants-counter"
      aria-label={`${count} variants`}
      onMouseEnter={() => onHoverChange?.(true)}
      onMouseLeave={() => onHoverChange?.(false)}
    >
      <button
        type="button"
        className="variants-counter__btn"
        onClick={() => canDec && onChange(count - 1)}
        disabled={!canDec}
        aria-label="Fewer variants"
      >
        <MinusGlyph />
      </button>
      <span className="variants-counter__count">{count}</span>
      <button
        type="button"
        className="variants-counter__btn"
        onClick={() => canInc && onChange(count + 1)}
        disabled={!canInc}
        aria-label="More variants"
      >
        <PlusGlyph />
      </button>
    </div>
  )
}

// Rosetta glyph paths — extracted from the Figma MCP assets for nodes
// I20:3177;1897:200958 (minus) and I20:3177;1898:202033 (plus). The `+`
// glyph is labeled "Close button" in the source frame but is the standard
// rosetta-elements Plus glyph; we use it as the "increase" affordance.
function MinusGlyph() {
  // Rosetta source path is `M12 1.5H0V0H12V1.5Z` in a 12×1.5 viewBox; the
  // glyph is drawn at its native 12×1.5 in Figma and centered in a 12×12
  // slot. We translate the same path into a 12×12 viewBox (y +5.25) so the
  // SVG can render at 12×12 with default preserveAspectRatio without
  // stretching the 1.5px-tall bar to fill the box.
  return (
    <svg width="12" height="12" viewBox="0 0 12 12" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden>
      <path fillRule="evenodd" clipRule="evenodd" d="M12 6.75H0V5.25H12V6.75Z" fill="currentColor" />
    </svg>
  )
}

function PlusGlyph() {
  return (
    <svg width="12" height="12" viewBox="0 0 12 12" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden>
      <path d="M5.25 5.25V0H6.75V5.25H12V6.75H6.75V12H5.25V6.75H0V5.25H5.25Z" fill="currentColor" />
    </svg>
  )
}

export const VARIANTS_COUNTER_CSS = `
/* When the counter is mounted (submit-active), the textarea's right padding
   must clear the counter's HOVERED footprint (right=7 + w=131 = 138 from
   pill right) plus an 11px buffer = 149. We pad to the hovered width even
   when the counter is collapsed so hovering doesn't reflow text — text is
   always wrapped beyond where the expanded stepper will land. Vendor's
   onChange measures scrollHeight against the constrained content area and
   grows the pill (ce + 17 + 54), top-aligned via vendor's padding-top:17
   in the multi-line branch. */
.chat-glow-wrap:has([data-submit-state="active"]) textarea {
  padding-right: 149px !important;
}

.variants-counter {
  position: absolute;
  /* Collapsed: Figma node 3:1497 — chip at right=62 in a 561-wide pill,
     34×34 with min-w/min-h 34 and py 6 px 11. Border-radius 22 caps to
     half the box (17) → renders as a perfect 34px circle.
     Anchored bottom:10 (not top:50%) so the counter follows the submit
     button's bottom-right anchor when the pill expands to multi-line.
     Math: submit at bottom:6, height:42 → center y=27 from pill bottom.
     Counter (height 34) at bottom:10 → center y=27 from pill bottom.
     Aligned in any pill height. */
  right: 62px;
  bottom: 10px;
  display: inline-flex;
  align-items: center;
  /* Collapsed: justify-content: center keeps "3" exactly on the chip's
     geometric center, so the 34×34 box reads as a true circle.
     Hover: switched to flex-start (see below) so the padding-right tail
     extends *past* the controls, hugging the submit button rather than
     shoving the controls into the middle of the wider chip. */
  justify-content: center;
  box-sizing: border-box;
  min-width: 34px;
  min-height: 34px;
  padding: 6px 11px;
  gap: 0;
  background: var(--gray-900, #f2f2f2);
  border: 1px solid rgba(231, 231, 231, 0.22);
  border-radius: 22px;
  font-family: ${CLARKSON};
  font-weight: 400;
  font-size: 14px;
  line-height: 22px;
  /* Number color — Figma node I20:3177;1897:200960 → gray/300 (#666). */
  color: #666666;
  white-space: nowrap;
  user-select: none;
  opacity: 0;
  pointer-events: none;
  transform: scale(0.85);
  transition:
    right 350ms cubic-bezier(0.22, 1.15, 0.36, 1),
    min-height 350ms cubic-bezier(0.22, 1.15, 0.36, 1),
    padding 350ms cubic-bezier(0.22, 1.15, 0.36, 1),
    gap 350ms cubic-bezier(0.22, 1.15, 0.36, 1),
    transform 350ms cubic-bezier(0.22, 1.15, 0.36, 1),
    opacity 280ms cubic-bezier(0.22, 1, 0.36, 1);
}

.chat-glow-wrap:has([data-submit-state="active"]) .variants-counter {
  opacity: 1;
  pointer-events: auto;
  transform: scale(1);
}

/* Hover/expanded: Figma node 20:3176 (bg) + 20:3177 (inner controls).
   The bg chip is 44px tall — 4px taller than the shrunken 36×36 submit on
   each side — so it visibly haloes the submit (top, bottom) while its
   right tail (51px padding-right) wraps under it. Inner controls anchor
   at x≈17 via padding-left 16. Total width resolves to ~131px. */
.chat-glow-wrap:has([data-submit-state="active"]) .variants-counter:hover {
  right: 7px;
  min-height: 44px;
  padding: 6px 51px 6px 16px;
  gap: 11px;
  /* Anchor controls to the left so the 51px padding-right becomes the
     visual tail under the submit button. */
  justify-content: flex-start;
  /* Counter grows from 34→44 with bottom anchored at 10, pushing top up
     by 10. To keep the chip's center aligned with the now-shrunken submit
     (whose center sits at y=28 from pill bottom after our scale+translate),
     nudge the chip 4px down: 44/2 - (10 - 4) - 4 → center lands at y=28. */
  transform: scale(1) translateY(4px);
}

/* Submit shrinks 42×42 → 36×36 (≈ 0.857) when the counter is hovered.
   Vendor renders submit at right=6, bottom=6, which after a centered
   scale lands at right=9, bottom=9. Design (Figma node 20:3181) wants
   right=11, bottom=10 — so we add a translate(-2, -1) nudge to land the
   right edge 4px past the bg chip's (right=7) inset, matching the spec
   screenshot. :has() scopes to the active prompt's chat-glow-wrap. */
.chat-glow-wrap:has(.variants-counter:hover) [data-submit-state="active"] {
  transform: translate(-2px, -1px) scale(0.857) !important;
}

.variants-counter__btn {
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  width: 0;
  height: 16px;
  padding: 0;
  margin: 0;
  border: none;
  background: transparent;
  /* Icon color — matches the variant number's #666 gray token so the
     +/− glyphs and the count read at the same weight. */
  color: #666666;
  cursor: pointer;
  opacity: 0;
  overflow: hidden;
  transition:
    width 350ms cubic-bezier(0.22, 1.15, 0.36, 1),
    opacity 220ms cubic-bezier(0.22, 1, 0.36, 1),
    color 150ms ease-out;
}

.chat-glow-wrap:has([data-submit-state="active"]) .variants-counter:hover .variants-counter__btn {
  width: 16px;
  opacity: 1;
}

.variants-counter__btn:hover:not(:disabled) {
  color: #0E0E0E;
}

.variants-counter__btn:disabled {
  cursor: default;
  color: #C8C8C8;
}

.variants-counter__count {
  min-width: 8px;
  text-align: center;
  /* Tabular figures so the chip's width doesn't twitch when the count
     changes (1 vs 5 in Clarkson Medium have different default widths). */
  font-variant-numeric: tabular-nums;
  font-feature-settings: "tnum";
}
`

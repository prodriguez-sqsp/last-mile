import React, { useEffect, useRef, useState } from 'react'

const CLARKSON = 'Clarkson, "Helvetica Neue", Helvetica, Arial, sans-serif'

interface SubmitTooltipProps {
  /** Credit cost shown next to the icon. */
  credits?: number
  /** Action label — defaults to "Run". Pass `null` (or empty string) to
   *  omit the label entirely; the tooltip then opens straight with the
   *  credit glyph + count, no leading text or gap. */
  label?: string | null
}

export default function SubmitTooltip({ credits = 44, label = 'Run' }: SubmitTooltipProps) {
  const displayCredits = useTickingNumber(credits, 220)
  return (
    <div className="submit-tooltip" role="tooltip" aria-hidden>
      {label ? <span className="submit-tooltip__label">{label}</span> : null}
      <span className="submit-tooltip__credit">
        <CreditIcon />
        <span className="submit-tooltip__credit-count">{displayCredits}</span>
      </span>
    </div>
  )
}

// Tween a number toward `target` over `durationMs`, easing-out, integer
// rounded each frame. Cancels any in-flight tween when target changes
// mid-animation so rapid stepper clicks chain into one smooth glide.
// `latestRef` lets the effect read the current displayed value without
// listing it in deps (which would re-fire the effect every animation
// frame and constantly cancel/restart the tween).
function useTickingNumber(target: number, durationMs: number): number {
  const [display, setDisplay] = useState(target)
  const latestRef = useRef(target)
  latestRef.current = display
  useEffect(() => {
    if (latestRef.current === target) return
    const from = latestRef.current
    const start = performance.now()
    let rafId = 0
    const tick = (now: number) => {
      const t = Math.min(1, (now - start) / durationMs)
      const eased = 1 - Math.pow(1 - t, 2)
      setDisplay(Math.round(from + (target - from) * eased))
      if (t < 1) rafId = requestAnimationFrame(tick)
    }
    rafId = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(rafId)
  }, [target, durationMs])
  return display
}

// Rosetta Credit icon — Figma node I20:3227. Two layered shapes inside a
// 16×16 slot: a 14×14 ring (Ellipse 913, inset 1px) and an inner diamond
// (Polygon 3, ~7×7). Each has a base #FAFAFA stroke plus a blue→yellow
// linear-gradient overlay at 0.3 opacity giving the iridescent token look.
function CreditIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden>
      <defs>
        <linearGradient id="credit-grad" x1="0" y1="16" x2="16" y2="4" gradientUnits="userSpaceOnUse">
          <stop stopColor="#88BCD8" />
          <stop offset="0.964" stopColor="#F3FFC1" />
        </linearGradient>
      </defs>
      <g transform="translate(1 1)">
        <circle cx="7" cy="7" r="6.25" stroke="#FAFAFA" strokeWidth="1.5" />
        <circle cx="7" cy="7" r="6.25" stroke="url(#credit-grad)" strokeOpacity="0.3" strokeWidth="1.5" />
      </g>
      <g transform="translate(4.4143 4.4143)">
        <path d="M3.40903 0.823091C3.50664 0.725561 3.66493 0.72556 3.76254 0.823091L6.34848 3.40903C6.44601 3.50664 6.44601 3.66493 6.34848 3.76254L3.76254 6.34848C3.66493 6.44601 3.50664 6.44601 3.40903 6.34848L0.823091 3.76254C0.725561 3.66493 0.72556 3.50664 0.823091 3.40903L3.40903 0.823091Z" stroke="#FAFAFA" strokeWidth="1.5" />
        <path d="M3.40903 0.823091C3.50664 0.725561 3.66493 0.72556 3.76254 0.823091L6.34848 3.40903C6.44601 3.50664 6.44601 3.66493 6.34848 3.76254L3.76254 6.34848C3.66493 6.44601 3.50664 6.44601 3.40903 6.34848L0.823091 3.76254C0.725561 3.66493 0.72556 3.50664 0.823091 3.40903L3.40903 0.823091Z" stroke="url(#credit-grad)" strokeOpacity="0.3" strokeWidth="1.5" />
      </g>
    </svg>
  )
}

export const SUBMIT_TOOLTIP_CSS = `
.submit-tooltip {
  /* Mounts as a sibling of the inner pill inside .chat-glow-wrap (which has
     overflow:visible) so the tooltip can extend past the pill's right edge.
     left: 100% + margin-left: 11px lands the tooltip's left edge 11px past
     the wrap; combined with the submit's own 11px inset that's a 22px gap
     from the submit's right edge — matching Figma node 20:3223.
     Anchored bottom:12 (not top:50%) so the tooltip follows the submit's
     bottom-right anchor when the pill expands to multi-line. Math: submit
     at bottom:6, height:42 → center y=27 from pill bottom. Tooltip
     (height 30) at bottom:12 → center y=27 from pill bottom. Aligned in
     any pill height. */
  position: absolute;
  bottom: 12px;
  left: 100%;
  margin-left: 11px;
  display: inline-flex;
  align-items: center;
  gap: 0;
  padding: 7px 11px;
  /* Pill bg + 8px corners — matches the inline icon-tray tooltips so
     all chat-pill tooltips read as a single design language. */
  background: #0E0E0E;
  border-radius: 8px;
  color: #E7E7E7;
  font-family: ${CLARKSON};
  font-size: 12px;
  line-height: normal;
  white-space: nowrap;
  user-select: none;
  pointer-events: none;
  opacity: 0;
  transform: translateX(-4px);
  /* 120ms leave-delay bridges the small horizontal gap between the submit
     and the (collapsed) stepper, so the tooltip stays open while the cursor
     transits between them. Re-entering hover within 120ms cancels the
     delayed transition entirely — no flicker. Enter has no delay. */
  transition:
    opacity 200ms cubic-bezier(0.22, 1, 0.36, 1) 120ms,
    transform 250ms cubic-bezier(0.22, 1.15, 0.36, 1) 120ms;
}

.submit-tooltip__label {
  font-weight: 400;
  margin-right: 6px;
}

.submit-tooltip__credit {
  display: inline-flex;
  align-items: center;
  gap: 3px;
}

.submit-tooltip__credit-count {
  font-weight: 500;
  /* Tabular figures so each digit takes the same width — keeps the tooltip
     from re-flowing as the count tweens past values like 33 → 38 → 44 with
     differing default-glyph widths. font-feature-settings "tnum" is a
     belt-and-braces fallback for fonts that don't expose tabular-nums. */
  font-variant-numeric: tabular-nums;
  font-feature-settings: "tnum";
  /* Subtle iridescent overlay over white, matching Figma node 20:3228:
     a 60deg blue→yellow tint at 0.3 opacity layered onto solid #FAFAFA
     and clipped to the glyphs. */
  background:
    linear-gradient(59.66deg, rgba(136, 188, 216, 0.3) 0%, rgba(243, 255, 193, 0.3) 95.225%),
    linear-gradient(90deg, #FAFAFA 0%, #FAFAFA 100%);
  -webkit-background-clip: text;
  background-clip: text;
  color: transparent;
}

/* Surface the tooltip while the user hovers EITHER the active submit
   button or the variants stepper. :is(...) keeps the rule a single
   selector. The override sets transition-delay back to 0 so enter is
   instant — only leave waits the 120ms grace period defined above. */
.chat-glow-wrap:has(:is([data-submit-state="active"], .variants-counter):hover) .submit-tooltip {
  opacity: 1;
  transform: translateX(0);
  transition:
    opacity 200ms cubic-bezier(0.22, 1, 0.36, 1) 0ms,
    transform 250ms cubic-bezier(0.22, 1.15, 0.36, 1) 0ms;
}
`

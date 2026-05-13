import React, { useEffect, useState } from 'react'
import { ArrowUpGlyph, BeaconBgIcon } from './icons'

const AI_VIDEO_PLAYBACK_RATE = 1.5

export type OrbGlyph = 'ai-video' | 'arrow' | 'thinking-video'

interface PersistentOrbProps {
  /** X coord in viewport. Either a number (px), or a CSS string for
   *  `left` — orchestrator passes `calc(var(...) + offset)` when the
   *  parent is driving the seam X via a CSS variable. The orb's `left`
   *  transitions over 500ms as X changes, so the orb appears to slide
   *  between positions. */
  x: number | string
  /** Y coord in viewport. Number (px) or CSS string. */
  y: number | string
  /** Which glyph to display. Cross-fades between glyphs via opacity
   *  when this prop changes — the prior glyph remains rendered until
   *  the fade completes, so swaps look continuous. */
  glyph: OrbGlyph
  /** Click handler — null during states where the orb is non-interactive
   *  (collapsing, thinking, reopening). Orchestrator passes `undefined`
   *  to disable the click affordance. */
  onClick?: () => void
  /** Path to the AI-state video assets. */
  aiStatesPath?: string
  /** When true, the orb's hover scale-up is disabled (e.g. during
   *  thinking the orb shouldn't react to mouse hover). */
  disableHover?: boolean
  /** When `glyph === 'arrow'` and this is false, the orb renders in
   *  its INACTIVE submit state — white bg, dark arrow, scaled 0.9. The
   *  pill's textarea drives this: empty → false (inactive), non-empty
   *  → true (active). Vendor's `[data-submit-state="active"|"inactive"]`
   *  pattern, but driven by props instead of CSS attribute selectors. */
  submitActive?: boolean
  /** When true, the orb shrinks to ~0.857 with a small (-2,-1) nudge —
   *  mirrors vendor's submit-shrink behavior when the VariantsCounter
   *  is hovered. Composed multiplicatively with the inactive-submit and
   *  hover scales. */
  compact?: boolean
  /** Fires when the orb's hover state changes. Lifted to the orchestrator
   *  so SubmitTooltip visibility can be driven by the orb's hover even
   *  though the orb is rendered outside the pill wrap. */
  onHoverChange?: (hovered: boolean) => void
  /** Visibility — drives an opacity fade. Used for proximity gating in
   *  the closed state (orb fades in/out with the AddSection button as
   *  the user approaches/leaves the seam). When `true`, orb is at
   *  opacity 1; when `false`, opacity 0 with a 160ms transition that
   *  matches the closed row's opacity transition. */
  visible?: boolean
  /** When true, the orb scales down to 0.85 in tandem with its opacity
   *  fade-out — used during the 'cancelling' dismissal so the orb
   *  visually retreats as it disappears, rather than vanishing at full
   *  size. No translate nudge (unlike `compact`). */
  dismissing?: boolean
}

/**
 * The single persistent orb that lives across all chat states.
 *
 * One DOM node, always mounted while the divider is in any non-`closed`
 * state (also rendered in the closed state alongside the AddSection
 * button). Its `x` prop slides the orb to its current state-position
 * via CSS `left` transition. Its `glyph` prop cross-fades between the
 * AI awake/error video, the chat-pill submit arrow, and the thinking
 * video — all three are rendered simultaneously and toggled via opacity
 * for a seamless swap.
 *
 * Visual shell is identical to vendor's AI icon (vendor index.js:2200-
 * 2270): 42×42 dark gradient orb with `BeaconBgIcon` halo, 1px black
 * border, layered shadow.
 */
export default function PersistentOrb({
  x,
  y,
  glyph,
  onClick,
  aiStatesPath = '/assets/ai-states',
  disableHover = false,
  submitActive = true,
  compact = false,
  onHoverChange,
  visible = true,
  dismissing = false,
}: PersistentOrbProps) {
  const [hovered, setHovered] = useState(false)
  const [thinkVideoFailed, setThinkVideoFailed] = useState(false)

  // Lift hover state to parent (orchestrator). When hover is disabled
  // we force-report hovered=false so the tooltip closes if it was open
  // when state transitioned to a non-interactive phase.
  useEffect(() => {
    if (!onHoverChange) return
    onHoverChange(hovered && !disableHover)
  }, [hovered, disableHover, onHoverChange])

  const isInteractive = !!onClick && !disableHover
  const showAIVideo = glyph === 'ai-video'
  const showArrow = glyph === 'arrow'
  const showThinkingVideo = glyph === 'thinking-video'

  // Inactive submit state: only when arrow glyph + not active. Matches
  // the prior `[data-submit-state="disabled"]` styling — transparent
  // bg, no border, no shadow, scale 0.85, arrow tinted #D3D3D3.
  const isInactiveSubmit = showArrow && !submitActive
  const orbBg = isInactiveSubmit ? 'transparent' : '#0E0E0E'
  const orbBorder = isInactiveSubmit ? '1px solid transparent' : '1px solid #000'
  const orbShadow = isInactiveSubmit
    ? 'none'
    : '0px 0px 1px 0px rgba(0,0,0,0.08), 0px 4px 16px 0px rgba(0,0,0,0.12)'
  const inactiveScale = isInactiveSubmit ? 0.85 : 1
  // Hover only scales up when interactive AND not inactive AND not
  // compact (vendor's compact submit doesn't react to hover either).
  const hoverScale = hovered && isInteractive && !isInactiveSubmit && !compact ? 1.048 : 1
  // Compact: vendor shrinks the active submit to 0.857 + nudges
  // translate(-2,-1) when the variants counter is hovered. Composed on
  // top of the centering translate via additional translate; multiplies
  // with the inactive/hover scales so all three play together cleanly.
  const compactScale = compact ? 0.857 : 1
  // Dismissing scale shrinks the orb during the 'cancelling' state so
  // it visibly retreats while traveling up with the closing gap. The
  // transform transition extends to 600ms only while dismissing, so
  // the scale runs longer than the opacity fade — the orb fully fades
  // out while still continuing to shrink.
  const dismissingScale = dismissing ? 0.65 : 1
  const finalScale = inactiveScale * hoverScale * compactScale * dismissingScale
  const compactNudge = compact ? 'translate(-2px, -1px)' : ''
  const transformDuration = dismissing ? 600 : 300

  return (
    <div
      onClick={onClick}
      onMouseEnter={() => !disableHover && setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      style={{
        position: 'fixed',
        top: y,
        left: x,
        width: 42,
        height: 42,
        borderRadius: 30,
        background: orbBg,
        border: orbBorder,
        boxShadow: orbShadow,
        cursor: isInteractive ? 'pointer' : 'default',
        overflow: 'hidden',
        // CSS transitions on `left`, `transform`, `background`, `border`,
        // `opacity`. `left` slides for state changes (closed slot ⇄
        // submit position ⇄ thinking center). `top` tracks anchor
        // instantly. Shell properties dissolve in 300ms. Opacity fades
        // 160ms in lockstep with the closed-row's proximity gate.
        transform: `translate(-50%, -50%) ${compactNudge} scale(${finalScale})`,
        opacity: visible ? 1 : 0,
        transition:
          `left 500ms cubic-bezier(0.22, 1.15, 0.36, 1), transform ${transformDuration}ms cubic-bezier(0.22, 1, 0.36, 1), background 300ms cubic-bezier(0.22, 1, 0.36, 1), border-color 300ms cubic-bezier(0.22, 1, 0.36, 1), box-shadow 300ms cubic-bezier(0.22, 1, 0.36, 1), opacity 160ms cubic-bezier(0.22, 1, 0.36, 1)`,
        zIndex: 51,
        pointerEvents: isInteractive && visible ? 'auto' : 'none',
      }}
      role={onClick ? 'button' : undefined}
      aria-label={
        glyph === 'ai-video'
          ? 'Open generate-section chat'
          : glyph === 'arrow'
          ? 'Submit prompt'
          : 'Generating sections'
      }
    >
      {/* BeaconBgIcon halo — visible when orb shell is dark (active
          states). Hidden when the orb is in its inactive-submit white
          state (the dark radial gradient would look wrong on white). */}
      <div
        aria-hidden
        style={{
          position: 'absolute',
          width: 49,
          height: 49,
          left: '50%',
          top: '50%',
          transform: 'translate(-50%, -50%)',
          opacity: isInactiveSubmit ? 0 : 1,
          transition: 'opacity 300ms cubic-bezier(0.22, 1, 0.36, 1)',
          pointerEvents: 'none',
        }}
      >
        <BeaconBgIcon />
      </div>

      {/* All three glyphs render simultaneously — opacity drives the
          active one. Cross-fade is 240ms; whichever glyph is now active
          fades in while the prior one fades out at the same time. */}

      {/* AI awake/error video — visible in the 'closed' state */}
      <div
        aria-hidden
        style={{
          position: 'absolute',
          inset: 0,
          opacity: showAIVideo ? 1 : 0,
          transition: 'opacity 300ms cubic-bezier(0.22, 1, 0.36, 1)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          mixBlendMode: 'difference',
          pointerEvents: 'none',
        }}
      >
        <div
          style={{
            width: 27,
            height: 27,
            borderRadius: 34,
            overflow: 'hidden',
            transform: 'rotate(45deg)',
            position: 'relative',
          }}
        >
          <video
            key={hovered ? 'error' : 'awake'}
            autoPlay
            loop
            muted
            playsInline
            src={`${aiStatesPath}/${hovered ? 'big_error' : 'big_awake'}.mp4`}
            onLoadedMetadata={(e) => {
              e.currentTarget.playbackRate = AI_VIDEO_PLAYBACK_RATE
            }}
            style={{
              position: 'absolute',
              inset: 0,
              width: '100%',
              height: '100%',
              objectFit: 'cover',
            }}
          />
          <div
            style={{
              position: 'absolute',
              inset: 0,
              background: '#fff',
              mixBlendMode: 'difference',
              pointerEvents: 'none',
            }}
          />
        </div>
      </div>

      {/* Arrow glyph — chat-pill submit indicator (open / open-followup).
          When `submitActive` is false the orb is inactive (white bg) so
          the arrow color flips dark; otherwise white. */}
      <div
        aria-hidden
        style={{
          position: 'absolute',
          top: '50%',
          left: '50%',
          width: 10,
          height: 13,
          transform: 'translate(-50%, -50%)',
          color: isInactiveSubmit ? '#D3D3D3' : '#fff',
          opacity: showArrow ? 1 : 0,
          transition:
            'opacity 300ms cubic-bezier(0.22, 1, 0.36, 1), color 300ms cubic-bezier(0.22, 1, 0.36, 1)',
          pointerEvents: 'none',
          zIndex: 1,
        }}
      >
        <ArrowUpGlyph />
      </div>

      {/* Thinking video — generating state */}
      <div
        aria-hidden
        style={{
          position: 'absolute',
          inset: 0,
          opacity: showThinkingVideo ? 1 : 0,
          transition: 'opacity 300ms cubic-bezier(0.22, 1, 0.36, 1)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          mixBlendMode: 'difference',
          pointerEvents: 'none',
        }}
      >
        <div
          style={{
            width: 27,
            height: 27,
            borderRadius: 19.684,
            overflow: 'hidden',
            transform: 'rotate(45deg)',
            position: 'relative',
          }}
        >
          {!thinkVideoFailed ? (
            <video
              autoPlay
              loop
              muted
              playsInline
              onError={() => setThinkVideoFailed(true)}
              style={{
                position: 'absolute',
                inset: 0,
                width: '100%',
                height: '100%',
                objectFit: 'cover',
              }}
              src="/assets/ai-states/big_think.mp4"
            />
          ) : (
            <div
              style={{
                position: 'absolute',
                inset: 0,
                background: '#000',
                animation: 'gsd-orb-thinking-pulse 1.6s cubic-bezier(0.4, 0, 0.6, 1) infinite',
              }}
            />
          )}
          <div
            style={{
              position: 'absolute',
              inset: 0,
              background: '#fff',
              mixBlendMode: 'difference',
              pointerEvents: 'none',
            }}
          />
        </div>
      </div>

      <style>{`
        @keyframes gsd-orb-thinking-pulse {
          0%   { opacity: 0.6; }
          50%  { opacity: 1; }
          100% { opacity: 0.6; }
        }
      `}</style>
    </div>
  )
}

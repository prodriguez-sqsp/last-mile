import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react'
import { createPortal } from 'react-dom'
import PillChrome from '../GenerateSectionDivider/PillChrome'
import { ArrowUpGlyph, BeaconBgIcon, PlusIcon } from '../GenerateSectionDivider/icons'
import type { Annotation } from './types'

// Follow-up prompts in Preview Mode are flat-priced — half the cost of an
// initial chat-window submission. Exported so the deduction in handleSubmit
// and the visible cost in the orb tooltip can't drift apart.
export const FOLLOWUP_CREDITS = 2

interface BottomChromeProps {
  visible: boolean
  onAllVariants: () => void
  onPrev: () => void
  onNext: () => void
  onAddToPage: () => void
  onSubmit: (text: string) => void
  annotations: Annotation[]
  onChipRemove: (id: string) => void
  isRegenerating: boolean
  // True when a comment modal is open. All bottom-chrome buttons stay
  // active; tapping any of them dismisses the modal (via the modal's
  // own mousedown-outside listener) and proceeds with the action. The
  // center chat cluster (chips + pill + orb) is animated out to give
  // the modal spatial focus.
  hasActiveCommentTarget: boolean
  // True when only a single variant exists (no Prev/Next).
  hasMultipleVariants: boolean
  // When true, the All Variants exit affordance is suppressed (Ask Follow Up
  // re-entry path: there's no carousel to return to since the user already
  // committed to one variant).
  hideAllVariants: boolean
  // When true, hide the ENTIRE left cluster (All Variants + Prev/Next).
  // Used on Raquel's 1-variant flow where there is no carousel to return
  // to and no other variants to page through — the Page (center) + Ask
  // Follow Up (right) clusters remain. Distinct from `hideAllVariants`,
  // which only suppresses the All Variants button while Prev/Next stays.
  hideLeftCluster?: boolean
  // The GSD chat-pill's rect at preview-enter time. The pill morphs from
  // here to its docked position so the user perceives a single pill
  // traveling between the two states.
  pillStartRect: { top: number; left: number; width: number; height: number } | null
}

// Per Figma node 61:4570 + 61:4566 — chrome label-pill base. Shadow is
// applied per-button (Add to Page has it, All Variants does not).
const LABEL_PILL: CSSProperties = {
  display: 'inline-flex',
  alignItems: 'center',
  justifyContent: 'center',
  height: 44,
  borderRadius: 8,
  background: '#FAFAFA',
  color: '#0E0E0E',
  border: '1px solid rgba(14,14,14,0.06)',
  fontFamily: 'Clarkson, "Helvetica Neue", Helvetica, Arial, sans-serif',
  fontSize: 12,
  fontWeight: 500,
  letterSpacing: 0.5,
  lineHeight: '22px',
  textTransform: 'uppercase',
  cursor: 'pointer',
  whiteSpace: 'nowrap',
  transition: 'transform 160ms ease, box-shadow 160ms ease',
}

// Per Figma node 61:4573 + 61:4575 — circular Prev/Next.
const ICON_BTN: CSSProperties = {
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  width: 44,
  height: 44,
  borderRadius: '50%',
  background: '#FAFAFA',
  border: '1px solid rgba(14,14,14,0.06)',
  cursor: 'pointer',
  color: '#0E0E0E',
  padding: 0,
  transition: 'transform 160ms ease, opacity 160ms ease',
}

// Light-gray hover fill — matches the SectionToolbar / AddSection
// button hover treatment so the bottom-row buttons feel consistent.
const HOVER_FILL = 'rgba(0,0,0,0.06)'

export default function BottomChrome({
  visible,
  onAllVariants,
  onPrev,
  onNext,
  onAddToPage,
  onSubmit,
  annotations,
  onChipRemove,
  isRegenerating,
  hasActiveCommentTarget,
  hasMultipleVariants,
  hideAllVariants,
  hideLeftCluster = false,
  pillStartRect,
}: BottomChromeProps) {
  const [text, setText] = useState('')
  const pillWrapRef = useRef<HTMLDivElement>(null)
  // FLIP morph state for the chat pill — translates from pillStartRect to
  // identity (its natural docked position). Captured ONCE on mount; we
  // intentionally do NOT re-run on prop changes so the pill doesn't morph
  // again on Prev/Next or comment-modal toggles.
  const [pillMorph, setPillMorph] = useState<string | null>(null)
  const [pillMorphing, setPillMorphing] = useState(false)

  useLayoutEffect(() => {
    const node = pillWrapRef.current
    if (!node || !pillStartRect) return
    const natural = node.getBoundingClientRect()
    if (natural.width === 0 || natural.height === 0) return
    const dx = pillStartRect.left + pillStartRect.width / 2 - (natural.left + natural.width / 2)
    const dy = pillStartRect.top + pillStartRect.height / 2 - (natural.top + natural.height / 2)
    setPillMorph(`translate(${dx}px, ${dy}px)`)
    setPillMorphing(false)
    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        setPillMorphing(true)
        setPillMorph(null)
      })
    })
    const t = window.setTimeout(() => setPillMorphing(false), 520)
    return () => window.clearTimeout(t)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  useEffect(() => {
    if (!visible) setText('')
  }, [visible])

  const prevNextDisabled = isRegenerating || !hasMultipleVariants
  const commitDisabled = isRegenerating
  const submitActive = !isRegenerating && (text.trim().length > 0 || annotations.length > 0)

  const handleSubmit = () => {
    if (!submitActive) return
    onSubmit(text.trim())
    // Deduct the follow-up's flat cost from the toolbar wallet.
    window.dispatchEvent(new CustomEvent('credit-change', {
      detail: { delta: -FOLLOWUP_CREDITS },
    }))
    setText('')
  }

  const placeholder = isRegenerating
    ? 'Refining…'
    : annotations.length > 0
      ? 'Ask a follow up'
      : 'Select an element to tweak or ask a follow up'

  const node = (
    <>
      {/* Backdrop scrim — flipped version of FloatingBlurScrim. Anchored to
          the bottom of the viewport and tapers OUTward UPward (transparent
          at top, fully blurred at bottom) so the action buttons + pill
          stay legible no matter what's rendered behind. */}
      <div
        aria-hidden="true"
        style={{
          position: 'fixed',
          left: 0,
          right: 0,
          bottom: 0,
          height: 200,
          pointerEvents: 'none',
          zIndex: 79,
          opacity: visible ? 1 : 0,
          transition: 'opacity 240ms ease',
          backdropFilter: 'blur(14px)',
          WebkitBackdropFilter: 'blur(14px)',
          maskImage: 'linear-gradient(to top, black 0%, black 35%, transparent 100%)',
          WebkitMaskImage: 'linear-gradient(to top, black 0%, black 35%, transparent 100%)',
        }}
      />
      <div
        style={{
          position: 'fixed',
          left: 0,
          right: 0,
          bottom: 0,
          zIndex: 80,
          padding: '0 24px 20px',
          display: 'flex',
          // Center-align so the 44px chrome buttons sit vertically centered
          // against the 54px PillChrome — matches the "compliment the
          // action btns inside the chat window" intent.
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 16,
          pointerEvents: 'none',
          opacity: visible ? 1 : 0,
          // Chrome itself fades in (no slide) so the pill's natural rect can
          // be measured against the docked layout for the FLIP morph. The
          // pill's seam-to-dock travel IS the entry animation; the buttons
          // simply fade in alongside.
          transition: 'opacity 240ms ease',
        }}
      >
      {/* Left cluster — All Variants + Prev/Next, grouped per Figma.
          All Variants is suppressed on the Ask Follow Up re-entry path.
          `hideLeftCluster` unmounts the entire cluster (Raquel 1-variant
          flow); a flex spacer replaces it so the centered Add-to-Page +
          right Ask-Follow-Up clusters stay in their natural positions. */}
      {hideLeftCluster ? (
        <div aria-hidden style={{ flex: '0 0 auto', width: 1, height: 1 }} />
      ) : (
        <div style={{ display: 'flex', alignItems: 'center', gap: 12, pointerEvents: 'auto' }}>
          {!hideAllVariants && (
            <HoverButton
              onClick={onAllVariants}
              disabled={isRegenerating}
              baseStyle={{ ...LABEL_PILL, gap: 1, padding: '11px 16px 11px 11px', opacity: 1 }}
            >
              <ChevronLeftIcon />
              <span>All Variants</span>
            </HoverButton>
          )}
          <HoverButton onClick={onPrev} disabled={prevNextDisabled} baseStyle={{ ...ICON_BTN, opacity: 1 }} ariaLabel="Previous variant">
            <ArrowIcon dir="left" />
          </HoverButton>
          <HoverButton onClick={onNext} disabled={prevNextDisabled} baseStyle={{ ...ICON_BTN, opacity: 1 }} ariaLabel="Next variant">
            <ArrowIcon dir="right" />
          </HoverButton>
        </div>
      )}

      {/* Center: PillChrome + submit orb (same chat pill used during variant
          generation, with the variants counter suppressed). Dissolves in
          place when an annotation modal is open so the modal owns the
          spatial focus; reverses on dismiss. */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          flex: '0 0 auto',
          minWidth: 0,
          justifyContent: 'center',
          pointerEvents: hasActiveCommentTarget ? 'none' : 'auto',
          position: 'relative',
          opacity: hasActiveCommentTarget ? 0 : 1,
          transition: 'opacity 220ms ease',
        }}
      >
        <div
          ref={pillWrapRef}
          data-bottom-chrome="1"
          style={{
            position: 'relative',
            transform: pillMorph ?? 'none',
            transition: pillMorphing
              ? 'transform 480ms cubic-bezier(0.22, 1.15, 0.36, 1)'
              : 'none',
            willChange: 'transform',
          }}
        >
          {/* Annotation chip strip — appears just above the pill when comments
              exist. Anchored via absolute so the pill's own height/glow stays
              untouched. Dissolves on regen-start so the focus shifts to the
              thinking orb. */}
          {annotations.length > 0 && (
            <div
              style={{
                position: 'absolute',
                left: 0,
                right: 0,
                bottom: 'calc(100% + 8px)',
                display: 'flex',
                gap: 6,
                overflowX: annotations.length > 3 ? 'auto' : 'visible',
                pointerEvents: isRegenerating ? 'none' : 'auto',
                opacity: isRegenerating ? 0 : 1,
                transform: isRegenerating ? 'translateY(4px)' : 'translateY(0)',
                transition: 'opacity 220ms ease, transform 220ms cubic-bezier(0.22, 1, 0.36, 1)',
              }}
            >
              {annotations.map((a) => (
                <Chip key={a.id} annotation={a} onRemove={() => onChipRemove(a.id)} />
              ))}
            </div>
          )}

          <PillChrome
            visualState={isRegenerating ? 'collapsed' : 'open'}
            value={text}
            onChange={setText}
            onSubmit={handleSubmit}
            placeholder={placeholder}
            submitActive={submitActive}
            hideVariantsCounter
          />

          {/* Submit orb — visually matches PersistentOrb's submit state.
              Active: dark gradient orb with BeaconBgIcon halo + shadow,
              white ArrowUpGlyph. Inactive: transparent bg, no shadow,
              scaled to 0.85, gray glyph, not-allowed cursor on hover.
              Thinking: pill collapses around the orb, arrow swaps for
              the thinking video — matches the initial-generation flow. */}
          <SubmitOrb active={submitActive} onClick={handleSubmit} thinking={isRegenerating} creditTooltip={FOLLOWUP_CREDITS} />
        </div>
      </div>

      {/* Right: Add to Page (no drop shadow — design refinement). */}
      <HoverButton
        onClick={onAddToPage}
        disabled={commitDisabled}
        baseStyle={{
          ...LABEL_PILL,
          gap: 11,
          padding: '11px 11px 11px 16px',
          opacity: 1,
          pointerEvents: 'auto',
        }}
      >
        <span>Add to Page</span>
        <PlusGlyphWrap />
      </HoverButton>
      </div>
    </>
  )

  return createPortal(node, document.body)
}

function Chip({ annotation, onRemove }: { annotation: Annotation; onRemove: () => void }) {
  const truncatedLabel = annotation.target.label.length > 14
    ? annotation.target.label.slice(0, 12) + '…'
    : annotation.target.label
  return (
    <div
      title={`${annotation.target.label}: ${annotation.comment}`}
      style={{
        display: 'flex',
        alignItems: 'center',
        gap: 4,
        height: 28,
        padding: '0 6px 0 10px',
        background: '#0072f0',
        color: '#fff',
        borderRadius: 999,
        fontSize: 12,
        fontWeight: 600,
        whiteSpace: 'nowrap',
        boxShadow: '0 4px 14px -4px rgba(0, 114, 240, 0.45)',
      }}
    >
      <span>{annotation.number}. {truncatedLabel}</span>
      <button
        type="button"
        onClick={(e) => {
          e.stopPropagation()
          onRemove()
        }}
        aria-label={`Remove comment ${annotation.number}`}
        style={{
          width: 18,
          height: 18,
          borderRadius: '50%',
          border: 'none',
          background: 'rgba(255,255,255,0.18)',
          color: '#fff',
          cursor: 'pointer',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          padding: 0,
          fontSize: 11,
          lineHeight: 1,
        }}
      >
        ×
      </button>
    </div>
  )
}

// Figma node 61:4194 — chevron used in the All Variants pill. 7.5×10 inside
// a 22×22 container, centered.
function ChevronLeftIcon() {
  return (
    <div style={{ width: 22, height: 22, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }} aria-hidden>
      <svg width="7.5" height="10" viewBox="0 0 8 10" fill="none">
        <path d="M6.5 1L1.5 5L6.5 9" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    </div>
  )
}

// Figma nodes 61:4574 / 61:4576 — left/right arrows for the circular nav
// buttons. ~14×16 inside the 22×22 container.
function ArrowIcon({ dir }: { dir: 'left' | 'right' }) {
  const d = dir === 'left'
    ? 'M14.5 8H1.5M1.5 8L7 2.5M1.5 8L7 13.5'
    : 'M1.5 8H14.5M14.5 8L9 2.5M14.5 8L9 13.5'
  return (
    <div style={{ width: 22, height: 22, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }} aria-hidden>
      <svg width="16" height="14" viewBox="0 0 16 16" fill="none">
        <path d={d} stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    </div>
  )
}

// Figma node 1:3148 — Rosetta Plus glyph wrapped in its 16×16 container per
// the Add to Page spec.
function PlusGlyphWrap() {
  return (
    <div style={{ width: 16, height: 16, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, color: '#0E0E0E' }} aria-hidden>
      <div style={{ width: 12, height: 12 }}>
        <PlusIcon />
      </div>
    </div>
  )
}

// Submit-state orb — visual contract mirrors PersistentOrb's submit state so
// the affordance reads as the same primitive the user saw at the seam.
//   Active   : dark shell + halo + white ArrowUpGlyph + shadow.
//   Inactive : transparent + scaled-down + gray glyph + not-allowed cursor.
//   Thinking : dark shell + halo + thinking-video glyph (pulse fallback).
//              Triggered on submit during in-place regen — the pill
//              collapses around it (visualState='collapsed') so the orb
//              becomes the focal "Refining…" indicator.
function SubmitOrb({
  active,
  onClick,
  thinking = false,
  creditTooltip,
}: { active: boolean; onClick: () => void; thinking?: boolean; creditTooltip?: number | null }) {
  const [hovered, setHovered] = useState(false)
  const [thinkVideoFailed, setThinkVideoFailed] = useState(false)
  const isDark = active || thinking
  const orbBg = isDark ? '#0E0E0E' : 'transparent'
  const orbBorder = isDark ? '1px solid #000' : '1px solid transparent'
  const orbShadow = isDark
    ? '0px 0px 1px 0px rgba(0,0,0,0.08), 0px 4px 16px 0px rgba(0,0,0,0.12)'
    : 'none'
  const inactiveScale = isDark ? 1 : 0.85
  const hoverScale = hovered && active && !thinking ? 1.048 : 1
  const finalScale = inactiveScale * hoverScale
  const tooltipVisible = creditTooltip != null && hovered && active && !thinking
  return (
    <>
    <button
      type="button"
      onClick={() => active && !thinking && onClick()}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      aria-label={thinking ? 'Generating refinement' : 'Submit'}
      style={{
        position: 'absolute',
        right: 6,
        bottom: 6,
        width: 42,
        height: 42,
        borderRadius: 30,
        background: orbBg,
        border: orbBorder,
        boxShadow: orbShadow,
        cursor: thinking ? 'default' : (active ? 'pointer' : 'not-allowed'),
        overflow: 'hidden',
        padding: 0,
        transform: `scale(${finalScale})`,
        transition:
          'background 300ms cubic-bezier(0.22, 1, 0.36, 1), border-color 300ms cubic-bezier(0.22, 1, 0.36, 1), box-shadow 300ms cubic-bezier(0.22, 1, 0.36, 1), transform 300ms cubic-bezier(0.22, 1, 0.36, 1)',
        zIndex: 4,
      }}
    >
      <div
        aria-hidden
        style={{
          position: 'absolute',
          width: 49,
          height: 49,
          left: '50%',
          top: '50%',
          transform: 'translate(-50%, -50%)',
          opacity: isDark ? 1 : 0,
          transition: 'opacity 300ms cubic-bezier(0.22, 1, 0.36, 1)',
          pointerEvents: 'none',
        }}
      >
        <BeaconBgIcon />
      </div>
      {/* Arrow glyph — submit affordance. Cross-fades out when thinking. */}
      <div
        aria-hidden
        style={{
          position: 'absolute',
          top: '50%',
          left: '50%',
          width: 10,
          height: 13,
          transform: 'translate(-50%, -50%)',
          color: active ? '#FFFFFF' : '#D3D3D3',
          opacity: thinking ? 0 : 1,
          transition: 'color 300ms cubic-bezier(0.22, 1, 0.36, 1), opacity 240ms ease',
          pointerEvents: 'none',
          zIndex: 1,
        }}
      >
        <ArrowUpGlyph />
      </div>
      {/* Thinking video — generating state. Mirrors PersistentOrb's
          thinking-video treatment so the "refining" cue reads as the
          same primitive across initial-gen and in-place regen. */}
      <div
        aria-hidden
        style={{
          position: 'absolute',
          inset: 0,
          opacity: thinking ? 1 : 0,
          transition: 'opacity 300ms cubic-bezier(0.22, 1, 0.36, 1)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          mixBlendMode: 'difference',
          pointerEvents: 'none',
          zIndex: 2,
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
              style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover' }}
              src="/assets/ai-states/big_think.mp4"
            />
          ) : (
            <div
              style={{
                position: 'absolute',
                inset: 0,
                background: '#000',
                animation: 'bottom-chrome-thinking-pulse 1.6s cubic-bezier(0.4, 0, 0.6, 1) infinite',
              }}
            />
          )}
          <div style={{ position: 'absolute', inset: 0, background: '#fff', mixBlendMode: 'difference', pointerEvents: 'none' }} />
        </div>
      </div>
      <style>{`
        @keyframes bottom-chrome-thinking-pulse {
          0%   { opacity: 0.6; }
          50%  { opacity: 1; }
          100% { opacity: 0.6; }
        }
      `}</style>
    </button>
    {/* Credit-cost tooltip — sibling of the orb so it isn't clipped by the
        button's `overflow: hidden`. Mirrors SubmitTooltip's visual treatment
        (#0E0E0E pill, 8px radius, 12px Clarkson, 3px gap between glyph and
        count) so the chat-pill main-window tooltip and the preview-mode
        follow-up tooltip read as one design language. Anchored to the orb's
        right edge with the same 11px gap. */}
    {creditTooltip != null && (
      <div
        aria-hidden
        style={{
          position: 'absolute',
          right: -54,
          bottom: 12,
          display: 'inline-flex',
          alignItems: 'center',
          gap: 3,
          padding: '7px 11px',
          background: '#19203B',
          borderRadius: 8,
          color: '#E7E7E7',
          fontFamily: 'Clarkson, "Helvetica Neue", Helvetica, Arial, sans-serif',
          fontSize: 12,
          lineHeight: 'normal',
          whiteSpace: 'nowrap',
          userSelect: 'none',
          pointerEvents: 'none',
          opacity: tooltipVisible ? 1 : 0,
          transform: tooltipVisible ? 'translateX(0)' : 'translateX(-4px)',
          transition:
            tooltipVisible
              ? 'opacity 200ms cubic-bezier(0.22, 1, 0.36, 1) 0ms, transform 250ms cubic-bezier(0.22, 1.15, 0.36, 1) 0ms'
              : 'opacity 200ms cubic-bezier(0.22, 1, 0.36, 1) 120ms, transform 250ms cubic-bezier(0.22, 1.15, 0.36, 1) 120ms',
          zIndex: 5,
        }}
      >
        <svg width="16" height="16" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden>
          <defs>
            <linearGradient id="follow-credit-grad" x1="0" y1="16" x2="16" y2="4" gradientUnits="userSpaceOnUse">
              <stop stopColor="#88BCD8" />
              <stop offset="0.964" stopColor="#F3FFC1" />
            </linearGradient>
          </defs>
          <g transform="translate(1 1)">
            <circle cx="7" cy="7" r="6.25" stroke="#FAFAFA" strokeWidth="1.5" />
            <circle cx="7" cy="7" r="6.25" stroke="url(#follow-credit-grad)" strokeOpacity="0.3" strokeWidth="1.5" />
          </g>
          <g transform="translate(4.4143 4.4143)">
            <path d="M3.40903 0.823091C3.50664 0.725561 3.66493 0.72556 3.76254 0.823091L6.34848 3.40903C6.44601 3.50664 6.44601 3.66493 6.34848 3.76254L3.76254 6.34848C3.66493 6.44601 3.50664 6.44601 3.40903 6.34848L0.823091 3.76254C0.725561 3.66493 0.72556 3.50664 0.823091 3.40903L3.40903 0.823091Z" stroke="#FAFAFA" strokeWidth="1.5" />
            <path d="M3.40903 0.823091C3.50664 0.725561 3.66493 0.72556 3.76254 0.823091L6.34848 3.40903C6.44601 3.50664 6.44601 3.66493 6.34848 3.76254L3.76254 6.34848C3.66493 6.44601 3.50664 6.44601 3.40903 6.34848L0.823091 3.76254C0.725561 3.66493 0.72556 3.50664 0.823091 3.40903L3.40903 0.823091Z" stroke="url(#follow-credit-grad)" strokeOpacity="0.3" strokeWidth="1.5" />
          </g>
        </svg>
        <span style={{ fontWeight: 500, fontVariantNumeric: 'tabular-nums', fontFeatureSettings: '"tnum"' }}>
          {creditTooltip}
        </span>
      </div>
    )}
    </>
  )
}

// Shared hover wrapper for the bottom-row label + icon buttons. Adds a
// light gray fill on hover (matching SectionToolbar / AddSection
// button behavior). Disabled state suppresses the hover so it doesn't
// look interactive. Inset overlay preserves the button's original
// border-radius / border treatment.
function HoverButton({
  onClick,
  disabled,
  baseStyle,
  ariaLabel,
  children,
}: {
  onClick: () => void
  disabled?: boolean
  baseStyle: CSSProperties
  ariaLabel?: string
  children: ReactNode
}) {
  const [hovered, setHovered] = useState(false)
  return (
    <button
      type="button"
      onClick={() => !disabled && onClick()}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      disabled={disabled}
      aria-label={ariaLabel}
      style={{
        ...baseStyle,
        position: 'relative',
        overflow: 'hidden',
        cursor: disabled ? 'not-allowed' : 'pointer',
      }}
    >
      <span
        aria-hidden
        style={{
          position: 'absolute',
          inset: 0,
          background: HOVER_FILL,
          opacity: hovered && !disabled ? 1 : 0,
          transition: 'opacity 0.15s ease',
          pointerEvents: 'none',
          borderRadius: 'inherit',
          zIndex: 0,
        }}
      />
      {/* Children stay as direct flex children of the button so gap +
          alignment from baseStyle (LABEL_PILL / ICON_BTN) keep working.
          Wrap each label/icon in a span with z-index:1 so the hover
          fill sits behind. */}
      <span style={{ position: 'relative', zIndex: 1, display: 'inline-flex', alignItems: 'center', gap: 'inherit' }}>
        {children}
      </span>
    </button>
  )
}

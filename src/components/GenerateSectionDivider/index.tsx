import React, { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import type { IdeaItem, PipelinePhase } from '../../hooks/useIdeaGeneration'
import AddSectionButton from './AddSectionButton'
import PersistentOrb, { type OrbGlyph } from './PersistentOrb'
import PillChrome, { type PillChromeHandle, CREDITS_PER_VARIANT } from './PillChrome'
import { GENERATE_SECTION_DIVIDER_KEYFRAMES } from './keyframes'
import VariantsCounter, { VARIANTS_COUNTER_CSS } from '../VariantsCounter'
import SubmitTooltip, { SUBMIT_TOOLTIP_CSS } from '../SubmitTooltip'

const KEYFRAMES_STYLE_ID = 'gsd-keyframes'
const COUNTER_TOOLTIP_STYLE_ID = 'gsd-counter-tooltip-styles'

/** Default initial variant count (matches existing App.tsx default). */
const DEFAULT_VARIANT_COUNT = 3

const PLACEHOLDER_INITIAL = 'Make it real'
const PLACEHOLDER_FOLLOWUP = 'Preview a variant or ask a follow-up'

const COLLAPSE_DURATION_MS = 500
const UNFURL_DURATION_MS = 500

// Approximate horizontal offset from the anchor to the AI icon's
// position in the closed-state row. The row is [AddSectionButton, gap
// 16, Orb], centered on the anchor. AddSectionButton is ≈155 wide; the
// row is therefore ≈213 wide, offset of orb center from row center is
// ≈+85 (we measured +73 earlier with smaller AddSection — using a
// slightly larger offset here to be safe; we capture exact rect at
// click anyway). NOT used for the click-time computation; only for the
// CSS-driven slide between thinking-center and follow-up-right.
const SUBMIT_OFFSET_FROM_ANCHOR_X = 253
/** Pre-measure fallback offset for the closed-state row's right slot —
 *  rough estimate of AddSectionButton width (155) + gap (16) + slot
 *  width / 2 (21) - row half-width. Used only on the very first render
 *  before useLayoutEffect measures the actual slot rect. */
const CLOSED_ROW_ORB_OFFSET_X = 85

type ChatStateStatus =
  | 'closed'
  | 'opening'
  | 'open'
  | 'closing'
  | 'collapsing'
  | 'thinking'
  | 'reopening'
  | 'open-followup'
  // External cancel during generation. Orb stays centered at the seam
  // (no slide-right), traveling up as the section gap collapses, then
  // fades out in place. After fade, state goes 'closed' with proximity
  // gate briefly suppressed so the chat doesn't flicker back on if the
  // user's cursor is hovering the seam.
  | 'cancelling'

type ChatState = { status: ChatStateStatus }

export interface GenerateSectionDividerProps {
  generating: boolean
  phase: PipelinePhase
  anchor: { x: number; y: number } | null
  onPromptSubmit: (prompt: string) => void
  onAddSectionClick?: (e: React.MouseEvent) => void
  ideas?: IdeaItem[]
  ideaError?: string | null
  aiStatesPath?: string
  /** Variant count — owned by parent so the same value flows to the
   *  pipeline (per plan §3.2). When omitted, the divider manages it
   *  internally (test page / standalone). */
  variantCount?: number
  onVariantCountChange?: (next: number) => void
  /** Items rendered in the chat-pill's `+` (attach context) dropdown.
   *  When omitted, a sample set is used (test page). When integrated
   *  into App.tsx the parent passes the same items it pipes into the
   *  AddSection menu (Site assets / Custom collection / Store inventory). */
  attachMenuItems?: Array<{ label: string; action: () => void; icon?: React.ReactNode; border?: boolean }>
  /** When provided, the orb / pill / closed-row read their `top` and
   *  `left` from `var(--{anchorVarPrefix}-anchor-y)` and `…-anchor-x`
   *  on `document.body` instead of from the static `anchor` prop. This
   *  lets the parent update positions with sub-frame latency by
   *  writing CSS variables directly in a scroll listener — no React
   *  rerender is needed. The `anchor` prop is still required for
   *  initial mount + state-machine logic that needs to read the value. */
  anchorVarPrefix?: string
  /** Distance threshold (in CSS pixels) for showing the closed-state
   *  row. When the user's mouse is within this many pixels of the
   *  anchor's Y coord, AddSection + the AI orb fade in. Outside the
   *  threshold, they fade out. Set to `Infinity` (default) to always
   *  show. */
  closedProximityThreshold?: number
  /** Fires when the chat enters or leaves an open state (open /
   *  open-followup). Lets the parent drive sibling UI like the
   *  starter-suggestion chip row, which should only surface while
   *  the chat is awaiting input — not during transitions or
   *  generation. */
  onChatOpenChange?: (open: boolean) => void
  /** When this flips false → true while the orb is in `thinking`,
   *  fire the same `thinking → reopening` transition that the
   *  pipeline `phase === 'complete'` signal triggers — but earlier,
   *  driven by the parent. Used to wake the chat into follow-up
   *  state once the sections have split open and the action has
   *  moved into the gap (questions / thumbnails). The orb sheds its
   *  thinking pose and becomes a chat affordance again — ready for
   *  the user to type an alternative prompt without waiting for the
   *  current generation to finish.
   *
   *  Edge-detection on `generating` keeps the resulting
   *  `open-followup` from being immediately collapsed: while
   *  `generating` stays true across the reopen, the open→collapsing
   *  trigger only fires on the next `generating` rising edge (i.e.,
   *  a fresh submit from the follow-up pill). */
  requestFollowupReopen?: boolean
  /** Placeholder for the textarea when in `open-followup` triggered by
   *  `requestFollowupReopen`. Default placeholder for the natural
   *  post-completion case remains "Preview a variant or ask a
   *  follow-up". */
  followupPlaceholder?: string
  /** When true, suppress the click-outside / Esc dismiss that normally
   *  fires in `open` / `open-followup` states. Used during the
   *  clarifying-questions step so picking an answer (a click on a row
   *  inside the gap, OUTSIDE the pill) doesn't close the pill — the
   *  user still needs it for the "Craft something else" escape. */
  suppressDismiss?: boolean
  /** Parent-driven "collapse the pill back to thinking pose" signal.
   *  When this flips false → true while chatState is in any open-ish
   *  state (opening / open / reopening / open-followup), the GSD
   *  transitions to 'collapsing' (which times out into 'thinking').
   *  Distinct from the natural collapse triggered by `generating`'s
   *  rising edge — that only fires when generation STARTS from an
   *  open state, but the Raquel single-output flow opens the pill
   *  during clarifying via `requestFollowupReopen` while generation
   *  is already underway, so no rising edge fires when the
   *  questionnaire completes and the shimmer takes over. This prop
   *  bridges that gap: the parent sets it true when it wants the orb
   *  back at thinking pose without a full 'cancelling' dismiss (which
   *  would fade the orb out and bounce the closed-row in). */
  requestCollapse?: boolean
}

/**
 * Orchestrator for the local Generate Section experience.
 *
 * Persistent-orb architecture: ONE `<PersistentOrb>` DOM node lives
 * across all chat states. Its `x` slides between state-positions; its
 * `glyph` cross-fades between AI-video / arrow / thinking-video. The
 * `<PillChrome>` is a separate element that grows / shrinks around it.
 *
 * Position table (orb X relative to `anchor.x`):
 *   closed         → +closedOrbX (right slot of the closed-state row)
 *   opening        → +SUBMIT_OFFSET (slides right from closedOrbX)
 *   open           → +SUBMIT_OFFSET (right edge of 560-wide pill)
 *   collapsing     → 0 (slides leftward back to anchor center)
 *   thinking       → 0 (centered at anchor)
 *   reopening      → +SUBMIT_OFFSET (slides rightward from anchor)
 *   open-followup  → +SUBMIT_OFFSET (steady, like 'open')
 *
 * Pill chrome width:
 *   closed                                           → not rendered
 *   opening / open / open-followup / reopening       → 560
 *   collapsing / thinking                            → 54 (also opacity 0)
 */
export default function GenerateSectionDivider({
  generating,
  phase,
  anchor,
  onPromptSubmit,
  onAddSectionClick,
  aiStatesPath,
  variantCount: variantCountProp,
  onVariantCountChange,
  attachMenuItems,
  anchorVarPrefix,
  closedProximityThreshold = Infinity,
  onChatOpenChange,
  requestFollowupReopen = false,
  followupPlaceholder,
  suppressDismiss = false,
  requestCollapse = false,
}: GenerateSectionDividerProps) {
  const [chatState, setChatState] = useState<ChatState>({ status: 'closed' })
  const [promptValue, setPromptValue] = useState('')
  const pillRef = useRef<PillChromeHandle>(null)
  const closedRowRef = useRef<HTMLDivElement>(null)
  // Variant count: prop-controlled when integrated into App, internally
  // managed when standalone (test page).
  const [internalVariantCount, setInternalVariantCount] = useState(DEFAULT_VARIANT_COUNT)
  const variantCount = variantCountProp ?? internalVariantCount
  const setVariantCount = (next: number) => {
    if (onVariantCountChange) onVariantCountChange(next)
    else setInternalVariantCount(next)
  }
  // Hover states for VariantsCounter + SubmitTooltip visibility logic.
  // The orb is rendered OUTSIDE PillChrome so its hover state must live
  // here at the orchestrator (lifted via PersistentOrb's onHoverChange).
  // counterHovered drives the orb's `compact` prop (vendor's 0.857
  // submit shrink when the counter is hovered).
  const [orbHovered, setOrbHovered] = useState(false)
  const [counterHovered, setCounterHovered] = useState(false)
  // Effective submit-active — false during chip-hover ghost-typing
  // even though `promptValue` is non-empty. PillChrome is the source
  // of truth (it watches the textarea's `data-ghosted` attribute).
  const [effectiveSubmitActive, setEffectiveSubmitActive] = useState(false)
  // Pill's effective height (54 single-line, grows multi-line). Used
  // to offset the orb's Y so it tracks the pill's bottom-right corner
  // as the pill grows — matches the in-pill `+` button at bottom:6.
  const [pillHeight, setPillHeight] = useState(54)
  // Captured at the moment of the AI-icon click — the orb's X coord in
  // the closed-state row. Used as the orb's starting X for the slide
  // into the submit position. After dismiss, reset to null.
  const [closedOrbX, setClosedOrbX] = useState<number | null>(null)

  // Mouse-proximity state for closed-row visibility. Tracks distance
  // from the anchor Y. Updated via a single mousemove listener active
  // only when proximity gating is enabled (threshold !== Infinity).
  const [mouseNearSeam, setMouseNearSeam] = useState(false)
  useEffect(() => {
    if (!isFinite(closedProximityThreshold)) {
      setMouseNearSeam(true)
      return
    }
    if (!anchor) return
    const readLiveSeamY = (): number => {
      // Prefer the live CSS variable when the parent is driving it via
      // its scroll listener — that value is sub-frame fresh, while
      // React's `anchor.y` state can be 1–2 frames stale during fast
      // scrolls. Falls back to the React anchor when no var is set.
      if (anchorVarPrefix) {
        const v = getComputedStyle(document.body)
          .getPropertyValue(`--${anchorVarPrefix}-anchor-y`)
          .trim()
        const n = parseFloat(v)
        if (!Number.isNaN(n)) return n
      }
      return anchor.y
    }
    const onMove = (e: MouseEvent) => {
      const dy = Math.abs(e.clientY - readLiveSeamY())
      setMouseNearSeam(dy <= closedProximityThreshold)
    }
    window.addEventListener('mousemove', onMove)
    return () => window.removeEventListener('mousemove', onMove)
  }, [closedProximityThreshold, anchor, anchorVarPrefix])

  // Notify parent when the chat enters/leaves an open-ish state. Used
  // to drive sibling UI like the suggestion-chip row. We include the
  // transitional 'opening' / 'reopening' phases so chips start fading
  // in alongside the pill's unfurl rather than waiting until the
  // 500ms unfurl completes.
  useEffect(() => {
    if (!onChatOpenChange) return
    const isOpen =
      chatState.status === 'open' ||
      chatState.status === 'open-followup' ||
      chatState.status === 'opening' ||
      chatState.status === 'reopening'
    onChatOpenChange(isOpen)
  }, [chatState.status, onChatOpenChange])

  // Inject the keyframes string once into <head>.
  useEffect(() => {
    if (typeof document === 'undefined') return
    if (document.getElementById(KEYFRAMES_STYLE_ID)) return
    const styleEl = document.createElement('style')
    styleEl.id = KEYFRAMES_STYLE_ID
    styleEl.textContent = GENERATE_SECTION_DIVIDER_KEYFRAMES
    document.head.appendChild(styleEl)
  }, [])

  // Inject VariantsCounter + SubmitTooltip CSS once. Plus a bridge rule
  // that surfaces the tooltip when the orb (rendered OUTSIDE the pill
  // wrap) is hovered — driven by `data-submit-hovered="true"` on the
  // wrap, set by JS since `:has(orb:hover)` can't reach the orb across
  // sibling boundaries.
  useEffect(() => {
    if (typeof document === 'undefined') return
    if (document.getElementById(COUNTER_TOOLTIP_STYLE_ID)) return
    const styleEl = document.createElement('style')
    styleEl.id = COUNTER_TOOLTIP_STYLE_ID
    styleEl.textContent = `
      ${VARIANTS_COUNTER_CSS}
      ${SUBMIT_TOOLTIP_CSS}
      .chat-glow-wrap[data-submit-hovered="true"] .submit-tooltip {
        opacity: 1;
        transform: translateX(0);
        transition:
          opacity 200ms cubic-bezier(0.22, 1, 0.36, 1) 0ms,
          transform 250ms cubic-bezier(0.22, 1.15, 0.36, 1) 0ms;
      }
    `
    document.head.appendChild(styleEl)
  }, [])

  // closed → opening → open
  useEffect(() => {
    if (chatState.status !== 'opening') return
    const t = setTimeout(() => setChatState({ status: 'open' }), UNFURL_DURATION_MS)
    return () => clearTimeout(t)
  }, [chatState.status])

  // closing → closed (inverse of opening). After the 500ms inverse
  // animation, finalize: clear textarea, drop closedOrbX so the next
  // open re-measures the slot fresh.
  useEffect(() => {
    if (chatState.status !== 'closing') return
    const t = setTimeout(() => {
      setChatState({ status: 'closed' })
      setPromptValue('')
    }, UNFURL_DURATION_MS)
    return () => clearTimeout(t)
  }, [chatState.status])

  // collapsing → thinking
  useEffect(() => {
    if (chatState.status !== 'collapsing') return
    const t = setTimeout(() => setChatState({ status: 'thinking' }), COLLAPSE_DURATION_MS)
    return () => clearTimeout(t)
  }, [chatState.status])

  // reopening → open-followup
  useEffect(() => {
    if (chatState.status !== 'reopening') return
    const t = setTimeout(() => setChatState({ status: 'open-followup' }), UNFURL_DURATION_MS)
    return () => clearTimeout(t)
  }, [chatState.status])

  // Track previous `generating` so the open→collapsing trigger fires
  // only on a rising edge (a fresh submit), not while `generating` stays
  // true across an externally-driven reopen via `requestFollowupReopen`.
  const prevGeneratingRef = useRef(false)
  // Same for requestFollowupReopen so we only fire the early reopen once
  // per rising edge, not every render while the prop stays true.
  const prevRequestReopenRef = useRef(false)
  // Same for requestCollapse — parent flips it true to force the pill
  // back to thinking pose; we fire the transition only on the rising
  // edge so a steady-state `true` doesn't keep re-entering 'collapsing'.
  const prevRequestCollapseRef = useRef(false)
  // Pipeline-driven transitions.
  useEffect(() => {
    const generatingJustStarted = generating && !prevGeneratingRef.current
    const reopenJustRequested = requestFollowupReopen && !prevRequestReopenRef.current
    const collapseJustRequested = requestCollapse && !prevRequestCollapseRef.current
    prevGeneratingRef.current = generating
    prevRequestReopenRef.current = requestFollowupReopen
    prevRequestCollapseRef.current = requestCollapse

    if (
      generatingJustStarted &&
      (chatState.status === 'open' || chatState.status === 'open-followup')
    ) {
      setChatState({ status: 'collapsing' })
      return
    }
    // Parent-driven collapse: Raquel single-output uses this to push the
    // pill back to thinking pose when the questionnaire finishes and
    // generation begins (no `generating` rising edge fires there — it
    // stayed true straight through clarifying). Covers every open-ish
    // state so the transition is robust to whatever in-flight unfurl
    // animation the pill happened to be in.
    if (
      collapseJustRequested &&
      (chatState.status === 'open' ||
        chatState.status === 'open-followup' ||
        chatState.status === 'opening' ||
        chatState.status === 'reopening')
    ) {
      setChatState({ status: 'collapsing' })
      return
    }
    if (phase === 'complete' && chatState.status === 'thinking') {
      setChatState({ status: 'reopening' })
      return
    }
    // Parent-driven early reopen: the sections have split open, the action
    // has moved into the gap, and the orb is freed up to become a chat
    // affordance again. Fires once on the false→true rising edge.
    if (reopenJustRequested && chatState.status === 'thinking') {
      setChatState({ status: 'reopening' })
      return
    }
    // External cancel: parent stopped generation without completing
    // (e.g., user pressed Esc while generating). Stage the dismissal
    // via 'cancelling' so the orb stays centered, travels up with the
    // collapsing gap, then fades out in place.
    if (
      !generating &&
      phase !== 'complete' &&
      (chatState.status === 'collapsing' || chatState.status === 'thinking')
    ) {
      setChatState({ status: 'cancelling' })
    }
  }, [generating, phase, requestFollowupReopen, requestCollapse, chatState.status])

  // Cancelling lifecycle:
  //   - 0ms (entry): orb starts scaling down 1 → 0.65 while traveling
  //     up with the seam (CSS-var anchor) and gap collapse.
  //   - 100ms: visibility flips false → 160ms opacity fade. Opacity
  //     reaches 0 at 260ms.
  //   - 400ms: chatState → 'closed'. Timing matches SeamRail's
  //     `height 400ms` gap-collapse transition, so the closed-row's
  //     proximity gate re-engages within one rAF of the gap settling.
  //     No proximity-suppression window — the parent now plays a
  //     ~450ms carousel-exit animation before reaching here, which
  //     gives the user ample time to perceive the dismissal.
  const [cancelFadingOut, setCancelFadingOut] = useState(false)
  useEffect(() => {
    if (chatState.status !== 'cancelling') {
      setCancelFadingOut(false)
      return
    }
    const fadeStart = setTimeout(() => setCancelFadingOut(true), 100)
    const close = setTimeout(() => {
      setChatState({ status: 'closed' })
      setPromptValue('')
      setClosedOrbX(null)
      setCancelFadingOut(false)
    }, 400)
    return () => {
      clearTimeout(fadeStart)
      clearTimeout(close)
    }
  }, [chatState.status])

  // Esc / click-outside dismiss — only in open/open-followup states.
  // Sets status='closing' to play the inverse-of-opening animation
  // (orb slides back to slot, pill collapses, glyph cross-fades to
  // ai-video). The closing → closed timeout above finalizes state.
  //
  // `suppressDismiss` opts out of this entirely — used during the
  // clarifying-questions step, where clicks on answer rows would
  // otherwise count as click-outside-the-pill and close the chat the
  // user still needs for the "Craft something else" escape.
  useEffect(() => {
    if (suppressDismiss) return
    if (chatState.status !== 'open' && chatState.status !== 'open-followup') return
    const dismiss = () => setChatState({ status: 'closing' })
    const onMouseDown = (e: MouseEvent) => {
      const rect = pillRef.current?.getBoundingRect()
      if (!rect) return
      const inside =
        e.clientX >= rect.left &&
        e.clientX <= rect.right &&
        e.clientY >= rect.top &&
        e.clientY <= rect.bottom
      if (!inside) dismiss()
    }
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') dismiss()
    }
    document.addEventListener('mousedown', onMouseDown)
    document.addEventListener('keydown', onKeyDown)
    return () => {
      document.removeEventListener('mousedown', onMouseDown)
      document.removeEventListener('keydown', onKeyDown)
    }
  }, [chatState.status, suppressDismiss])

  // Measure the slot's position synchronously on every render while in
  // 'closed' state. useLayoutEffect runs after DOM commit but before
  // paint, so the orb's first paint uses the measured X (not the +253
  // fallback). Re-measures on anchor change + window resize.
  useLayoutEffect(() => {
    if (chatState.status !== 'closed' || !anchor) return
    const measure = () => {
      const slot = closedRowRef.current?.querySelector<HTMLElement>('[data-orb-slot]')
      if (!slot) return
      const rect = slot.getBoundingClientRect()
      const x = rect.left + rect.width / 2
      setClosedOrbX((prev) => (prev !== null && Math.abs(prev - x) < 0.5 ? prev : x))
    }
    measure()
    window.addEventListener('resize', measure)
    return () => window.removeEventListener('resize', measure)
  }, [chatState.status, anchor])

  // Capture the orb's starting X from the row layout when entering
  // 'opening'. (Already measured by the layout effect above, but we
  // re-measure here too for safety in case the slot moved since.)
  const handleAIIconClick = useCallback(() => {
    if (chatState.status !== 'closed') return
    if (closedRowRef.current && anchor) {
      const slot = closedRowRef.current.querySelector<HTMLElement>('[data-orb-slot]')
      if (slot) {
        const rect = slot.getBoundingClientRect()
        setClosedOrbX(rect.left + rect.width / 2)
      }
    }
    setChatState({ status: 'opening' })
    setTimeout(() => pillRef.current?.focusTextarea(), UNFURL_DURATION_MS + 20)
  }, [chatState.status, anchor])

  const handleSubmit = useCallback(() => {
    if (!promptValue.trim()) return
    // Don't submit during chip-hover ghost-typing — the textarea has
    // ghost text but the user hasn't actually committed it.
    if (!effectiveSubmitActive) return
    if (chatState.status !== 'open' && chatState.status !== 'open-followup') return
    setChatState({ status: 'collapsing' })
    onPromptSubmit(promptValue.trim())
    // Emit credit-change so any future wallet UI can re-subscribe. The
    // toolbar CreditModule was removed in Phase 1.3 — no current listener.
    window.dispatchEvent(new CustomEvent('credit-change', {
      detail: { delta: -variantCount * CREDITS_PER_VARIANT },
    }))
    setPromptValue('')
  }, [promptValue, chatState.status, onPromptSubmit, effectiveSubmitActive, variantCount])

  if (!anchor) return null

  // Computed top/left for the closed row + pill chrome. When CSS vars
  // are wired (parent writes them in a scroll listener), reads come
  // from those at sub-frame latency. Otherwise fall back to the React
  // state-driven `anchor`.
  const seamYStyle = anchorVarPrefix
    ? `var(--${anchorVarPrefix}-anchor-y, ${anchor.y}px)`
    : anchor.y
  const seamXStyle = anchorVarPrefix
    ? `var(--${anchorVarPrefix}-anchor-x, ${anchor.x}px)`
    : anchor.x
  // Orb Y — only offset from the seam when the pill is OPEN and has
  // grown multi-line. The pill is centered on the seam at min height
  // (54), so its bottom-edge buttons sit at `seam + (pillH - 54)/2`.
  // In any other state (closed, thinking, transitions), orb stays
  // anchored at the seam.
  const orbInOpenState =
    chatState.status === 'open' || chatState.status === 'open-followup'
  const orbYOffset = orbInOpenState ? (pillHeight - 54) / 2 : 0
  const orbYStyle = anchorVarPrefix
    ? `calc(var(--${anchorVarPrefix}-anchor-y, ${anchor.y}px) + ${orbYOffset}px)`
    : anchor.y + orbYOffset

  // ── Derive orb X offset (relative to anchor.x) from state ──
  const orbXOffsetForState = (status: ChatStateStatus): number => {
    switch (status) {
      case 'closed':
        return closedOrbX != null ? closedOrbX - anchor.x : CLOSED_ROW_ORB_OFFSET_X
      case 'opening':
      case 'open':
      case 'open-followup':
      case 'reopening':
        return SUBMIT_OFFSET_FROM_ANCHOR_X
      case 'closing':
        // Inverse of opening: slide back to the slot position.
        return closedOrbX != null ? closedOrbX - anchor.x : CLOSED_ROW_ORB_OFFSET_X
      case 'collapsing':
      case 'thinking':
      case 'cancelling':
        // 'cancelling' keeps the orb at the seam center while the gap
        // collapses; we fade opacity in place rather than slide.
        return 0
    }
  }
  const orbXForState = (status: ChatStateStatus): number | string => {
    const offset = orbXOffsetForState(status)
    if (anchorVarPrefix) {
      return `calc(var(--${anchorVarPrefix}-anchor-x, ${anchor.x}px) + ${offset}px)`
    }
    return anchor.x + offset
  }

  const orbGlyphForState = (status: ChatStateStatus): OrbGlyph => {
    switch (status) {
      case 'closed':
        return 'ai-video'
      case 'opening':
        // Already arrow during the slide — the AI-video → arrow
        // cross-fade plays in lockstep with the orb's travel and the
        // shell's dark → inactive (transparent) transition, so the
        // whole thing reads as one continuous motion rather than a
        // shell-swap at the slide's terminus.
        return 'arrow'
      case 'open':
      case 'open-followup':
        return 'arrow'
      case 'closing':
        // Inverse of opening: cross-fade arrow → ai-video. Glyph flip
        // back to ai-video also makes `isInactiveSubmit` false, so the
        // shell transitions inactive → dark gradient as the orb slides
        // home — exact mirror of the opening handoff.
        return 'ai-video'
      case 'collapsing':
      case 'thinking':
      case 'reopening':
      case 'cancelling':
        return 'thinking-video'
    }
  }

  const orbClickForState = (status: ChatStateStatus): (() => void) | undefined => {
    switch (status) {
      case 'closed':
        return handleAIIconClick
      case 'open':
      case 'open-followup':
        return handleSubmit
      default:
        return undefined
    }
  }

  const orbX = orbXForState(chatState.status)
  const orbGlyph = orbGlyphForState(chatState.status)
  const orbClick = orbClickForState(chatState.status)
  const orbDisableHover =
    chatState.status === 'collapsing' ||
    chatState.status === 'thinking' ||
    chatState.status === 'reopening' ||
    chatState.status === 'closing' ||
    chatState.status === 'cancelling'

  const pillVisualState: 'open' | 'collapsed' =
    chatState.status === 'open' ||
    chatState.status === 'open-followup' ||
    chatState.status === 'opening' ||
    chatState.status === 'reopening'
      ? 'open'
      : 'collapsed'

  // The closed-state row (AddSection + orb-slot) is always mounted so
  // its opacity can transition. AddSection should be visible during
  // both 'closed' AND 'closing' — during closing it fades back in
  // EARLY (160ms) so it's visible well before the pill chrome finishes
  // collapsing (which is a 500ms animation). When proximity gating is
  // active and the mouse is far from the seam, the closed-state row
  // also fades — keeping the chat affordances out of the way until
  // the user signals intent by moving toward the seam.
  const baseClosedRowVisible =
    chatState.status === 'closed' || chatState.status === 'closing'
  const proximityVisible =
    chatState.status === 'closing' ||
    mouseNearSeam ||
    !isFinite(closedProximityThreshold)
  const closedRowOpacity = baseClosedRowVisible && proximityVisible ? 1 : 0
  const closedRowPointerEvents =
    chatState.status === 'closed' && proximityVisible ? 'auto' : 'none'

  // AddSection slide-in: a CSS keyframe animation runs once when the
  // wrapper enters 'closing' state. The animation handles BOTH the
  // start position (-28) and the slide to rest (0) — far more
  // reliable than juggling state + transitions across React renders.
  // In any other state the animation is omitted so the button sits at
  // its rest transform.
  const addSectionAnimation =
    chatState.status === 'closing'
      ? 'gsd-add-section-slide-in 300ms cubic-bezier(0.22, 1.15, 0.36, 1) both'
      : 'none'
  // Render pill chrome during 'closing' too so its width can transition
  // 560 → 54 + opacity 1 → 0 (inverse of opening).
  const showPillChrome = chatState.status !== 'closed'

  // Three placeholder cases:
  //   - default open: "Make it real"
  //   - completion-reopen (post-generation follow-up): "Preview a variant…"
  //   - parent-requested reopen (pipeline still running, sections just
  //     split open): the parent's `followupPlaceholder`, e.g. "Craft
  //     something else" — semantically distinct from a completion
  //     follow-up because the current generation hasn't finished yet.
  const placeholder =
    chatState.status === 'open-followup' || chatState.status === 'reopening'
      ? (requestFollowupReopen && followupPlaceholder ? followupPlaceholder : PLACEHOLDER_FOLLOWUP)
      : PLACEHOLDER_INITIAL

  // Portal target: render directly into document.body to bypass any
  // ancestor transforms in the canvas tree. A non-`none` `transform`
  // anywhere up the chain establishes a containing block for our
  // `position: fixed` descendants, which would offset their viewport
  // coords. Document.body is always viewport-relative.
  if (typeof document === 'undefined') return null

  return createPortal(
    <>
      {/* Closed-state row — AddSectionButton + a sized slot where the
          orb visually sits. Always mounted so opacity can transition
          smoothly between states. AddSection fades in early during
          'closing' (200ms) so it's visible well before the pill chrome
          finishes its 500ms collapse. */}
      <div
        ref={closedRowRef}
        style={{
          position: 'fixed',
          top: seamYStyle,
          left: seamXStyle,
          transform: 'translate(-50%, -50%)',
          display: 'flex',
          alignItems: 'center',
          gap: 16,
          zIndex: 50,
          pointerEvents: closedRowPointerEvents,
          whiteSpace: 'nowrap',
          opacity: closedRowOpacity,
          transition: 'opacity 160ms cubic-bezier(0.22, 1, 0.36, 1)',
        }}
      >
        <div
          style={{
            animation: addSectionAnimation,
          }}
        >
          <AddSectionButton onClick={(e) => onAddSectionClick?.(e)} />
        </div>
        <div data-orb-slot style={{ width: 42, height: 42 }} />
      </div>

      {/* Pill chrome — anchored to the seam, grows / shrinks around the
          persistent orb. Doesn't include a submit button. */}
      {showPillChrome && (
        <div
          style={{
            position: 'fixed',
            top: seamYStyle,
            left: seamXStyle,
            transform: 'translate(-50%, -50%)',
            zIndex: 50,
            pointerEvents: 'none',
          }}
        >
          <div style={{ pointerEvents: 'auto' }}>
            <PillChrome
              ref={pillRef}
              visualState={pillVisualState}
              value={promptValue}
              onChange={setPromptValue}
              onSubmit={handleSubmit}
              placeholder={placeholder}
              submitActive={promptValue.trim().length > 0}
              submitHovered={orbHovered}
              variantCount={variantCount}
              onVariantCountChange={setVariantCount}
              onCounterHoverChange={setCounterHovered}
              attachMenuItems={attachMenuItems}
              onEffectiveSubmitActiveChange={setEffectiveSubmitActive}
              onPillHeightChange={setPillHeight}
            />
          </div>
        </div>
      )}

      {/* The PersistentOrb — ONE DOM node, lives across all states.
          Its x coord transitions between state-positions; the glyph
          cross-fades between AI video, submit arrow, and thinking
          video. `compact` triggers the 0.857 shrink when the variants
          counter is hovered (mirroring vendor's submit shrink). */}
      <PersistentOrb
        x={orbX}
        y={orbYStyle}
        glyph={orbGlyph}
        onClick={orbClick}
        aiStatesPath={aiStatesPath}
        disableHover={orbDisableHover}
        submitActive={effectiveSubmitActive}
        compact={
          counterHovered &&
          (chatState.status === 'open' || chatState.status === 'open-followup')
        }
        dismissing={chatState.status === 'cancelling'}
        onHoverChange={setOrbHovered}
        visible={
          // Always visible while the chat is engaged in active states.
          // In 'cancelling', stay visible until the fade-out timer
          // flips `cancelFadingOut` (orb fades over 160ms in place).
          // In 'closed' / 'closing', fade with the AddSection row via
          // the proximity gate.
          chatState.status === 'cancelling'
            ? !cancelFadingOut
            : chatState.status !== 'closed' && chatState.status !== 'closing'
            ? true
            : proximityVisible
        }
      />
    </>,
    document.body,
  )
}

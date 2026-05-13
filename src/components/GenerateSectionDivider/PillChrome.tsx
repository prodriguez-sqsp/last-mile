import React, { useEffect, useImperativeHandle, useRef, useState, useLayoutEffect, forwardRef } from 'react'
import { createPortal } from 'react-dom'
import ChatGlow from './ChatGlow'
import { PlusIcon } from './icons'
import VariantsCounter from '../VariantsCounter'
import SubmitTooltip from '../SubmitTooltip'
import ToolboxDrawer from '../ToolboxDrawer'
import { FaRegImages } from 'react-icons/fa'
import { FiGrid } from 'react-icons/fi'
import { CgShoppingCart } from 'react-icons/cg'

export const CREDITS_PER_VARIANT = 4

interface AttachMenuItem {
  label: string
  action: () => void
  icon?: React.ReactNode
  border?: boolean
}

const CLARKSON = 'Clarkson, "Helvetica Neue", Helvetica, Arial, sans-serif'
const PILL_WIDTH_OPEN = 560
const PILL_WIDTH_COLLAPSED = 54
const PILL_MIN_HEIGHT = 54

export interface PillChromeHandle {
  focusTextarea: () => void
  getBoundingRect: () => DOMRect | null
}

export type PillChromeVisualState = 'collapsed' | 'open'

interface PillChromeProps {
  /** 'collapsed' (54 wide, transparent — invisible) or 'open' (560 wide,
   *  full chrome). Width transitions 500ms via CSS; opacity (white bg +
   *  glow ring + textarea + + button) fades when transitioning between
   *  states so the chrome doesn't pop in/out. */
  visualState: PillChromeVisualState
  /** Controlled textarea value. */
  value: string
  onChange: (next: string) => void
  /** Submit on Enter (no shift). The submit BUTTON is rendered by the
   *  orchestrator as PersistentOrb at the pill's right edge — this
   *  callback wires Enter-key submit and the invisible click-target
   *  zone in the chrome. */
  onSubmit: () => void
  /** Click on the left "+" button — TBD external-context attach feature
   *  (NOT the section picker per Q2 lock-in). No-op stub by default. */
  onAttachClick?: (e: React.MouseEvent) => void
  /** Placeholder text. Two values today:
   *   - "Make it real"  (initial open)
   *   - "Preview a variant or ask a follow-up"  (reopen) */
  placeholder?: string
  /** True when the textarea has non-empty content. Drives a hidden
   *  `[data-submit-state]` marker inside `.chat-glow-wrap`, which the
   *  existing VariantsCounter + SubmitTooltip CSS targets via `:has()`
   *  for visibility / expansion. */
  submitActive?: boolean
  /** True when the orchestrator's PersistentOrb is hovered. Used to
   *  surface the SubmitTooltip even though the orb is rendered outside
   *  the pill wrap (so `:has(orb:hover)` can't reach it). */
  submitHovered?: boolean
  /** Variants stepper count (1-5). */
  variantCount?: number
  onVariantCountChange?: (next: number) => void
  /** Fires when the variants counter is hovered. The orchestrator
   *  forwards this to the PersistentOrb's `compact` prop so the orb
   *  shrinks ~0.857 in lockstep with the counter expanding (mirroring
   *  vendor's hover handoff). */
  onCounterHoverChange?: (hovered: boolean) => void
  /** Items for the `+` attach-context dropdown. When provided, clicking
   *  the `+` button opens a ToolboxDrawer with these items above the
   *  button. When omitted, falls back to a sample set so the test page
   *  is exercisable standalone. */
  attachMenuItems?: AttachMenuItem[]
  /** Fires whenever the *effective* submit-active state changes — i.e.
   *  the textarea has real content AND isn't in `data-ghosted="active"`
   *  ghost-typed state. Lets the orchestrator drive the orb's
   *  `submitActive` so chip-hover ghost-typing doesn't activate the
   *  submit button. */
  onEffectiveSubmitActiveChange?: (active: boolean) => void
  /** Fires when the pill's effective height changes (multi-line auto-
   *  grow). The orchestrator uses this to offset the portaled orb so
   *  it tracks the pill's bottom-right corner as the pill expands,
   *  matching the in-pill `+` button which is anchored at bottom:6. */
  onPillHeightChange?: (height: number) => void
  /** Suppresses the in-pill VariantsCounter. Used by Preview Mode where
   *  the user is refining a single chosen variant — variant count isn't
   *  a meaningful control there. */
  hideVariantsCounter?: boolean
}

/** Default sample items shown in the test page when no `attachMenuItems`
 *  prop is supplied. Mirrors the AddSection menu items in App.tsx. */
const DEFAULT_ATTACH_ITEMS: AttachMenuItem[] = [
  { label: 'Site assets', action: () => console.log('[attach] Site assets'), icon: <FaRegImages size={16} /> },
  { label: 'Custom collection', action: () => console.log('[attach] Custom collection'), icon: <FiGrid size={16} /> },
  { label: 'Store inventory', action: () => console.log('[attach] Store inventory'), icon: <CgShoppingCart size={16} /> },
]

/**
 * The chat-pill chrome — white bg, glow border ring, textarea, and the
 * left `+` (attach-context) button. Sized 560×56 in `open` state, 54×56
 * in `collapsed` state with bg + glow fading to transparent.
 *
 * **Crucially: this component does NOT contain a submit button.** The
 * orchestrator renders a `PersistentOrb` separately at the chrome's
 * right-edge position — that orb is the visible submit affordance and
 * persists across all chat states. Decoupling lets the orb be ONE DOM
 * node animating its `x` across closed → opening → open → ... →
 * thinking → reopening transitions, without ever being unmounted or
 * cross-faded with a sibling.
 *
 * Multi-line auto-grow logic is the same as before (vendor's `B = ce +
 * 17 + 54` rule when scrollHeight > 22). Padding shifts to a 4-edge
 * form when expanded.
 */
const PillChrome = forwardRef<PillChromeHandle, PillChromeProps>(function PillChrome(
  {
    visualState,
    value,
    onChange,
    onSubmit,
    onAttachClick,
    placeholder = 'Make it real',
    submitActive = false,
    submitHovered = false,
    variantCount = 3,
    onVariantCountChange,
    onCounterHoverChange,
    attachMenuItems,
    onEffectiveSubmitActiveChange,
    onPillHeightChange,
    hideVariantsCounter = false,
  },
  ref,
) {
  const taRef = useRef<HTMLTextAreaElement>(null)
  const wrapRef = useRef<HTMLDivElement>(null)
  const [pillHeight, setPillHeight] = useState(PILL_MIN_HEIGHT)
  const [attachHovered, setAttachHovered] = useState(false)
  const [attachMenuOpen, setAttachMenuOpen] = useState(false)
  const resolvedAttachItems = attachMenuItems ?? DEFAULT_ATTACH_ITEMS

  // Track textarea ghost state. App.tsx's chip-hover ghost-typer sets
  // `data-ghosted="active"` directly on the textarea; commit clears it.
  // We mirror this into React state via a MutationObserver so the
  // submit-state marker (and the orchestrator's orb) can treat ghost
  // text as "not really typed" — so hovering a chip doesn't flip the
  // submit affordance to active.
  const [textareaGhosted, setTextareaGhosted] = useState(false)
  useEffect(() => {
    const ta = taRef.current
    if (!ta) return
    const update = () => setTextareaGhosted(ta.dataset.ghosted === 'active')
    update()
    const obs = new MutationObserver(update)
    obs.observe(ta, { attributes: true, attributeFilter: ['data-ghosted'] })
    return () => obs.disconnect()
  }, [])
  const effectiveSubmitActive = submitActive && !textareaGhosted
  useEffect(() => {
    onEffectiveSubmitActiveChange?.(effectiveSubmitActive)
  }, [effectiveSubmitActive, onEffectiveSubmitActiveChange])
  useEffect(() => {
    onPillHeightChange?.(pillHeight)
  }, [pillHeight, onPillHeightChange])
  // First-mount "collapsed" override so the pill animates from width
  // 54 → 560 when the orchestrator instantiates it with visualState=
  // 'open'. Without this, the pill would render at 560 directly and no
  // CSS transition would fire.
  const [didMount, setDidMount] = useState(false)
  useEffect(() => {
    const id = requestAnimationFrame(() => setDidMount(true))
    return () => cancelAnimationFrame(id)
  }, [])

  useImperativeHandle(ref, () => ({
    focusTextarea: () => taRef.current?.focus({ preventScroll: true }),
    getBoundingRect: () => wrapRef.current?.getBoundingClientRect() ?? null,
  }))

  const handleChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    onChange(e.target.value)
  }

  // Auto-grow keyed on `value` so chip commits (one-shot value sets
  // via the native setter + dispatched input event) reliably trigger
  // the wrap detection, not just incremental keystrokes. Use the
  // original vendor trick: temporarily set `height: auto` so the
  // textarea reports its natural content height via scrollHeight,
  // then restore. Skip the measurement when the value is empty
  // (avoids the empty-textarea reading 1-line scrollHeight + padding
  // → `contentH > 22` accidentally tripping the multi-line branch in
  // some browsers).
  useEffect(() => {
    const ta = taRef.current
    if (!ta) return
    if (!value) {
      setPillHeight(PILL_MIN_HEIGHT)
      return
    }
    // Measure via a hidden mirror element. Using `scrollHeight` on the
    // live textarea is unreliable because the textarea has
    // `position: absolute; top: 0; bottom: 0; height: 100%` — those
    // constraints make scrollHeight return values that depend on the
    // current visible height (and fight with React's render commit
    // timing). A mirror has no such constraints; its `offsetHeight`
    // equals the natural rendered height for the given width + padding.
    const cs = getComputedStyle(ta)
    const mirror = document.createElement('div')
    mirror.style.cssText = `
      position: absolute;
      visibility: hidden;
      pointer-events: none;
      top: 0;
      left: -9999px;
      width: ${ta.clientWidth}px;
      box-sizing: border-box;
      padding: ${cs.padding};
      font-family: ${cs.fontFamily};
      font-size: ${cs.fontSize};
      font-weight: ${cs.fontWeight};
      line-height: ${cs.lineHeight};
      letter-spacing: ${cs.letterSpacing};
      white-space: pre-wrap;
      word-wrap: break-word;
      overflow-wrap: break-word;
    `
    // Append a trailing newline-equivalent so a value ending in a line
    // break still measures correctly (textarea behavior).
    mirror.textContent = value + '​'
    document.body.appendChild(mirror)
    const naturalHeight = mirror.offsetHeight
    document.body.removeChild(mirror)
    const padY = parseFloat(cs.paddingTop) + parseFloat(cs.paddingBottom)
    const contentH = naturalHeight - padY
    const isMultiLine = contentH > 22
    setPillHeight(isMultiLine ? contentH + 17 + 54 : PILL_MIN_HEIGHT)
    // Re-measure also when `effectiveSubmitActive` flips, because that
    // toggles the textarea's padding-right via CSS (54 → 149) which
    // shrinks the content area and may force previously-fitting text to
    // wrap. Without this dep, ghost-typed text that became 2 lines AFTER
    // the padding switched wouldn't trigger a re-measure.
  }, [value, effectiveSubmitActive])

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      onSubmit()
    }
  }

  // First-frame mount uses 'collapsed' regardless of prop, so the
  // CSS width transition fires when we flip to 'open' on the next frame.
  const isCollapsed = visualState === 'collapsed' || !didMount
  const effectiveHeight = isCollapsed ? PILL_MIN_HEIGHT : pillHeight
  const effectiveWidth = isCollapsed ? PILL_WIDTH_COLLAPSED : PILL_WIDTH_OPEN
  const innerBorderRadius = effectiveHeight > 54 ? 24 : 33
  const borderRadius = effectiveHeight > 54 ? 25 : 34

  return (
    <div
      ref={wrapRef}
      // `.chat-glow-wrap` is the selector the existing VariantsCounter
      // + SubmitTooltip CSS targets via `:has([data-submit-state="active"])`
      // and `:has(.variants-counter:hover)`. Reusing the class lets the
      // existing rules fire as-is. `data-submit-hovered` is a bridge
      // attribute we set from JS so the tooltip can also surface on
      // orb-hover (the orb is rendered outside this wrap). We only set
      // it when submit is ALSO active — the tooltip should never appear
      // while the submit button is in its inactive state.
      className="chat-glow-wrap"
      data-submit-hovered={submitHovered && effectiveSubmitActive ? 'true' : 'false'}
      style={{
        position: 'relative',
        width: effectiveWidth,
        minHeight: PILL_MIN_HEIGHT,
        // overflow: visible so the SubmitTooltip can extend past the
        // pill's right edge.
        overflow: 'visible',
        // Whole chrome fades when collapsed — we don't want a 54-wide
        // white pill peeking out around the orb. Only the orb itself
        // (rendered by the orchestrator) should be visible in collapsed
        // state.
        opacity: isCollapsed ? 0 : 1,
        transition:
          'width 500ms cubic-bezier(0.22, 1.15, 0.36, 1), opacity 280ms cubic-bezier(0.22, 1, 0.36, 1)',
        // pointer-events:none in collapsed state so the invisible pill
        // doesn't block clicks on whatever's at the orb position.
        pointerEvents: isCollapsed ? 'none' : 'auto',
      }}
    >
      {/* Hidden marker that drives the existing CSS visibility rules
          (`:has([data-submit-state="active"])` etc.). NOT a visible
          element — the actual submit affordance is the PersistentOrb
          rendered by the orchestrator. */}
      <div
        data-submit-state={effectiveSubmitActive ? 'active' : 'disabled'}
        aria-hidden
        style={{
          position: 'absolute',
          width: 0,
          height: 0,
          overflow: 'hidden',
          pointerEvents: 'none',
        }}
      />
      <ChatGlow borderRadius={borderRadius} />
      <div
        style={{
          position: 'relative',
          zIndex: 1,
          width: '100%',
          minHeight: PILL_MIN_HEIGHT,
          height: effectiveHeight,
          borderRadius: innerBorderRadius,
          background: '#FAFAFA',
          border: 'none',
          boxShadow:
            '0px 227px 64px 0px rgba(0,0,0,0), 0px 145px 58px 0px rgba(0,0,0,0.01), 0px 82px 49px 0px rgba(0,0,0,0.02), 0px 36px 36px 0px rgba(0,0,0,0.04), 0px 9px 20px 0px rgba(0,0,0,0.05)',
          transition: 'border-radius 0.25s ease, height 0.22s cubic-bezier(0.22, 1, 0.36, 1)',
          overflow: 'hidden',
        }}
      >
        <textarea
          ref={taRef}
          value={value}
          onChange={handleChange}
          onKeyDown={handleKeyDown}
          placeholder={placeholder}
          rows={1}
          style={{
            position: 'absolute',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            width: '100%',
            height: '100%',
            border: 'none',
            background: 'transparent',
            outline: 'none',
            resize: 'none',
            fontFamily: CLARKSON,
            fontWeight: 400,
            fontSize: 15,
            lineHeight: '20px',
            color: '#0E0E0E',
            overflow: 'hidden',
            // Padding rules: top 17 always, right 54 clears the orb's
            // 42px footprint + 6px margin. In single-line state, left
            // 54 clears the `+` button. In multi-line state, the icon
            // tray sits at the bottom and we left-shift the text so it
            // visually aligns with the leftmost icon's glyph (~22px
            // from the pill edge), giving the text a more natural
            // hanging-indent feel rather than starting past the button
            // column. Bottom 54 in multi-line reserves the icon tray.
            padding: effectiveHeight > 54 ? '17px 54px 54px 22px' : '17px 54px',
            margin: 0,
            boxSizing: 'border-box',
          }}
        />
        {/* Left "+" attach-context button — opens a dropdown of items
            (Site assets / Custom collection / Store inventory). Visible
            in single-line state; cross-fades out as the pill grows
            multi-line, where the actions inline directly into the
            bottom tray (see action-button row below). */}
        <button
          type="button"
          // Stop the mousedown so the open ToolboxDrawer's outside-click
          // handler doesn't fire on this button — otherwise it would
          // close the menu, and our subsequent onClick `!open` would
          // immediately re-open it. Click reaches us in the normal path.
          onMouseDown={(e) => e.stopPropagation()}
          onClick={(e) => {
            e.stopPropagation()
            setAttachMenuOpen((open) => !open)
            onAttachClick?.(e)
          }}
          onMouseEnter={() => setAttachHovered(true)}
          onMouseLeave={() => setAttachHovered(false)}
          aria-label="Attach context to prompt"
          aria-haspopup="menu"
          aria-expanded={attachMenuOpen}
          style={{
            position: 'absolute',
            left: 6,
            bottom: 6,
            width: 42,
            height: 42,
            borderRadius: '50%',
            border: 'none',
            background: attachHovered || attachMenuOpen ? 'rgba(0,0,0,0.06)' : 'rgba(0,0,0,0)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            cursor: effectiveHeight > 54 ? 'default' : 'pointer',
            padding: 0,
            color: '#666',
            transform: attachHovered ? 'scale(1.048)' : 'scale(0.9)',
            opacity: effectiveHeight > 54 ? 0 : 1,
            pointerEvents: effectiveHeight > 54 ? 'none' : 'auto',
            transition:
              'background 0.25s cubic-bezier(0.22, 1, 0.36, 1), transform 0.25s cubic-bezier(0.22, 1, 0.36, 1), opacity 200ms cubic-bezier(0.22, 1, 0.36, 1)',
            zIndex: 2,
          }}
        >
          <div
            style={{
              width: 12,
              height: 12,
              transform: attachMenuOpen ? 'rotate(45deg)' : 'rotate(0deg)',
              transition: 'transform 0.25s cubic-bezier(0.22, 1, 0.36, 1)',
            }}
          >
            <PlusIcon />
          </div>
        </button>
        {/* Inline attach-action buttons — appear in the bottom tray when
            the pill grows multi-line. The dropdown's items unfurl
            horizontally: first item starts at left:6 (where the `+`
            button was), each subsequent item shifts +48 (42 button + 6
            gap). Cross-fades with the `+` button. */}
        {resolvedAttachItems.map((item, i) => (
          <InlineAttachButton
            key={item.label}
            item={item}
            index={i}
            active={effectiveHeight > 54}
          />
        ))}
        {/* No submit button here — PersistentOrb is rendered by the
            orchestrator at the right-edge position and serves as the
            visible submit affordance. We add an invisible click-target
            zone where the orb sits so clicks within the pill's right
            edge area still trigger submit (orb is interactive too). */}
        <div
          onClick={onSubmit}
          aria-hidden
          style={{
            position: 'absolute',
            right: 6,
            bottom: 6,
            width: 42,
            height: 42,
            cursor: 'pointer',
            zIndex: 2,
          }}
        />
        {/* VariantsCounter — abs-positioned at right:62 / bottom:10 by
            its own CSS. Mounted INSIDE the inner pill so it shares the
            inner pill's z-index stacking context with the textarea,
            and renders above it (zIndex set on the counter directly).
            The CSS rules drive visibility from the wrap's
            `:has([data-submit-state="active"])` selector. */}
        {!hideVariantsCounter && (
          <div style={{ position: 'absolute', inset: 0, zIndex: 3, pointerEvents: 'none' }}>
            <div style={{ pointerEvents: 'auto' }}>
              <VariantsCounter
                count={variantCount}
                onChange={(n) => onVariantCountChange?.(n)}
                onHoverChange={onCounterHoverChange}
              />
            </div>
          </div>
        )}
      </div>
      {/* Attach-context dropdown — rendered as a sibling of the inner
          pill so it isn't clipped by `overflow: hidden`. Positioned
          relative to the wrap so it tracks the `+` button's location
          (which is at left:6, bottom:6 of the wrap, height 42). The
          + button's top edge sits at `wrap_bottom - 48`; we want the
          dropdown's bottom edge 6px above that → `bottom: 54` from
          wrap bottom. This formula is independent of wrap height, so
          single-line and multi-line both anchor correctly above the
          + button. `onMouseDown: stopPropagation` keeps the
          orchestrator's click-outside dismiss from firing on internal
          clicks. */}
      {attachMenuOpen && (
        <div
          onMouseDown={(e) => e.stopPropagation()}
          style={{
            position: 'absolute',
            // Aligned with the chat window's left edge. The wrapper is
            // at left:0; we override ToolboxDrawer's internal `left:11`
            // (default offset for the editor toolbar use case) below
            // so its card is flush at x=0 too.
            left: 0,
            bottom: 48,
            zIndex: 20,
          }}
        >
          <ToolboxDrawer
            label="Add to prompt"
            origin="bottom"
            items={resolvedAttachItems.map((it) => ({
              ...it,
              action: () => {
                it.action()
                setAttachMenuOpen(false)
              },
            }))}
            onClose={() => setAttachMenuOpen(false)}
            style={{ position: 'relative', top: 'auto', right: 'auto', left: 0 }}
          />
        </div>
      )}
      {/* SubmitTooltip — abs-positioned with left:100% off the wrap's
          right edge. Visible while the orb (data-submit-hovered) OR
          the counter is hovered (existing CSS rule handles the latter,
          our injected bridge rule handles the former). Hidden in Preview
          Mode (hideVariantsCounter) since the credit calculation is
          anchored to variantCount, which isn't meaningful there. */}
      {!hideVariantsCounter && (
        <SubmitTooltip credits={variantCount * CREDITS_PER_VARIANT} label={null} />
      )}
    </div>
  )
})

export default PillChrome

/**
 * Inline attach-action button — one per dropdown item. Renders in the
 * pill's bottom tray when the pill is multi-line, replacing the dropdown
 * popover with a row of always-visible action affordances. Same circular
 * 42×42 footprint and `#666` icon tint as the `+` button so they read as
 * a coherent toolbar.
 */
function InlineAttachButton({
  item,
  index,
  active,
}: {
  item: AttachMenuItem
  index: number
  active: boolean
}) {
  const [hovered, setHovered] = useState(false)
  const [tooltipVisible, setTooltipVisible] = useState(false)
  const [tooltipAnchor, setTooltipAnchor] = useState<{ left: number; top: number } | null>(null)
  const buttonRef = useRef<HTMLButtonElement>(null)
  const tooltipTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null)

  // Re-measure the button's viewport position whenever the tooltip is
  // about to show. The button can move if the page scrolls or the pill
  // unfurls/grows; portal-rendered tooltip needs absolute viewport
  // coordinates to track it.
  useLayoutEffect(() => {
    if (!tooltipVisible) return
    const r = buttonRef.current?.getBoundingClientRect()
    if (r) setTooltipAnchor({ left: r.left + r.width / 2, top: r.top })
  }, [tooltipVisible])

  const onEnter = () => {
    setHovered(true)
    if (tooltipTimerRef.current) clearTimeout(tooltipTimerRef.current)
    tooltipTimerRef.current = setTimeout(() => setTooltipVisible(true), 500)
  }
  const onLeave = () => {
    setHovered(false)
    setTooltipVisible(false)
    if (tooltipTimerRef.current) {
      clearTimeout(tooltipTimerRef.current)
      tooltipTimerRef.current = null
    }
  }

  return (
    <>
      <button
        ref={buttonRef}
        type="button"
        onMouseDown={(e) => e.stopPropagation()}
        onClick={(e) => {
          e.stopPropagation()
          item.action()
        }}
        onMouseEnter={onEnter}
        onMouseLeave={onLeave}
        aria-label={item.label}
        style={{
          position: 'absolute',
          // 38 spacing — buttons' boxes overlap by 4px, but with the
          // default `scale(0.9)` transform the visual circles still
          // have a small gap between them, reading as a tightly-packed
          // cluster.
          left: 6 + index * 38,
          bottom: 6,
          width: 42,
          height: 42,
          borderRadius: '50%',
          border: 'none',
          background: hovered ? 'rgba(0,0,0,0.06)' : 'rgba(0,0,0,0)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          cursor: active ? 'pointer' : 'default',
          padding: 0,
          color: '#666',
          transform: hovered ? 'scale(1.048)' : 'scale(0.9)',
          opacity: active ? 1 : 0,
          pointerEvents: active ? 'auto' : 'none',
          transition:
            'background 0.25s cubic-bezier(0.22, 1, 0.36, 1), transform 0.25s cubic-bezier(0.22, 1, 0.36, 1), opacity 200ms cubic-bezier(0.22, 1, 0.36, 1)',
          zIndex: 2,
        }}
      >
        <div style={{ width: 16, height: 16, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          {item.icon}
        </div>
      </button>
      {/* Delayed hover tooltip — portaled to document.body so it can
          escape the inner pill's `overflow: hidden`. Positioned via
          fixed coords from the button's getBoundingClientRect, captured
          when the tooltip becomes visible. */}
      {typeof document !== 'undefined' && tooltipAnchor && createPortal(
        <span
          role="tooltip"
          aria-hidden={!tooltipVisible}
          style={{
            position: 'fixed',
            left: tooltipAnchor.left,
            top: tooltipAnchor.top - 6,
            transform: `translate(-50%, -100%) translateY(${tooltipVisible ? 0 : 4}px)`,
            background: '#0E0E0E',
            color: '#E7E7E7',
            fontFamily: CLARKSON,
            fontSize: 12,
            fontWeight: 400,
            lineHeight: 'normal',
            padding: '7px 11px',
            borderRadius: 8,
            whiteSpace: 'nowrap',
            opacity: tooltipVisible ? 1 : 0,
            pointerEvents: 'none',
            zIndex: 10000,
            transition: 'opacity 160ms cubic-bezier(0.22, 1, 0.36, 1), transform 200ms cubic-bezier(0.22, 1.15, 0.36, 1)',
          }}
        >
          {item.label}
        </span>,
        document.body,
      )}
    </>
  )
}

import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import type { ButtonPack } from 'site-builder-foundation'
import type { IdeaItem } from '../../hooks/useIdeaGeneration'
import { wrapSrcdoc } from '../IdeaCarousel'
import {
  ELEMENT_INTERACTION_MSG,
  type ElementClickPayload,
} from '../../utils/iframeElementInteraction'
import BottomChrome from './BottomChrome'
import CommentModal from './CommentModal'
import CommentPin from './CommentPin'
import type { Annotation, CommentTarget } from './types'

export interface PreviewModeProps {
  idea: IdeaItem
  position: number
  totalVariants: number
  palette?: string[]
  buttonPack?: ButtonPack
  isRegenerating: boolean
  annotations: Annotation[]
  onAnnotationsChange: (annotations: Annotation[]) => void
  onAllVariants: () => void
  onPrev: () => void
  onNext: () => void
  onAddToPage: () => void
  onRegenerate: (followUpText: string) => void
  // When true, the All Variants button is suppressed in BottomChrome — used
  // for the Ask Follow Up re-entry path where there's no live carousel to
  // return to (the user already committed).
  hideAllVariants?: boolean
  // When true, hides the ENTIRE left cluster (All Variants + Prev/Next).
  // Raquel runs a 1-variant flow with no carousel to return to and no
  // other variants to page through, so all three left-cluster controls
  // are suppressed. Distinct from `hideAllVariants` (which only hides
  // the All Variants pill).
  hideLeftCluster?: boolean
  // The originating variant card's viewport rect, captured at click time.
  // Used to drive the shared-element morph from card → full preview.
  cardRect: { top: number; left: number; width: number; height: number } | null
  // The GSD chat-pill rect at click time, for the pill's FLIP morph from
  // seam → docked.
  pillStartRect: { top: number; left: number; width: number; height: number } | null
  // When true, the parent has signaled exit; we reverse the morph and call
  // onExitComplete once the animation finishes so the parent can unmount us.
  exiting: boolean
  onExitComplete: () => void
  // Measured iframe content height — bubbles up so the parent gap div can
  // size the preview slot to the section's natural height (no dead space
  // below, sections above/below shift naturally per spec).
  onHeightChange: (height: number) => void
}

// Composes a stable pixel rect from the iframe's viewport-relative element rect.
function rectInViewport(
  iframe: HTMLIFrameElement,
  iframeRect: { top: number; left: number; width: number; height: number },
): { top: number; left: number; width: number; height: number } {
  const ifr = iframe.getBoundingClientRect()
  return {
    top: ifr.top + iframeRect.top,
    left: ifr.left + iframeRect.left,
    width: iframeRect.width,
    height: iframeRect.height,
  }
}

export default function PreviewMode({
  idea,
  position,
  totalVariants,
  palette,
  buttonPack,
  isRegenerating,
  annotations,
  onAnnotationsChange,
  onAllVariants,
  onPrev,
  onNext,
  onAddToPage,
  onRegenerate,
  cardRect,
  pillStartRect,
  exiting,
  onExitComplete,
  onHeightChange,
  hideAllVariants = false,
  hideLeftCluster = false,
}: PreviewModeProps) {
  const iframeRef = useRef<HTMLIFrameElement>(null)
  const morphContainerRef = useRef<HTMLDivElement>(null)
  const [activeTarget, setActiveTarget] = useState<CommentTarget | null>(null)
  const [activeRect, setActiveRect] = useState<{ top: number; left: number; width: number; height: number } | null>(null)
  // When non-null, the modal is editing an existing annotation rather
  // than creating a new one. Submit updates the annotation's comment in
  // place; cancel just closes without changes.
  const [editingAnnotationId, setEditingAnnotationId] = useState<string | null>(null)
  // Pin DOM refs keyed by annotation id. The rAF loop writes left/top
  // directly on these elements every frame so pin positions track scroll
  // without going through React state (which was missing frames during
  // canvas scroll due to render-cleanup-restart cycles).
  const pinRefs = useRef<Map<string, HTMLButtonElement | null>>(new Map())
  // Stable register callback so CommentPin's mount/unmount effect doesn't
  // re-run on every parent render and clear the Map mid-frame.
  const registerPin = useCallback((id: string, el: HTMLButtonElement | null) => {
    if (el) pinRefs.current.set(id, el)
    else pinRefs.current.delete(id)
  }, [])
  const [chromeVisible, setChromeVisible] = useState(false)
  // FLIP-style shared-element morph: container starts at the variant card's
  // viewport rect (translated + scaled), then transitions to identity. On
  // exit (parent sets exiting=true) the same transform is re-applied,
  // running the morph in reverse.
  const [morphTransform, setMorphTransform] = useState<string | null>(null)
  const [morphTransitioning, setMorphTransitioning] = useState(false)
  // Measured iframe content height. Initialized to a viewport-friendly
  // placeholder; the real value lands once the iframe paints. Bubbled up
  // via onHeightChange so the parent gap div sizes to the section's
  // natural height — no dead space, sections below shift naturally.
  const [measuredHeight, setMeasuredHeight] = useState(0)

  // During in-place regen the hook clears htmlContent to '' until the
  // new HTML streams in. Snapshot the last non-empty htmlContent so we
  // keep showing the prior section visually while the orb pulses —
  // avoids a blank-iframe flash mid-refinement.
  const lastGoodHtmlRef = useRef('')
  const incomingHtml = idea.htmlContent ?? ''
  const html = incomingHtml || lastGoodHtmlRef.current
  useEffect(() => {
    if (incomingHtml) lastGoodHtmlRef.current = incomingHtml
  }, [incomingHtml])
  const srcDoc = useMemo(() => wrapSrcdoc(html, palette, buttonPack), [html, palette, buttonPack])

  // Slide chrome up shortly after mount; slide back down on exit.
  useEffect(() => {
    if (exiting) {
      setChromeVisible(false)
      return
    }
    const t = window.setTimeout(() => setChromeVisible(true), 60)
    return () => window.clearTimeout(t)
  }, [exiting])

  // Stable refs for cardRect and onExitComplete. Without this, the morph
  // effect's dep array invalidates on every parent render (App.tsx
  // recreates the onExitComplete arrow each render), which would re-apply
  // the entry morph on every Prev/Next click — the "cheesy scale-up"
  // effect. The morph should ONLY fire on initial mount and on `exiting`
  // flip; cardRect is captured at click time and doesn't change after.
  const cardRectRef = useRef(cardRect)
  cardRectRef.current = cardRect
  const onExitCompleteRef = useRef(onExitComplete)
  onExitCompleteRef.current = onExitComplete

  // Compute morph transform from card rect → preview natural rect on enter,
  // and reverse on exit. Uses useLayoutEffect so the initial transform is
  // applied synchronously before paint — no flash of un-morphed iframe.
  useLayoutEffect(() => {
    const node = morphContainerRef.current
    const card = cardRectRef.current
    if (!node || !card) return
    const naturalRect = node.getBoundingClientRect()
    if (naturalRect.width === 0 || naturalRect.height === 0) return
    const dx = card.left - naturalRect.left
    const dy = card.top - naturalRect.top
    const sx = card.width / naturalRect.width
    const sy = card.height / naturalRect.height
    const morphed = `translate(${dx}px, ${dy}px) scale(${sx}, ${sy})`

    if (exiting) {
      setMorphTransitioning(true)
      requestAnimationFrame(() => {
        requestAnimationFrame(() => {
          setMorphTransform(morphed)
        })
      })
      const timer = window.setTimeout(() => {
        onExitCompleteRef.current()
      }, 470)
      return () => window.clearTimeout(timer)
    }

    // Entry morph.
    setMorphTransform(morphed)
    setMorphTransitioning(false)
    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        setMorphTransitioning(true)
        setMorphTransform(null)
      })
    })
    const timer = window.setTimeout(() => {
      setMorphTransitioning(false)
    }, 470)
    return () => window.clearTimeout(timer)
  }, [exiting])

  // Reset measured height when the idea swaps so we don't briefly render the
  // new variant inside the previous one's gap height (which would clamp the
  // measurement to the old size for sections styled with min-height:100vh).
  // Edit-mode activation rides the iframe-ready handshake (the iframe announces
  // when its IIFE has finished attaching listeners), so no manual reset is
  // needed for that path on idea swap.
  useEffect(() => {
    setMeasuredHeight(0)
  }, [idea.id, idea.position])

  // Receive section height from inside the iframe via postMessage. The
  // iframe-side script (IFRAME_ELEMENT_INTERACTION) temporarily zeroes the
  // section's min-height to read true intrinsic scrollHeight, then posts
  // it here. Far more reliable than measuring section.getBoundingClientRect
  // from the host, which would get clamped to the iframe's viewport when
  // sections use min-height:100vh.
  useEffect(() => {
    const iframe = iframeRef.current
    if (!iframe) return
    const onMsg = (e: MessageEvent) => {
      if (!e.data || e.data.type !== ELEMENT_INTERACTION_MSG.SECTION_HEIGHT) return
      if (e.source !== iframe.contentWindow) return
      const h = Number(e.data.height)
      if (!Number.isFinite(h) || h <= 10 || h >= 20000) return
      const ceil = Math.ceil(h)
      setMeasuredHeight(prev => (prev === ceil ? prev : ceil))
    }
    window.addEventListener('message', onMsg)
    return () => window.removeEventListener('message', onMsg)
  }, [idea.id, idea.position])

  // Bubble measured height up so the parent gap div can match.
  useEffect(() => {
    if (measuredHeight > 0) onHeightChange(measuredHeight)
  }, [measuredHeight, onHeightChange])

  // Toggle iframe edit mode on/off + persistent highlight on the
  // currently-targeted element. While the modal is open, edit-mode is
  // off (so hover doesn't repaint outlines) but the selected element
  // keeps its blue ring via the HIGHLIGHT message.
  //
  // Activation uses a handshake: the iframe script posts IFRAME_READY
  // once its IIFE has finished attaching listeners; we reply with the
  // current state. This eliminates the race where host postMessages
  // would arrive before the iframe's message listener was wired up
  // (especially under slow content / parse errors / load-event misses).
  // Refs let the ready handler always read the freshest state without
  // re-binding the listener.
  const isRegeneratingRef = useRef(isRegenerating)
  isRegeneratingRef.current = isRegenerating

  useEffect(() => {
    const handler = (e: MessageEvent) => {
      if (!e.data || e.data.type !== ELEMENT_INTERACTION_MSG.IFRAME_READY) return
      const iframe = iframeRef.current
      const win = iframe?.contentWindow
      if (!iframe || !win || e.source !== win) return
      win.postMessage(
        {
          type: ELEMENT_INTERACTION_MSG.EDIT_MODE,
          active: !activeTargetRef.current && !isRegeneratingRef.current,
        },
        '*',
      )
      win.postMessage(
        {
          type: ELEMENT_INTERACTION_MSG.HIGHLIGHT,
          selector: activeTargetRef.current?.selector ?? null,
        },
        '*',
      )
    }
    window.addEventListener('message', handler)
    return () => window.removeEventListener('message', handler)
  }, [])

  // Post-ready updates — when activeTarget or isRegenerating change AFTER
  // the initial ready handshake, push the new state to the iframe. By
  // this point the iframe's message listener is definitely attached
  // (otherwise we wouldn't have received the ready signal in the first
  // place), so a single post is sufficient.
  useEffect(() => {
    const win = iframeRef.current?.contentWindow
    if (!win) return
    win.postMessage(
      { type: ELEMENT_INTERACTION_MSG.EDIT_MODE, active: !activeTarget && !isRegenerating },
      '*',
    )
    win.postMessage(
      { type: ELEMENT_INTERACTION_MSG.HIGHLIGHT, selector: activeTarget?.selector ?? null },
      '*',
    )
  }, [activeTarget, isRegenerating])

  // Suppress element-click handling for ~250ms after a modal dismiss.
  // Without this, the click that just dismissed the modal (via the
  // iframe-doc mousedown path inside CommentModal) would arrive as a
  // `code-canvas:element-click` message a moment later and immediately
  // re-open the modal — making it look like the dismiss didn't work.
  const dismissedAtRef = useRef(0)

  // Listen for element-click messages from THIS iframe.
  useEffect(() => {
    const handler = (e: MessageEvent) => {
      if (!e.data || e.data.type !== ELEMENT_INTERACTION_MSG.ELEMENT_CLICK) return
      // Suppress immediately after a modal dismiss.
      if (Date.now() - dismissedAtRef.current < 250) return
      const iframe = iframeRef.current
      if (!iframe) return
      // Only accept messages from our preview iframe.
      if (e.source !== iframe.contentWindow) return
      const payload = e.data as ElementClickPayload
      const viewportRect = rectInViewport(iframe, payload.rect)
      // Translate the cursor's iframe-internal viewport coords to HOST
      // viewport coords by adding the iframe's offset in the host. The
      // comment modal is `position: fixed` at the host document level,
      // so it needs host-space coordinates.
      const ifrRect = iframe.getBoundingClientRect()
      const clickPoint = typeof payload.clickX === 'number' && typeof payload.clickY === 'number'
        ? { x: ifrRect.left + payload.clickX, y: ifrRect.top + payload.clickY }
        : undefined
      const target: CommentTarget = {
        selector: payload.selector,
        rect: viewportRect,
        iframeInternalRect: {
          top: payload.rect.top,
          left: payload.rect.left,
          width: payload.rect.width,
          height: payload.rect.height,
        },
        tagName: payload.tagName,
        textContent: payload.textContent,
        className: payload.className,
        label: payload.label,
        schemaField: payload.schemaField,
        clickPoint,
      }
      setActiveTarget(target)
      setActiveRect(viewportRect)
    }
    window.addEventListener('message', handler)
    return () => window.removeEventListener('message', handler)
  }, [])

  // Stable dismiss handler — flips the suppression window so the
  // click that triggered the dismiss can't re-open the modal.
  const handleDismissModal = useCallback(() => {
    dismissedAtRef.current = Date.now()
    setActiveTarget(null)
    setActiveRect(null)
    setEditingAnnotationId(null)
  }, [])

  // Annotations + activeTarget mirrored in refs so the position-update
  // function is stable. Without this, the rAF loop would re-create on
  // every annotation add/remove and miss frames mid-scroll.
  const annotationsRef = useRef(annotations)
  annotationsRef.current = annotations
  const activeTargetRef = useRef(activeTarget)
  activeTargetRef.current = activeTarget

  // Recompute every pin's position relative to the iframe's container.
  // Pins are rendered as `position: absolute` siblings of the iframe
  // (inside the morph container), so their coords are RELATIVE to that
  // container — and they scroll naturally with the canvas content
  // because they're inside the scrolling subtree, not viewport-fixed.
  //
  // The element's iframe-internal `getBoundingClientRect()` returns
  // exactly the offset we need: the element's position within the
  // iframe's own viewport, which equals the element's position within
  // the iframe element's box, which equals the element's position
  // within the morph container (since the iframe fills it).
  const updatePinPositions = useCallback(() => {
    const iframe = iframeRef.current
    const doc = iframe?.contentDocument
    if (!iframe || !doc) return
    const debug = annotationsRef.current.length > 0 && (window as { __pinDebug?: boolean }).__pinDebug
    for (const a of annotationsRef.current) {
      const pin = pinRefs.current.get(a.id)
      if (!pin) {
        if (debug) console.log('[pin]', a.id, 'no pin ref registered')
        continue
      }
      try {
        const el = doc.querySelector(a.target.selector) as HTMLElement | null
        if (!el) {
          pin.style.visibility = 'hidden'
          if (debug) console.log('[pin]', a.id, 'selector miss:', a.target.selector)
          continue
        }
        const r = el.getBoundingClientRect()
        pin.style.visibility = ''
        pin.style.left = `${r.left + r.width / 2}px`
        pin.style.top = `${r.top + r.height / 2}px`
        if (debug) console.log('[pin]', a.id, { selector: a.target.selector, rTop: r.top, rLeft: r.left })
      } catch (err) {
        pin.style.visibility = 'hidden'
        if (debug) console.log('[pin]', a.id, 'querySelector threw:', err)
      }
    }
    const t = activeTargetRef.current
    if (t) {
      try {
        const el = doc.querySelector(t.selector) as HTMLElement | null
        if (el) {
          const r = el.getBoundingClientRect()
          const next = rectInViewport(iframe, { top: r.top, left: r.left, width: r.width, height: r.height })
          setActiveRect((prev) =>
            prev && prev.top === next.top && prev.left === next.left && prev.width === next.width && prev.height === next.height
              ? prev
              : next,
          )
        } else {
          setActiveRect(null)
        }
      } catch {
        setActiveRect(null)
      }
    }
  }, [])

  // rAF loop — runs from PreviewMode mount, not gated on any load
  // signal. The tick bails internally when iframe/doc aren't ready
  // yet, so the loop is "always on" once the component is mounted.
  // Stable deps so the chain isn't cancelled+restarted by parent
  // re-renders.
  useEffect(() => {
    let id = 0
    let cancelled = false
    const tick = () => {
      if (cancelled) return
      updatePinPositions()
      id = requestAnimationFrame(tick)
    }
    id = requestAnimationFrame(tick)
    return () => {
      cancelled = true
      cancelAnimationFrame(id)
    }
  }, [updatePinPositions])

  // Scroll listener — capture mode catches scroll events on any element
  // (canvas scroller, window, anything). Fires synchronously with the
  // scroll, so pins track without frame lag.
  useEffect(() => {
    const handler = () => updatePinPositions()
    window.addEventListener('scroll', handler, { capture: true, passive: true })
    return () => window.removeEventListener('scroll', handler, true)
  }, [updatePinPositions])

  const handleSubmitComment = (comment: string) => {
    if (editingAnnotationId) {
      // Edit-existing path: update the annotation's comment in place.
      onAnnotationsChange(
        annotations.map((a) =>
          a.id === editingAnnotationId ? { ...a, comment } : a,
        ),
      )
      setEditingAnnotationId(null)
      setActiveTarget(null)
      setActiveRect(null)
      return
    }
    if (!activeTarget) return
    const nextNumber = annotations.length === 0 ? 1 : Math.max(...annotations.map((a) => a.number)) + 1
    const next: Annotation = {
      id: `ann-${Date.now()}-${nextNumber}`,
      number: nextNumber,
      target: activeTarget,
      comment,
    }
    onAnnotationsChange([...annotations, next])
    setActiveTarget(null)
    setActiveRect(null)
  }

  // Open the modal for editing an existing annotation. Pre-fills the
  // input with the saved comment and anchors the modal to the same
  // target rect.
  const handleEditAnnotation = useCallback((a: Annotation) => {
    setActiveTarget(a.target)
    setActiveRect(a.target.rect)
    setEditingAnnotationId(a.id)
  }, [])

  const handleChipRemove = (id: string) => {
    onAnnotationsChange(annotations.filter((a) => a.id !== id))
    pinRefs.current.delete(id)
  }

  const handleSubmitChat = (followUp: string) => {
    if (annotations.length === 0 && !followUp) return
    onRegenerate(followUp)
  }

  // Outgoing chrome flow when navigating away (All Variants / Add to Page).
  // We can't unmount synchronously; the chrome slide-down animation needs a
  // beat. We let parent unmount this component immediately on navigation —
  // the chrome appears once on entry, and abrupt disappearance is acceptable
  // since other UI takes over.

  // Default iframe height before the in-iframe script reports back. Used
  // for the iframe element only; the outer container is sized by the
  // parent overlay so it stays stable during the gap's exit transition.
  const placeholderHeight = typeof window !== 'undefined'
    ? Math.max(420, Math.min(window.innerHeight - 200, 720))
    : 600
  const containerHeight = measuredHeight > 0 ? measuredHeight : placeholderHeight

  return (
    <div
      style={{
        position: 'absolute',
        inset: 0,
        background: '#fff',
        overflow: 'hidden',
      }}
    >
      {/* Section-level hover outline: applied to the dedicated
          .preview-section-ring overlay (sibling of the iframe inside
          the morph container) so the inset ring isn't covered by the
          iframe's opaque content rendering. The ring is invisible by
          default and gains a 2px solid blue inset shadow when the
          iframe is hovered, via :has(). */}
      <style>{`
        .preview-section-ring {
          position: absolute;
          inset: 0;
          pointer-events: none;
          box-shadow: inset 0 0 0 2px transparent;
          transition: box-shadow 160ms ease;
          z-index: 4;
        }
        .preview-section-frame:has(iframe:hover) .preview-section-ring {
          box-shadow: inset 0 0 0 2px #0072f0;
        }
        /* Specificity guard. App.tsx applies 'pointer-events: auto !important'
           to every descendant of the active-seam wrapper during preview to
           keep the iframe interactive — that rule (specificity 0,2,1 +
           !important) wins over the plain '.preview-section-ring' rule above
           and turns this overlay into a click-eater. Re-assert 'none' with
           higher specificity (0,3,0) + !important so the overlay stays
           transparent to clicks and events fall through to the iframe.
           Matches any [data-divider] since only one PreviewMode is mounted
           at a time — the seam-key value is parameterized in App.tsx and
           we don't need to mirror it here. */
        body[data-preview-active="true"] [data-divider] .preview-section-ring,
        body[data-preview-active="true"] [data-divider] .preview-section-shimmer {
          pointer-events: none !important;
        }
        @keyframes preview-section-shimmer-sweep {
          0%   { background-position: 200% 0; }
          100% { background-position: -100% 0; }
        }
        @keyframes preview-section-shimmer-fade-in {
          from { opacity: 0; }
          to   { opacity: 1; }
        }
      `}</style>
      <div
        ref={morphContainerRef}
        className="preview-section-frame"
        style={{
          position: 'absolute',
          inset: 0,
          transform: morphTransform ?? 'none',
          transformOrigin: 'top left',
          transition: morphTransitioning
            ? 'transform 450ms cubic-bezier(0.22, 1.15, 0.36, 1)'
            : 'none',
          willChange: morphTransitioning ? 'transform' : 'auto',
        }}
      >
        <iframe
          key={`preview-${idea.id ?? position}`}
          ref={iframeRef}
          srcDoc={srcDoc}
          sandbox="allow-scripts"
          scrolling="no"
          title={idea.title || `Variant ${position + 1} preview`}
          style={{
            border: 'none',
            width: '100%',
            // Sized to the iframe-reported intrinsic height (NOT 100% of
            // the container) so each variant renders at its true natural
            // size — different variants show different heights and there's
            // no internal iframe scrollbar from height clamping.
            height: measuredHeight > 0 ? measuredHeight : containerHeight,
            display: 'block',
            // No opacity gating — the iframe shows immediately so the
            // morph entry transition happens with content, not a blank.
          }}
        />

        {/* Section-level hover ring — overlay sibling of the iframe.
            Drawn ABOVE the iframe (z-index 4) so the inset shadow
            isn't covered by the iframe's opaque content. Pointer-
            events: none so clicks pass through to the iframe. */}
        <div className="preview-section-ring" aria-hidden />

        {/* Comment pins — rendered AS SIBLINGS OF THE IFRAME inside the
            morph container. Pins are `position: absolute` relative to
            this container, which means they're inside the canvas's
            scrollable subtree → they scroll naturally with the iframe.
            Tapping a pin re-opens the modal in edit mode for that
            annotation's comment. */}
        {annotations.map((a) => (
          <CommentPin
            key={a.id}
            annotation={a}
            register={registerPin}
            onClick={() => handleEditAnnotation(a)}
            isActive={editingAnnotationId === a.id}
            dissolved={isRegenerating}
          />
        ))}

        {/* Section shimmer — overlays the iframe during in-place
            regeneration. The previous content is held under it (frozen
            via lastGoodHtmlRef) so the user sees a clear "rebuilding"
            cue rather than a blank section.

            Only mounted while isRegenerating is true. The inner sweep
            div has no class, so the App.tsx active-seam wrapper's
            pointer-events: auto !important rule turns it into a
            click-eater whenever it's in the DOM — even at opacity:0.
            Conditional render avoids that entirely; the shimmer only
            blocks clicks during regen, which is the right behavior
            (user shouldn't be annotating mid-refinement anyway). */}
        {isRegenerating && (
          <div
            aria-hidden
            className="preview-section-shimmer"
            style={{
              position: 'absolute',
              inset: 0,
              zIndex: 5,
              pointerEvents: 'none',
              background:
                'linear-gradient(110deg, rgba(255,255,255,0.55) 0%, rgba(255,255,255,0.85) 40%, rgba(255,255,255,0.55) 80%)',
              backdropFilter: 'blur(2px)',
              WebkitBackdropFilter: 'blur(2px)',
              overflow: 'hidden',
              animation: 'preview-section-shimmer-fade-in 240ms ease both',
            }}
          >
            <div
              className="preview-section-shimmer"
              style={{
                position: 'absolute',
                inset: 0,
                background:
                  'linear-gradient(110deg, transparent 0%, rgba(255,248,248,0.6) 45%, rgba(255,248,248,0.95) 50%, rgba(255,248,248,0.6) 55%, transparent 100%)',
                backgroundSize: '300% 100%',
                animation: 'preview-section-shimmer-sweep 1.6s linear infinite',
              }}
            />
          </div>
        )}
      </div>

      {/* Active comment modal — opens in either create mode (fresh
          activeTarget from an iframe element click) or edit mode (pin
          tap → handleEditAnnotation sets editingAnnotationId, modal
          pre-fills with the existing comment). */}
      {activeTarget && (
        <CommentModal
          key={`${activeTarget.selector}:${editingAnnotationId ?? 'new'}`}
          target={activeTarget}
          rect={activeRect}
          iframe={iframeRef.current}
          initialText={
            editingAnnotationId
              ? (annotations.find((a) => a.id === editingAnnotationId)?.comment ?? '')
              : ''
          }
          onSubmit={handleSubmitComment}
          onCancel={handleDismissModal}
        />
      )}

      <BottomChrome
        visible={chromeVisible}
        onAllVariants={onAllVariants}
        onPrev={onPrev}
        onNext={onNext}
        onAddToPage={onAddToPage}
        onSubmit={handleSubmitChat}
        annotations={annotations}
        onChipRemove={handleChipRemove}
        isRegenerating={isRegenerating}
        hasActiveCommentTarget={!!activeTarget}
        hasMultipleVariants={totalVariants > 1}
        hideAllVariants={hideAllVariants}
        hideLeftCluster={hideLeftCluster}
        pillStartRect={pillStartRect}
      />
    </div>
  )
}

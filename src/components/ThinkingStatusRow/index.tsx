import React, { useEffect, useRef, useState } from 'react'
import type { PipelinePhase } from '../../hooks/useIdeaGeneration'

const CLARKSON = 'Clarkson, "Helvetica Neue", Helvetica, Arial, sans-serif'

interface ThinkingStatusRowProps {
  phase: PipelinePhase
  /** N — comes from the intent preflight (number of section briefs). */
  briefCount: number | null
  /** Hides the row entirely. After this flips false the current string
   *  plays its exit (slide up + fade) before the row unmounts. */
  visible: boolean
}

const STRINGS_BY_PHASE: Record<PipelinePhase, (n: number | null) => string | null> = {
  idle: () => null,
  preflight: () => 'Taking a snapshot of your page',
  'briefs-ready': (n) => `Creating briefs for your ${n ?? 3} sections`,
  requesting: () => 'Thinking about which design techniques to use',
  streaming: (n) => `Generating ${n ?? 3} sections — from calm to ambitious`,
  applying: () => 'Applying your content and styles',
  complete: () => null,
  error: () => null,
}

const SLIDE_DISTANCE_PX = 14
// Slide and fade run on independent durations: the slide is the spatial
// gesture (320ms feels right for 14px), but a longer 520ms fade makes the
// dissolve clearly perceptible on its own — the slide draws the eye while
// the fade does the disappearing/appearing work over a longer arc.
const SLIDE_MS = 320
const FADE_MS = 520
const TRANSITION_EASE = 'cubic-bezier(0.22, 1, 0.36, 1)'

interface Item {
  id: string
  text: string
  /** false = entering (mounted but not yet in committed visual state),
   *  true = settled at the live position. Flipped one frame after mount
   *  so the CSS transition has both old and new keyframes to interpolate
   *  between. */
  isEntered: boolean
  /** When true the item is on its way out — slides up + fades to 0. */
  isExiting: boolean
}

export default function ThinkingStatusRow({ phase, briefCount, visible }: ThinkingStatusRowProps) {
  const target = visible ? STRINGS_BY_PHASE[phase](briefCount) : null
  const [items, setItems] = useState<Item[]>([])
  const counterRef = useRef(0)

  // When the target string changes, mark all currently-live items as
  // exiting, then push the new one. They share the same row for the
  // ~320ms transition window — current slides UP and fades, new slides
  // in from BELOW and fades in. After the transition the exit-marked
  // items are removed by the cleanup effect below.
  useEffect(() => {
    setItems(prev => {
      const liveText = prev.find(i => !i.isExiting)?.text ?? null
      // No change to the target — leave items alone (avoids re-triggering
      // on phase==complete after target goes back to null on a re-render).
      if (target === liveText) return prev
      const exited = prev.map(item =>
        item.isExiting ? item : { ...item, isExiting: true, isEntered: false },
      )
      if (target == null) return exited
      counterRef.current += 1
      return [
        ...exited,
        { id: `s${counterRef.current}`, text: target, isEntered: false, isExiting: false },
      ]
    })
  }, [target])

  // Flip newly-mounted items to `isEntered: true` on the next frame so
  // the CSS transition runs against the previous keyframe (translateY +
  // opacity 0). Without the RAF gap, React commits both states in one
  // paint and the transition has nothing to interpolate.
  useEffect(() => {
    if (!items.some(i => !i.isExiting && !i.isEntered)) return
    const raf = requestAnimationFrame(() => {
      setItems(prev => prev.map(i => (i.isExiting || i.isEntered ? i : { ...i, isEntered: true })))
    })
    return () => cancelAnimationFrame(raf)
  }, [items])

  // Garbage-collect items that have finished their exit transition.
  useEffect(() => {
    if (!items.some(i => i.isExiting)) return
    const t = setTimeout(() => {
      setItems(prev => prev.filter(i => !i.isExiting))
    }, FADE_MS + 30)
    return () => clearTimeout(t)
  }, [items])

  if (items.length === 0) return null

  return (
    <div
      role="status"
      aria-live="polite"
      style={{
        position: 'relative',
        // Fixed height = one line at line-height 16 (Figma Caption).
        height: 16,
        width: '100%',
        overflow: 'visible',
      }}
    >
      {items.map(item => {
        const transform = item.isExiting
          ? `translate(-50%, -${SLIDE_DISTANCE_PX}px)`
          : item.isEntered
            ? 'translate(-50%, 0)'
            : `translate(-50%, ${SLIDE_DISTANCE_PX}px)`
        const opacity = item.isExiting || !item.isEntered ? 0 : 1
        return (
          <span
            key={item.id}
            style={{
              position: 'absolute',
              top: 0,
              left: '50%',
              transform,
              opacity,
              transition: `opacity ${FADE_MS}ms ${TRANSITION_EASE}, transform ${SLIDE_MS}ms ${TRANSITION_EASE}`,
              fontFamily: CLARKSON,
              // Per Figma node 30:3587 — Caption: 12px / 16px line-height /
              // weight 400 (Clarkson BookProduct = the "normal" cut).
              fontSize: 12,
              fontWeight: 400,
              lineHeight: '16px',
              color: '#767676',
              whiteSpace: 'nowrap',
              willChange: 'transform, opacity',
            }}
          >
            {item.text}
          </span>
        )
      })}
    </div>
  )
}

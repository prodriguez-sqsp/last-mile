import { useEffect, useRef, useState } from 'react'
import type { PipelinePhase } from '../../hooks/useIdeaGeneration'

const CLARKSON = 'Clarkson, "Helvetica Neue", Helvetica, Arial, sans-serif'

interface ThinkingStatusRowProps {
  phase: PipelinePhase
  /** Number of section briefs from the intent preflight. Retained on
   *  the prop surface for compatibility but not currently used —
   *  Designer's Voice strings don't interpolate the count. */
  briefCount: number | null
  /** Running list of positions that have finished streaming. The row
   *  detects new entries here and fires a one-shot "Variant N is
   *  ready" string that interrupts the phase cycle, then returns. */
  completedPositions: number[]
  /** Hides the row entirely. After this flips false the current string
   *  plays its exit (slide up + fade) before the row unmounts. */
  visible: boolean
  /** When true, the pipeline is generating ONE section (not three).
   *  Swaps the phase string pools + variant-complete one-shots to
   *  single-output language. Defaults to false. */
  singleOutput?: boolean
}

// Phase string pools — Designer's Voice. Phases with multiple
// strings cycle through them while the phase persists; phases with
// a single string just hold. `streaming` carries the deepest pool
// since it's the longest-running phase.
//
// Editorial rules locked in via copy edit:
//   - "Section" is the canonical noun (matches user mental model;
//     replaces drift through "variation", "direction", "variant").
//   - Present-continuous active verbs throughout: Crafting,
//     Studying, Outlining, Composing, Drafting, Curating, Tuning,
//     Finalizing, Polishing.
//   - Concrete language over design jargon ("layout and typography"
//     not "rhythm and proportion"; "typography and spacing" not
//     "type and space").
//   - Strings stay under ~7 words for scannability.
const PHASE_POOLS: Record<PipelinePhase, readonly string[]> = {
  idle: [],
  preflight: [
    'Crafting three sections from your idea',
    "Studying your site's style and voice",
  ],
  'briefs-ready': ['Outlining three creative directions'],
  requesting: ['Composing layout and type'],
  streaming: [
    'Drafting the quiet section',
    'Drafting the confident section',
    'Drafting the ambitious section',
    'Curating imagery',
    'Tuning type and spacing',
    'Finalizing your sections',
  ],
  applying: ["Setting up your section's controls"],
  complete: [],
  error: [],
}

// Single-output variant of the phase pools — used when the page is
// generating ONE section rather than three. Removes the "three"
// language and the per-variant streaming beats; keeps the same
// editorial register (present-continuous active verbs, concrete
// language, under ~7 words).
const PHASE_POOLS_SINGLE: Record<PipelinePhase, readonly string[]> = {
  idle: [],
  preflight: [
    'Crafting your section from your idea',
    "Studying your site's style and voice",
  ],
  'briefs-ready': ['Outlining the creative direction'],
  requesting: ['Composing layout and type'],
  streaming: [
    'Drafting your section',
    'Curating imagery',
    'Tuning type and spacing',
    'Finalizing your section',
  ],
  applying: ["Setting up your section's controls"],
  complete: [],
  error: [],
}

// Per-position variant-complete one-shots. Only positions 0 and 1
// fire — position 2 typically completes last (right as the pipeline
// transitions to applying/complete) and any "ready" string for it
// would step on the natural narrative. Instead, the streaming pool's
// final "Finalizing your sections" string serves as the closing
// beat before the row dissolves.
const VARIANT_COMPLETE_STRINGS: Record<number, string> = {
  0: 'Your first section is ready to preview',
  1: 'Your second section is ready to preview',
}

// Single-output variant — only position 1 fires (Raquel's single
// "confident" position). No "first / second / third" language.
const VARIANT_COMPLETE_STRINGS_SINGLE: Record<number, string> = {
  1: 'Your section is ready to preview',
}

const SLIDE_DISTANCE_PX = 24
// Slide, fade, and blur run on independent durations. The slide is
// the spatial gesture (longer travel needs more time to feel
// composed). The fade does the disappear/appear work and runs even
// longer so the dissolve is clearly perceptible. The blur emerges /
// dissolves at the same pace as the opacity so the two effects feel
// like one cohesive motion. All three share the same ease-out curve.
const SLIDE_MS = 560
const FADE_MS = 780
const BLUR_PX = 8
const TRANSITION_EASE = 'cubic-bezier(0.22, 1, 0.36, 1)'
// Minimum time a string stays on screen before it can be replaced.
// Phase changes that arrive faster than this queue up — the next
// string only swaps in once the current has had its time. Variant-
// complete one-shots also respect this floor.
// 2500ms accounts for the ~780ms cross-fade window leaving ~1700ms
// of fully-settled reading time per string — long enough to actually
// read short copy without rushing the user.
const MIN_VISIBLE_MS = 2500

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

export default function ThinkingStatusRow({ phase, completedPositions, visible, singleOutput = false }: ThinkingStatusRowProps) {
  const phasePools = singleOutput ? PHASE_POOLS_SINGLE : PHASE_POOLS
  const variantCompleteStrings = singleOutput ? VARIANT_COMPLETE_STRINGS_SINGLE : VARIANT_COMPLETE_STRINGS
  const [items, setItems] = useState<Item[]>([])
  const counterRef = useRef(0)

  // Current display text — what the row should be showing right now.
  // Driven by a scheduler that respects MIN_VISIBLE_MS plus tracks
  // the cycle position within the active phase's pool.
  const [displayText, setDisplayText] = useState<string | null>(null)

  // Refs for the scheduler so we don't recompute closures on every
  // render. The scheduler keys off these to decide when/what to swap.
  const phaseRef = useRef(phase)
  const visibleRef = useRef(visible)
  const cycleIdxRef = useRef(0)
  const lastSwappedAtRef = useRef(0)
  const pendingTimerRef = useRef<number | null>(null)
  // Snapshot of the last completedPositions length so we can detect
  // when a new variant has arrived and inject the one-shot.
  const lastCompletedCountRef = useRef(0)
  // Queue of one-shots (variant-complete announcements) waiting to
  // be drained. Each is shown for MIN_VISIBLE_MS, then the scheduler
  // resumes the phase cycle from its saved position.
  const oneShotQueueRef = useRef<string[]>([])

  useEffect(() => { phaseRef.current = phase }, [phase])
  useEffect(() => { visibleRef.current = visible }, [visible])

  // Detect new completions and enqueue the matching one-shot. Uses
  // `completedPositions.length` rather than identity so the same
  // append-only array updates as the pipeline runs.
  useEffect(() => {
    if (completedPositions.length <= lastCompletedCountRef.current) {
      // Reset (e.g., a fresh generation cleared the array).
      lastCompletedCountRef.current = completedPositions.length
      return
    }
    const newOnes = completedPositions.slice(lastCompletedCountRef.current)
    lastCompletedCountRef.current = completedPositions.length
    for (const pos of newOnes) {
      const str = variantCompleteStrings[pos]
      // Positions without an explicit string (e.g., the last/longest
      // section) fall through silently. The phase cycle keeps running.
      if (str) oneShotQueueRef.current.push(str)
    }
  }, [completedPositions])

  // Scheduler — picks the next text to display. Runs on phase change,
  // on visibility change, and after each MIN_VISIBLE_MS tick (which
  // it self-schedules at the end of each swap).
  useEffect(() => {
    const tick = () => {
      // Drain the one-shot queue FIRST, even when visible has just
      // flipped false. This handles the race where variant 3 finishes
      // streaming right as the pipeline transitions to 'complete' —
      // the queued "Finalizing your third section..." string would
      // otherwise be discarded by an immediate hide. Once the queue
      // is empty AND visible is false, we hide.
      const oneShot = oneShotQueueRef.current.shift()
      if (oneShot) {
        setDisplayText(oneShot)
        lastSwappedAtRef.current = Date.now()
        pendingTimerRef.current = window.setTimeout(tick, MIN_VISIBLE_MS)
        return
      }
      if (!visibleRef.current) {
        setDisplayText(null)
        cycleIdxRef.current = 0
        return
      }
      // Otherwise, cycle within the current phase's pool.
      const pool = phasePools[phaseRef.current]
      if (pool.length === 0) {
        setDisplayText(null)
        cycleIdxRef.current = 0
        return
      }
      const next = pool[Math.min(cycleIdxRef.current, pool.length - 1)]
      setDisplayText(next)
      lastSwappedAtRef.current = Date.now()
      // Advance only if there's another entry — otherwise hold.
      if (cycleIdxRef.current < pool.length - 1) {
        cycleIdxRef.current += 1
        pendingTimerRef.current = window.setTimeout(tick, MIN_VISIBLE_MS)
      } else {
        // Held on the last entry; only a phase change or a one-shot
        // will move us off it. Still re-check at MIN_VISIBLE_MS in
        // case a one-shot landed during the hold.
        pendingTimerRef.current = window.setTimeout(tick, MIN_VISIBLE_MS)
      }
    }

    // On phase change, reset the cycle to index 0 BUT wait out the
    // remainder of MIN_VISIBLE_MS before swapping — gives the user
    // time to read the current string before phase-driven content
    // takes its place.
    cycleIdxRef.current = 0
    const elapsed = Date.now() - lastSwappedAtRef.current
    const wait = Math.max(0, MIN_VISIBLE_MS - elapsed)
    if (pendingTimerRef.current !== null) {
      window.clearTimeout(pendingTimerRef.current)
    }
    pendingTimerRef.current = window.setTimeout(tick, wait)

    return () => {
      if (pendingTimerRef.current !== null) {
        window.clearTimeout(pendingTimerRef.current)
        pendingTimerRef.current = null
      }
    }
  }, [phase, visible])

  // When displayText changes, mark all currently-live items as
  // exiting, then push the new one. They share the same row for the
  // transition window — current slides UP and fades, new slides
  // in from BELOW and fades in. After the transition the exit-
  // marked items are removed by the cleanup effect below.
  useEffect(() => {
    setItems(prev => {
      const liveText = prev.find(i => !i.isExiting)?.text ?? null
      if (displayText === liveText) return prev
      const exited = prev.map(item =>
        item.isExiting ? item : { ...item, isExiting: true, isEntered: false },
      )
      if (displayText == null) return exited
      counterRef.current += 1
      return [
        ...exited,
        { id: `s${counterRef.current}`, text: displayText, isEntered: false, isExiting: false },
      ]
    })
  }, [displayText])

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

  // ALWAYS render the 16px wrapper, even when items is empty. If the
  // wrapper unmounted the moment the last item GC'd, the parent's
  // flex column would collapse by 16px and pull the carousel content
  // down by ~8-16px (cards visibly "jump"). Keeping the wrapper
  // reserves layout so the exit fade plays cleanly with no shift.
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
        // Blur emerges from below alongside the slide-in, dissolves
        // out as the string slides up + fades on exit.
        const blur = item.isExiting || !item.isEntered ? BLUR_PX : 0
        return (
          <span
            key={item.id}
            style={{
              position: 'absolute',
              top: 0,
              left: '50%',
              transform,
              opacity,
              filter: `blur(${blur}px)`,
              transition: `opacity ${FADE_MS}ms ${TRANSITION_EASE}, transform ${SLIDE_MS}ms ${TRANSITION_EASE}, filter ${FADE_MS}ms ${TRANSITION_EASE}`,
              fontFamily: CLARKSON,
              // Per Figma node 30:3587 — Caption: 12px / 16px line-height /
              // weight 400 (Clarkson BookProduct = the "normal" cut).
              fontSize: 12,
              fontWeight: 400,
              lineHeight: '16px',
              color: '#767676',
              whiteSpace: 'nowrap',
              willChange: 'transform, opacity, filter',
            }}
          >
            {item.text}
          </span>
        )
      })}
    </div>
  )
}

import { useEffect, useRef, type CSSProperties } from 'react'
import type { Annotation } from './types'

interface CommentPinProps {
  annotation: Annotation
  onClick: () => void
  isActive: boolean
  // When true, dissolve the pin so the section visually clears for the
  // shimmer / refining state. Pins shouldn't be tappable mid-regen.
  dissolved?: boolean
  // Self-registers the pin's DOM node into the parent's Map. Must be a
  // stable function (useCallback'd in the parent) so this effect doesn't
  // re-run every render and churn the registration.
  register: (id: string, el: HTMLButtonElement | null) => void
}

// Pin renders as `position: absolute` IN THE FLOW of the preview overlay
// (sibling of the iframe). That means pins scroll naturally with the
// canvas just like the iframe does — no rAF needed for scroll-tracking,
// no fixed-positioning fight against the viewport. The parent's
// updatePinPositions() only needs to recompute when the iframe content
// itself shifts (images settling, layout reflow), not on every scroll.
const PIN_BASE: CSSProperties = {
  position: 'absolute',
  zIndex: 5,
  width: 26,
  height: 26,
  borderRadius: '50%',
  background: '#0072f0',
  color: '#fff',
  fontSize: 12,
  fontWeight: 700,
  fontFamily: 'inherit',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  cursor: 'pointer',
  border: '2px solid #fff',
  boxShadow: '0 4px 14px -2px rgba(0, 114, 240, 0.45), 0 2px 4px rgba(0,0,0,0.12)',
  pointerEvents: 'auto',
}

export default function CommentPin({
  annotation,
  onClick,
  isActive,
  dissolved = false,
  register,
}: CommentPinProps) {
  const buttonRef = useRef<HTMLButtonElement>(null)

  // Register/unregister the DOM node once per pin lifecycle. Stable
  // `register` callback means this effect only fires on mount/unmount.
  useEffect(() => {
    register(annotation.id, buttonRef.current)
    return () => register(annotation.id, null)
  }, [annotation.id, register])

  // Initial pin position computed from the iframe-internal rect captured
  // at click time. Iframe-internal coords directly equal `position:
  // absolute` coords inside the morph container (since the iframe fills
  // it at top:0, left:0). updatePinPositions() in the parent rewrites
  // these on every iframe layout shift; scroll tracking is automatic
  // because the pin lives inside the canvas's scrollable subtree.
  const r = annotation.target.iframeInternalRect
  const initialLeft = r.left + r.width / 2
  const initialTop = r.top + r.height / 2

  return (
    <button
      ref={buttonRef}
      type="button"
      onClick={onClick}
      title={`${annotation.target.label}: ${annotation.comment}`}
      aria-label={`Comment ${annotation.number} on ${annotation.target.label}`}
      style={{
        ...PIN_BASE,
        left: initialLeft,
        top: initialTop,
        transform: `translate(-50%, -50%) scale(${isActive ? 1.12 : (dissolved ? 0.6 : 1)})`,
        opacity: dissolved ? 0 : 1,
        pointerEvents: dissolved ? 'none' : 'auto',
        transition: 'transform 220ms cubic-bezier(0.22, 1, 0.36, 1), opacity 220ms ease',
      }}
    >
      {annotation.number}
    </button>
  )
}

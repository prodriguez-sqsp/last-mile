import type { SeamDescriptor } from '../hooks/useDiscoveredSeams'

/** Find the seam whose anchor Y is closest to the viewport center.
 *  Returns the SeamDescriptor (caller can derive .key and an element to
 *  scroll into view). Honors the synthetic-append seam — when the seam
 *  has no `sectionBelowEl` we fall back to the bottom of `sectionAboveEl`
 *  so the post-last-section seam is still selectable. */
export function nearestSeamToViewportCenter(
  seams: readonly SeamDescriptor[],
): SeamDescriptor | null {
  if (seams.length === 0) return null
  const center = window.innerHeight / 2
  let best: SeamDescriptor | null = null
  let bestDist = Infinity
  for (const seam of seams) {
    let y: number | null = null
    if (seam.sectionBelowEl) {
      y = seam.sectionBelowEl.getBoundingClientRect().top
    } else if (seam.sectionAboveEl) {
      y = seam.sectionAboveEl.getBoundingClientRect().bottom
    }
    if (y == null) continue
    const d = Math.abs(y - center)
    if (d < bestDist) {
      bestDist = d
      best = seam
    }
  }
  return best
}

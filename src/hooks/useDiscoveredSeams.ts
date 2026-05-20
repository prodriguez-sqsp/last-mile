import { useEffect, useRef, useState } from 'react'

export type SeamDescriptor = {
  key: string
  sectionAboveId: string | null
  sectionBelowId: string | null
  sectionAboveEl: HTMLElement | null
  sectionBelowEl: HTMLElement | null
}

export const SEAM_TOP_MARKER = '__top__'
export const SEAM_BOTTOM_MARKER = '__bottom__'

/** Composite seam key — `${pageId}::${above}::${below}`. Stable across
 *  DOM-order shifts caused by section insertion. `null` above/below
 *  collapses to the top/bottom sentinel so a key always has 3 parts. */
export const buildSeamKey = (
  pageId: string,
  aboveId: string | null,
  belowId: string | null,
) => `${pageId}::${aboveId ?? SEAM_TOP_MARKER}::${belowId ?? SEAM_BOTTOM_MARKER}`

const collectTopLevelSections = (root: HTMLElement): HTMLElement[] => {
  const all = Array.from(root.querySelectorAll<HTMLElement>('[data-section-id]'))
  return all.filter((el) => {
    const parent = el.parentElement?.closest('[data-section-id]')
    return parent === null
  })
}

const sectionIdsAreEqual = (a: readonly string[], b: readonly string[]) => {
  if (a.length !== b.length) return false
  for (let i = 0; i < a.length; i++) if (a[i] !== b[i]) return false
  return true
}

export function useDiscoveredSeams(
  canvasRef: React.RefObject<HTMLElement | null>,
  pageId: string,
): SeamDescriptor[] {
  const [seams, setSeams] = useState<SeamDescriptor[]>([])
  const lastSectionIdsRef = useRef<readonly string[]>([])
  const lastPageIdRef = useRef<string>('')

  useEffect(() => {
    const root = canvasRef.current
    if (!root) return

    const recompute = () => {
      const sections = collectTopLevelSections(root)
      const ids = sections.map((el) => el.dataset.sectionId ?? '')
      if (lastPageIdRef.current === pageId && sectionIdsAreEqual(lastSectionIdsRef.current, ids)) {
        return
      }
      lastSectionIdsRef.current = ids
      lastPageIdRef.current = pageId

      const next: SeamDescriptor[] = []
      // Seam above the first section (header ↔ section[0])
      if (sections.length > 0) {
        next.push({
          key: buildSeamKey(pageId, null, ids[0]),
          sectionAboveId: null,
          sectionBelowId: ids[0],
          sectionAboveEl: null,
          sectionBelowEl: sections[0],
        })
      }
      // Seams between adjacent sections
      for (let i = 0; i < sections.length - 1; i++) {
        next.push({
          key: buildSeamKey(pageId, ids[i], ids[i + 1]),
          sectionAboveId: ids[i],
          sectionBelowId: ids[i + 1],
          sectionAboveEl: sections[i],
          sectionBelowEl: sections[i + 1],
        })
      }
      // Synthetic append seam (section[N-1] ↔ footer)
      if (sections.length > 0) {
        const last = sections.length - 1
        next.push({
          key: buildSeamKey(pageId, ids[last], null),
          sectionAboveId: ids[last],
          sectionBelowId: null,
          sectionAboveEl: sections[last],
          sectionBelowEl: null,
        })
      }
      setSeams(next)
    }

    let rafScheduled = false
    const scheduleRecompute = () => {
      if (rafScheduled) return
      rafScheduled = true
      requestAnimationFrame(() => {
        rafScheduled = false
        recompute()
      })
    }

    recompute()

    const observer = new MutationObserver(scheduleRecompute)
    observer.observe(root, {
      childList: true,
      subtree: true,
      attributes: true,
      attributeFilter: ['data-section-id'],
    })

    return () => {
      observer.disconnect()
    }
  }, [canvasRef, pageId])

  // Reset memoization on pageId change so stale state from the previous page
  // doesn't suppress the first recompute on the new page.
  useEffect(() => {
    if (lastPageIdRef.current !== pageId) {
      lastSectionIdsRef.current = []
    }
  }, [pageId])

  return seams
}

export const __testing__ = {
  buildSeamKey,
  collectTopLevelSections,
  TOP_MARKER: SEAM_TOP_MARKER,
  BOTTOM_MARKER: SEAM_BOTTOM_MARKER,
}

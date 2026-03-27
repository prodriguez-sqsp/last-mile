import { useState, useCallback, useRef, useLayoutEffect } from 'react'

interface UseDropdownKeyboardOptions {
  itemCount: number
  onSelect: (index: number) => void
  onClose: () => void
  onArrowLeft?: (index: number) => boolean
  onArrowRight?: (index: number) => boolean
}

export function useDropdownKeyboard({ itemCount, onSelect, onClose, onArrowLeft, onArrowRight }: UseDropdownKeyboardOptions) {
  const [highlightedIndex, setHighlightedIndex] = useState(-1)

  // Use refs for arrow callbacks to avoid stale closures (these may depend on state
  // defined after this hook is called, e.g. navigateToProjects uses resetHighlight)
  const arrowLeftRef = useRef(onArrowLeft)
  const arrowRightRef = useRef(onArrowRight)
  useLayoutEffect(() => { arrowLeftRef.current = onArrowLeft }, [onArrowLeft])
  useLayoutEffect(() => { arrowRightRef.current = onArrowRight }, [onArrowRight])

  const handleKeyDown = useCallback((e: React.KeyboardEvent) => {
    switch (e.key) {
      case 'ArrowDown':
        e.preventDefault()
        setHighlightedIndex(prev =>
          prev < 0 ? 0 : (prev + 1) % Math.max(itemCount, 1)
        )
        break
      case 'ArrowUp':
        e.preventDefault()
        setHighlightedIndex(prev =>
          prev < 0 ? Math.max(itemCount - 1, 0) : (prev - 1 + Math.max(itemCount, 1)) % Math.max(itemCount, 1)
        )
        break
      case 'ArrowLeft':
        if (highlightedIndex >= 0 && arrowLeftRef.current?.(highlightedIndex)) {
          e.preventDefault()
        }
        break
      case 'ArrowRight':
        if (highlightedIndex >= 0 && arrowRightRef.current?.(highlightedIndex)) {
          e.preventDefault()
        }
        break
      case 'Enter':
        e.preventDefault()
        if (highlightedIndex >= 0 && itemCount > 0) onSelect(highlightedIndex)
        break
      case 'Escape':
        e.preventDefault()
        onClose()
        break
    }
  }, [itemCount, highlightedIndex, onSelect, onClose])

  const resetHighlight = useCallback(() => setHighlightedIndex(-1), [])

  return { highlightedIndex, setHighlightedIndex, handleKeyDown, resetHighlight }
}

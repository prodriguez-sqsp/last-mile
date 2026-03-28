import { useState, useCallback } from 'react'
import type { ContainerStyles } from '../types/schema-extensions'
import { DEFAULT_CONTAINER_STYLES } from '../types/schema-extensions'

/**
 * Manages evergreen container style state — padding, transforms, opacity.
 * These apply to ALL code blocks regardless of their component schema.
 */
export function useContainerStyles(): [
  ContainerStyles,
  (partial: Partial<ContainerStyles>) => void,
] {
  const [styles, setStyles] = useState<ContainerStyles>(DEFAULT_CONTAINER_STYLES)

  const update = useCallback((partial: Partial<ContainerStyles>) => {
    setStyles(prev => ({ ...prev, ...partial }))
  }, [])

  return [styles, update]
}

import { useMemo } from 'react'
import type { TabbedComponentSchema } from '../types/schema-extensions'

/**
 * Parses a component schema from source code.
 *
 * Uses brace-counting to extract the full schema object, handling nested
 * objects (contentHierarchy, imageStrategy, options arrays) that the old
 * non-greedy regex couldn't match.
 *
 * Returns null if no valid schema is found.
 */
export function useSchemaParser(code: string): TabbedComponentSchema | null {
  return useMemo(() => {
    try {
      // Find the start of the schema declaration — try multiple patterns
      // Haiku sometimes omits 'export' or uses different declaration styles
      let marker = code.indexOf('export const schema')
      if (marker < 0) marker = code.indexOf('const schema =')
      if (marker < 0) marker = code.indexOf('const schema=')
      if (marker < 0) {
        console.warn('[useSchemaParser] No schema declaration found in code. Code preview:', code.slice(0, 300))
        return null
      }

      // Find the opening brace
      const braceStart = code.indexOf('{', marker)
      if (braceStart < 0) return null

      // Brace-count to find the matching closing brace (handles nested objects)
      let depth = 0
      let inString = false
      let stringChar = ''
      let escaped = false

      for (let i = braceStart; i < code.length; i++) {
        const ch = code[i]

        if (escaped) {
          escaped = false
          continue
        }

        if (ch === '\\' && inString) {
          escaped = true
          continue
        }

        if (!inString && (ch === '"' || ch === "'" || ch === '`')) {
          inString = true
          stringChar = ch
          continue
        }

        if (inString && ch === stringChar) {
          inString = false
          continue
        }

        if (inString) continue

        if (ch === '{') depth++
        else if (ch === '}') {
          depth--
          if (depth === 0) {
            const schemaStr = code.slice(braceStart, i + 1)
            const parsed = new Function(`return ${schemaStr}`)()
            if (typeof parsed === 'object' && parsed !== null && !Array.isArray(parsed)) {
              return parsed as TabbedComponentSchema
            }
            return null
          }
        }
      }

      return null
    } catch (e) {
      console.warn('[useSchemaParser] Parse failed:', e)
      return null
    }
  }, [code])
}

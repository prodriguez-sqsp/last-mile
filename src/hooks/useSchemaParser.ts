import { useMemo } from 'react'
import type { TabbedComponentSchema } from '../types/schema-extensions'

/**
 * Parses a component schema from source code.
 *
 * Supports two formats:
 * 1. v2 schema with binding metadata (binding, target, attribute, role fields)
 *    — used by sections generated after the pipeline rebuild
 * 2. v1 schema with cssProperty only
 *    — used by the hero code block and legacy sections
 *
 * Both formats are extracted from `export const schema = { ... }` in the code.
 * The schema panel renders controls based on the field types and bindings.
 *
 * Returns null if no valid schema is found.
 */
export function useSchemaParser(code: string): TabbedComponentSchema | null {
  return useMemo(() => {
    try {
      // Try object format: export const schema = { ... }
      const objectMatch = code.match(/export\s+const\s+schema\s*=\s*(\{[\s\S]*?\n\})/m)
      if (objectMatch) {
        const parsed = new Function(`return ${objectMatch[1]}`)()
        if (typeof parsed === 'object' && parsed !== null && !Array.isArray(parsed)) {
          return parsed as TabbedComponentSchema
        }
      }

      // Try array format: export const schema = [ { key: '...', ... }, ... ]
      // LLM sometimes generates this format — convert to object keyed by `key` field
      const arrayMatch = code.match(/export\s+const\s+schema\s*=\s*(\[[\s\S]*?\n\])/m)
      if (arrayMatch) {
        const parsed = new Function(`return ${arrayMatch[1]}`)()
        if (Array.isArray(parsed)) {
          const obj: TabbedComponentSchema = {}
          for (const item of parsed) {
            if (item && typeof item === 'object' && item.key) {
              const { key, ...rest } = item
              obj[key] = rest
            }
          }
          if (Object.keys(obj).length > 0) return obj
        }
      }

      return null
    } catch {
      return null
    }
  }, [code])
}

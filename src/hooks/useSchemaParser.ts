import { useMemo } from 'react'
import type { TabbedComponentSchema } from '../types/schema-extensions'

/**
 * Parses the `export const schema = { ... }` block from component code.
 *
 * This is the bridge between code and design controls:
 * - Extracts the schema object from the source code string
 * - Returns typed field definitions that the SchemaPanel uses to render controls
 * - Re-parses when code changes (debounced in practice)
 * - Preserves the `tab` field for Content/Design tab assignment
 *
 * Implementation approach:
 * - Use a simple regex/AST approach to extract the schema block
 * - JSON.parse won't work because values may contain expressions
 * - For the prototype, a pragmatic regex extraction is fine
 * - Production would use a proper AST parser (Babel, SWC)
 *
 * Returns null if no valid schema is found in the code.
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

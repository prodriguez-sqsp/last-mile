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
      // Extract the schema block between `export const schema = {` and the matching `}`
      const schemaMatch = code.match(/export\s+const\s+schema\s*=\s*(\{[\s\S]*?\n\})/m)
      if (!schemaMatch) return null

      // For prototype: evaluate as JS object (sandboxed in production)
      // This is intentionally simple — production would use AST parsing
      const schemaFn = new Function(`return ${schemaMatch[1]}`)
      const parsed = schemaFn()

      // Validate shape
      if (typeof parsed !== 'object' || parsed === null) return null

      return parsed as TabbedComponentSchema
    } catch {
      return null
    }
  }, [code])
}

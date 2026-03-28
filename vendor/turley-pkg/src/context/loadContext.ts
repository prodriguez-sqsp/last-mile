import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import type { SiteContext } from '../types'

/**
 * Load a turley context file and return a SiteContext.
 * Strips the _meta field if present.
 *
 * Node-only (uses fs.readFileSync).
 * For browser usage, import the JSON file directly:
 *   import context from './turley.context.json'
 */
export function loadContext(filePath?: string): SiteContext {
  const resolved = filePath ?? join(process.cwd(), 'turley.context.json')
  const raw = readFileSync(resolved, 'utf-8')
  const parsed = JSON.parse(raw) as SiteContext & { _meta?: unknown }

  return {
    llmContext: parsed.llmContext || '',
    cssVariables: parsed.cssVariables || {},
    imageDescriptions: parsed.imageDescriptions || {},
  }
}

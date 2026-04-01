import intentPrompt from '../../prompts/intent.md?raw'
import { fetchWithRetry } from './fetchWithRetry'

const ANTHROPIC_API_URL = 'https://api.anthropic.com/v1/messages'

/** A single position brief from the intent preflight. */
export interface PositionBrief {
  position: number
  label: string
  compositionalIdea: string
  eyePath: string
  contentHierarchy: Record<string, unknown>
  imageStrategy: Array<Record<string, unknown>>
  layoutPosture: string
  sectionTheme: string
  technologyBudget: string
  exclusions: string[]
}

/**
 * Run the intent preflight: one fast API call that produces 3 position-specific
 * creative briefs from the user prompt + site snapshot.
 *
 * These briefs become binding constraints for each parallel generation call.
 */
export async function generateIntent(params: {
  prompt: string
  siteContext: string
  cssVars: Record<string, string>
  imageCatalog: string
  apiKey: string
  signal?: AbortSignal
}): Promise<PositionBrief[]> {
  const varLines = Object.entries(params.cssVars)
    .map(([k, v]) => `- var(${k}): ${v}`)
    .join('\n')

  const userMessage = `${params.prompt}

---

SITE CONTEXT:
${params.siteContext}

CSS CUSTOM PROPERTIES:
${varLines}

IMAGE CATALOG:
${params.imageCatalog}`

  const response = await fetchWithRetry(ANTHROPIC_API_URL, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-api-key': params.apiKey,
      'anthropic-version': '2023-06-01',
      'anthropic-dangerous-direct-browser-access': 'true',
    },
    body: JSON.stringify({
      model: 'claude-haiku-4-5-20251001',
      max_tokens: 4096,
      system: intentPrompt,
      messages: [{ role: 'user', content: userMessage }],
    }),
    signal: params.signal,
  })

  if (!response.ok) {
    const text = await response.text()
    throw new Error(`Intent preflight error ${response.status}: ${text}`)
  }

  const data = await response.json() as {
    content: Array<{ type: string; text: string }>
  }

  const text = data.content?.[0]?.text?.trim()
  if (!text) throw new Error('Empty response from intent preflight')

  // Strip markdown fences if present (```json ... ``` or ``` ... ```)
  let jsonStr = text
    .replace(/^```(?:json)?\s*\n?/m, '')
    .replace(/\n?```\s*$/m, '')
    .trim()

  // If it still doesn't start with [, try to find the array
  if (!jsonStr.startsWith('[')) {
    const arrStart = jsonStr.indexOf('[')
    if (arrStart >= 0) jsonStr = jsonStr.slice(arrStart)
  }

  // Sanitize control characters INSIDE JSON string values only.
  // Structural whitespace (newlines between elements) must be preserved.
  jsonStr = sanitizeJsonStrings(jsonStr)

  let briefs: PositionBrief[]
  try {
    briefs = JSON.parse(jsonStr) as PositionBrief[]
  } catch (e) {
    const preview = jsonStr.slice(0, 200)
    throw new Error(`Intent preflight returned invalid JSON: ${e instanceof Error ? e.message : e}\nPreview: ${preview}`)
  }

  if (!Array.isArray(briefs) || briefs.length !== 3) {
    throw new Error(`Expected 3 briefs, got ${Array.isArray(briefs) ? briefs.length : typeof briefs}`)
  }

  return briefs
}

/**
 * Escape control characters only inside JSON string literals.
 * Walks the string character-by-character, tracking whether we're inside
 * a quoted value. Structural whitespace outside strings is preserved.
 */
function sanitizeJsonStrings(raw: string): string {
  const out: string[] = []
  let inString = false
  let escaped = false

  for (let i = 0; i < raw.length; i++) {
    const ch = raw[i]

    if (escaped) {
      out.push(ch)
      escaped = false
      continue
    }

    if (ch === '\\' && inString) {
      out.push(ch)
      escaped = true
      continue
    }

    if (ch === '"') {
      inString = !inString
      out.push(ch)
      continue
    }

    if (inString) {
      const code = ch.charCodeAt(0)
      if (code < 0x20 || code === 0x7f) {
        // Replace control characters inside strings with escape sequences
        if (ch === '\n') { out.push('\\n'); continue }
        if (ch === '\r') { out.push('\\r'); continue }
        if (ch === '\t') { out.push('\\t'); continue }
        continue // strip other control chars
      }
    }

    out.push(ch)
  }

  return out.join('')
}

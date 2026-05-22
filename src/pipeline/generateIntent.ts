import intentPrompt from '../../prompts/intent.md?raw'
import { fetchWithRetry } from './fetchWithRetry'
import { DEFAULT_POSITIONS, getPositionsForPage, type PositionConfig } from './types'

const ANTHROPIC_API_URL = 'https://api.anthropic.com/v1/messages'

// Tracks positions that have already consumed their one-shot
// `?failpos=N` debug failure. Resets on full page reload (module-
// level state). See fetchPositionBrief for the consumption logic.
const consumedForcedFailures = new Set<number>()

/** Valid section types for intent briefs. */
export type SectionType = 'Singleton' | 'Paired' | 'Hybrid' | 'Index' | 'Narrative'

/** Map section_type → suggested min-height in px. */
const SUGGESTED_MIN_HEIGHTS: Record<SectionType | 'unknown', number> = {
  Singleton: 700,
  Paired: 540,
  Hybrid: 580,
  Index: 400,
  Narrative: 360,
  unknown: 540,
}

/** Derive suggested_min_height from section_type. */
export function suggestedMinHeight(sectionType: string): number {
  return SUGGESTED_MIN_HEIGHTS[sectionType as SectionType] ?? SUGGESTED_MIN_HEIGHTS.unknown
}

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
  section_type: SectionType | string
  suggested_min_height: number
}

/** JSON Schema for a single brief — structured outputs guarantees valid JSON. */
const SINGLE_BRIEF_SCHEMA = {
  type: 'json_schema' as const,
  schema: {
    type: 'object',
    required: ['position', 'label', 'compositionalIdea', 'eyePath', 'contentHierarchy', 'imageStrategy', 'layoutPosture', 'sectionTheme', 'technologyBudget', 'exclusions', 'section_type', 'suggested_min_height'],
    additionalProperties: false,
    properties: {
      position: { type: 'integer' },
      label: { type: 'string' },
      compositionalIdea: { type: 'string' },
      eyePath: { type: 'string' },
      contentHierarchy: {
        type: 'object',
        additionalProperties: false,
        required: ['eyebrow', 'headline', 'subhead', 'body', 'cta'],
        properties: {
          eyebrow: { type: ['string', 'null'] },
          headline: { type: ['string', 'null'] },
          subhead: { type: ['string', 'null'] },
          body: { type: ['string', 'null'] },
          cta: { type: ['string', 'null'] },
        },
      },
      imageStrategy: {
        type: 'array',
        items: {
          type: 'object',
          required: ['image', 'role', 'scale', 'treatment'],
          additionalProperties: false,
          properties: {
            image: { type: 'string' },
            role: { type: 'string' },
            scale: { type: 'string' },
            treatment: { type: 'string' },
          },
        },
      },
      layoutPosture: { type: 'string' },
      sectionTheme: { type: 'string' },
      technologyBudget: { type: 'string' },
      exclusions: {
        type: 'array',
        items: { type: 'string' },
      },
      section_type: {
        type: 'string',
        enum: ['Singleton', 'Paired', 'Hybrid', 'Index', 'Narrative'],
        description: 'Structural archetype of this section.',
      },
      suggested_min_height: {
        type: 'integer',
        description: 'Starting min-height in px, derived from section_type. Singleton=700, Paired=540, Hybrid=580, Index=400, Narrative=360.',
      },
    },
  },
}

/**
 * Run the intent preflight: 3 parallel Haiku calls, one per position.
 *
 * Each position gets its own isolated call so the model can't anchor to
 * what it wrote for other positions. Diversity comes from isolation —
 * the same principle that made the old 6-position pipeline produce
 * genuinely different outputs.
 *
 * Each call uses structured outputs to guarantee valid JSON.
 */
export async function generateIntent(params: {
  prompt: string
  siteContext: string
  cssVars: Record<string, string>
  imageCatalog: string
  apiKey: string
  signal?: AbortSignal
  /** Active page id — selects which position spectrum runs (Raquel
   *  uses a single Sonnet-backed Confident; River-family pages keep
   *  the 3-position Quiet/Confident/Ambitious spectrum). */
  activePageId: string
  /** Fired once per brief AS SOON AS that brief resolves — used by the
   *  generate pipeline to begin idea generation for that position
   *  without waiting for the slowest brief. Errors in onBrief are
   *  swallowed (logged) so a downstream consumer can't block the
   *  preflight from completing. */
  onBrief?: (brief: PositionBrief) => void
}): Promise<PositionBrief[]> {
  const varLines = Object.entries(params.cssVars)
    .map(([k, v]) => `- var(${k}): ${v}`)
    .join('\n')

  const siteSnapshot = `SITE CONTEXT:\n${params.siteContext}\n\nCSS CUSTOM PROPERTIES:\n${varLines}\n\nIMAGE CATALOG:\n${params.imageCatalog}`

  const positions = getPositionsForPage(params.activePageId)

  // Fire 3 parallel calls — one per position, each isolated
  const briefPromises = positions.map(async (pos) => {
    const brief = await fetchPositionBrief(pos, params.prompt, siteSnapshot, params.apiKey, params.signal)

    // Notify the caller this brief is ready — they can kick off idea
    // generation for this position immediately, without waiting for
    // the other briefs.
    if (params.onBrief) {
      try { params.onBrief(brief) } catch (e) {
        console.warn(`[intent] onBrief callback threw for ${pos.label}:`, e)
      }
    }

    return brief
  })

  const results = await Promise.allSettled(briefPromises)

  const briefs: PositionBrief[] = []
  for (const [i, result] of results.entries()) {
    if (result.status === 'fulfilled') {
      briefs.push(result.value)
    } else {
      console.warn(`[intent] Failed for position ${i}:`, result.reason)
      // Don't pad — let the caller handle missing positions
    }
  }

  if (briefs.length === 0) {
    throw new Error('All intent preflight calls failed')
  }

  return briefs
}

// Inner per-position fetch — extracted from generateIntent's parallel
// loop so the same logic can be reused for single-position retries
// (see retryPosition in useIdeaGeneration).
async function fetchPositionBrief(
  pos: PositionConfig,
  prompt: string,
  siteSnapshot: string,
  apiKey: string,
  signal?: AbortSignal,
): Promise<PositionBrief> {
  // Dev-only failure injection. Append `?failpos=N` to the URL to
  // force intent preflight to fail for position N on the next call —
  // ONE-SHOT, so the subsequent retry succeeds without needing to
  // remove the URL param. Reset on full page reload.
  if (typeof window !== 'undefined') {
    const fail = new URLSearchParams(window.location.search).get('failpos')
    if (fail !== null && Number(fail) === pos.position && !consumedForcedFailures.has(pos.position)) {
      consumedForcedFailures.add(pos.position)
      throw new Error(`[debug] forced intent failure for position ${pos.position} via ?failpos (one-shot, consumed)`)
    }
  }

  const userMessage = `${prompt}

---

Produce a brief for **${pos.label}** (position ${pos.position}) only.

${siteSnapshot}`

  const response = await fetchWithRetry(ANTHROPIC_API_URL, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-api-key': apiKey,
      'anthropic-version': '2023-06-01',
      'anthropic-dangerous-direct-browser-access': 'true',
    },
    body: JSON.stringify({
      model: 'claude-haiku-4-5-20251001',
      max_tokens: 4096,
      system: intentPrompt,
      messages: [{ role: 'user', content: userMessage }],
      output_config: { format: SINGLE_BRIEF_SCHEMA },
    }),
    signal,
  })

  if (!response.ok) {
    const text = await response.text()
    throw new Error(`Intent preflight error for ${pos.label}: ${response.status}: ${text}`)
  }

  const data = await response.json() as {
    content: Array<{ type: string; text: string }>
    stop_reason: string
  }

  if (data.stop_reason === 'refusal') {
    throw new Error(`Intent preflight refused for ${pos.label}`)
  }

  const text = data.content?.[0]?.text
  if (!text) throw new Error(`Empty intent response for ${pos.label}`)

  const brief = JSON.parse(text) as PositionBrief
  brief.position = pos.position
  brief.label = pos.label.replace(/^POSITION \d+ \(/, '').replace(/\)$/, '')

  if (brief.section_type !== 'Index') {
    const combined = `${brief.compositionalIdea} ${JSON.stringify(brief.contentHierarchy)}`.toLowerCase()
    const listSignals = /\b(portfolio|clients?|projects?|team\s*members?|articles?|products?|gallery|grid\s*of|list\s*of|index\s*of|repeated|each\s*item)\b/
    if (listSignals.test(combined)) {
      brief.section_type = 'Index'
      brief.suggested_min_height = suggestedMinHeight('Index')
    }
  }

  return brief
}

// Single-position intent fetch — used for the per-slot retry flow.
// Falls back to a deterministic, generic brief if Haiku fails again,
// so the retry can always proceed to idea-gen with SOMETHING to work
// from. Mirrors the parallel-loop's error surface so the caller can
// catch and surface failure to the UI.
export async function generateIntentForPosition(params: {
  prompt: string
  siteContext: string
  cssVars: Record<string, string>
  imageCatalog: string
  apiKey: string
  position: number
  activePageId: string
  signal?: AbortSignal
}): Promise<PositionBrief> {
  const pos = getPositionsForPage(params.activePageId).find(p => p.position === params.position)
    ?? DEFAULT_POSITIONS.find(p => p.position === params.position)
  if (!pos) throw new Error(`Unknown position ${params.position}`)

  const varLines = Object.entries(params.cssVars)
    .map(([k, v]) => `- var(${k}): ${v}`)
    .join('\n')
  const siteSnapshot = `SITE CONTEXT:\n${params.siteContext}\n\nCSS CUSTOM PROPERTIES:\n${varLines}\n\nIMAGE CATALOG:\n${params.imageCatalog}`

  return fetchPositionBrief(pos, params.prompt, siteSnapshot, params.apiKey, params.signal)
}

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

/** JSON Schema for structured outputs — guarantees valid JSON from the API. */
const BRIEFS_SCHEMA = {
  type: 'json_schema' as const,
  json_schema: {
    name: 'intent_briefs',
    strict: true,
    schema: {
      type: 'object',
      required: ['briefs'],
      additionalProperties: false,
      properties: {
        briefs: {
          type: 'array',
          items: {
            type: 'object',
            required: ['position', 'label', 'compositionalIdea', 'eyePath', 'contentHierarchy', 'imageStrategy', 'layoutPosture', 'sectionTheme', 'technologyBudget', 'exclusions'],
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
            },
          },
        },
      },
    },
  },
}

/**
 * Run the intent preflight: one fast API call that produces 3 position-specific
 * creative briefs from the user prompt + site snapshot.
 *
 * Uses structured outputs to guarantee valid JSON — no parsing, no sanitization,
 * no fence stripping. The API enforces the schema.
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
      max_tokens: 8192,
      system: intentPrompt,
      messages: [{ role: 'user', content: userMessage }],
      output_config: { format: BRIEFS_SCHEMA },
    }),
    signal: params.signal,
  })

  if (!response.ok) {
    const text = await response.text()
    throw new Error(`Intent preflight error ${response.status}: ${text}`)
  }

  const data = await response.json() as {
    content: Array<{ type: string; text: string }>
    stop_reason: string
  }

  // Check for refusal
  if (data.stop_reason === 'refusal') {
    throw new Error('Intent preflight was refused by the model')
  }

  const text = data.content?.[0]?.text
  if (!text) throw new Error('Empty response from intent preflight')

  // Structured outputs guarantees valid JSON — parse directly
  const parsed = JSON.parse(text) as { briefs: PositionBrief[] }

  if (!Array.isArray(parsed.briefs) || parsed.briefs.length === 0) {
    throw new Error(`Expected briefs array, got ${typeof parsed.briefs}`)
  }

  return parsed.briefs
}

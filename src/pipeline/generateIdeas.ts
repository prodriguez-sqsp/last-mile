import type { GenerationConfig, PositionConfig, PreparedRequest } from './types'
import { DEFAULT_CONFIG } from './types'

const ANTHROPIC_API_URL = 'https://api.anthropic.com/v1/messages'

/**
 * Build fetch-ready request configs for parallel idea generation.
 *
 * System prompt is IDENTICAL across all calls (for prompt caching).
 * Position-specific intent briefs go in the user message via `intentBriefs`.
 *
 * Position 0 fires first (delayMs=0) to warm the prompt cache.
 * Positions 1-2 follow with stagger delay and read from the warm cache.
 */
export function buildGenerateIdeaRequests(params: {
  prompt: string
  systemPrompt: string
  apiKey: string
  intentBriefs?: string[]
  config?: Partial<GenerationConfig>
  weatherContext?: string
  dateContext?: string
}): PreparedRequest[] {
  const config: GenerationConfig = { ...DEFAULT_CONFIG, ...params.config }
  const baseMessage = params.prompt + (params.weatherContext ?? '') + (params.dateContext ?? '')

  return config.positions.map((group: PositionConfig, index: number) => {
    let userMessage = `${baseMessage}\n\nGenerate ONLY ${group.label} from the creative spectrum. Return a JSON array containing exactly 1 object with position: ${group.position}.`

    // Append position-specific intent brief to user message (not system prompt)
    if (params.intentBriefs?.[index]) {
      userMessage += `\n\nPOSITION BRIEF (execute this intent faithfully):\n${params.intentBriefs[index]}`
    }

    // Position 0 (Quiet) hard constraint: content-driven height only.
    // This position runs on Haiku (per DEFAULT_POSITIONS) which has
    // consistently misapplied viewport-tall layouts to sparse content —
    // a short quote in a min-height:100vh section produces awkward dead
    // space. The system prompt's "Vertical Scale Must Justify Height"
    // rule covers this in principle, but Haiku deprioritizes long
    // system rules; pinning a directive constraint immediately before
    // the work is the reliable channel for slot-specific behavior.
    if (group.position === 0) {
      userMessage += `\n\nPOSITION 0 HARD CONSTRAINT: content-driven height only. Do NOT apply min-height: 100vh, min-height: 80vh, or any viewport-relative min-height on this section. Let the content alone determine the section's natural height. Quiet sections are at their best with tight, intentional proportions — a short quote should produce a short section, not a viewport-tall section with dead space.`
    }

    return {
      url: ANTHROPIC_API_URL,
      position: group.position,
      delayMs: index === 0 ? 0 : config.staggerDelayMs,
      init: {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-api-key': params.apiKey,
          'anthropic-version': '2023-06-01',
          'anthropic-beta': 'prompt-caching-2024-07-31',
        },
        body: JSON.stringify({
          model: group.model ?? config.model,
          max_tokens: group.maxTokens,
          ...(group.temperature !== undefined ? { temperature: group.temperature } : {}),
          stream: true,
          system: [{ type: 'text', text: params.systemPrompt, cache_control: { type: 'ephemeral' } }],
          messages: [{ role: 'user', content: userMessage }],
        }),
        signal: AbortSignal.timeout(config.timeoutMs),
      },
    }
  })
}

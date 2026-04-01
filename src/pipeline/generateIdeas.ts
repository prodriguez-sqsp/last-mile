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
          model: config.model,
          max_tokens: group.maxTokens,
          stream: true,
          system: [{ type: 'text', text: params.systemPrompt, cache_control: { type: 'ephemeral' } }],
          messages: [{ role: 'user', content: userMessage }],
        }),
        signal: AbortSignal.timeout(config.timeoutMs),
      },
    }
  })
}

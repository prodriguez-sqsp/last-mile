import type { GenerationConfig, PositionConfig, PreparedRequest } from '../types'
import { DEFAULT_CONFIG } from '../types'

const ANTHROPIC_API_URL = 'https://api.anthropic.com/v1/messages'

/**
 * Build fetch-ready request configs for parallel idea generation.
 *
 * Returns an array of PreparedRequest objects — one per position.
 * The consumer controls when/where to execute these (Cloudflare Worker, Node, etc.).
 *
 * Position 0 has delayMs=0 (fires immediately to warm the prompt cache).
 * Positions 1-5 have delayMs=staggerDelayMs (hit the warm cache).
 */
export function buildGenerateIdeaRequests(params: {
  prompt: string
  systemPrompt: string
  apiKey: string
  config?: Partial<GenerationConfig>
  weatherContext?: string
  dateContext?: string
}): PreparedRequest[] {
  const config: GenerationConfig = { ...DEFAULT_CONFIG, ...params.config }
  const userMessage = params.prompt + (params.weatherContext ?? '') + (params.dateContext ?? '')

  return config.positions.map((group: PositionConfig, index: number) => {
    const posMsg = `${userMessage}\n\nGenerate ONLY ${group.label} from the SIX IDEAS spectrum. Return a JSON array containing exactly 1 object with position: ${group.position}.`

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
          messages: [{ role: 'user', content: posMsg }],
        }),
        signal: AbortSignal.timeout(config.timeoutMs),
      },
    }
  })
}

import type { SiteContext } from '../types'

const ANTHROPIC_API_URL = 'https://api.anthropic.com/v1/messages'

/**
 * Build a fetch-ready request for a prompt suggestion (Haiku, fast).
 * The consumer executes the fetch and extracts `content[0].text`.
 */
export function buildSuggestPromptRequest(params: {
  siteContext: SiteContext
  sectionIndex: number
  apiKey: string
  model?: string
}): { url: string; init: RequestInit } {
  return {
    url: ANTHROPIC_API_URL,
    init: {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-api-key': params.apiKey,
        'anthropic-version': '2023-06-01',
      },
      body: JSON.stringify({
        model: params.model ?? 'claude-haiku-4-5-20251001',
        max_tokens: 60,
        system: `You are a creative strategist. Given a brand's identity, suggest one compelling website section idea that would increase visitor engagement. The suggestion should be specific to this brand — not generic. Keep it under 12 words. Return ONLY the suggestion text, no quotes, no explanation.\n\nBRAND CONTEXT:\n${params.siteContext.llmContext}`,
        messages: [{ role: 'user', content: `Suggest a section idea for position ${params.sectionIndex} on this site.` }],
      }),
    },
  }
}

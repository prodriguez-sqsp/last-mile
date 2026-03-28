import type { SiteContext } from '../types'

const ANTHROPIC_API_URL = 'https://api.anthropic.com/v1/messages'

/**
 * Build a fetch-ready request for crafting notes (Haiku, fast).
 * The consumer executes the fetch and parses the JSON array from `content[0].text`.
 */
export function buildCraftNotesRequest(params: {
  prompt: string
  siteContext: SiteContext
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
        max_tokens: 150,
        system: `You are a creative director beginning work on a website section. Given a user's prompt and a brand context, generate exactly 3 short crafting notes (6-10 words each) that show your creative thinking process — what you're considering, researching, or composing for this specific request. Each note should end with an ellipsis (…). Return ONLY a JSON array of 3 strings. No explanation.\n\nBRAND CONTEXT:\n${params.siteContext.llmContext}`,
        messages: [{ role: 'user', content: params.prompt }],
      }),
    },
  }
}

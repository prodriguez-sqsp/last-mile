import type { IdeaItem, StreamHandle } from '../types'

/**
 * Stream ideas from an SSE endpoint as they're generated.
 * Calls onIdea() for each complete or partial idea received.
 * Returns a handle with cancel() to abort the stream.
 *
 * @param endpoint - The URL to POST to (e.g. '/api/generate-ideas' or a full URL)
 * @param params - Request body parameters
 * @param onIdea - Called for each idea (complete or partial)
 * @param onDone - Called when the stream ends
 * @param onError - Called on error
 * @param buildHeaders - Optional function to build request headers (e.g. add API key)
 */
export function streamIdeas(
  endpoint: string,
  params: {
    prompt: string
    siteId: string
    lat?: number
    lon?: number
    [key: string]: unknown
  },
  onIdea: (idea: IdeaItem) => void,
  onDone: () => void,
  onError: (err: Error) => void,
  buildHeaders?: () => Record<string, string>,
): StreamHandle {
  const controller = new AbortController()

  ;(async () => {
    try {
      const headers: Record<string, string> = {
        'Content-Type': 'application/json',
        ...buildHeaders?.(),
      }

      const response = await fetch(endpoint, {
        method: 'POST',
        headers,
        body: JSON.stringify(params),
        signal: controller.signal,
      })

      if (!response.ok) {
        const text = await response.text()
        throw new Error(text || `API error: ${response.status}`)
      }

      const reader = response.body!.getReader()
      const decoder = new TextDecoder()
      let buffer = ''

      while (true) {
        const { done, value } = await reader.read()
        if (done) break

        buffer += decoder.decode(value, { stream: true })

        // Process complete SSE events (separated by double newline)
        const events = buffer.split('\n\n')
        buffer = events.pop()! // keep incomplete event

        for (const event of events) {
          const line = event.trim()
          if (!line.startsWith('data: ')) continue
          const data = line.slice(6)

          if (data === '[DONE]') {
            onDone()
            return
          }

          try {
            const parsed = JSON.parse(data)
            if (parsed.error) {
              onError(new Error(parsed.error))
              return
            }
            onIdea(parsed as IdeaItem)
          } catch { /* skip malformed */ }
        }
      }

      onDone()
    } catch (err) {
      if (controller.signal.aborted) return // cancelled intentionally
      onError(err instanceof Error ? err : new Error(String(err)))
    }
  })()

  return { cancel: () => controller.abort() }
}

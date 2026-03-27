import { useState, useCallback, useMemo, useRef } from 'react'
import {
  buildSystemPrompt,
  buildImageCatalog,
  buildGenerateIdeaRequests,
  extractAndEmitIdeas,
  DEFAULT_POSITIONS,
} from 'turley'
import context from '../../turley.context.json'

export interface IdeaItem {
  id?: string
  title?: string
  description?: string
  position?: number
  htmlContent?: string
  category?: string
  _partial?: boolean
}

// Use positions 0 (Refined), 2 (Expressive), 4 (Ambitious) for variety
const THREE_POSITIONS = [DEFAULT_POSITIONS[0], DEFAULT_POSITIONS[2], DEFAULT_POSITIONS[4]]

export function useIdeaGeneration(apiKey: string) {
  const [ideas, setIdeas] = useState<IdeaItem[]>([])
  const [isGenerating, setIsGenerating] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [activeDividerIndex, setActiveDividerIndex] = useState<number | null>(null)
  const abortRef = useRef<AbortController | null>(null)

  const systemPrompt = useMemo(() => {
    const imageCatalog = buildImageCatalog(context.imageDescriptions)
    return buildSystemPrompt(context.llmContext, context.cssVariables, imageCatalog)
  }, [])

  const dismiss = useCallback((dividerIndex: number) => {
    if (activeDividerIndex === dividerIndex) {
      abortRef.current?.abort()
      setIdeas([])
      setIsGenerating(false)
      setError(null)
      setActiveDividerIndex(null)
    }
  }, [activeDividerIndex])

  const generate = useCallback(async (prompt: string, dividerIndex: number) => {
    if (!apiKey) {
      setActiveDividerIndex(dividerIndex)
      setError('Set your Anthropic API key in the toolbar first')
      return
    }
    if (!prompt.trim()) return

    // Cancel any in-flight generation
    abortRef.current?.abort()
    const controller = new AbortController()
    abortRef.current = controller

    setActiveDividerIndex(dividerIndex)
    setIdeas([])
    setIsGenerating(true)
    setError(null)

    try {
      const requests = buildGenerateIdeaRequests({
        prompt,
        systemPrompt,
        apiKey,
        config: { positions: THREE_POSITIONS },
      })

      // Add browser-access header and our abort signal to each request
      for (const req of requests) {
        const headers = req.init.headers as Record<string, string>
        headers['anthropic-dangerous-direct-browser-access'] = 'true'
        req.init.signal = controller.signal
      }

      let ideasEmitted = 0

      const executeRequest = async (req: typeof requests[0]) => {
        if (req.delayMs > 0) {
          await new Promise(resolve => setTimeout(resolve, req.delayMs))
        }
        if (controller.signal.aborted) return

        console.log('[turley] Fetching position', req.position)
        const response = await fetch(req.url, req.init)
        console.log('[turley] Response status:', response.status)
        if (!response.ok) {
          const text = await response.text()
          throw new Error(`API error ${response.status}: ${text}`)
        }

        const reader = response.body!.getReader()
        const decoder = new TextDecoder()
        let sseBuffer = ''
        let contentText = ''
        let parsePos = 0

        while (true) {
          const { done, value } = await reader.read()
          if (done) break

          sseBuffer += decoder.decode(value, { stream: true })
          const chunks = sseBuffer.split('\n\n')
          sseBuffer = chunks.pop()!

          for (const chunk of chunks) {
            const trimmed = chunk.trim()
            // Handle multi-line SSE events (event: ... \n data: ...)
            const dataLine = trimmed.split('\n').find(l => l.startsWith('data: '))
            if (!dataLine) continue
            const data = dataLine.slice(6)
            if (data === '[DONE]') continue

            try {
              const event = JSON.parse(data)
              if (event.type === 'error') {
                throw new Error(event.error?.message || 'Stream error')
              }
              if (event.type === 'content_block_delta' && event.delta?.text) {
                contentText += event.delta.text
                extractAndEmitIdeas(contentText, parsePos, (idea: IdeaItem, newPos: number) => {
                  parsePos = newPos
                  ideasEmitted++
                  console.log('[turley] Idea emitted:', idea.title || '(partial)', 'position:', idea.position)
                  setIdeas(prev => {
                    const idx = prev.findIndex(i => i.position === idea.position)
                    if (idx >= 0) {
                      const updated = [...prev]
                      updated[idx] = idea
                      return updated
                    }
                    return [...prev, idea]
                  })
                })
              }
            } catch (e) {
              if (e instanceof Error && e.message !== 'Stream error') {
                // Skip malformed SSE JSON
              } else {
                throw e
              }
            }
          }
        }
        console.log('[turley] Position', req.position, 'done. Content length:', contentText.length)
      }

      const results = await Promise.allSettled(
        requests.map(req => executeRequest(req))
      )

      if (controller.signal.aborted) return

      // Surface errors
      const failures = results.filter(r => r.status === 'rejected') as PromiseRejectedResult[]
      if (failures.length > 0) {
        const msg = failures[0].reason instanceof Error ? failures[0].reason.message : String(failures[0].reason)
        console.error('[turley] Generation error:', msg)
        setError(msg)
      } else if (ideasEmitted === 0) {
        // All requests succeeded but no ideas were parsed — something is wrong
        console.error('[turley] No ideas parsed from successful responses')
        setError('No ideas generated — try a different prompt')
      }
    } catch (err) {
      if (!controller.signal.aborted) {
        const msg = err instanceof Error ? err.message : 'Generation failed'
        console.error('[turley] Unexpected error:', msg)
        setError(msg)
      }
    } finally {
      if (!controller.signal.aborted) {
        setIsGenerating(false)
      }
    }
  }, [apiKey, systemPrompt])

  return { ideas, isGenerating, error, generate, dismiss, activeDividerIndex }
}

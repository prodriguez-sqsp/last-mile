import { useState, useCallback, useMemo, useRef } from 'react'
import { buildSystemPrompt } from '../pipeline/buildSystemPrompt'
import { buildImageCatalog } from '../pipeline/buildImageCatalog'
import { buildGenerateIdeaRequests } from '../pipeline/generateIdeas'
import { extractAndEmitIdeas } from '../pipeline/extractAndEmitIdeas'
import { generateIntent } from '../pipeline/generateIntent'
import { fetchWithRetry } from '../pipeline/fetchWithRetry'
import { DEFAULT_POSITIONS } from '../pipeline/types'
import context from '../../turley.context.json'

export interface IdeaItem {
  id?: string
  title?: string
  description?: string
  position?: number
  htmlContent?: string
  /** Authoritative schema emitted alongside `htmlContent` by the schema-first
   *  pipeline. When present, the section editor consumes this directly and
   *  skips the legacy `transformIdeaToComponent` call entirely. Legacy idea
   *  outputs without this field fall back to the transform pipeline. */
  schema?: import('../types/schema-extensions').TabbedComponentSchema
  category?: string
  _partial?: boolean
}

/** Coarse-grained phases the UI can subscribe to for status messaging. They
 *  map onto observable points in `generate()` below — see the inline phase
 *  transitions. The `briefCount` field is set when `phase === 'briefs-ready'`
 *  and after, so the cycling status row can render "Creating briefs for your
 *  N sections" with a real N. */
export type PipelinePhase =
  | 'idle'
  | 'preflight'
  | 'briefs-ready'
  | 'requesting'
  | 'streaming'
  | 'applying'
  | 'complete'
  | 'error'

export interface PipelineStatus {
  phase: PipelinePhase
  briefCount: number | null
}

export function useIdeaGeneration(apiKey: string) {
  const [ideas, setIdeas] = useState<IdeaItem[]>([])
  const [isGenerating, setIsGenerating] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [activeDividerIndex, setActiveDividerIndex] = useState<number | null>(null)
  const [status, setStatus] = useState<PipelineStatus>({ phase: 'idle', briefCount: null })
  const abortRef = useRef<AbortController | null>(null)

  // Pre-compute the image catalog (stable across renders)
  const imageCatalog = useMemo(() => buildImageCatalog(context.imageDescriptions), [])

  const dismiss = useCallback((dividerIndex: number) => {
    if (activeDividerIndex === dividerIndex) {
      abortRef.current?.abort()
      setIdeas([])
      setIsGenerating(false)
      setError(null)
      setActiveDividerIndex(null)
      setStatus({ phase: 'idle', briefCount: null })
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
    setStatus({ phase: 'preflight', briefCount: null })

    try {
      // --- Phase 1: Intent preflight ---
      console.log('[pipeline] Running intent preflight...')
      const briefs = await generateIntent({
        prompt,
        siteContext: context.llmContext,
        cssVars: context.cssVariables,
        imageCatalog,
        apiKey,
        signal: controller.signal,
      })
      console.log('[pipeline] Intent briefs received:', briefs.map(b => b.label))
      setStatus({ phase: 'briefs-ready', briefCount: briefs.length })

      if (controller.signal.aborted) return

      // --- Phase 2: One shared system prompt (cacheable) + briefs in user messages ---
      const systemPrompt = buildSystemPrompt(
        context.llmContext,
        context.cssVariables,
        imageCatalog,
      )

      // Map briefs to positions, only generate for positions that have briefs
      const positionsWithBriefs = briefs.map(brief => {
        const pos = DEFAULT_POSITIONS.find(p => p.position === brief.position)
        return pos ? { brief, pos } : null
      }).filter(Boolean) as Array<{ brief: typeof briefs[0]; pos: typeof DEFAULT_POSITIONS[0] }>

      const intentBriefStrings = positionsWithBriefs.map(({ brief }) =>
        JSON.stringify(brief, null, 2)
      )

      const requests = buildGenerateIdeaRequests({
        prompt,
        systemPrompt,
        apiKey,
        intentBriefs: intentBriefStrings,
        config: { positions: positionsWithBriefs.map(({ pos }) => pos) },
      })

      // Add browser-access header and our abort signal to each request
      for (const req of requests) {
        const headers = req.init.headers as Record<string, string>
        headers['anthropic-dangerous-direct-browser-access'] = 'true'
        req.init.signal = controller.signal
      }

      let ideasEmitted = 0
      let firstStreamFlipped = false
      // Flipped to 'requesting' synchronously before kicking off the parallel
      // fetches; the first stream chunk flips it to 'streaming' inside
      // executeRequest. Done this way (not before Promise.allSettled) so the
      // status row shows "Thinking about which design techniques to use"
      // during fetch-then-warmup, then flips to "Generating sections..." the
      // moment the model starts producing tokens.
      setStatus(s => ({ ...s, phase: 'requesting' }))

      const executeRequest = async (req: typeof requests[0]) => {
        if (req.delayMs > 0) {
          await new Promise(resolve => setTimeout(resolve, req.delayMs))
        }
        if (controller.signal.aborted) return

        console.log('[pipeline] Fetching position', req.position)
        const response = await fetchWithRetry(req.url, req.init)
        console.log('[pipeline] Response status:', response.status)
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
              // Debug: log all event types to diagnose empty responses
              if (event.type !== 'content_block_delta') {
                console.log('[pipeline] SSE event:', event.type, event.stop_reason || '', JSON.stringify(event).slice(0, 200))
              }
              if (event.type === 'error') {
                throw new Error(event.error?.message || 'Stream error')
              }
              if (event.type === 'content_block_delta' && event.delta?.text) {
                contentText += event.delta.text
                if (!firstStreamFlipped) {
                  firstStreamFlipped = true
                  setStatus(s => ({ ...s, phase: 'streaming' }))
                }
                extractAndEmitIdeas(contentText, parsePos, (idea: IdeaItem, newPos: number) => {
                  parsePos = newPos
                  // Tag partials with the request's known position — each request
                  // generates exactly 1 idea, so we always know which position it is
                  if (idea.position === undefined) {
                    idea.position = req.position
                  }
                  ideasEmitted++
                  console.log('[pipeline] Idea emitted:', idea.title || '(partial)', 'position:', idea.position)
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
              // Re-throw real errors (stream errors, overloaded, etc.)
              // Only swallow JSON parse errors from malformed SSE chunks
              if (e instanceof SyntaxError) {
                // Skip malformed SSE JSON
              } else {
                throw e
              }
            }
          }
        }
        console.log('[pipeline] Position', req.position, 'done. Content length:', contentText.length)
      }

      const results = await Promise.allSettled(
        requests.map(req => executeRequest(req))
      )

      if (controller.signal.aborted) return

      // Brief 'applying' beat after streams resolve, before complete — covers
      // post-ingest transforms (sanitize bg, theme assign, canonicalize
      // images) the consumer runs synchronously after each idea.
      setStatus(s => ({ ...s, phase: 'applying' }))

      // Surface errors
      const failures = results.filter(r => r.status === 'rejected') as PromiseRejectedResult[]
      if (failures.length > 0) {
        const msg = failures[0].reason instanceof Error ? failures[0].reason.message : String(failures[0].reason)
        console.error('[pipeline] Generation error:', msg)
        setError(msg)
        setStatus(s => ({ ...s, phase: 'error' }))
      } else if (ideasEmitted === 0) {
        console.error('[pipeline] No ideas parsed from successful responses')
        setError('No ideas generated — try a different prompt')
        setStatus(s => ({ ...s, phase: 'error' }))
      } else {
        setStatus(s => ({ ...s, phase: 'complete' }))
      }
    } catch (err) {
      if (!controller.signal.aborted) {
        const msg = err instanceof Error ? err.message : 'Generation failed'
        console.error('[pipeline] Unexpected error:', msg)
        setError(msg)
        setStatus(s => ({ ...s, phase: 'error' }))
      }
    } finally {
      if (!controller.signal.aborted) {
        setIsGenerating(false)
      }
    }
  }, [apiKey, imageCatalog])

  // Refine a single variant in place. Used by Preview Mode when the user
  // submits comments / a follow-up. Skips intent preflight; the caller has
  // already composed the refinement prompt (typically with annotation text
  // and the load-bearing "Keep ALL elements that are NOT listed below…"
  // sentence). Streams into the existing position slot, leaving the other
  // variants untouched.
  const regenerateIdeaInPlace = useCallback(async (
    position: number,
    dividerIndex: number,
    composedPrompt: string,
  ) => {
    if (!apiKey) {
      setError('Set your Anthropic API key in the toolbar first')
      return
    }

    abortRef.current?.abort()
    const controller = new AbortController()
    abortRef.current = controller

    setActiveDividerIndex(dividerIndex)
    setIsGenerating(true)
    setError(null)
    setStatus({ phase: 'streaming', briefCount: 1 })

    try {
      const systemPrompt = buildSystemPrompt(
        context.llmContext,
        context.cssVariables,
        imageCatalog,
      )

      const positionConfig =
        DEFAULT_POSITIONS.find(p => p.position === position) ?? DEFAULT_POSITIONS[0]

      const requests = buildGenerateIdeaRequests({
        prompt: composedPrompt,
        systemPrompt,
        apiKey,
        intentBriefs: [composedPrompt],
        config: { positions: [positionConfig] },
      })

      for (const req of requests) {
        const headers = req.init.headers as Record<string, string>
        headers['anthropic-dangerous-direct-browser-access'] = 'true'
        req.init.signal = controller.signal
      }

      // Mark the slot in-flight so the preview iframe can show a loading
      // state if it wants. We keep the existing title/description so the
      // chrome doesn't flash empty.
      setIdeas(prev => prev.map(i =>
        i.position === position
          ? { ...i, _partial: true, htmlContent: '' }
          : i,
      ))

      const req = requests[0]
      const response = await fetchWithRetry(req.url, req.init)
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
                if (idea.position === undefined) idea.position = req.position
                setIdeas(prev => prev.map(i =>
                  i.position === idea.position ? idea : i,
                ))
              })
            }
          } catch (e) {
            if (!(e instanceof SyntaxError)) throw e
          }
        }
      }

      if (controller.signal.aborted) return
      setStatus({ phase: 'complete', briefCount: 1 })
    } catch (err) {
      if (!controller.signal.aborted) {
        const msg = err instanceof Error ? err.message : 'Regeneration failed'
        console.error('[pipeline] Regenerate error:', msg)
        setError(msg)
        setStatus(s => ({ ...s, phase: 'error' }))
      }
    } finally {
      if (!controller.signal.aborted) {
        setIsGenerating(false)
      }
    }
  }, [apiKey, imageCatalog])

  return { ideas, isGenerating, error, generate, regenerateIdeaInPlace, dismiss, activeDividerIndex, status }
}

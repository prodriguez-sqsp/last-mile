import { useState, useCallback, useMemo, useRef } from 'react'
import { buildSystemPrompt } from '../pipeline/buildSystemPrompt'
import { buildImageCatalog } from '../pipeline/buildImageCatalog'
import { buildGenerateIdeaRequests } from '../pipeline/generateIdeas'
import { extractAndEmitIdeas } from '../pipeline/extractAndEmitIdeas'
import { generateIntent, generateIntentForPosition } from '../pipeline/generateIntent'
import { fetchWithRetry } from '../pipeline/fetchWithRetry'
import { getPositionsForPage, DEFAULT_CONFIG, type PreparedRequest, type SiteContext } from '../pipeline/types'
import { buildClarifyingContext, type ClarifyingAnswer } from './usePromptEvaluation'
import { findDemoIdeasForPrompt } from '../pipeline/demoOverrides'
import type { SitePageId } from '../utils/sitePages'
import turleyContext from '../../turley.context.json'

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

/**
 * Active site context for the section generator. Defaults to the Adrienne
 * (turley) context so existing call sites that don't pass an override keep
 * working. River pages pass their own context so the LLM only references
 * River's vendored assets + brand voice.
 */
export function useIdeaGeneration(
  apiKey: string,
  siteContext: SiteContext = turleyContext as SiteContext,
  activePageId: SitePageId,
) {
  const context = siteContext
  const [ideas, setIdeas] = useState<IdeaItem[]>([])
  const [isGenerating, setIsGenerating] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [activeSeamKey, setActiveSeamKey] = useState<string | null>(null)
  const [status, setStatus] = useState<PipelineStatus>({ phase: 'idle', briefCount: null })
  // Positions whose generation failed (either at intent preflight or
  // during idea-gen streaming). The carousel renders these as
  // persistent "Failed" thumbnails with an inline retry affordance,
  // instead of silently dropping the slot.
  const [failedPositions, setFailedPositions] = useState<Set<number>>(new Set())
  // Positions whose per-slot retry is in flight — rendered as
  // SkeletonCards in the carousel during the retry.
  const [retryingPositions, setRetryingPositions] = useState<Set<number>>(new Set())
  // Positions that have finished streaming (idea arrived with
  // _partial !== true). Consumed by ThinkingStatusRow to fire a
  // one-shot "Variant N is ready" string when a new entry appears.
  // Append-only within a single generation; reset on a fresh
  // generate() call.
  const [completedPositions, setCompletedPositions] = useState<number[]>([])
  const abortRef = useRef<AbortController | null>(null)
  // Stash the most recent generation prompt so per-slot retries can
  // reuse it. Retries don't take a new user prompt — they re-run the
  // same intent + idea-gen flow for the failed slot.
  const lastPromptRef = useRef<string>('')

  // Pre-compute the image catalog. Recomputes when the active site
  // context changes (e.g., switching between Adrienne and River pages) so
  // the LLM always references only the assets vendored for the active site.
  const imageCatalog = useMemo(() => buildImageCatalog(context.imageDescriptions), [context.imageDescriptions])

  const dismiss = useCallback((seamKey: string) => {
    if (activeSeamKey === seamKey) {
      abortRef.current?.abort()
      setIdeas([])
      setIsGenerating(false)
      setError(null)
      setActiveSeamKey(null)
      setStatus({ phase: 'idle', briefCount: null })
      setFailedPositions(new Set())
      setRetryingPositions(new Set())
      setCompletedPositions([])
    }
  }, [activeSeamKey])

  const generate = useCallback(async (
    prompt: string,
    seamKey: string,
    clarifyingAnswers?: ClarifyingAnswer[],
  ) => {
    if (!prompt.trim()) return

    // demoOverrides short-circuit. Phase 1.0.f ships the plumbing with a
    // stub that always returns null; Phase 1.5 wires the real lookup. When
    // a match exists we bypass the LLM entirely (including the apiKey
    // gate, so the All Hands demo runs offline) and seed the carousel with
    // the staged ideas as if a real generation completed. Mirror every
    // state reset the live pipeline performs so the UI behaves identically
    // — phase lands on 'complete', activeSeamKey is set, retry / failure
    // sets are cleared, lastPromptRef is stashed for any subsequent retry.
    const demoIdeas = findDemoIdeasForPrompt(activePageId, prompt)
    if (demoIdeas) {
      abortRef.current?.abort()
      setActiveSeamKey(seamKey)
      setError(null)
      setFailedPositions(new Set())
      setRetryingPositions(new Set())
      lastPromptRef.current = prompt
      setIdeas(demoIdeas)
      setIsGenerating(false)
      setStatus({ phase: 'complete', briefCount: demoIdeas.length })
      setCompletedPositions(demoIdeas.map(i => i.position!).filter(p => p !== undefined))
      return
    }

    if (!apiKey) {
      setActiveSeamKey(seamKey)
      setError('Set your Anthropic API key in the toolbar first')
      return
    }

    // Cancel any in-flight generation
    abortRef.current?.abort()
    const controller = new AbortController()
    abortRef.current = controller

    setActiveSeamKey(seamKey)
    setIdeas([])
    setIsGenerating(true)
    setError(null)
    setStatus({ phase: 'preflight', briefCount: null })
    setFailedPositions(new Set())
    setRetryingPositions(new Set())
    setCompletedPositions([])

    // Append clarifying-question answers (from usePromptEvaluation) to the
    // user prompt so they reach both intent pre-flight and idea generation
    // as one continuous brief. lastPromptRef tracks the original user text
    // so the UI's display copy stays clean.
    const effectivePrompt = prompt + (clarifyingAnswers ? buildClarifyingContext(clarifyingAnswers) : '')
    lastPromptRef.current = prompt

    // Per-page position spectrum. Raquel runs a single Sonnet-backed
    // Confident; River-family pages keep the 3-position Quiet/Confident/
    // Ambitious spectrum. The intent preflight (generateIntent) reads the
    // same spectrum off `activePageId` internally; we resolve it here too
    // so the brief-landed callback can look up the matching PositionConfig.
    const pageSpectrum = getPositionsForPage(activePageId)

    try {
      // System prompt is independent of briefs, so build it up-front. This
      // lets us fire each idea-gen call the instant its corresponding
      // brief lands, without re-computing the prompt per call.
      const systemPrompt = buildSystemPrompt(
        context.llmContext,
        context.cssVariables,
        imageCatalog,
      )

      let ideasEmitted = 0
      let firstStreamFlipped = false
      let briefFireCount = 0
      let requestingFlipped = false
      const ideaGenPromises: Promise<void>[] = []
      // Tracks which positions successfully produced at least one idea
      // emission. Anything in DEFAULT_POSITIONS but missing from this
      // set at the end of the run is a failed slot (failed at intent,
      // failed at idea-gen, or empty / unparseable response).
      const succeededPositions = new Set<number>()

      // executeRequest closes over the shared mutable counters
      // (firstStreamFlipped, ideasEmitted) so multiple parallel calls
      // coordinate the streaming → applying status flip exactly once.
      const executeRequest = async (req: PreparedRequest) => {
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
                  succeededPositions.add(req.position)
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
                  // Mark this position as fully streamed for the
                  // ThinkingStatusRow one-shot. Dedup so partials
                  // emitted earlier in the stream don't fire again.
                  if (idea._partial !== true && idea.position !== undefined) {
                    const p = idea.position
                    setCompletedPositions(prev => prev.includes(p) ? prev : [...prev, p])
                  }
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

      // --- Fused phase 1+2: intent preflight streams briefs into onBrief,
      //     which fires idea-gen for each position the instant its brief
      //     resolves. Saves the slowest-brief wait (~0.5-1.5s on the lead
      //     position). The first idea-gen call still gets delayMs=0 so it
      //     triggers the cache write; subsequent ones inherit the small
      //     stagger so they read from the warm cache. ---
      console.log('[pipeline] Running intent preflight (streaming briefs into idea-gen)...')
      const briefs = await generateIntent({
        prompt: effectivePrompt,
        siteContext: context.llmContext,
        cssVars: context.cssVariables,
        imageCatalog,
        apiKey,
        activePageId,
        signal: controller.signal,
        onBrief: (brief) => {
          if (controller.signal.aborted) return
          const pos = pageSpectrum.find(p => p.position === brief.position)
          if (!pos) return

          const requests = buildGenerateIdeaRequests({
            prompt: effectivePrompt,
            systemPrompt,
            apiKey,
            intentBriefs: [JSON.stringify(brief, null, 2)],
            // buildGenerateIdeaRequests applies stagger via index; with
            // a single-position call the only request gets delayMs=0.
            // We override delayMs below based on inter-fire order.
            config: { positions: [pos], staggerDelayMs: 0 },
          })
          const req = requests[0]
          const idx = briefFireCount++
          req.delayMs = idx === 0 ? 0 : DEFAULT_CONFIG.staggerDelayMs
          const headers = req.init.headers as Record<string, string>
          headers['anthropic-dangerous-direct-browser-access'] = 'true'
          req.init.signal = controller.signal

          if (!requestingFlipped) {
            requestingFlipped = true
            setStatus(s => ({ ...s, phase: 'requesting' }))
          }

          console.log('[pipeline] Brief landed for position', brief.position, '— firing idea-gen with delay', req.delayMs, 'ms')
          ideaGenPromises.push(executeRequest(req))
        },
      })
      console.log('[pipeline] Intent briefs received:', briefs.map(b => b.label))
      setStatus(s => ({ ...s, briefCount: briefs.length }))

      if (controller.signal.aborted) return

      const results = await Promise.allSettled(ideaGenPromises)

      if (controller.signal.aborted) return

      // Brief 'applying' beat after streams resolve, before complete — covers
      // post-ingest transforms (sanitize bg, theme assign, canonicalize
      // images) the consumer runs synchronously after each idea.
      setStatus(s => ({ ...s, phase: 'applying' }))

      // Per-slot failure detection. Any expected position not in
      // succeededPositions failed somewhere — intent (no brief landed
      // so no idea-gen fired), the idea-gen request itself (rejected
      // in Promise.allSettled), or stream-without-emission (empty /
      // unparseable content). These all converge to "the carousel has
      // no card for this slot," which is what the user sees.
      const failed = new Set<number>()
      for (const pos of pageSpectrum) {
        if (!succeededPositions.has(pos.position)) failed.add(pos.position)
      }
      if (failed.size > 0) setFailedPositions(failed)

      // Surface errors
      const failures = results.filter(r => r.status === 'rejected') as PromiseRejectedResult[]
      if (failures.length > 0 && succeededPositions.size === 0) {
        // ALL slots failed — surface as a hard error, mirroring the
        // pre-retry behavior. Partial failures fall through to
        // `complete` so the user sees the succeeded slots alongside
        // the Failed thumbnails (with retry affordance).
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
  }, [apiKey, imageCatalog, activePageId])

  // Per-slot retry. Triggered from the carousel's FailedCard when the
  // user taps "Try Again" on a slot that didn't produce content during
  // the initial run. Re-runs intent (single-position) + idea-gen for
  // that slot only, leaving the other slots untouched.
  const retryPosition = useCallback(async (position: number) => {
    if (!apiKey) return
    if (retryingPositions.has(position)) return
    if (isGenerating) return  // don't compete with the initial pipeline
    const lastPrompt = lastPromptRef.current
    if (!lastPrompt) return

    const pos = getPositionsForPage(activePageId).find(p => p.position === position)
    if (!pos) return

    // Move from failed → retrying for visual handoff (FailedCard
    // unmounts, SkeletonCard mounts).
    setRetryingPositions(prev => {
      const next = new Set(prev)
      next.add(position)
      return next
    })
    setFailedPositions(prev => {
      const next = new Set(prev)
      next.delete(position)
      return next
    })

    // Surface the same thinking-row strings the main pipeline uses
    // (preflight → requesting → streaming → applying → complete).
    // ThinkingStatusRow visibility is also gated on retryingPositions
    // in App.tsx so the row re-appears for retries.
    setStatus({ phase: 'preflight', briefCount: null })

    const controller = new AbortController()
    let succeeded = false
    let firstStreamFlipped = false

    try {
      // Step 1: regenerate the intent brief for this position only.
      const brief = await generateIntentForPosition({
        prompt: lastPrompt,
        siteContext: context.llmContext,
        cssVars: context.cssVariables,
        imageCatalog,
        apiKey,
        position,
        activePageId,
        signal: controller.signal,
      })

      // Step 2: build the idea-gen request for this position.
      const systemPrompt = buildSystemPrompt(
        context.llmContext,
        context.cssVariables,
        imageCatalog,
      )
      const requests = buildGenerateIdeaRequests({
        prompt: lastPrompt,
        systemPrompt,
        apiKey,
        intentBriefs: [JSON.stringify(brief, null, 2)],
        config: { positions: [pos], staggerDelayMs: 0 },
      })
      const req = requests[0]
      req.delayMs = 0
      const headers = req.init.headers as Record<string, string>
      headers['anthropic-dangerous-direct-browser-access'] = 'true'
      req.init.signal = controller.signal

      // Brief landed → flip to 'requesting' (waiting for the model
      // to start streaming idea tokens).
      setStatus(s => ({ ...s, phase: 'requesting' }))

      // Step 3: stream + parse, identical to the main pipeline's
      // executeRequest path but inlined here to keep the closure
      // boundary clean. Marks succeeded the moment an idea emits.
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
              if (!firstStreamFlipped) {
                firstStreamFlipped = true
                setStatus(s => ({ ...s, phase: 'streaming' }))
              }
              extractAndEmitIdeas(contentText, parsePos, (idea: IdeaItem, newPos: number) => {
                parsePos = newPos
                if (idea.position === undefined) idea.position = position
                succeeded = true
                setIdeas(prev => {
                  const idx = prev.findIndex(i => i.position === idea.position)
                  if (idx >= 0) {
                    const updated = [...prev]
                    updated[idx] = idea
                    return updated
                  }
                  return [...prev, idea]
                })
                if (idea._partial !== true && idea.position !== undefined) {
                  const p = idea.position
                  setCompletedPositions(prev => prev.includes(p) ? prev : [...prev, p])
                }
              })
            }
          } catch (e) {
            if (!(e instanceof SyntaxError)) throw e
          }
        }
      }
      console.log('[pipeline] Retry position', position, 'done. succeeded:', succeeded, 'content length:', contentText.length)
    } catch (err) {
      console.error('[pipeline] Retry position', position, 'failed:', err)
    } finally {
      setRetryingPositions(prev => {
        const next = new Set(prev)
        next.delete(position)
        return next
      })
      // If retry didn't produce an idea (network error, parse fail,
      // empty content), re-add to failed so the FailedCard returns and
      // the user can try again.
      if (!succeeded) {
        setFailedPositions(prev => {
          const next = new Set(prev)
          next.add(position)
          return next
        })
      }
      // Status terminates at 'applying' → 'complete' on success, or
      // back to 'complete' on failure (matches the main pipeline's
      // partial-failure-as-complete policy — the FailedCard itself
      // is now the user-facing failure surface).
      setStatus(s => ({ ...s, phase: 'applying' }))
      setStatus(s => ({ ...s, phase: 'complete' }))
    }
  }, [apiKey, imageCatalog, isGenerating, retryingPositions, activePageId])

  // Refine a single variant in place. Used by Preview Mode when the user
  // submits comments / a follow-up. Skips intent preflight; the caller has
  // already composed the refinement prompt (typically with annotation text
  // and the load-bearing "Keep ALL elements that are NOT listed below…"
  // sentence). Streams into the existing position slot, leaving the other
  // variants untouched.
  const regenerateIdeaInPlace = useCallback(async (
    position: number,
    seamKey: string,
    composedPrompt: string,
  ) => {
    if (!apiKey) {
      setError('Set your Anthropic API key in the toolbar first')
      return
    }

    abortRef.current?.abort()
    const controller = new AbortController()
    abortRef.current = controller

    setActiveSeamKey(seamKey)
    setIsGenerating(true)
    setError(null)
    setStatus({ phase: 'streaming', briefCount: 1 })

    try {
      const systemPrompt = buildSystemPrompt(
        context.llmContext,
        context.cssVariables,
        imageCatalog,
      )

      const spectrum = getPositionsForPage(activePageId)
      const positionConfig =
        spectrum.find(p => p.position === position) ?? spectrum[0]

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
  }, [apiKey, imageCatalog, activePageId])

  return { ideas, isGenerating, error, generate, regenerateIdeaInPlace, dismiss, activeSeamKey, status, failedPositions, retryingPositions, retryPosition, completedPositions }
}

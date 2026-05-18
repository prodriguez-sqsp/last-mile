import { useCallback, useRef, useState } from 'react'
import context from '../../turley.context.json'

const ANTHROPIC_API_URL = 'https://api.anthropic.com/v1/messages'

export interface ClarifyingQuestion {
  question: string
  /** Up to 3 contextually relevant pre-filled answers the user can pick from. */
  options: string[]
  /** True when free-form input is genuinely useful (e.g. specific text content). */
  allowCustom: boolean
}

export interface ClarifyingAnswer {
  question: string
  answer: string
  skipped: boolean
}

export interface EvaluatePromptResult {
  needsClarification: boolean
  questions?: ClarifyingQuestion[]
}

const EVALUATION_SYSTEM_PROMPT = `You are a prompt quality evaluator for a website section generator. A user is asking an AI to generate a website section.

Site context: ${context.llmContext.slice(0, 500)}

Your job: Determine if the user's prompt is specific enough to generate a high-quality, targeted website section. If the prompt is too vague or generic, generate 1-3 essential clarifying questions.

Rules:
- A prompt is SPECIFIC ENOUGH if it describes a clear section type AND gives enough creative direction (mood, content focus, layout preference, or style). Examples: "a full-bleed hero with my best portrait work and a bold headline", "minimal grid gallery of 6 images with hover captions".
- A prompt is TOO VAGUE if it's generic ("make something cool"), lacks a section type ("something with photos"), or gives no creative direction ("add a new section"). Single-word prompts are always vague.
- Only ask ESSENTIAL questions — things that meaningfully change the design direction.
- Max 3 questions. Each question gets up to 3 contextually relevant suggested answers.
- Set allowCustom to true only when the question genuinely benefits from free-form input (e.g. specific text content, a unique concept).
- Questions should be conversational and concise.

Respond with ONLY valid JSON matching this schema:
{
  "needsClarification": boolean,
  "questions": [
    {
      "question": "string",
      "options": ["string", "string", "string"],
      "allowCustom": boolean
    }
  ]
}

If needsClarification is false, omit the questions array or set it to [].`

/**
 * Pre-flight evaluator for user prompts. When a prompt is too vague to generate
 * a high-quality section from, returns up to 3 clarifying questions whose
 * answers can be appended to the user message via
 * `useIdeaGeneration.generate(prompt, dividerIndex, clarifyingAnswers)`.
 *
 * Fail-soft: any error (network, parse, timeout) returns
 * `{ needsClarification: false }` so generation always proceeds.
 */
export function usePromptEvaluation(apiKey: string, model = 'claude-haiku-4-5-20251001') {
  const [isEvaluating, setIsEvaluating] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const abortRef = useRef<AbortController | null>(null)

  const evaluate = useCallback(async (prompt: string): Promise<EvaluatePromptResult> => {
    if (!prompt.trim()) return { needsClarification: false }
    if (!apiKey) return { needsClarification: false }

    abortRef.current?.abort()
    const controller = new AbortController()
    abortRef.current = controller
    const timeout = setTimeout(() => controller.abort(), 15000)

    setIsEvaluating(true)
    setError(null)

    try {
      const response = await fetch(ANTHROPIC_API_URL, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-api-key': apiKey,
          'anthropic-version': '2023-06-01',
          'anthropic-dangerous-direct-browser-access': 'true',
        },
        body: JSON.stringify({
          model,
          // 384 is enough for 3 questions × ~80 tokens of JSON plus
          // wrapping. Cuts decode time meaningfully vs the prior 1024
          // cap; input-token budget (TTFT) is dominated by the system
          // prompt and unaffected by this knob.
          max_tokens: 384,
          system: EVALUATION_SYSTEM_PROMPT,
          messages: [{ role: 'user', content: prompt.trim() }],
        }),
        signal: controller.signal,
      })

      if (!response.ok) {
        const text = await response.text()
        throw new Error(`API error ${response.status}: ${text}`)
      }

      const data = await response.json() as { content?: Array<{ text?: string }> }
      const text = data.content?.[0]?.text ?? ''

      const jsonMatch = text.match(/\{[\s\S]*\}/)
      if (!jsonMatch) return { needsClarification: false }

      const raw = JSON.parse(jsonMatch[0]) as {
        needsClarification?: boolean
        questions?: Array<{ question?: unknown; options?: unknown; allowCustom?: unknown }>
      }

      const result: EvaluatePromptResult = {
        needsClarification: !!raw.needsClarification,
      }

      if (result.needsClarification && Array.isArray(raw.questions)) {
        const questions: ClarifyingQuestion[] = raw.questions
          .filter(q => typeof q?.question === 'string' && Array.isArray(q?.options))
          .slice(0, 3)
          .map(q => ({
            question: String(q.question),
            options: (q.options as unknown[]).filter((o): o is string => typeof o === 'string').slice(0, 3),
            allowCustom: !!q.allowCustom,
          }))
        if (questions.length === 0) return { needsClarification: false }
        result.questions = questions
      }

      return result
    } catch (err) {
      if (controller.signal.aborted) return { needsClarification: false }
      const msg = err instanceof Error ? err.message : 'Evaluation failed'
      setError(msg)
      return { needsClarification: false }
    } finally {
      clearTimeout(timeout)
      if (!controller.signal.aborted) setIsEvaluating(false)
    }
  }, [apiKey, model])

  const cancel = useCallback(() => {
    abortRef.current?.abort()
    setIsEvaluating(false)
  }, [])

  return { isEvaluating, error, evaluate, cancel }
}

/**
 * Format a set of clarifying answers as a context block appended to the user
 * prompt before generation. Skipped answers are dropped. Empty input returns
 * an empty string, so callers can unconditionally concat the result.
 */
export function buildClarifyingContext(answers: ClarifyingAnswer[]): string {
  const answered = answers.filter(a => !a.skipped)
  if (answered.length === 0) return ''
  const lines = answered.map(a => `Q: ${a.question}\nA: ${a.answer}`).join('\n\n')
  return `\n\nClarifying context:\n${lines}`
}

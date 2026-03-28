/** Site context data needed to build system prompts. */
export interface SiteContext {
  llmContext: string
  cssVariables: Record<string, string>
  imageDescriptions: Record<string, string>
}

/** A single generated idea (or partial idea during streaming). */
export interface IdeaItem {
  id?: string
  title?: string
  description?: string
  position?: number
  htmlContent?: string
  category?: string
  _partial?: boolean
}

/** Configuration for a single position in the idea spectrum. */
export interface PositionConfig {
  position: number
  label: string
  maxTokens: number
}

/** Configuration for the idea generation pipeline. */
export interface GenerationConfig {
  model: string
  positions: PositionConfig[]
  staggerDelayMs: number
  timeoutMs: number
}

/** A prepared fetch request ready for execution. */
export interface PreparedRequest {
  url: string
  init: RequestInit
  delayMs: number
  position: number
}

/** Handle to cancel an in-flight stream. */
export interface StreamHandle {
  cancel: () => void
}

/** Default position configurations for the 6-idea spectrum. */
export const DEFAULT_POSITIONS: PositionConfig[] = [
  { position: 0, label: 'POSITION 0 (Refined)', maxTokens: 8000 },
  { position: 1, label: 'POSITION 1 (Refined)', maxTokens: 8000 },
  { position: 2, label: 'POSITION 2 (Expressive)', maxTokens: 8000 },
  { position: 3, label: 'POSITION 3 (Expressive)', maxTokens: 8000 },
  { position: 4, label: 'POSITION 4 (Ambitious)', maxTokens: 12000 },
  { position: 5, label: 'POSITION 5 (Ambitious)', maxTokens: 12000 },
]

/** Default generation configuration. */
export const DEFAULT_CONFIG: GenerationConfig = {
  model: 'claude-sonnet-4-5-20250929',
  positions: DEFAULT_POSITIONS,
  staggerDelayMs: 500,
  timeoutMs: 90_000,
}

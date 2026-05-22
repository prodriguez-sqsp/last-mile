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
  /** Optional model override for this position; falls back to
   *  GenerationConfig.model when undefined. Used to run cheaper /
   *  faster models on lower-craft positions (e.g., Haiku for Quiet). */
  model?: string
  /** Sampling temperature for this position. Lower (0.85) on refined
   *  positions where craft and discipline matter more than range; full
   *  (1.0) on ambitious positions where genuine variety pays off. */
  temperature?: number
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

/** Default position configurations for the 3-idea spectrum.
 *  Position 0 (Quiet) uses Haiku — the design brief is the least
 *  demanding (minimal layout, restrained typography), so Haiku's
 *  speed advantage (~2-3× faster TTFT vs Sonnet) lets the leading
 *  variant card land first. The other two positions stay on the
 *  generation model (typically Sonnet) where craft matters more.
 *
 *  Use `getPositionsForPage(activePageId)` to read this; it returns
 *  the 3-position spectrum for River-family pages and a single
 *  Sonnet-backed Confident position for Raquel (1-variant flow). */
export const DEFAULT_POSITIONS: PositionConfig[] = [
  { position: 0, label: 'POSITION 0 (Quiet)',     maxTokens: 8000,  model: 'claude-haiku-4-5-20251001', temperature: 0.85 },
  { position: 1, label: 'POSITION 1 (Confident)', maxTokens: 8000,                                       temperature: 0.85 },
  { position: 2, label: 'POSITION 2 (Ambitious)', maxTokens: 12000,                                      temperature: 1.0  },
]

/** Raquel-only single-variant config. Position 1 (Confident) with no
 *  per-position model override — inherits `DEFAULT_CONFIG.model`
 *  (Sonnet) for the higher-craft generation the demo asks for. */
const RAQUEL_POSITIONS: PositionConfig[] = [
  { position: 1, label: 'POSITION 1 (Confident)', maxTokens: 8000, temperature: 0.85 },
]

/** Returns the position spectrum for the active page. Raquel runs a
 *  single Sonnet-backed variant; every River-family page (river,
 *  river-pdp, river-programs) keeps the 3-variant Quiet/Confident/
 *  Ambitious spectrum unchanged. */
export function getPositionsForPage(activePageId: string): PositionConfig[] {
  if (activePageId === 'raquel') return RAQUEL_POSITIONS
  return DEFAULT_POSITIONS
}

/** Default generation configuration. */
export const DEFAULT_CONFIG: GenerationConfig = {
  model: 'claude-sonnet-4-6',
  positions: DEFAULT_POSITIONS,
  // 200ms is enough for position 0's request to write to the prompt
  // cache before positions 1 & 2 fire — they then read from the warm
  // cache instead of triggering parallel writes. Was 500ms; the extra
  // 300ms was conservative headroom.
  staggerDelayMs: 200,
  timeoutMs: 90_000,
}

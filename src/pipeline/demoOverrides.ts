import type { IdeaItem } from '../hooks/useIdeaGeneration'

/** Demo override lookup. When the All Hands flow matches a pre-baked prompt
 *  for the active page, returns the staged ideas synchronously so the
 *  pipeline can short-circuit the LLM call. Phase 1.0.f ships the plumbing
 *  with a no-op stub; Phase 1.5 wires in the real keyword → ideas map
 *  ported from the colleague's fork. */
export function findDemoIdeasForPrompt(
  _activePageId: string,
  _prompt: string,
): IdeaItem[] | null {
  return null
}

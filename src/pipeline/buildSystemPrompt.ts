import designPrompt from '../../prompts/design.md?raw'
import technicalContract from '../../prompts/technical-contract.md?raw'

/**
 * Assemble the system prompt for idea generation.
 *
 * The system prompt is IDENTICAL across all 3 parallel generation calls so
 * that prompt caching works: position 0 warms the cache, positions 1-2 read
 * it at 0.1x cost. The position-specific intent brief goes in the user
 * message, not here.
 */
export function buildSystemPrompt(
  siteContext: string,
  cssVars: Record<string, string>,
  imageCatalog: string,
): string {
  const varLines = Object.entries(cssVars)
    .map(([k, v]) => `- var(${k}): ${v}`)
    .join('\n')

  return [
    designPrompt,
    technicalContract,
    `SITE CONTEXT:\n${siteContext}`,
    `CSS CUSTOM PROPERTIES:\n${varLines}`,
    `IMAGE CATALOG (available for <img> tags):\n${imageCatalog}`,
  ].join('\n\n')
}

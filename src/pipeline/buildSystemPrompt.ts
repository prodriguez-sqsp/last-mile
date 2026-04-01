import designPrompt from '../../prompts/design.md?raw'
import technicalContract from '../../prompts/technical-contract.md?raw'

/**
 * Assemble the full system prompt for idea generation.
 *
 * Reads the Design skill and Technical Contract from markdown files (via Vite ?raw imports),
 * then appends runtime data: the position-specific intent brief, site context, CSS variables,
 * and image catalog.
 *
 * All brand personality comes from siteContext + cssVars + imageCatalog — the skill files
 * are brand-agnostic.
 */
export function buildSystemPrompt(
  siteContext: string,
  cssVars: Record<string, string>,
  imageCatalog: string,
  intentBrief?: string,
): string {
  const varLines = Object.entries(cssVars)
    .map(([k, v]) => `- var(${k}): ${v}`)
    .join('\n')

  const sections = [
    designPrompt,
    technicalContract,
  ]

  if (intentBrief) {
    sections.push(`POSITION BRIEF (execute this intent faithfully):\n${intentBrief}`)
  }

  sections.push(
    `SITE CONTEXT:\n${siteContext}`,
    `CSS CUSTOM PROPERTIES:\n${varLines}`,
    `IMAGE CATALOG (available for <img> tags):\n${imageCatalog}`,
  )

  return sections.join('\n\n')
}

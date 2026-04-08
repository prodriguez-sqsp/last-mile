import designPrompt from '../../prompts/design.md?raw'
import technicalContract from '../../prompts/technical-contract.md?raw'
import schemaContract from '../../prompts/schema-contract.md?raw'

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
    schemaContract,
    SECTION_COLOR_THEME_RULES,
    `SITE CONTEXT:\n${siteContext}`,
    `CSS CUSTOM PROPERTIES:\n${varLines}`,
    `IMAGE CATALOG (available for <img> tags):\n${imageCatalog}`,
  ].join('\n\n')
}

// ── Section color theme rules ───────────────────────────────────────────────
//
// Every generated section is scoped by a `data-section-theme` attribute on
// the outer <section>. Ten themes derive their colors from the site's
// 5-color palette (White, Light Accent, Accent, Dark Accent, Black) via
// CSS custom properties. The rendering environment already provides these
// scoped CSS rules — the model just needs to pick a theme and reference
// the theme variables instead of raw hex / brand-specific vars.

const SECTION_COLOR_THEME_RULES = `SECTION COLOR THEME RULES (REQUIRED):

1. Every <section> you emit MUST have a \`data-section-theme\` attribute
   with one of these 10 values:
   - lightest-1, lightest-2   (white background)
   - light-1,    light-2      (light accent background)
   - bright-1,   bright-2     (accent / bright background)
   - dark-1,     dark-2       (dark accent background)
   - darkest-1,  darkest-2    (black background)

2. Pick a theme that fits the section's vibe:
   - **lightest-1** — clean, minimal, editorial. Default for calm intro sections.
   - **lightest-2** — soft, warm. Good for about / quote blocks.
   - **light-1** — tinted neutral ground, dense content sections.
   - **light-2** — muted, warmer variant for secondary content.
   - **bright-1** — bold, saturated accent-on-dark. High-impact CTAs.
   - **bright-2** — accent-as-background, confident, playful. Featured content.
   - **dark-1** — moody, premium. Portfolio highlights, image-heavy blocks.
   - **dark-2** — accent-on-dark-accent. Mid-tone dramatic sections.
   - **darkest-1** — stark black background, white text. Dramatic closers, footers.
   - **darkest-2** — black background, accent text. High contrast, editorial.

3. For colors INSIDE the section, reference these CSS custom properties
   (NEVER use raw hex, and NEVER use \`var(--brand-*)\`):

   - \`var(--theme-bg)\`           — section background
   - \`var(--theme-text)\`         — body text color
   - \`var(--theme-heading)\`      — headings color
   - \`var(--theme-accent)\`       — links, highlights, dividers, small pops
   - \`var(--theme-button-bg)\`    — primary button background
   - \`var(--theme-button-text)\`  — primary button text
   - \`var(--theme-border)\`       — borders, rules, outlines
   - \`var(--theme-muted)\`        — muted labels, captions

4. The section's \`background\` and \`color\` are applied automatically by
   the \`[data-section-theme]\` selector — you do NOT need to set them on
   the <section> itself. Setting them is fine as a fallback but redundant.

5. Avoid forcing light-on-light or dark-on-dark contrast with inline
   styles that override the theme. Trust the theme variables.

EXAMPLE:
\`\`\`html
<section data-section-theme="darkest-1" style="padding: 6rem 2rem;">
  <h1 style="color: var(--theme-heading);">Signature Series</h1>
  <p style="color: var(--theme-muted);">A curated selection of editorial work.</p>
  <a href="#work" style="color: var(--theme-accent); border-bottom: 1px solid var(--theme-border);">Browse the archive →</a>
</section>
\`\`\`
`

/**
 * Strip background-related declarations from the root <section>'s inline
 * style attribute.
 *
 * ## Why this exists
 *
 * The foundation's `emitSectionThemeCSS` ships a base rule:
 *
 *   [data-section-theme] { background: var(--theme-bg); }
 *
 * Specificity 0,0,1,0. When the LLM inlines `style="background: …"` on the
 * section (which it does sometimes, even though the prompt contract forbids
 * it), that inline declaration's specificity (1,0,0,0) wins unconditionally
 * and pins the section to one hardcoded color across every theme. Theme
 * swaps then only recolor the foreground (text, headings), leaving the
 * background frozen — the exact "Curated Portfolio washed out in darkest-1"
 * symptom from 2026-04-08.
 *
 * ## What this does
 *
 * When a new section enters the pipeline via `handleInsertSection`, this
 * bouncer parses the root `<section>` tag's inline `style="…"` attribute,
 * strips any declaration whose property is `background` or starts with
 * `background-`, and logs a `[section-sanitize]` console warning naming the
 * stripped declarations. Drift is observable — every time the warning fires,
 * the LLM violated the contract, so you can decide whether to tighten the
 * prompt or accept it.
 *
 * ## What this deliberately does NOT do
 *
 * - Does NOT touch class rules like `.folio-masonry { background: … }` in
 *   `<style>` blocks. Identifying "is this class actually targeting the
 *   root section" reliably requires a real CSS parser, and getting it wrong
 *   would silently strip legitimate styles on interior elements. Out of
 *   scope on purpose.
 * - Does NOT touch `<style>` block rules like `section { background: … }`.
 *   Same reasoning — pattern-matching element selectors is fragile.
 * - Does NOT rewrite `background` to `var(--theme-bg)`. Silent rewrite is a
 *   sharp tool; strip-and-warn keeps the behavior predictable.
 *
 * If the LLM drifts into those patterns (class-scoped section bg, style
 * block with `section` selectors), the fix is to tighten the prompt — not
 * to generalize the bouncer. See project_iframe_pipeline_decisions.md.
 *
 * ## Scope
 *
 * Only the FIRST `<section>` element in the HTML is processed. Generated
 * section HTML is expected to contain exactly one root section per the
 * prompt contract; if a generation has nested sections, only the outer is
 * sanitized (interior sections aren't participating in the theme system).
 */
export function sanitizeSectionBackground(
  html: string,
  sectionId?: string,
): string {
  const sectionMatch = html.match(/<section\b[^>]*>/i)
  if (!sectionMatch) return html

  const sectionTag = sectionMatch[0]

  // Find style="..." in the tag — support both double and single quoted values
  const styleMatch =
    sectionTag.match(/\bstyle\s*=\s*"([^"]*)"/i) ||
    sectionTag.match(/\bstyle\s*=\s*'([^']*)'/i)
  if (!styleMatch) return html

  const originalStyle = styleMatch[1]

  // Split on semicolons, filter out any bg-related declaration, preserve
  // the rest. Split-based approach avoids regex edge cases around leading/
  // trailing semicolons and commas inside function args like
  // `background: hsl(350, 40%, 97%)`.
  const decls = originalStyle
    .split(';')
    .map((d) => d.trim())
    .filter(Boolean)

  const strippedDecls: string[] = []
  const keptDecls: string[] = []
  for (const decl of decls) {
    const propMatch = decl.match(/^([a-zA-Z-]+)\s*:/)
    if (!propMatch) {
      keptDecls.push(decl)
      continue
    }
    const prop = propMatch[1].toLowerCase()
    if (prop === 'background' || prop.startsWith('background-')) {
      strippedDecls.push(decl)
    } else {
      keptDecls.push(decl)
    }
  }

  if (strippedDecls.length === 0) return html

  const cleanedStyle =
    keptDecls.length > 0 ? keptDecls.join('; ') + ';' : ''

  // Rebuild the section tag — remove the style attribute entirely if empty
  // after cleanup, otherwise replace its value.
  const quoteChar = sectionTag.includes('style="') ? '"' : "'"
  const styleAttrRe = new RegExp(
    `\\bstyle\\s*=\\s*${quoteChar}[^${quoteChar}]*${quoteChar}`,
    'i',
  )

  let newSectionTag: string
  if (cleanedStyle === '') {
    // Strip the whole attribute and any leading whitespace before it so we
    // don't leave a double-space in the tag.
    newSectionTag = sectionTag.replace(
      new RegExp(`\\s*${styleAttrRe.source}`, 'i'),
      '',
    )
  } else {
    newSectionTag = sectionTag.replace(
      styleAttrRe,
      `style=${quoteChar}${cleanedStyle}${quoteChar}`,
    )
  }

  console.warn(
    `[section-sanitize] Stripped inline background from <section> — ` +
      `foundation contract says section bg must come from data-section-theme. ` +
      `Section id: ${sectionId ?? '<unknown>'} | ` +
      `Removed: ${strippedDecls.map((d) => `"${d}"`).join(', ')}`,
  )

  return html.replace(sectionTag, newSectionTag)
}

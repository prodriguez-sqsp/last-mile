import {
  type SectionThemeId,
  type SectionTheme,
  DEFAULT_SECTION_THEME,
  DEFAULT_SECTION_THEME_SEQUENCE,
  SECTION_THEMES,
} from 'site-builder-foundation'

/**
 * Section theme assignment — default theme seeding for new / existing
 * sections. Handles the case where an LLM-generated section ships a
 * `data-section-theme="..."` and the case where one needs to be assigned.
 */

const THEME_IDS: ReadonlySet<string> = new Set(SECTION_THEMES.map((t: SectionTheme) => t.id))

export function isValidSectionThemeId(id: string | null | undefined): id is SectionThemeId {
  return !!id && THEME_IDS.has(id)
}

/**
 * Read the `data-section-theme` attribute from the first <section> in the
 * given HTML string. Returns null if the HTML has no outer section tag or
 * if the attribute is missing / invalid.
 */
export function parseSectionTheme(html: string): SectionThemeId | null {
  const sectionMatch = html.match(/<section\b[^>]*>/i)
  if (!sectionMatch) return null
  const attrMatch = sectionMatch[0].match(/data-section-theme\s*=\s*["']([^"']+)["']/i)
  if (!attrMatch) return null
  const id = attrMatch[1].trim()
  return isValidSectionThemeId(id) ? id : null
}

/**
 * Pick a default theme for a section at position `index` in the page.
 * Uses a fixed round-robin sequence so freshly generated pages have
 * predictable rhythm.
 */
export function assignDefaultTheme(index: number): SectionThemeId {
  if (index < 0) return DEFAULT_SECTION_THEME
  return DEFAULT_SECTION_THEME_SEQUENCE[index % DEFAULT_SECTION_THEME_SEQUENCE.length]
}

/**
 * Set the outer <section> element's `data-section-theme` attribute to the
 * given themeId. Always overwrites any existing value (even if it was
 * already valid) — used by the per-section swap flow.
 *
 * Touches only the first <section> tag in the html string.
 */
export function setSectionThemeAttr(html: string, themeId: SectionThemeId): string {
  const sectionRe = /<section\b([^>]*)>/i
  const match = html.match(sectionRe)
  if (!match) return html

  const existingAttrs = match[1]
  const existingTheme = existingAttrs.match(/data-section-theme\s*=\s*["'][^"']*["']/i)

  if (existingTheme) {
    // Present (valid or not) — overwrite the attribute value
    const patchedAttrs = existingAttrs.replace(
      /data-section-theme\s*=\s*["'][^"']*["']/i,
      `data-section-theme="${themeId}"`,
    )
    return html.replace(sectionRe, `<section${patchedAttrs}>`)
  }

  // Missing — inject the attribute right after <section
  return html.replace(sectionRe, `<section data-section-theme="${themeId}"${existingAttrs}>`)
}

/**
 * Ensure the outer <section> element in `html` has a `data-section-theme`
 * attribute. If present and valid, the HTML is returned unchanged. If
 * missing or invalid, the attribute is injected with the given themeId.
 *
 * Conservative: used at section-insert time to seed a default theme without
 * clobbering one the LLM may have already produced. For explicit user-driven
 * swaps use `setSectionThemeAttr` instead.
 */
export function ensureSectionThemeAttr(html: string, themeId: SectionThemeId): string {
  const sectionRe = /<section\b([^>]*)>/i
  const match = html.match(sectionRe)
  if (!match) return html

  const existingAttrs = match[1]
  const existingTheme = existingAttrs.match(/data-section-theme\s*=\s*["']([^"']+)["']/i)

  if (existingTheme && isValidSectionThemeId(existingTheme[1])) {
    return html
  }

  return setSectionThemeAttr(html, themeId)
}

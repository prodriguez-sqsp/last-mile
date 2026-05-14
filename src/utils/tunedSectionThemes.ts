import { SECTION_THEMES, type SectionTheme } from 'site-builder-foundation'

/**
 * Vendor's SECTION_THEMES assumes palette slot 2 (accent) has enough
 * luminance contrast against BOTH slot 0 (light) and slot 3/4 (dark) to
 * serve as button text in every theme. When slot 2 is mid-luminance —
 * which is most brand accents (River sage #7A9377 L≈0.27, Raquel dusty
 * pink #c48988 L≈0.31, etc.) — that assumption breaks in four themes:
 *
 *   - lightest-2  buttonBg=accent  buttonText=white  → ~3:1 against
 *                                                       mid-lum accent
 *   - light-2     buttonBg=accent  buttonText=white  → same
 *   - bright-2    buttonBg=black   buttonText=accent → mid-lum on black
 *   - dark-2      buttonBg=accent  buttonText=dark   → both mids
 *
 * Empirically a single mid-luminance accent cannot give >4.5:1 against
 * both pure-white and dark slots — they pull in opposite directions.
 * The structural fix is to rebind `buttonText` for those four themes,
 * choosing whichever of slot 0/4 lands on the high-contrast side of the
 * accent.
 *
 * Whether the rebind is correct depends on slot 2's actual luminance,
 * so callers pass in the live palette and we gate the override on a
 * mid-luminance window. For deep accents (L < 0.15) the vendor default
 * is already correct (white-on-deep has high contrast); for light
 * accents (L > 0.55) the inverse direction would apply.
 */
const MID_LUM_LO = 0.15
const MID_LUM_HI = 0.55

function srgbChannelToLinear(c: number): number {
  const s = c / 255
  return s <= 0.04045 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4)
}

function relativeLuminance(hex: string): number {
  const h = hex.replace('#', '')
  if (h.length !== 6) return 0.5
  const r = parseInt(h.slice(0, 2), 16)
  const g = parseInt(h.slice(2, 4), 16)
  const b = parseInt(h.slice(4, 6), 16)
  return (
    0.2126 * srgbChannelToLinear(r) +
    0.7152 * srgbChannelToLinear(g) +
    0.0722 * srgbChannelToLinear(b)
  )
}

const MID_LUM_OVERRIDES: Partial<Record<SectionTheme['id'], 0 | 1 | 2 | 3 | 4>> = {
  // mid-lum accent button bg → black text (6:1+) beats white text (~3:1)
  'lightest-2': 4,
  'light-2': 4,
  'dark-2': 4,
  // black button bg → white text (21:1) beats mid-lum accent text (~3:1)
  'bright-2': 0,
}

/**
 * Returns a section themes array tuned for the given palette's slot 2
 * luminance. For mid-luminance accents, four themes get a `buttonText`
 * rebind. For accents outside the mid-lum window, returns the vendor
 * default unchanged.
 */
export function getTunedSectionThemes(
  palette: readonly string[],
): readonly SectionTheme[] {
  const slot2 = palette[2]
  if (!slot2) return SECTION_THEMES
  const lum = relativeLuminance(slot2)
  if (lum < MID_LUM_LO || lum > MID_LUM_HI) return SECTION_THEMES
  return SECTION_THEMES.map((t) => {
    const override = MID_LUM_OVERRIDES[t.id]
    if (override === undefined) return t
    return { ...t, roles: { ...t.roles, buttonText: override } }
  })
}

import type { TabbedComponentSchema } from '../types/schema-extensions'
import { fetchWithRetry } from '../pipeline/fetchWithRetry'

/**
 * Transforms raw HTML section into a React component string with a
 * platform-aware schema that uses the site's design system tokens
 * (section themes, typography levels, button tiers) as primary controls.
 *
 * Uses a Claude call to:
 * 1. Identify the section's design system bindings (theme, heading levels, button tiers)
 * 2. Identify editable content (text, images)
 * 3. Identify genuine CSS overrides beyond the site's defaults
 * 4. Return a React component with `export const schema = {...}` using binding metadata
 */

const TRANSFORM_SYSTEM_PROMPT = `You are a code transformer. Given an HTML section, extract a platform-aware schema that maps to the site's design system and wrap it in a React component.

CRITICAL PRINCIPLE: The site has a design system — section themes, typography classes, button tiers. The schema's PRIMARY controls surface these system tokens. Raw CSS values (hex colors, pixel sizes) are ONLY for genuine overrides beyond the site's defaults.

RULES:

1. IDENTIFY PLATFORM CONTROLS (always tab: 'design'):

   SECTION THEME — if the section has data-section-theme:
   - type: 'select', options: ['lightest-1','lightest-2','light-1','light-2','bright-1','bright-2','dark-1','dark-2','darkest-1','darkest-2']
   - binding: 'attribute', target: "[data-schema='sectionTheme']" (or "section[data-schema='sectionTheme']"), attribute: 'data-section-theme'
   - Always FIRST in the schema

   TYPOGRAPHY LEVELS — for each text element with a heading/paragraph class:
   - type: 'select', options: ['heading-1','heading-2','heading-3','heading-4'] or ['paragraph-1','paragraph-2','paragraph-3','meta']
   - binding: 'attribute', target: "[data-schema='<fieldName>']", attribute: 'class'

   BUTTON TIERS — for each button/link with a button class:
   - type: 'select', options: ['button-primary','button-secondary','button-tertiary']
   - binding: 'attribute', target: "[data-schema='<fieldName>']", attribute: 'class'

2. IDENTIFY CONTENT CONTROLS (always tab: 'content'):

   TEXT — every editable text node:
   - type: 'string', binding: 'textContent', target: "[data-schema='<fieldName>']"

   IMAGES — every <img> with data-schema:
   - type: 'string', binding: 'attribute', target: "[data-schema='<fieldName>']", attribute: 'src'
   - Label should describe the image role: 'Hero Image', 'Portrait', 'Background'

3. IDENTIFY CSS OVERRIDES (tab: 'design') — only for values BEYOND the site's defaults:

   - type: 'number', binding: 'cssVar', target: '--schema-<fieldName>'
   - Include unit ('px', 'vw', 'rem', etc.) and min/max/step
   - These are progressive precision escapes, NOT the primary controls
   - Examples: headline scale override, custom spacing, opacity adjustment

4. EVERY field MUST include:
   - binding: 'cssVar' | 'textContent' | 'attribute'
   - target: CSS property name or querySelector string
   - role: A design director's margin note explaining WHY this value was chosen (1 sentence)
   - tab: 'content' or 'design'

5. USER-FRIENDLY VALUES: Never use raw CSS functions as defaultValue.
   - clamp(6rem, 12vh, 14rem) → use the middle value as a number (e.g. 12)
   - Font sizes in rem → convert to px (1rem = 16px)
   - Use simple integers or decimals

6. LABELS: Short, clear (1-3 words). Never prefix with "Section" or "Component".
   Good: "Theme", "Headline", "Hero Image", "Button Style"
   Bad: "Section Theme Selector", "Headline Typography Level"

7. SCHEMA ORDERING — follow this sequence:
   a. Section theme (if present)
   b. Component groups ordered top→bottom as they appear in the HTML
   c. Within each group: style/level selector, then text, then overrides

8. SCHEMA COMPLETENESS: Only include fields for elements that actually exist in the HTML.
   If there's no button, don't include a button field. The schema reflects what was built.

9. Create a React component that:
   - Imports React (and useRef, useEffect if scripts are present)
   - Exports \`const schema = { ... }\` with all fields including binding metadata
   - Default-exports a function component
   - Uses dangerouslySetInnerHTML with the HTML template
   - Moves any <script> content into a useEffect hook
   - Preserves all <style> blocks

10. Return ONLY the component code. No markdown fences, no explanation.`

export async function transformIdeaToComponent(
  htmlContent: string,
  ideaTitle: string,
  apiKey: string,
  signal?: AbortSignal,
): Promise<string> {
  const slug = ideaTitle
    .replace(/[^a-zA-Z0-9\s]/g, '')
    .replace(/\s+/g, '')
    .replace(/^./, c => c.toUpperCase())
    || 'GeneratedSection'

  const userMessage = `Transform this HTML section into a React component named "${slug}" with a platform-aware schema.

HTML:
${htmlContent}`

  // Combine user abort signal with a 90s timeout
  const timeoutController = new AbortController()
  const timeout = setTimeout(() => timeoutController.abort(), 90_000)
  const combinedSignal = signal
    ? AbortSignal.any([signal, timeoutController.signal])
    : timeoutController.signal

  let response: Response
  try {
    response = await fetchWithRetry('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-api-key': apiKey,
        'anthropic-version': '2023-06-01',
        'anthropic-dangerous-direct-browser-access': 'true',
      },
      body: JSON.stringify({
        model: 'claude-haiku-4-5-20251001',
        max_tokens: 8000,
        system: TRANSFORM_SYSTEM_PROMPT,
        messages: [{ role: 'user', content: userMessage }],
      }),
      signal: combinedSignal,
    })
  } finally {
    clearTimeout(timeout)
  }

  if (!response.ok) {
    const err = await response.text()
    throw new Error(`Transform API error ${response.status}: ${err}`)
  }

  const data = await response.json()
  const content = data.content?.[0]?.text
  if (!content) throw new Error('Empty response from transform API')

  // Strip markdown fences if the model wraps them anyway
  return content
    .replace(/^```(?:tsx?|jsx?|javascript|typescript)?\n?/m, '')
    .replace(/\n?```\s*$/m, '')
    .trim()
}

/**
 * Builds a CSS custom property update message for postMessage to the iframe.
 *
 * For each schema field that has a `cssProperty`, includes the current value
 * (or default if not overridden). The iframe's listener script applies these
 * via document.documentElement.style.setProperty().
 */
export function buildSchemaUpdateMessage(
  schema: TabbedComponentSchema,
  values: Record<string, unknown>,
): Record<string, string> {
  const properties: Record<string, string> = {}
  for (const [key, field] of Object.entries(schema)) {
    if (field.cssProperty) {
      properties[field.cssProperty] = String(values[key] ?? field.defaultValue)
    }
  }
  return properties
}

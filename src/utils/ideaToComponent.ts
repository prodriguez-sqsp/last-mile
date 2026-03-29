import type { TabbedComponentSchema } from '../types/schema-extensions'

/**
 * Transforms turley's raw HTML section into a React component string
 * with an `export const schema = {...}` block.
 *
 * Uses a lightweight Claude call (Haiku) to:
 * 1. Identify parameterizable values (images, text, colors, sizes)
 * 2. Assign each to `tab: 'content'` or `tab: 'design'`
 * 3. Wrap in a React functional component with dangerouslySetInnerHTML
 * 4. Export a typed schema object
 *
 * The returned code string goes into the Monaco editor AND is parsed
 * by useSchemaParser to populate Content/Design tabs.
 */

const TRANSFORM_SYSTEM_PROMPT = `You are a code transformer. Given an HTML section, extract parameterizable values into a React component with a schema that uses CSS custom properties for binding.

CRITICAL: Each schema field MUST have a unique \`cssProperty\` that maps to a CSS custom property in the HTML. This is how live preview updates work — the parent sends a postMessage to update individual CSS properties without reloading the iframe.

RULES:

1. Identify 6-12 meaningful parameterizable values from the HTML:

   CONTENT TAB (text + images — things users edit most):
   - EVERY image src URL in the section MUST become a schema field → type: 'string', tab: 'content', label: descriptive name like 'Hero Image', 'Portrait 1', 'Background Photo'
   - Text content (headlines, labels, descriptions) → type: 'string', tab: 'content'
   - Booleans (show/hide) → type: 'boolean', tab: 'content'

   DESIGN TAB (visual styling):
   - Colors (hex, hsl, CSS vars, gradients) → type: 'color', tab: 'design'
   - Sizes, spacing, padding, font sizes → type: 'number', tab: 'design'

   CRITICAL — IMAGES: Extract EVERY <img src="..."> in the section as a separate schema field. If there are 5 images, create 5 string fields. Users must be able to swap any image.

   CRITICAL — USER-FRIENDLY VALUES: Never use raw CSS functions as defaultValue. Convert to simple numbers:
   - clamp(6rem, 12vh, 14rem) → use the middle/preferred value converted to a plain number (e.g. 12)
   - calc(100% - 2rem) → use a reasonable pixel approximation
   - Font sizes in rem → convert to px (1rem = 16px), so 3.5rem → 56
   - Always use simple integers or decimals that make sense to a non-developer

   CRITICAL — NO PADDING/SPACING IN CONTENT TAB: Padding, margin, gap, and spacing values are ALWAYS tab: 'design', never 'content'. Only text strings, images, and toggles go in 'content'.

   CRITICAL — LABELS: Use short, clear labels (1-3 words). Never prefix with "Section" or "Component". Good: "Label", "Title", "Hero Image". Bad: "Section Label", "Vertical Padding", "Component Title".

2. For each schema field, provide:
   - A camelCase key
   - type, label, defaultValue (user-friendly — see above), tab
   - cssProperty: a unique CSS custom property name, e.g. '--schema-hero-bg', '--schema-headline-color'
   - For numbers: min, max, step as appropriate

3. CSS CUSTOM PROPERTY BINDING:
   - Add a <style> block at the TOP of the HTML that defines ALL --schema-* properties with their defaults:
     <style>
       :root {
         --schema-hero-bg: #1D1D1F;
         --schema-accent: hsl(var(--accent-hsl));
         --schema-headline-size: 72px;
       }
     </style>
   - Replace the ORIGINAL hardcoded values in the HTML with var(--schema-*) references
   - Example: style="background: #1D1D1F" becomes style="background: var(--schema-hero-bg)"
   - For text content, use CSS content property or data attributes where possible
   - For image src, keep as a prop (CSS can't set src)
   - IMPORTANT: If a color already uses a theme variable like hsl(var(--accent-hsl)), the --schema-* property should DEFAULT to that theme reference, preserving the theme connection:
     --schema-accent: hsl(var(--accent-hsl));

4. Create a React component that:
   - Imports React (and useRef, useEffect if scripts are present)
   - Exports \`const schema = { ... }\` with all fields including cssProperty
   - Default-exports a function component
   - Uses dangerouslySetInnerHTML with the HTML template
   - Moves any <script> content into a useEffect hook
   - Preserves all <style> blocks

5. Content vs Design tab assignment:
   - 'content': text strings, image URLs, headlines, descriptions, visibility toggles
   - 'design': colors, gradients, backgrounds, opacity, border colors, shadows, ALL sizing (padding, margins, font sizes, gaps, widths, heights)

6. Return ONLY the component code. No markdown fences, no explanation.`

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

  const userMessage = `Transform this HTML section into a React component named "${slug}" with a schema.

HTML:
${htmlContent}`

  const response = await fetch('https://api.anthropic.com/v1/messages', {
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
    signal,
  })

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

import type { SiteContext } from '../pipeline/types'
import type { ScanResult } from './scan'

const ANTHROPIC_API_URL = 'https://api.anthropic.com/v1/messages'
const MODEL = 'claude-sonnet-4-5-20250929'

const SYSTEM_PROMPT = `You are a brand analyst and creative director. Given a project's source code signals, synthesize a comprehensive brand context for AI-powered website section generation.

CRITICAL DISTINCTION: If this project is a site builder, editor, or CMS tool, your context must describe THE WEBSITE BEING BUILT — not the editor/tool UI itself. The editor's dark chrome, toolbar icons, and IDE styling are irrelevant. Focus on the end-user website: its colors, fonts, imagery, content, and aesthetic. Look at theme presets, section content, hardcoded headlines, site navigation, and hero/portfolio/about sections to understand the WEBSITE brand.

You MUST output valid JSON with exactly these three fields:

1. "llmContext" — A 1000-2000 word brand narrative about THE WEBSITE (not the tool). Cover ALL of these sections:
   - What the website is and its purpose (the site being built/viewed, not the editor tool)
   - BRAND AESTHETIC: Visual style, mood, design philosophy (e.g. "Minimal, refined, unhurried")
   - WRITTEN TONE: Voice characteristics, how copy should sound
   - HEADLINE EXAMPLES: 5-6 example headlines in the brand voice (2-5 words each)
   - BODY TEXT EXAMPLES: 2-3 example sentences in the brand voice
   - COLOR PALETTE: Describe the website's colors and how they're used (NOT the editor's dark theme)
   - TYPOGRAPHY PATTERNS: Font families, weights, sizes, how they pair on the website
   - IMAGE SUBJECTS: What kind of imagery fits the brand
   - KEY REFERENCES: Notable features, products, or brand elements
   - 3D VISUAL VOCABULARY: How the brand translates to Three.js scenes — materials (roughness, metalness), lighting (warm vs cool), camera behavior, atmospheric effects. Be specific with MeshPhysicalMaterial properties.

2. "cssVariables" — The WEBSITE's CSS custom properties as a Record<string, string>. Focus on theme tokens that define the website's visual identity (accent colors, font families, background/text colors), NOT editor UI variables. Take the raw CSS variables found and ADD a human-readable description in parentheses after each value. Example:
   "--accent-hsl": "350, 60%, 65% (warm rose accent for interactive elements and buttons)"
   "--heading-font-family": "\\"Clarkson\\", Helvetica, sans-serif (clean geometric sans-serif for headings)"

3. "imageDescriptions" — A Record<string, string> mapping each image filename to a one-sentence description. Focus on WEBSITE content images (hero photos, portfolio shots, product images), not tool/editor UI icons. Only include images that would appear on the website itself. Skip SVG icons that are clearly editor UI elements (toolbar icons, block type icons, navigation glyphs).

The output must be ONLY the JSON object — no markdown, no explanation, no wrapping.`

export async function generateContext(
  scan: ScanResult,
  apiKey: string,
): Promise<SiteContext & { _meta: Record<string, string> }> {
  const cssVarsList = Object.entries(scan.cssVariables)
    .map(([k, v]) => `  ${k}: ${v}`)
    .join('\n')

  const imageList = scan.imageFiles
    .map(f => `  - ${f}`)
    .join('\n')

  const userMessage = `PROJECT: ${scan.projectName}${scan.projectDescription ? ` — ${scan.projectDescription}` : ''}
FRAMEWORK: ${scan.detectedFramework}

CSS CUSTOM PROPERTIES FOUND:
${cssVarsList || '  (none found)'}

THEME SOURCE CODE:
${scan.rawThemeCode || '  (no theme files found)'}

WEBSITE CONTENT SIGNALS (text, colors, fonts extracted from components):
${scan.siteContent || '  (no site content extracted)'}

PROJECT DOCUMENTATION:
${scan.markdownContent.join('\n\n---\n\n') || '  (no documentation found)'}

IMAGE FILES:
${imageList || '  (no images found)'}`

  const response = await fetch(ANTHROPIC_API_URL, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-api-key': apiKey,
      'anthropic-version': '2023-06-01',
    },
    body: JSON.stringify({
      model: MODEL,
      max_tokens: 4096,
      system: SYSTEM_PROMPT,
      messages: [{ role: 'user', content: userMessage }],
    }),
  })

  if (!response.ok) {
    const errorText = await response.text()
    throw new Error(`Anthropic API error ${response.status}: ${errorText}`)
  }

  const data = await response.json() as {
    content: Array<{ type: string; text: string }>
  }

  const text = data.content?.[0]?.text?.trim()
  if (!text) throw new Error('Empty response from API')

  // Parse JSON — handle potential markdown wrapping
  let jsonStr = text
  const fenceStart = text.indexOf('```')
  if (fenceStart >= 0) {
    const contentStart = text.indexOf('\n', fenceStart)
    const fenceEnd = text.lastIndexOf('```')
    if (contentStart >= 0 && fenceEnd > contentStart) {
      jsonStr = text.slice(contentStart + 1, fenceEnd).trim()
    }
  }

  const parsed = JSON.parse(jsonStr) as SiteContext

  if (!parsed.llmContext || !parsed.cssVariables) {
    throw new Error('Invalid response structure — missing llmContext or cssVariables')
  }

  return {
    ...parsed,
    imageDescriptions: parsed.imageDescriptions || {},
    _meta: {
      generatedAt: new Date().toISOString(),
      turleyVersion: '0.1.0',
      model: MODEL,
    },
  }
}

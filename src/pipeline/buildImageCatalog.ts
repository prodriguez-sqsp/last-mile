/** Format image descriptions into a catalog string for the system prompt. */
export function buildImageCatalog(imageDescriptions: Record<string, string>): string {
  const entries = Object.entries(imageDescriptions)
  if (entries.length === 0) return '(no images available)'
  return entries
    .map(([filename, description]) => `- /images/${filename} — ${description}`)
    .join('\n')
}

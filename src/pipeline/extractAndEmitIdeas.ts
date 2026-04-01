/**
 * Extract complete JSON objects from a streaming JSON array.
 * Uses brace-counting with string awareness to detect object boundaries.
 * Also emits partial ideas during streaming for progressive UI updates.
 */
export function extractAndEmitIdeas(
  text: string,
  startFrom: number,
  onIdea: (idea: Record<string, unknown>, endPos: number) => void,
) {
  let lastPartialEmit = -1
  let inString = false
  let escaped = false
  let braceDepth = 0
  let objectStart = -1

  for (let i = startFrom; i < text.length; i++) {
    const ch = text[i]

    if (escaped) {
      escaped = false
      continue
    }

    if (ch === '\\' && inString) {
      escaped = true
      continue
    }

    if (ch === '"') {
      inString = !inString
      continue
    }

    if (inString) continue

    if (ch === '{') {
      if (braceDepth === 0) objectStart = i
      braceDepth++
    } else if (ch === '}') {
      braceDepth--
      if (braceDepth === 0 && objectStart >= 0) {
        const objectStr = text.slice(objectStart, i + 1)
        try {
          const obj = JSON.parse(objectStr)
          onIdea(obj, i + 1)
        } catch { /* incomplete or malformed, skip */ }
        objectStart = -1
      }
    }

    if (
      objectStart >= 0 &&
      braceDepth > 0 &&
      i - objectStart > 140 &&
      i - lastPartialEmit > 180
    ) {
      const partial = extractPartialIdea(text.slice(objectStart, i + 1))
      if (partial) {
        lastPartialEmit = i
        onIdea(partial, startFrom)
      }
    }
  }
}

function extractPartialIdea(objectFragment: string): Record<string, unknown> | null {
  const id = matchStringField(objectFragment, 'id')
  const title = matchStringField(objectFragment, 'title')
  const description = matchStringField(objectFragment, 'description')
  const category = matchStringField(objectFragment, 'category')
  const htmlContent = matchPartialStringField(objectFragment, 'htmlContent')
  const positionMatch = objectFragment.match(/"position"\s*:\s*(\d+)/)
  const position = positionMatch ? Number(positionMatch[1]) : undefined

  if (
    id === undefined &&
    title === undefined &&
    description === undefined &&
    category === undefined &&
    htmlContent === undefined &&
    position === undefined
  ) {
    return null
  }

  return {
    ...(id !== undefined ? { id } : {}),
    ...(title !== undefined ? { title } : {}),
    ...(description !== undefined ? { description } : {}),
    ...(category !== undefined ? { category } : {}),
    ...(htmlContent !== undefined ? { htmlContent } : {}),
    ...(position !== undefined ? { position } : {}),
    _partial: true,
  }
}

function matchStringField(fragment: string, field: string): string | undefined {
  const match = fragment.match(new RegExp(`"${field}"\\s*:\\s*"((?:\\\\.|[^"\\\\])*)"`, 's'))
  if (!match) return undefined
  return decodeJsonishString(match[1])
}

function matchPartialStringField(fragment: string, field: string): string | undefined {
  const keyIndex = fragment.indexOf(`"${field}"`)
  if (keyIndex < 0) return undefined

  const colonIndex = fragment.indexOf(':', keyIndex)
  if (colonIndex < 0) return undefined

  const firstQuote = fragment.indexOf('"', colonIndex)
  if (firstQuote < 0) return undefined

  let raw = fragment.slice(firstQuote + 1)
  raw = raw.replace(/",?\s*$/, '')
  raw = raw.replace(/\\u[0-9a-fA-F]{0,3}$/, '')
  raw = raw.replace(/\\$/, '')

  return decodeJsonishString(raw)
}

function decodeJsonishString(value: string): string {
  return value
    .replace(/\\"/g, '"')
    .replace(/\\n/g, '\n')
    .replace(/\\r/g, '')
    .replace(/\\t/g, '  ')
    .replace(/\\\\/g, '\\')
}

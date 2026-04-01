import { readFileSync, readdirSync, statSync, existsSync } from 'node:fs'
import { join, relative, extname, basename } from 'node:path'

export interface ScanResult {
  projectName: string
  projectDescription: string
  cssVariables: Record<string, string>
  markdownContent: string[]
  imageFiles: string[]
  rawThemeCode: string
  detectedFramework: string
  themeSourceFiles: string[]
  siteContent: string
}

const IMAGE_EXTENSIONS = new Set(['.jpg', '.jpeg', '.png', '.webp'])
const THEME_FILE_PATTERNS = [/theme/i, /token/i, /design/i, /brand/i, /palette/i]
const CSS_VAR_RE = /--([\w-]+)\s*:\s*([^;]+)/g
const MAX_CSS_VARS = 50
const MAX_IMAGES = 30
const MAX_MD_FILES = 5
const MAX_MD_CHARS = 3000

export function scanProject(projectDir: string): ScanResult {
  const pkg = readPackageJson(projectDir)
  const cssVariables = scanCssVariables(projectDir)
  const { code: rawThemeCode, files: themeSourceFiles, vars: themeVars } = scanThemeSources(projectDir)
  const depTheme = scanDependencyThemes(projectDir, pkg)

  // Merge theme vars (project sources override deps)
  for (const [k, v] of Object.entries(depTheme.vars)) {
    if (!cssVariables[k]) cssVariables[k] = v
  }
  for (const [k, v] of Object.entries(themeVars)) {
    if (!cssVariables[k]) cssVariables[k] = v
  }

  const markdownContent = scanMarkdown(projectDir)
  const imageFiles = scanImages(projectDir)
  const detectedFramework = detectFramework(pkg)
  const siteContent = scanSiteContent(projectDir)

  const combinedThemeCode = [rawThemeCode, depTheme.code].filter(Boolean).join('\n\n')
  const combinedThemeFiles = [...themeSourceFiles, ...depTheme.files]

  return {
    projectName: pkg.name || 'unknown',
    projectDescription: pkg.description || '',
    cssVariables,
    markdownContent,
    imageFiles,
    rawThemeCode: combinedThemeCode,
    detectedFramework,
    themeSourceFiles: combinedThemeFiles,
    siteContent,
  }
}

interface PackageJson {
  name?: string
  description?: string
  dependencies?: Record<string, string>
  devDependencies?: Record<string, string>
}

function readPackageJson(dir: string): PackageJson {
  try {
    return JSON.parse(readFileSync(join(dir, 'package.json'), 'utf-8')) as PackageJson
  } catch {
    return {}
  }
}

function detectFramework(pkg: PackageJson): string {
  const deps = {
    ...(pkg.dependencies || {}),
    ...(pkg.devDependencies || {}),
  }
  const parts: string[] = []
  if (deps.react) parts.push(`React ${deps.react.replace(/[\^~]/, '')}`)
  else if (deps.vue) parts.push(`Vue ${deps.vue.replace(/[\^~]/, '')}`)
  else if (deps.svelte) parts.push('Svelte')

  if (deps.vite) parts.push('Vite')
  else if (deps.next) parts.push('Next.js')
  else if (deps.nuxt) parts.push('Nuxt')

  if (deps.typescript) parts.push('TypeScript')
  if (deps.tailwindcss) parts.push('Tailwind CSS')

  return parts.join(' + ') || 'Unknown'
}

function scanCssVariables(dir: string): Record<string, string> {
  const vars: Record<string, string> = {}
  const cssFiles = walkFiles(dir, (f) => f.endsWith('.css') && !f.includes('node_modules'))

  for (const file of cssFiles) {
    try {
      const content = readFileSync(file, 'utf-8')
      for (const match of content.matchAll(CSS_VAR_RE)) {
        const name = `--${match[1]}`
        const value = match[2].trim()
        if (!vars[name] && Object.keys(vars).length < MAX_CSS_VARS) {
          vars[name] = value
        }
      }
    } catch { /* skip unreadable files */ }
  }

  return vars
}

function scanThemeSources(dir: string): { code: string; files: string[]; vars: Record<string, string> } {
  const tsFiles = walkFiles(dir, (f) =>
    (f.endsWith('.ts') || f.endsWith('.tsx') || f.endsWith('.js')) &&
    !f.includes('node_modules') &&
    THEME_FILE_PATTERNS.some(p => p.test(f))
  )

  const chunks: string[] = []
  const files: string[] = []
  const vars: Record<string, string> = {}

  for (const file of tsFiles.slice(0, 5)) {
    try {
      const content = readFileSync(file, 'utf-8')
      const relPath = relative(dir, file)
      chunks.push(`// --- ${relPath} ---\n${content.slice(0, 3000)}`)
      files.push(relPath)

      // Extract CSS vars from JS/TS object literals: '--foo': 'bar' or "--foo": "bar"
      for (const match of content.matchAll(/['"](-{2}[\w-]+)['"]\s*:\s*['"]([^'"]+)['"]/g)) {
        if (Object.keys(vars).length < MAX_CSS_VARS) {
          vars[match[1]] = match[2]
        }
      }
    } catch { /* skip */ }
  }

  return { code: chunks.join('\n\n'), files, vars }
}

/**
 * Scan dependency packages for theme/design-system definitions.
 * Looks for packages that contain theme providers, token definitions, or design system configs.
 */
function scanDependencyThemes(dir: string, pkg: PackageJson): { code: string; files: string[]; vars: Record<string, string> } {
  const allDeps = Object.keys({ ...(pkg.dependencies || {}), ...(pkg.devDependencies || {}) })
  const chunks: string[] = []
  const files: string[] = []
  const vars: Record<string, string> = {}

  // Look for packages that seem like design systems or theme providers
  const themePackages = allDeps.filter(dep =>
    THEME_FILE_PATTERNS.some(p => p.test(dep)) ||
    dep.includes('foundation') ||
    dep.includes('ui-kit') ||
    dep.includes('design') ||
    dep.includes('style')
  )

  for (const dep of themePackages) {
    const depDir = join(dir, 'node_modules', dep)
    if (!existsSync(depDir)) continue

    // Scan the dependency's source/dist for theme definitions
    const themeFiles = walkFiles(depDir, (f) =>
      (f.endsWith('.ts') || f.endsWith('.tsx') || f.endsWith('.js') || f.endsWith('.d.ts')) &&
      THEME_FILE_PATTERNS.some(p => p.test(basename(f)))
    , 3)

    for (const file of themeFiles.slice(0, 3)) {
      try {
        const content = readFileSync(file, 'utf-8')
        const relPath = `${dep}/${relative(depDir, file)}`
        chunks.push(`// --- ${relPath} ---\n${content.slice(0, 3000)}`)
        files.push(relPath)

        // Extract CSS vars
        for (const match of content.matchAll(/['"](-{2}[\w-]+)['"]\s*:\s*['"]([^'"]+)['"]/g)) {
          if (Object.keys(vars).length < MAX_CSS_VARS) {
            vars[match[1]] = match[2]
          }
        }
      } catch { /* skip */ }
    }

    // Also scan the dependency's main dist file for theme presets
    for (const entry of ['dist/index.js', 'dist/index.mjs', 'src/index.ts']) {
      const entryPath = join(depDir, entry)
      if (!existsSync(entryPath)) continue
      try {
        const content = readFileSync(entryPath, 'utf-8')
        // Extract CSS var definitions from bundled JS
        for (const match of content.matchAll(/['"](-{2}[\w-]+)['"]\s*:\s*['"]([^'"]+)['"]/g)) {
          if (Object.keys(vars).length < MAX_CSS_VARS) {
            vars[match[1]] = match[2]
          }
        }
        // Only include if it has theme-relevant content
        if (content.includes('--') && content.includes('hsl') || content.includes('font-family')) {
          chunks.push(`// --- ${dep}/dist (theme excerpts) ---\n${extractThemeExcerpts(content)}`)
          files.push(`${dep}/dist`)
        }
      } catch { /* skip */ }
    }
  }

  return { code: chunks.join('\n\n'), files, vars }
}

/**
 * Extract theme-relevant excerpts from a large bundled file.
 * Pulls out sections containing CSS variable definitions, color values, font families.
 */
function extractThemeExcerpts(content: string): string {
  const excerpts: string[] = []
  const lines = content.split('\n')

  for (let i = 0; i < lines.length && excerpts.length < 50; i++) {
    const line = lines[i]
    if (line.includes('--') && (line.includes('hsl') || line.includes('#') || line.includes('font'))) {
      // Grab surrounding context (2 lines before, 2 after)
      const start = Math.max(0, i - 2)
      const end = Math.min(lines.length, i + 3)
      excerpts.push(lines.slice(start, end).join('\n'))
      i = end // skip past what we grabbed
    }
  }

  return excerpts.join('\n...\n').slice(0, 3000)
}

/**
 * Scan component source files for visible website content:
 * hardcoded text, headlines, navigation items, section content.
 */
function scanSiteContent(dir: string): string {
  const componentFiles = walkFiles(dir, (f) =>
    (f.endsWith('.tsx') || f.endsWith('.jsx')) &&
    !f.includes('node_modules') &&
    !f.includes('.test.') &&
    !f.includes('.spec.')
  )

  const contentSignals: string[] = []

  for (const file of componentFiles.slice(0, 15)) {
    try {
      const content = readFileSync(file, 'utf-8')
      const relPath = relative(dir, file)
      const signals: string[] = []

      // Extract string content from JSX — headlines, body text, nav items
      // Match JSX text: >Some visible text<
      for (const match of content.matchAll(/>([A-Z][^<>{}\n]{5,80})</g)) {
        const text = match[1].trim()
        if (text && !text.includes('${') && !text.includes('//') && !text.startsWith('import')) {
          signals.push(`  text: "${text}"`)
        }
      }

      // Match string literals that look like content (long strings, not code)
      for (const match of content.matchAll(/['"`]([A-Z][^'"`\n]{20,200})['"`]/g)) {
        const text = match[1].trim()
        if (!text.includes('${') && !text.includes('//') && !text.includes('import') && !text.includes('node_modules')) {
          signals.push(`  content: "${text.slice(0, 120)}"`)
        }
      }

      // Match color hex values
      for (const match of content.matchAll(/#([0-9a-fA-F]{3,8})\b/g)) {
        signals.push(`  color: #${match[1]}`)
      }

      // Match font-family declarations
      for (const match of content.matchAll(/font-?[Ff]amily['":\s]+['"]?([^'";\n}]+)/g)) {
        signals.push(`  font: ${match[1].trim()}`)
      }

      // Match navigation arrays
      for (const match of content.matchAll(/\[(['"]\w+['"],?\s*){2,}\]/g)) {
        signals.push(`  nav: ${match[0]}`)
      }

      if (signals.length > 0) {
        contentSignals.push(`// --- ${relPath} ---\n${[...new Set(signals)].slice(0, 15).join('\n')}`)
      }
    } catch { /* skip */ }
  }

  return contentSignals.join('\n\n').slice(0, 4000)
}

function scanMarkdown(dir: string): string[] {
  const mdFiles = ['README.md', 'CLAUDE.md', 'DESIGN_SPEC.md', 'WORKLOG.md']
    .map(f => join(dir, f))
    .filter(f => existsSync(f))

  // Also check for other .md files in root
  try {
    const rootFiles = readdirSync(dir)
      .filter(f => f.endsWith('.md') && !mdFiles.some(m => m.endsWith(f)))
      .map(f => join(dir, f))
    mdFiles.push(...rootFiles)
  } catch { /* skip */ }

  return mdFiles.slice(0, MAX_MD_FILES).map(file => {
    try {
      const content = readFileSync(file, 'utf-8')
      const relPath = relative(dir, file)
      const truncated = content.slice(0, MAX_MD_CHARS)
      return `## ${relPath}\n${truncated}`
    } catch {
      return ''
    }
  }).filter(Boolean)
}

function scanImages(dir: string): string[] {
  const images: string[] = []

  for (const searchDir of ['public', 'src', 'assets', 'static']) {
    const fullPath = join(dir, searchDir)
    if (!existsSync(fullPath)) continue

    const found = walkFiles(fullPath, (f) =>
      IMAGE_EXTENSIONS.has(extname(f).toLowerCase()) &&
      !f.includes('node_modules')
    )

    for (const file of found) {
      if (images.length >= MAX_IMAGES) break
      images.push(relative(dir, file))
    }
  }

  return images
}

function walkFiles(dir: string, filter: (path: string) => boolean, maxDepth = 5): string[] {
  const results: string[] = []

  function walk(current: string, depth: number) {
    if (depth > maxDepth) return
    try {
      const entries = readdirSync(current)
      for (const entry of entries) {
        if (entry.startsWith('.') || entry === 'node_modules' || entry === 'dist' || entry === 'build') continue
        const full = join(current, entry)
        try {
          const stat = statSync(full)
          if (stat.isDirectory()) {
            walk(full, depth + 1)
          } else if (stat.isFile() && filter(full)) {
            results.push(full)
          }
        } catch { /* skip inaccessible */ }
      }
    } catch { /* skip unreadable dirs */ }
  }

  walk(dir, 0)
  return results
}

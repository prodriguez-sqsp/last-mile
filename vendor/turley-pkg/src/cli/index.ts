import { existsSync, readFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { createInterface } from 'node:readline'
import { scanProject } from './scan'
import { generateContext } from './generate'

const OUTPUT_FILE = 'turley.context.json'

async function prompt(question: string): Promise<string> {
  const rl = createInterface({ input: process.stdin, output: process.stderr })
  return new Promise((resolve) => {
    rl.question(question, (answer) => {
      rl.close()
      resolve(answer.trim())
    })
  })
}

async function main() {
  const args = process.argv.slice(2)

  if (args[0] !== 'init') {
    console.error('Usage: turley init [--api-key KEY] [--dir PATH] [--force]')
    process.exit(1)
  }

  // Parse flags
  let apiKey = process.env.ANTHROPIC_API_KEY || ''
  let dir = process.cwd()
  let force = false

  for (let i = 1; i < args.length; i++) {
    if (args[i] === '--api-key' && args[i + 1]) { apiKey = args[++i]; continue }
    if (args[i] === '--dir' && args[i + 1]) { dir = args[++i]; continue }
    if (args[i] === '--force') { force = true; continue }
  }

  const outputPath = join(dir, OUTPUT_FILE)

  // Check for existing context
  if (existsSync(outputPath) && !force) {
    const answer = await prompt(`${OUTPUT_FILE} already exists. Regenerate? (y/N) `)
    if (answer.toLowerCase() !== 'y') {
      console.log('Aborted.')
      process.exit(0)
    }
  }

  // Scan
  console.log(`\nScanning project: ${dir}\n`)
  const scan = scanProject(dir)

  const cssVarCount = Object.keys(scan.cssVariables).length
  const imageCount = scan.imageFiles.length
  const docCount = scan.markdownContent.length
  const themeFiles = scan.themeSourceFiles

  const hasSiteContent = scan.siteContent.length > 0

  console.log('Found:')
  if (cssVarCount > 0) {
    const sources = themeFiles.length > 0 ? ` (from ${themeFiles.join(', ')})` : ''
    console.log(`  ${cssVarCount} CSS custom properties${sources}`)
  }
  if (imageCount > 0) console.log(`  ${imageCount} image${imageCount !== 1 ? 's' : ''}`)
  if (docCount > 0) console.log(`  ${docCount} doc${docCount !== 1 ? 's' : ''}`)
  if (hasSiteContent) console.log(`  Site content extracted (text, colors, fonts)`)
  console.log(`  Detected: ${scan.detectedFramework}`)

  if (cssVarCount === 0 && docCount === 0 && !hasSiteContent) {
    console.log('\n  Limited brand signals found. The generated context may need more editing.')
  }

  // Resolve API key
  if (!apiKey) {
    apiKey = await prompt('\nEnter your Anthropic API key: ')
    if (!apiKey) {
      console.error('API key required. Set ANTHROPIC_API_KEY or use --api-key.')
      process.exit(1)
    }
  }

  // Generate
  console.log('\nGenerating brand context...')

  try {
    const context = await generateContext(scan, apiKey)
    const json = JSON.stringify(context, null, 2)
    writeFileSync(outputPath, json + '\n', 'utf-8')

    console.log(`\n✓ Created ${OUTPUT_FILE}`)
    console.log('\nReview the file and edit if needed — it\'s used for all future generation.')
  } catch (err) {
    console.error(`\nFailed: ${err instanceof Error ? err.message : err}`)
    process.exit(1)
  }
}

main()

# Code Block Pro — Prototype

A prototype for Squarespace's next-generation Code Block: a multi-file, React-aware component editor with live preview, schema-driven design controls, and site theme token injection.

## Context

This replaces the existing Squarespace 7.1 Code Block (single inline HTML/CSS/JS embed) with a component-oriented development surface.

### Key concepts

- **Block Annotation Bar**: Inline toolbar when the code block is selected in the page editor. Contains a `</>` icon that opens the IDE modal, plus standard block editing tools (pencil for container design, transforms, etc.).
- **Full-Screen Dev View**: Split-pane IDE modal — code editor (left), live component preview (right). Preview renders in the active section's theme context.
- **Schema Contract**: Components export a `schema` object defining typed props with labels, types, defaults, and constraints. This schema generates CMS design controls automatically.
- **Theme Token Injection**: Site theme colors and font styles are available as CSS custom properties inside component code.
- **Multi-File Support**: Tab-based file management within a single component (index.tsx + supporting files).

### Future direction (not in scope now)

Vibe coding: prompt-to-code generation into the code block shell. The schema contract pattern provides the natural seam for this — generated code conforms to the schema API surface.

## Architecture

```
src/
├── App.tsx                    # Shell — routes between inline + fullscreen views
├── components/
│   ├── BlockAnnotationBar/    # Inline toolbar with </> entry point
│   ├── CodeEditor/            # Monaco-based editor pane
│   ├── ComponentPreview/      # Live render pane (right side of split)
│   ├── FileTabBar/            # Multi-file tab management
│   ├── TopBar/                # SAVE, EXIT, undo/redo, component name, breakpoints
│   ├── SchemaPanel/           # Design controls generated from schema parsing
│   └── ThemeProvider/         # Injects site theme tokens into preview iframe
├── hooks/
│   ├── useFileManager.ts      # Multi-file state (add, rename, delete, switch)
│   ├── useSchemaParser.ts     # schema object → control panel mapping
│   └── useThemeTokens.ts      # Theme color/font CSS variable injection
├── types/
│   └── schema.ts              # Schema type definitions
└── styles/
    └── tokens.css             # Rosetta token approximations (replace with real tokens)
```

## Setup

```bash
nvm use          # optional — uses .nvmrc (Node 20)
npm install
npm run dev
```

Open `http://localhost:5173/`.

### Project-level .npmrc

This repo includes a `.npmrc` that pins the registry to `https://registry.npmjs.org/`. This overrides any global `~/.npmrc` (e.g. a corporate artifactory) so installs work without VPN or private registry auth.

### Vendor packages (required)

This project depends on one local package committed in `vendor/`. Deleting or failing to include this directory will break the project — there is no fallback.

| Directory | Package name | Purpose |
|-----------|-------------|---------|
| `vendor/site-builder-foundation-pkg/` | `site-builder-foundation` | UI components, theme system, block icons |

The LLM pipeline code (formerly `vendor/turley-pkg/`) now lives in `src/pipeline/` and `src/scanner/`.

The vendor package is referenced as `"file:./vendor/..."` in `package.json` and installed via symlink by `npm install`. Do not delete `vendor/`, do not add it to `.gitignore`.

### Recovery

If `npm install` hangs, fails, or the dev server won't start:

```bash
npm run dev:reset     # nuclear option: wipes node_modules, reinstalls, starts dev
```

Or step by step:

```bash
npm run clean         # rm -rf node_modules package-lock.json
npm install           # fresh install
npm run dev
```

### Health check: isolating Vite vs app issues

If the dev server starts but the page is blank or spinning, temporarily replace `src/main.tsx` to test whether Vite itself is working:

```tsx
// Minimal main.tsx — paste this to isolate Vite from app code
import React from 'react'
import ReactDOM from 'react-dom/client'

ReactDOM.createRoot(document.getElementById('root')!).render(
  <div style={{ padding: 40, fontFamily: 'sans-serif' }}>
    <h1>Vite is working</h1>
  </div>
)
```

If this renders, Vite is fine and the issue is in your app code or imports. Restore the original `main.tsx` when done.

## Design Reference

- Figma file: (add MCP link when available)
- Rosetta design system: (internal, VPN-gated)
- Screenshots captured in DESIGN_SPEC.md

## Working with Claude Code

This project is designed to be built iteratively with Claude Code. Key context files:

- `DESIGN_SPEC.md` — Visual spec captured from Figma screenshots
- `README.md` — This file (architecture + concepts)
- Rosetta docs — Open in a browser tab and reference via Claude Code's web context
